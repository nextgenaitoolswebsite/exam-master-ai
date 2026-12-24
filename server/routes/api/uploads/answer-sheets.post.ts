import { createHash, randomUUID } from "node:crypto";
import { defineHandler } from "nitro";
import { assertBodySize, createError, readFormDataBody } from "nitro/h3";
import { sql } from "../../../utils/db";
import { requireWorkspace, uuid } from "../../../utils/workspace";

export default defineHandler(async (event) => {
  const { org, user } = await requireWorkspace(event);
  if (org.role === "reviewer") throw createError({ statusCode: 403, message: "Reviewers cannot submit new answer sheets" });
  assertBodySize(event, 4 * 1024 * 1024);
  const form = await readFormDataBody(event).catch((failure) => {
    if ((failure as { statusCode?: number }).statusCode === 413) throw failure;
    throw createError({ statusCode: 400, message: "Invalid answer-sheet upload" });
  });
  const exam = uuid(String(form.get("examination_id") ?? ""));
  const student = uuid(String(form.get("student_id") ?? ""));
  const files = form.getAll("files");
  if (!files.length || files.length > 30) throw createError({ statusCode: 400, message: "Choose 1–30 image pages" });
  const pages = [];
  const hashes = new Set<string>();
  let size = 0;
  for (const [index, file] of files.entries()) {
    if (typeof file === "string" || file.size === 0 || file.size > 3 * 1024 * 1024) throw createError({ statusCode: 400, message: "Each file must be an image up to 3 MB" });
    size += file.size;
    if (size > 3 * 1024 * 1024) throw createError({ statusCode: 413, message: "The complete sheet must be 3 MB or less" });
    const bytes = Buffer.from(await file.arrayBuffer());
    const jpeg = bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
    const png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const webp = bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
    const media = jpeg ? "image/jpeg" : png ? "image/png" : webp ? "image/webp" : null;
    if (!media || file.type !== media) throw createError({ statusCode: 400, message: `Page ${index + 1} is not a valid JPEG, PNG, or WebP file` });
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    if (hashes.has(sha256)) throw createError({ statusCode: 400, message: `Page ${index + 1} duplicates an earlier page` });
    hashes.add(sha256);
    pages.push({ number: index + 1, key: randomUUID(), media, sha256, content: bytes.toString("base64") });
  }

  const [row] = await sql`
    WITH targets AS (
      SELECT e.id AS exam, s.id AS student FROM exam_examinations e JOIN exam_students s ON s.organization_id = e.organization_id
      WHERE e.id=${exam} AND s.id=${student} AND e.organization_id=${org.id}
    ), sheet AS (
      INSERT INTO exam_answer_sheets(organization_id, examination_id, student_id, uploaded_by)
      SELECT ${org.id}, exam, student, ${user.id} FROM targets
      ON CONFLICT (examination_id, student_id) DO NOTHING RETURNING id, examination_id, student_id, status
    ), enrollment AS (
      INSERT INTO exam_enrollments(organization_id, examination_id, student_id)
      SELECT ${org.id}, examination_id, student_id FROM sheet ON CONFLICT DO NOTHING
    ), stored AS (
      INSERT INTO exam_answer_sheet_pages(answer_sheet_id, page_number, storage_key, media_type, sha256, image_bytes)
      SELECT sheet.id, content.number, content.key, content.media, content.sha256, decode(content.content, 'base64')
      FROM sheet CROSS JOIN jsonb_to_recordset(${JSON.stringify(pages)}::jsonb) AS content(number int,key text,media text,sha256 text,content text)
      RETURNING id
    )
    SELECT (SELECT id FROM sheet) AS id, (SELECT count(*) FROM targets) AS targets, (SELECT count(*)::int FROM stored) AS pages
  `;
  if (!Number(row.targets)) throw createError({ statusCode: 404, message: "Examination or student not found in your organization" });
  if (!row.id) throw createError({ statusCode: 409, message: "An answer sheet already exists for this student and examination" });
  return { id: row.id, status: "uploaded", total_pages: row.pages };
});

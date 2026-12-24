import { createHash } from 'node:crypto';
import { assertBodySize, readFormDataBody, type H3Event } from 'nitro/h3';
import { sql } from './db';
import { fail, one, parse, uid } from './exam-input';

const limit = 4 * 1024 * 1024;
const maxPage = 3 * 1024 * 1024;
export async function uploadSheet(event: H3Event, org: string, user: string) {
  assertBodySize(event, limit);
  const form = await readFormDataBody(event);
  const exam = parse(uid, form.get('examination_id'));
  const student = parse(uid, form.get('student_id'));
  const files = form.getAll('files');
  if (!files.length || files.length > 30) fail(400, 'Choose 1 to 30 files');
  const pages = await Promise.all(files.map(async (file, index) => {
    if (typeof file === 'string' || !file.size || file.size > maxPage) return fail(400, 'Each file must be at most 3 MiB');
    const bytes = Buffer.from(await file.arrayBuffer());
    const signature = bytes.subarray(0, 12);
    const type = signature.subarray(0, 3).equals(Buffer.from([255, 216, 255])) ? 'image/jpeg'
      : signature.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? 'image/png'
      : signature.toString('ascii', 0, 4) === 'RIFF' && signature.toString('ascii', 8, 12) === 'WEBP' ? 'image/webp'
      : signature.toString('ascii', 0, 5) === '%PDF-' ? 'application/pdf' : null;
    if (!type || type !== file.type) return fail(400, 'Use valid JPEG, PNG, WebP or PDF files');
    return { n: index + 1, type, sha: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.toString('base64') };
  }));
  if (new Set(pages.map(p => p.sha)).size !== pages.length) fail(400, 'Remove duplicate files before uploading');
  if (pages.some(p => p.type === 'application/pdf') && pages.length !== 1) fail(400, 'Upload a single PDF or a set of images, not both');
  const [available] = await sql`SELECT 1 FROM exam_examinations e JOIN exam_students s ON s.organization_id=e.organization_id AND s.id=${student} WHERE e.id=${exam} AND e.organization_id=${org}`;
  if (!available) fail(404, 'Examination or student not found');
  const [inserted] = await sql`WITH sheet AS (
    INSERT INTO exam_answer_sheets (organization_id,examination_id,student_id,uploaded_by)
    VALUES (${org},${exam},${student},${user}) ON CONFLICT (examination_id,student_id) DO NOTHING RETURNING *
  ), enrollment AS (
    INSERT INTO exam_enrollments (organization_id,examination_id,student_id)
    SELECT organization_id,examination_id,student_id FROM sheet ON CONFLICT DO NOTHING
  ), stored AS (
    INSERT INTO exam_answer_sheet_pages (answer_sheet_id,page_number,storage_key,media_type,sha256,image_bytes)
    SELECT sheet.id,p.n,gen_random_uuid()::text,p.type,p.sha,decode(p.bytes,'base64') FROM sheet
    CROSS JOIN jsonb_to_recordset(${JSON.stringify(pages)}::jsonb) AS p(n integer,type text,sha text,bytes text) RETURNING id
  ) SELECT sheet.*, (SELECT count(*)::int FROM stored) AS total_pages FROM sheet`;
  if (inserted) return inserted;
  const [existing] = await sql`SELECT s.*, count(p.id)::int AS total_pages, array_agg(p.sha256 ORDER BY p.page_number) AS hashes FROM exam_answer_sheets s JOIN exam_answer_sheet_pages p ON p.answer_sheet_id=s.id WHERE s.organization_id=${org} AND s.examination_id=${exam} AND s.student_id=${student} GROUP BY s.id`;
  if (existing?.hashes.join(',') !== pages.map(p => p.sha).join(',')) return fail(409, 'A different answer sheet already exists for this student and examination');
  const { hashes: _hashes, ...sheet } = existing;
  return sheet;
}

export async function privatePage(org: string, id: string) {
  const page = one(await sql`SELECT p.media_type,encode(p.image_bytes,'base64') AS bytes FROM exam_answer_sheet_pages p JOIN exam_answer_sheets s ON s.id=p.answer_sheet_id WHERE p.id=${id} AND s.organization_id=${org} AND p.image_bytes IS NOT NULL`);
  return new Response(Buffer.from(page.bytes, 'base64'), { headers: {
    'Content-Type': page.media_type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': page.media_type === 'application/pdf' ? 'attachment; filename="answer-sheet.pdf"' : 'inline',
    'Content-Security-Policy': "default-src 'none'; sandbox", 'Cross-Origin-Resource-Policy': 'same-origin',
  } });
}

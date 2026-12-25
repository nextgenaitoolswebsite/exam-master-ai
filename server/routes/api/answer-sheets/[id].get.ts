import { defineHandler } from "nitro";
import { getRouterParam } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const id = getRouterParam(event, "id");

  const sheets = await sql`
    SELECT asheet.id, asheet.examination_id, asheet.student_id, asheet.uploaded_by,
           asheet.status, asheet.total_pages, asheet.ocr_confidence_score,
           asheet.ai_confidence_score, asheet.total_marks_obtained, asheet.percentage,
           asheet.grade, asheet.gpa, asheet.pass_fail, asheet.teacher_reviewed_by,
           asheet.teacher_reviewed_at, asheet.approved_by, asheet.approved_at,
           asheet.created_at, asheet.updated_at,
           s.name as student_name, s.student_id as roll_number,
           e.name as examination_name, e.subject, e.total_marks as exam_total_marks
    FROM answer_sheets asheet
    JOIN students s ON asheet.student_id = s.id
    JOIN examinations e ON asheet.examination_id = e.id
    WHERE asheet.id = ${id}
    LIMIT 1
  `;

  if (sheets.length === 0) {
    return { statusCode: 404, body: { error: "Answer sheet not found" } };
  }

  // Get pages
  const pages = await sql`
    SELECT id, answer_sheet_id, page_number, image_url, thumbnail_url,
           ocr_text, ocr_confidence, is_legible, created_at
    FROM answer_sheet_pages
    WHERE answer_sheet_id = ${id}
    ORDER BY page_number ASC
  `;

  return {
    statusCode: 200,
    body: {
      ...sheets[0],
      pages,
    },
  };
});

import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const answerSheetId = await readBody<{ answer_sheet_id: string }>(event);
  if (!answerSheetId?.answer_sheet_id) {
    return { statusCode: 400, body: { error: "answer_sheet_id is required" } };
  }

  // Verify answer sheet exists
  const sheets = await sql`SELECT id, student_id, examination_id FROM answer_sheets WHERE id = ${answerSheetId.answer_sheet_id} LIMIT 1`;
  if (sheets.length === 0) {
    return { statusCode: 404, body: { error: "Answer sheet not found" } };
  }

  // In a real implementation, this would generate actual PDF/Excel files
  // For now, we'll create records and return placeholder URLs
  const marksheet = await sql`
    INSERT INTO marksheets (answer_sheet_id, student_id, examination_id, pdf_url, excel_url)
    VALUES (
      ${answerSheetId.answer_sheet_id},
      (SELECT student_id FROM answer_sheets WHERE id = ${answerSheetId.answer_sheet_id} LIMIT 1),
      (SELECT examination_id FROM answer_sheets WHERE id = ${answerSheetId.answer_sheet_id} LIMIT 1),
      '/api/marksheets/${answerSheetId.answer_sheet_id}/pdf',
      '/api/marksheets/${answerSheetId.answer_sheet_id}/excel'
    )
    RETURNING id, answer_sheet_id, student_id, examination_id, pdf_url, excel_url, created_at
  `;

  // Update answer sheet status
  await sql`
    UPDATE answer_sheets SET status = 'approved' WHERE id = ${answerSheetId.answer_sheet_id}
  `;

  return {
    statusCode: 201,
    body: { message: "Marksheet generated", marksheet: marksheet.rows[0] },
  };
});

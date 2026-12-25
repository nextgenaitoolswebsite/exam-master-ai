import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";
import {
  generateMarksheetPdf,
  generateMarksheetExcel,
  getPdfStream,
  getExcelStream,
} from "../../utils/marksheet-utils";
import { v4 as uuidv4 } from "uuid";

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

  const studentId = sheets[0].student_id;
  const examinationId = sheets[0].examination_id;

  // Generate PDF marksheet using the answer sheet ID as the marksheet identifier
  const pdfPath = await generateMarksheetPdf(
    answerSheetId.answer_sheet_id,
    studentId,
    examinationId
  );

  // Generate Excel marksheet using the answer sheet ID as the marksheet identifier
  const excelPath = await generateMarksheetExcel(
    answerSheetId.answer_sheet_id,
    studentId,
    examinationId
  );

  // Create marksheet record with file paths
  const marksheet = await sql`\n    INSERT INTO marksheets (answer_sheet_id, student_id, examination_id, pdf_url, excel_url)\n    VALUES (\n      ${answerSheetId.answer_sheet_id},\n      ${studentId},\n      ${examinationId},\n      '/api/marksheets/${answerSheetId.answer_sheet_id}/pdf',\n      '/api/marksheets/${answerSheetId.answer_sheet_id}/excel'\n    )\n    RETURNING id, answer_sheet_id, student_id, examination_id, pdf_url, excel_url, created_at\n  `;

  // Update answer sheet status
  await sql`\n    UPDATE answer_sheets SET status = 'approved' WHERE id = ${answerSheetId.answer_sheet_id}\n  `;

  return {
    statusCode: 201,
    body: { message: "Marksheet generated", marksheet: marksheet.rows[0] },
  };
});
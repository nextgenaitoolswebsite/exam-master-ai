import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const body = await readBody<{
    examination_id: string;
    student_id: string;
    total_pages?: number;
  }>(event);

  if (!body.examination_id || !body.student_id) {
    return { statusCode: 400, body: { error: "examination_id and student_id are required" } };
  }

  // Verify examination exists
  const exams = await sql`SELECT id FROM examinations WHERE id = ${body.examination_id} LIMIT 1`;
  if (exams.length === 0) {
    return { statusCode: 404, body: { error: "Examination not found" } };
  }

  // Verify student exists
  const students = await sql`SELECT id, student_id FROM students WHERE student_id = ${body.student_id} LIMIT 1`;
  if (students.length === 0) {
    return { statusCode: 404, body: { error: "Student not found" } };
  }

  // Create answer sheet record
  const result = await sql`
    INSERT INTO answer_sheets (examination_id, student_id, total_pages, status)
    VALUES (${body.examination_id}, (SELECT id FROM students WHERE student_id = ${body.student_id} LIMIT 1), ${body.total_pages || 0}, 'uploaded')
    RETURNING id, examination_id, student_id, total_pages, status, created_at
  `;

  return {
    statusCode: 201,
    body: result.rows[0],
  };
});

import { defineHandler } from "nitro";
import { readBody, getRouterParam } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const examId = getRouterParam(event, "id");
  const body = await readBody<{ student_id: string }>(event);

  if (!body.student_id) {
    return { statusCode: 400, body: { error: "Student ID is required" } };
  }

  // Verify examination exists
  const exams = await sql`SELECT id FROM examinations WHERE id = ${examId} LIMIT 1`;
  if (exams.length === 0) {
    return { statusCode: 404, body: { error: "Examination not found" } };
  }

  // Verify student exists
  const students = await sql`SELECT id, student_id FROM students WHERE student_id = ${body.student_id} LIMIT 1`;
  if (students.length === 0) {
    return { statusCode: 404, body: { error: "Student not found" } };
  }

  // Check if already enrolled
  const existing = await sql`
    SELECT id FROM exam_enrollments WHERE examination_id = ${examId} AND student_id = (SELECT id FROM students WHERE student_id = ${body.student_id} LIMIT 1)
  `;
  if (existing.length > 0) {
    return { statusCode: 409, body: { error: "Student already enrolled in this examination" } };
  }

  // Enroll student
  const enrollment = await sql`
    INSERT INTO exam_enrollments (examination_id, student_id)
    VALUES (${examId}, (SELECT id FROM students WHERE student_id = ${body.student_id} LIMIT 1))
    RETURNING id
  `;

  return {
    statusCode: 201,
    body: { enrollment_id: enrollment[0].id, message: "Student enrolled successfully" },
  };
});

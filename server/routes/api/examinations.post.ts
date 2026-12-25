import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const token = authHeader.substring(7);
  const match = token.match(/^exm_([^_]+)_/);
  if (!match) {
    return { statusCode: 401, body: { error: "Invalid token" } };
  }

  const userId = match[1];
  const body = await readBody<{
    name: string;
    institution: string;
    class_grade: string;
    subject: string;
    exam_type: string;
    exam_date: string;
    duration_minutes: number;
    total_marks: number;
    passing_marks: number;
    academic_year: string;
    instructions?: string;
  }>(event);

  // Validate required fields
  if (!body.name || !body.institution || !body.class_grade || !body.subject || !body.exam_date) {
    return { statusCode: 400, body: { error: "Missing required fields" } };
  }

  // Validate marks
  if (body.passing_marks > body.total_marks) {
    return { statusCode: 400, body: { error: "Passing marks cannot exceed total marks" } };
  }

  // Get user's organization
  const users = await sql`SELECT organization_id FROM users WHERE id = ${userId} LIMIT 1`;
  if (users.length === 0) {
    return { statusCode: 404, body: { error: "User not found" } };
  }

  const organizationId = users[0].organization_id;

  const result = await sql`
    INSERT INTO examinations (
      organization_id, created_by, name, institution, class_grade, subject,
      exam_type, exam_date, duration_minutes, total_marks, passing_marks,
      academic_year, instructions, is_published
    )
    VALUES (
      ${organizationId}, ${userId}, ${body.name}, ${body.institution},
      ${body.class_grade}, ${body.subject}, ${body.exam_type || "mid_term"},
      ${body.exam_date}, ${body.duration_minutes || 90}, ${body.total_marks || 100},
      ${body.passing_marks || 40}, ${body.academic_year || "2024-25"},
      ${body.instructions || null}, FALSE
    )
    RETURNING id, organization_id, created_by, name, institution, class_grade, subject,
              exam_type, exam_date, duration_minutes, total_marks, passing_marks,
              academic_year, instructions, question_paper_url, is_published,
              created_at, updated_at
  `;

  return {
    statusCode: 201,
    body: result.rows[0],
  };
});

import { defineHandler } from "nitro";
import { readBody, getRouterParam } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const id = getRouterParam(event, "id");
  const body = await readBody<{
    name?: string;
    institution?: string;
    class_grade?: string;
    subject?: string;
    exam_type?: string;
    exam_date?: string;
    duration_minutes?: number;
    total_marks?: number;
    passing_marks?: number;
    academic_year?: string;
    instructions?: string;
    is_published?: boolean;
  }>(event);

  // Validate marks if both provided
  if (body.total_marks !== undefined && body.passing_marks !== undefined) {
    if (body.passing_marks > body.total_marks) {
      return { statusCode: 400, body: { error: "Passing marks cannot exceed total marks" } };
    }
  }

  // Build update fields
  const updates: string[] = [];
  if (body.name !== undefined) updates.push(`name = ${body.name}`);
  if (body.institution !== undefined) updates.push(`institution = ${body.institution}`);
  if (body.class_grade !== undefined) updates.push(`class_grade = ${body.class_grade}`);
  if (body.subject !== undefined) updates.push(`subject = ${body.subject}`);
  if (body.exam_type !== undefined) updates.push(`exam_type = ${body.exam_type}`);
  if (body.exam_date !== undefined) updates.push(`exam_date = ${body.exam_date}`);
  if (body.duration_minutes !== undefined) updates.push(`duration_minutes = ${body.duration_minutes}`);
  if (body.total_marks !== undefined) updates.push(`total_marks = ${body.total_marks}`);
  if (body.passing_marks !== undefined) updates.push(`passing_marks = ${body.passing_marks}`);
  if (body.academic_year !== undefined) updates.push(`academic_year = ${body.academic_year}`);
  if (body.instructions !== undefined) updates.push(`instructions = ${body.instructions}`);
  if (body.is_published !== undefined) updates.push(`is_published = ${body.is_published}`);

  if (updates.length === 0) {
    return { statusCode: 400, body: { error: "No fields to update" } };
  }

  updates.push(`updated_at = NOW()`);

  const result = await sql.query(`
    UPDATE examinations
    SET ${updates.join(", ")}
    WHERE id = ${id}
    RETURNING id, organization_id, created_by, name, institution, class_grade, subject,
              exam_type, exam_date, duration_minutes, total_marks, passing_marks,
              academic_year, instructions, question_paper_url, is_published,
              created_at, updated_at
  `);

  if (result.rows.length === 0) {
    return { statusCode: 404, body: { error: "Examination not found" } };
  }

  return {
    statusCode: 200,
    body: result.rows[0],
  };
});

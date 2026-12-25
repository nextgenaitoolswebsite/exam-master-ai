import { defineHandler } from "nitro";
import { getRouterParam } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const id = getRouterParam(event, "id");

  const exams = await sql`
    SELECT id, organization_id, created_by, name, institution, class_grade, subject,
           exam_type, exam_date, duration_minutes, total_marks, passing_marks,
           academic_year, instructions, question_paper_url, is_published,
           created_at, updated_at
    FROM examinations
    WHERE id = ${id}
    LIMIT 1
  `;

  if (exams.length === 0) {
    return { statusCode: 404, body: { error: "Examination not found" } };
  }

  return {
    statusCode: 200,
    body: exams[0],
  };
});

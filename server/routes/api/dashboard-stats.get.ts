import { defineHandler } from "nitro";
import { getQuery } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  // In a real app, would check authentication here
  const stats = await sql`
    SELECT 
      (SELECT COUNT(*) FROM examinations)::int as total_examinations,
      (SELECT COUNT(*) FROM students)::int as total_students,
      (SELECT COUNT(*) FROM answer_sheets WHERE status = 'uploaded')::int as pending_sheets,
      (SELECT COUNT(*) FROM answer_sheets WHERE status = 'approved')::int as completed_evaluations,
      (SELECT COUNT(*) FROM answer_sheets WHERE status = 'ai_grading')::int as pending_reviews
  `;

  return {
    statusCode: 200,
    body: stats.rows[0],
  };
});

import { defineHandler } from "nitro";
import { getRouterParam, getQuery } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const gradingJobId = getRouterParam(event, "id");
  const { page = 1, limit = 20 } = getQuery(event);

  // Verify grading job exists
  const job = await sql`SELECT id FROM evaluations WHERE id = ${gradingJobId} LIMIT 1`;
  if (job.length === 0) {
    return { statusCode: 404, body: { error: "Grading job not found" } };
  }

  const count = await sql`SELECT COUNT(*) as count FROM evaluations WHERE grading_job_id = ${gradingJobId}`;
  const total = count.rows[0].count || 0;

  const evaluations = await sql`
    SELECT id, answer_sheet_id, awarded_marks, confidence_score, status, teacher_comments, created_at
    FROM evaluations
    WHERE id = ${gradingJobId}
    ORDER BY created_at DESC
    LIMIT ${limit} OFFSET ${(page - 1) * limit}
  `;

  return {
    statusCode: 200,
    body: {
      data: evaluations.rows,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    },
  };
});

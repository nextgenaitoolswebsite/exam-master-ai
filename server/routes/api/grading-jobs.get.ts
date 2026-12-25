import { defineHandler } from "nitro";
import { getQuery } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  // In a real app, would check authentication
  const { page = 1, limit = 20, status } = getQuery(event);

  let query = sql`
    SELECT id, answer_sheet_id, awarded_marks, confidence_score, status, created_at
    FROM evaluations
  `;

  if (status) {
    query = sql`SELECT id, answer_sheet_id, awarded_marks, confidence_score, status, created_at
    FROM evaluations WHERE status = ${status}`;
  }

  const count = await sql`SELECT COUNT(*) as count FROM evaluations`;
  const total = count.rows[0].count;

  // Simple pagination - in production, use proper offset/limit
  const jobs = await sql`
    SELECT id, answer_sheet_id, awarded_marks, confidence_score, status, created_at
    FROM evaluations
    ORDER BY created_at DESC
    LIMIT ${limit} OFFSET ${(page - 1) * limit}
  `;

  return {
    statusCode: 200,
    body: {
      data: jobs.rows,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    },
  };
});

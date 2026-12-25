import { defineHandler } from "nitro";
import { getRouterParam } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const id = getRouterParam(event, "id");

  // Check if examination exists
  const exams = await sql`SELECT id FROM examinations WHERE id = ${id} LIMIT 1`;
  if (exams.length === 0) {
    return { statusCode: 404, body: { error: "Examination not found" } };
  }

  // Delete examination (cascade will handle related records)
  await sql`DELETE FROM examinations WHERE id = ${id}`;

  return {
    statusCode: 200,
    body: { message: "Examination deleted successfully" },
  };
});

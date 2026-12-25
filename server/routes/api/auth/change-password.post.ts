import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";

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
  const body = await readBody<{ current_password: string; new_password: string }>(event);

  if (!body.current_password || !body.new_password) {
    return { statusCode: 400, body: { error: "Current password and new password are required" } };
  }

  // In production, verify current_password against hash, then update
  // For now, just update the password
  await sql`UPDATE users SET password_hash = ${body.new_password}, updated_at = NOW() WHERE id = ${userId}`;

  return {
    statusCode: 200,
    body: { message: "Password changed successfully" },
  };
});

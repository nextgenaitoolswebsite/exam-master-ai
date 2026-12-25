import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";
import { createError } from "nitro/h3";

export default defineHandler(async (event) => {
  const body = await readBody<{ email: string }>(event);

  if (!body?.email) {
    throw createError({ statusCode: 400, statusMessage: "Email is required" });
  }

  // Check if user exists
  const users = await sql`
    SELECT id FROM users WHERE email = ${body.email} LIMIT 1
  `;

  // Don't reveal if email exists or not (security)
  return {
    message: "If an account exists, a reset link has been sent",
  };
});

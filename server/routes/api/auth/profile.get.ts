import { defineHandler } from "nitro";
import { getCookie } from "nitro/h3";
import { sql } from "../../utils/db";
import { createError } from "nitro/h3";

export default defineHandler(async (event) => {
  const token = getCookie(event, "exammaster_token");

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  // Extract user ID from token (format: token_<userId>_<timestamp>)
  const tokenParts = token.split("_");
  const userId = tokenParts[1];

  if (!userId) {
    throw createError({ statusCode: 401, statusMessage: "Invalid token" });
  }

  const users = await sql`
    SELECT id, email, name, role, avatar_url, language, theme, organization_id, is_email_verified, created_at, updated_at
    FROM users
    WHERE id = ${userId}
    LIMIT 1
  `;

  if (users.length === 0) {
    throw createError({ statusCode: 404, statusMessage: "User not found" });
  }

  return users[0];
});

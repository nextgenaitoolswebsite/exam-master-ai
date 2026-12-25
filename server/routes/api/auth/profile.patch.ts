import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { getCookie } from "nitro/h3";
import { sql } from "../../utils/db";
import { createError } from "nitro/h3";

export default defineHandler(async (event) => {
  const token = getCookie(event, "exammaster_token");

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  const tokenParts = token.split("_");
  const userId = tokenParts[1];

  if (!userId) {
    throw createError({ statusCode: 401, statusMessage: "Invalid token" });
  }

  const body = await readBody<{
    name?: string;
    email?: string;
    phone?: string;
    language?: string;
    theme?: string;
  }>(event);

  const users = await sql`
    UPDATE users
    SET
      name = COALESCE(${body.name || null}, name),
      email = COALESCE(${body.email || null}, email),
      phone = COALESCE(${body.phone || null}, phone),
      language = COALESCE(${body.language || null}, language),
      theme = COALESCE(${body.theme || null}, theme),
      updated_at = NOW()
    WHERE id = ${userId}
    RETURNING id, email, name, role, avatar_url, language, theme, organization_id, is_email_verified, created_at, updated_at
  `;

  if (users.length === 0) {
    throw createError({ statusCode: 404, statusMessage: "User not found" });
  }

  return users[0];
});

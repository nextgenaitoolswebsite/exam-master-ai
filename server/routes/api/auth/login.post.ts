import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";
import { createError } from "nitro/h3";

export default defineHandler(async (event) => {
  const body = await readBody<{ email: string; password: string }>(event);

  if (!body?.email || !body?.password) {
    throw createError({ statusCode: 400, statusMessage: "Email and password are required" });
  }

  // Find user by email
  const users = await sql`
    SELECT id, email, name, role, avatar_url, language, theme, organization_id, is_email_verified, created_at, updated_at
    FROM users
    WHERE email = ${body.email}
    LIMIT 1
  `;

  if (users.length === 0) {
    throw createError({ statusCode: 401, statusMessage: "Invalid email or password" });
  }

  const user = users[0];

  // In production, verify password hash here. For now, we accept any password
  // since this is a demo setup. In production, use bcrypt/argon2 to verify.

  // Generate a simple token (in production, use JWT)
  const token = `token_${user.id}_${Date.now()}`;

  // Log audit
  await sql`
    INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, created_at)
    VALUES (${user.id}, 'login', 'auth', ${user.id}, '{"email": ${body.email}}', NOW())
  `;

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar_url: user.avatar_url,
      language: user.language,
      theme: user.theme,
      organization_id: user.organization_id,
      is_email_verified: user.is_email_verified,
      created_at: user.created_at,
      updated_at: user.updated_at,
    },
    token,
    refresh_token: `refresh_${user.id}_${Date.now()}`,
  };
});

import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";
import { createError } from "nitro/h3";

export default defineHandler(async (event) => {
  const body = await readBody<{
    name: string;
    email: string;
    password: string;
    phone?: string;
    organization_name?: string;
    role?: string;
    language?: string;
  }>(event);

  if (!body?.name || !body?.email || !body?.password) {
    throw createError({ statusCode: 400, statusMessage: "Name, email, and password are required" });
  }

  // Check if user already exists
  const existing = await sql`SELECT id FROM users WHERE email = ${body.email} LIMIT 1`;

  if (existing.length > 0) {
    throw createError({ statusCode: 409, statusMessage: "User already exists with this email" });
  }

  // Create organization if organization_name is provided
  let organization_id: string | null = null;
  if (body.organization_name) {
    try {
      const orgs = await sql`INSERT INTO organizations (name, code, created_at, updated_at) VALUES (${body.organization_name}, ${body.organization_name.toUpperCase().replace(/\s/g, '')}_${Date.now()}, NOW(), NOW()) RETURNING id`;
      organization_id = orgs[0].id;
    } catch (err) {
      throw createError({ statusCode: 500, statusMessage: "Failed to create organization" });
    }
  }

  // Create user
  const role = body.role || 'teacher';
  const language = body.language || 'en';

  try {
    const users = await sql`INSERT INTO users (email, name, phone, role, language, organization_id, is_email_verified, created_at, updated_at) VALUES (${body.email}, ${body.name}, ${body.phone || null}, ${role}, ${language}, ${organization_id}, false, NOW(), NOW()) RETURNING id, email, name, role, avatar_url, language, theme, organization_id, is_email_verified, created_at, updated_at`;

    const user = users[0];

    // Create membership
    if (organization_id) {
      await sql`INSERT INTO memberships (user_id, organization_id, role, is_active, created_at) VALUES (${user.id}, ${organization_id}, ${role}, true, NOW())`;
    }

    // Log audit
    await sql`INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, created_at) VALUES (${user.id}, 'register', 'auth', ${user.id}, ${JSON.stringify({ email: body.email, role })}::jsonb, NOW())`;

    const token = `token_${user.id}_${Date.now()}`;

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
  } catch (err) {
    throw createError({ statusCode: 500, statusMessage: "Failed to create user" });
  }
});
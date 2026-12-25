import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../utils/db";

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
  const body = await readBody<{
    student_id: string;
    name: string;
    father_name?: string;
    mother_name?: string;
    class_grade: string;
    section?: string;
    roll_number: string;
    email?: string;
    phone?: string;
  }>(event);

  if (!body.student_id || !body.name || !body.class_grade || !body.roll_number) {
    return { statusCode: 400, body: { error: "Missing required fields" } };
  }

  // Get user's organization
  const users = await sql`SELECT organization_id FROM users WHERE id = ${userId} LIMIT 1`;
  if (users.length === 0) {
    return { statusCode: 404, body: { error: "User not found" } };
  }

  const organizationId = users[0].organization_id;

  const result = await sql`
    INSERT INTO students (
      organization_id, student_id, name, father_name, mother_name,
      class_grade, section, roll_number, email, phone
    )
    VALUES (
      ${organizationId}, ${body.student_id}, ${body.name},
      ${body.father_name || null}, ${body.mother_name || null},
      ${body.class_grade}, ${body.section || null}, ${body.roll_number},
      ${body.email || null}, ${body.phone || null}
    )
    RETURNING id, organization_id, student_id, name, father_name, mother_name,
              class_grade, section, roll_number, email, phone, photo_url,
              created_at, updated_at
  `;

  return {
    statusCode: 201,
    body: result.rows[0],
  };
});

import { defineHandler } from "nitro";
import { getQuery } from "nitro/h3";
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
  const query = getQuery(event);
  const page = parseInt(query.page as string) || 1;
  const limit = parseInt(query.limit as string) || 50;
  const search = (query.search as string) || "";
  const offset = (page - 1) * limit;

  // Get user's organization
  const users = await sql`SELECT organization_id, role FROM users WHERE id = ${userId} LIMIT 1`;
  if (users.length === 0) {
    return { statusCode: 404, body: { error: "User not found" } };
  }

  const userOrg = users[0].organization_id;
  const userRole = users[0].role;

  let whereClause = "";
  const params: any[] = [];

  if (userRole === "super_admin") {
    if (search) {
      whereClause = `WHERE name ILIKE $${params.length + 1}`;
      params.push(`%${search}%`);
    }
  } else {
    if (!userOrg) {
      return { statusCode: 200, body: { data: [], total: 0, page, limit, total_pages: 0 } };
    }
    params.push(userOrg);
    whereClause = `WHERE organization_id = $${params.length}`;
    if (search) {
      params.push(`%${search}%`);
      whereClause += ` AND name ILIKE $${params.length}`;
    }
  }

  const countResult = await sql.query(`SELECT COUNT(*) FROM students ${whereClause}`, params);
  const total = parseInt(countResult.rows[0].count);

  const studentParams = [...params, limit, offset];
  const students = await sql.query(`
    SELECT id, organization_id, student_id, name, father_name, mother_name,
           class_grade, section, roll_number, email, phone, photo_url,
           created_at, updated_at
    FROM students
    ${whereClause}
    ORDER BY created_at DESC
    LIMIT $${studentParams.length - 1} OFFSET $${studentParams.length}
  `, studentParams);

  return {
    statusCode: 200,
    body: {
      data: students.rows,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    },
  };
});

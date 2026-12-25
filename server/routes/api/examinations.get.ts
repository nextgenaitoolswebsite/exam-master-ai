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
  const subject = (query.subject as string) || "";
  const status = (query.status as string) || "";
  const offset = (page - 1) * limit;

  // Get user's organization
  const users = await sql`SELECT organization_id, role FROM users WHERE id = ${userId} LIMIT 1`;
  if (users.length === 0) {
    return { statusCode: 404, body: { error: "User not found" } };
  }

  const userOrg = users[0].organization_id;
  const userRole = users[0].role;

  // Build where clause based on role and organization
  let whereClause = "";
  const params: any[] = [];

  if (userRole === "super_admin") {
    // Super admin sees all
    if (search) {
      whereClause = `WHERE name ILIKE $${params.length + 1}`;
      params.push(`%${search}%`);
    }
    if (subject) {
      const cond = whereClause ? " AND " : " WHERE ";
      whereClause += `${cond}subject = $${params.length + 1}`;
      params.push(subject);
    }
  } else {
    // Other roles see only their organization's exams
    if (!userOrg) {
      return { statusCode: 200, body: { data: [], total: 0, page, limit, total_pages: 0 } };
    }
    params.push(userOrg);
    whereClause = `WHERE organization_id = $${params.length}`;
    if (search) {
      params.push(`%${search}%`);
      whereClause += ` AND name ILIKE $${params.length}`;
    }
    if (subject) {
      params.push(subject);
      whereClause += ` AND subject = $${params.length}`;
    }
  }

  // Count total
  const countResult = await sql.query(`SELECT COUNT(*) FROM examinations ${whereClause}`, params);
  const total = parseInt(countResult.rows[0].count);

  // Fetch examinations
  const examParams = [...params, limit, offset];
  const exams = await sql.query(`
    SELECT id, organization_id, created_by, name, institution, class_grade, subject,
           exam_type, exam_date, duration_minutes, total_marks, passing_marks,
           academic_year, instructions, question_paper_url, is_published,
           created_at, updated_at
    FROM examinations
    ${whereClause}
    ORDER BY created_at DESC
    LIMIT $${examParams.length - 1} OFFSET $${examParams.length}
  `, examParams);

  return {
    statusCode: 200,
    body: {
      data: exams.rows,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    },
  };
});

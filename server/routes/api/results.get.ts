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

  // Get user's organization and role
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
      whereClause = `WHERE s.name ILIKE $${params.length + 1}`;
      params.push(`%${search}%`);
    }
  } else {
    if (!userOrg) {
      return { statusCode: 200, body: { data: [], total: 0, page, limit, total_pages: 0 } };
    }
    params.push(userOrg);
    whereClause = `WHERE s.organization_id = $${params.length}`;
    if (search) {
      params.push(`%${search}%`);
      whereClause += ` AND s.name ILIKE $${params.length}`;
    }
  }

  const countResult = await sql.query(`
    SELECT COUNT(*) FROM final_results fr
    JOIN students s ON fr.student_id = s.id
    ${whereClause}
  `, params);
  const total = parseInt(countResult.rows[0].count);

  const resultParams = [...params, limit, offset];
  const results = await sql.query(`
    SELECT fr.id, fr.answer_sheet_id, fr.student_id, fr.examination_id,
           fr.total_marks, fr.marks_obtained, fr.percentage, fr.grade,
           fr.gpa, fr.pass_fail, fr.rank, fr.is_approved, fr.approved_by,
           fr.approved_at, fr.created_at, fr.updated_at,
           s.name as student_name, s.student_id as roll_number,
           e.name as examination_name, e.subject
    FROM final_results fr
    JOIN students s ON fr.student_id = s.id
    JOIN examinations e ON fr.examination_id = e.id
    ${whereClause}
    ORDER BY fr.created_at DESC
    LIMIT $${resultParams.length - 1} OFFSET $${resultParams.length}
  `, resultParams);

  return {
    statusCode: 200,
    body: {
      data: results.rows,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    },
  };
});

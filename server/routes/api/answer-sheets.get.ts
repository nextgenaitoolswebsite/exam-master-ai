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
  const examination_id = (query.examination_id as string) || "";
  const student_id = (query.student_id as string) || "";
  const status = (query.status as string) || "";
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

  if (examination_id) {
    params.push(examination_id);
    whereClause += whereClause ? ` AND asheet.examination_id = $${params.length}` : `WHERE asheet.examination_id = $${params.length}`;
  }
  if (student_id) {
    params.push(student_id);
    whereClause += whereClause ? ` AND asheet.student_id = $${params.length}` : `WHERE asheet.student_id = $${params.length}`;
  }
  if (status) {
    params.push(status);
    whereClause += whereClause ? ` AND asheet.status = $${params.length}` : `WHERE asheet.status = $${params.length}`;
  }

  const countResult = await sql.query(`
    SELECT COUNT(*) FROM answer_sheets asheet
    JOIN students s ON asheet.student_id = s.id
    ${whereClause}
  `, params);
  const total = parseInt(countResult.rows[0].count);

  const sheetParams = [...params, limit, offset];
  const sheets = await sql.query(`
    SELECT asheet.id, asheet.examination_id, asheet.student_id, asheet.uploaded_by,
           asheet.status, asheet.total_pages, asheet.ocr_confidence_score,
           asheet.ai_confidence_score, asheet.total_marks_obtained, asheet.percentage,
           asheet.grade, asheet.gpa, asheet.pass_fail, asheet.teacher_reviewed_by,
           asheet.teacher_reviewed_at, asheet.approved_by, asheet.approved_at,
           asheet.created_at, asheet.updated_at,
           s.name as student_name, s.student_id as roll_number, s.roll_number as student_roll,
           e.name as examination_name, e.subject, e.total_marks as exam_total_marks
    FROM answer_sheets asheet
    JOIN students s ON asheet.student_id = s.id
    JOIN examinations e ON asheet.examination_id = e.id
    ${whereClause}
    ORDER BY asheet.created_at DESC
    LIMIT $${sheetParams.length - 1} OFFSET $${sheetParams.length}
  `, sheetParams);

  return {
    statusCode: 200,
    body: {
      data: sheets.rows,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    },
  };
});

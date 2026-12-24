import { defineHandler } from "nitro";
import { createError, getQuery, getRequestURL } from "nitro/h3";
import { sql } from "../../utils/db";
import { examInput, questionInput, studentInput } from "../../utils/record-input";
import { found, requireWorkspace, uuid, validated } from "../../utils/workspace";

export default defineHandler(async (event) => {
  const method = event.method;
  const [resource, id, related, extra] = getRequestURL(event).pathname.slice("/api/".length).split("/");
  if (extra || !["examinations", "questions", "students", "dashboard"].includes(resource)) {
    throw createError({ statusCode: 404, message: "This service is not available yet." });
  }
  const { org, user } = await requireWorkspace(event, method !== "GET");
  const query = getQuery(event);
  const search = typeof query.search === "string" ? query.search.trim().slice(0, 200) : "";
  const limit = Math.max(1, Math.min(100, Math.trunc(Number(query.limit) || 25)));
  const page = Math.max(1, Math.min(100000, Math.trunc(Number(query.page) || 1)));
  const offset = (page - 1) * limit;
  const wrap = (data: Record<string, unknown>[], total: number) => ({ data, total, page, limit, total_pages: Math.ceil(total / limit) });

  try {
    if (resource === "examinations") {
      if (method === "GET" && !id) {
        const [[count], rows] = await sql.transaction([
          sql`SELECT count(*)::int AS total FROM exam_examinations WHERE organization_id = ${org.id} AND (strpos(lower(name),lower(${search})) > 0 OR strpos(lower(subject),lower(${search})) > 0)`,
          sql`SELECT *, total_marks::float AS total_marks, passing_marks::float AS passing_marks FROM exam_examinations WHERE organization_id = ${org.id} AND (strpos(lower(name),lower(${search})) > 0 OR strpos(lower(subject),lower(${search})) > 0) ORDER BY created_at DESC, id LIMIT ${limit} OFFSET ${offset}`,
        ]);
        return wrap(rows, count.total);
      }
      if (method === "GET" && id && related === "questions") {
        const [exam] = await sql`SELECT id FROM exam_examinations WHERE id = ${uuid(id)} AND organization_id = ${org.id}`;
        found(exam);
        return sql`SELECT q.*, q.max_marks::float AS max_marks FROM exam_questions q JOIN exam_examinations e ON e.id = q.examination_id WHERE q.examination_id = ${id} AND e.organization_id = ${org.id} ORDER BY q.question_number`;
      }
      if (method === "GET" && id && !related) {
        const [exam] = await sql`SELECT *, total_marks::float AS total_marks, passing_marks::float AS passing_marks FROM exam_examinations WHERE id = ${uuid(id)} AND organization_id = ${org.id}`;
        return found(exam);
      }
      if ((method === "POST" && !id) || (method === "PATCH" && id && !related)) {
        const e = await validated(event, examInput);
        const [row] = id
          ? await sql`UPDATE exam_examinations SET name=${e.name}, institution=${e.institution}, class_grade=${e.class_grade}, subject=${e.subject}, exam_type=${e.exam_type}, exam_date=${e.exam_date}, duration_minutes=${e.duration_minutes}, total_marks=${e.total_marks}, passing_marks=${e.passing_marks}, academic_year=${e.academic_year}, instructions=${e.instructions}, updated_at=now() WHERE id=${uuid(id)} AND organization_id=${org.id} RETURNING *`
          : await sql`INSERT INTO exam_examinations(organization_id,created_by,name,institution,class_grade,subject,exam_type,exam_date,duration_minutes,total_marks,passing_marks,academic_year,instructions) VALUES (${org.id},${user.id},${e.name},${e.institution},${e.class_grade},${e.subject},${e.exam_type},${e.exam_date},${e.duration_minutes},${e.total_marks},${e.passing_marks},${e.academic_year},${e.instructions}) RETURNING *`;
        return found(row);
      }
      if (method === "DELETE" && id && !related) {
        found((await sql`DELETE FROM exam_examinations WHERE id=${uuid(id)} AND organization_id=${org.id} RETURNING id`)[0]);
        return { message: "Examination deleted" };
      }
    }
    if (resource === "questions" && !related) {
      if ((method === "POST" && !id) || (method === "PATCH" && id)) {
        const q = await validated(event, questionInput);
        const [row] = id
          ? await sql`UPDATE exam_questions q SET question_number=${q.question_number}, question_text=${q.question_text}, question_type=${q.question_type}, max_marks=${q.max_marks}, correct_answer=${q.correct_answer}, subquestions=${JSON.stringify(q.subquestions)}::jsonb, updated_at=now() FROM exam_examinations e WHERE q.id=${uuid(id)} AND q.examination_id=e.id AND e.id=${q.examination_id} AND e.organization_id=${org.id} RETURNING q.*`
          : await sql`INSERT INTO exam_questions(examination_id,question_number,question_text,question_type,max_marks,correct_answer,subquestions) SELECT id,${q.question_number},${q.question_text},${q.question_type},${q.max_marks},${q.correct_answer},${JSON.stringify(q.subquestions)}::jsonb FROM exam_examinations WHERE id=${q.examination_id} AND organization_id=${org.id} RETURNING *`;
        return found(row);
      }
      if (method === "DELETE" && id) {
        found((await sql`DELETE FROM exam_questions q USING exam_examinations e WHERE q.id=${uuid(id)} AND q.examination_id=e.id AND e.organization_id=${org.id} RETURNING q.id`)[0]);
        return { message: "Question deleted" };
      }
    }
    if (resource === "students" && !related) {
      if (method === "GET" && !id) {
        const [[count], rows] = await sql.transaction([
          sql`SELECT count(*)::int AS total FROM exam_students WHERE organization_id=${org.id} AND (strpos(lower(name),lower(${search})) > 0 OR strpos(lower(roll_number),lower(${search})) > 0)`,
          sql`SELECT *, roll_number AS student_id FROM exam_students WHERE organization_id=${org.id} AND (strpos(lower(name),lower(${search})) > 0 OR strpos(lower(roll_number),lower(${search})) > 0) ORDER BY name, id LIMIT ${limit} OFFSET ${offset}`,
        ]);
        return wrap(rows, count.total);
      }
      if ((method === "POST" && !id) || (method === "PATCH" && id)) {
        const s = await validated(event, studentInput);
        const [row] = id
          ? await sql`UPDATE exam_students SET name=${s.name}, class_grade=${s.class_grade}, roll_number=${s.roll_number}, section=${s.section}, updated_at=now() WHERE id=${uuid(id)} AND organization_id=${org.id} RETURNING *, roll_number AS student_id`
          : await sql`INSERT INTO exam_students(organization_id,name,class_grade,roll_number,section) VALUES (${org.id},${s.name},${s.class_grade},${s.roll_number},${s.section}) RETURNING *, roll_number AS student_id`;
        return found(row);
      }
      if (method === "DELETE" && id) {
        found((await sql`DELETE FROM exam_students WHERE id=${uuid(id)} AND organization_id=${org.id} RETURNING id`)[0]);
        return { message: "Student deleted" };
      }
    }
    if (resource === "dashboard" && id === "stats" && !related && method === "GET") {
      const [[exams], [students], groups, recent] = await sql.transaction([
        sql`SELECT count(*)::int AS total FROM exam_examinations WHERE organization_id=${org.id}`,
        sql`SELECT count(DISTINCT student_id)::int AS total FROM exam_answer_sheets WHERE organization_id=${org.id} AND status='approved'`,
        sql`SELECT status, count(*)::int AS total FROM exam_answer_sheets WHERE organization_id=${org.id} GROUP BY status`,
        sql`SELECT *, total_marks::float AS total_marks, passing_marks::float AS passing_marks FROM exam_examinations WHERE organization_id=${org.id} ORDER BY created_at DESC LIMIT 5`,
      ]);
      const count = (...statuses: string[]) => groups.reduce((sum, group) => sum + (statuses.includes(group.status) ? group.total : 0), 0);
      return {
        total_examinations: exams.total, total_students: students.total,
        pending_sheets: count("uploaded", "ocr_processing", "ocr_review", "ready_for_grading", "ai_grading"),
        completed_evaluations: count("approved"), pending_reviews: count("provisional_result", "needs_teacher_review"),
        recent_examinations: recent, recent_activities: [],
        evaluation_progress: [
          { label: "Uploaded", value: count("uploaded") }, { label: "OCR Processing", value: count("ocr_processing", "ocr_review") },
          { label: "AI Grading", value: count("ready_for_grading", "ai_grading") }, { label: "Teacher Review", value: count("provisional_result", "needs_teacher_review") },
          { label: "Approved", value: count("approved") },
        ],
      };
    }
  } catch (failure) {
    const code = (failure as { code?: string }).code;
    if (code === "23505") throw createError({ statusCode: 409, message: "A record with those details already exists" });
    if (code === "23503") throw createError({ statusCode: 409, message: "This record is linked to another record and cannot be deleted" });
    throw failure;
  }
  throw createError({ statusCode: 404, message: "Endpoint not found" });
});

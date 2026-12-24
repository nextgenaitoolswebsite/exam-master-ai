import { defineHandler } from 'nitro';
import { assertBodySize, getQuery, getRequestURL, readBody } from 'nitro/h3';
import { z } from 'zod';
import { sql } from '../../utils/db';
import type { Identity } from '../../utils/session';
import { allow, editors, examination, fail, one, parse, question, student, text, uid, uploaders, orgAdmins } from '../../utils/exam-input';
import { privatePage, uploadSheet } from '../../utils/sheets';
import { actOnReview, reviewState, workspaceActivity } from '../../utils/reviews';

export default defineHandler(async event => {
  const identity = event.context.identity as Identity;
  if (!identity) fail(401, 'Sign in to continue');
  const parts = getRequestURL(event).pathname.slice('/api/'.length).split('/');
  const [resource, id, action] = parts;
  if (parts.length > 3) fail(404, 'Route not found');
  const method = event.method;
  const get = method === 'GET';
  const post = method === 'POST';
  const patch = method === 'PATCH';
  const remove = method === 'DELETE';
  const json = async () => { assertBodySize(event, 192 * 1024); return readBody(event); };
  const [member] = await sql`SELECT m.organization_id, m.role, o.name AS organization_name FROM exam_memberships m JOIN exam_organizations o ON o.id=m.organization_id WHERE user_id=${identity.id}`;
  const profile = () => ({ id: identity.id, name: identity.name, email: identity.email, organization_id: member?.organization_id, role: member?.role ?? 'teacher', avatar_url: identity.image, is_email_verified: identity.emailVerified, created_at: identity.createdAt, updated_at: identity.updatedAt, language: 'en', theme: 'system' });
  try {
    if (resource === 'me' && !id && get) return profile();
    if (resource === 'workspace' && !id && post) {
      if (member) fail(409, 'You already belong to an organization');
      const { name } = parse(z.object({ name: text(160) }), await json());
      return one(await sql`WITH org AS (INSERT INTO exam_organizations (name) VALUES (${name}) RETURNING id) INSERT INTO exam_memberships (user_id,organization_id,role) SELECT ${identity.id},id,'org_admin' FROM org RETURNING organization_id`);
    }
    if (!member) return fail(403, 'Set up your workspace first');
    const org: string = member.organization_id;
    const role = { organization_id: org, role: String(member.role) };
    const q = getQuery(event);
    const paging = parse(z.object({ page: z.coerce.number().int().min(1).max(100000).default(1), limit: z.coerce.number().int().min(1).max(100).default(25), search: z.string().trim().max(160).default('') }), q);
    const offset = (paging.page - 1) * paging.limit;
    const search = `%${paging.search}%`;
    const paginated = (data: Record<string, unknown>[], total: number) => ({ data, total, page: paging.page, limit: paging.limit, total_pages: Math.ceil(total / paging.limit) });
    if (resource === 'examinations') {
      if (!id && get) {
        const [rows, counts] = await sql.transaction([
          sql`SELECT *,total_marks::float8,passing_marks::float8 FROM exam_examinations WHERE organization_id=${org} AND (name ILIKE ${search} OR subject ILIKE ${search}) ORDER BY created_at DESC,id LIMIT ${paging.limit} OFFSET ${offset}`,
          sql`SELECT count(*)::int AS n FROM exam_examinations WHERE organization_id=${org} AND (name ILIKE ${search} OR subject ILIKE ${search})`
        ]);
        return paginated(rows, counts[0].n);
      }
      if (id && get) {
        const exam = one(await sql`SELECT *,total_marks::float8,passing_marks::float8 FROM exam_examinations WHERE id=${parse(uid,id)} AND organization_id=${org}`);
        if (!action) return exam;
        if (action === 'questions') return sql`SELECT *,max_marks::float8 FROM exam_questions WHERE examination_id=${exam.id} ORDER BY question_number`;
      }
      if (!action && ((!id && post) || (id && patch))) {
        allow(role, editors);
        const x = parse(examination, await json());
        if (post) return one(await sql`INSERT INTO exam_examinations (organization_id,created_by,name,institution,class_grade,subject,exam_type,exam_date,duration_minutes,total_marks,passing_marks,academic_year,instructions) VALUES (${org},${identity.id},${x.name},${x.institution},${x.class_grade},${x.subject},${x.exam_type},${x.exam_date},${x.duration_minutes},${x.total_marks},${x.passing_marks},${x.academic_year},${x.instructions}) RETURNING *,total_marks::float8,passing_marks::float8`);
        const rows = await sql`UPDATE exam_examinations e SET name=${x.name}, institution=${x.institution}, class_grade=${x.class_grade},subject=${x.subject},exam_type=${x.exam_type}, exam_date=${x.exam_date},duration_minutes=${x.duration_minutes},total_marks=${x.total_marks},passing_marks=${x.passing_marks},academic_year=${x.academic_year},instructions=${x.instructions},updated_at=now() WHERE id=${parse(uid,id)} AND organization_id=${org} AND NOT EXISTS (SELECT 1 FROM exam_answer_sheets s WHERE s.examination_id=e.id AND s.status='approved') RETURNING *,total_marks::float8,passing_marks::float8`;
        return rows[0] ?? fail(409, 'Examination is unavailable or has approved results');
      }
      if (id && !action && remove) {
        allow(role, editors);
        one(await sql`DELETE FROM exam_examinations WHERE id=${parse(uid,id)} AND organization_id=${org} RETURNING id`);
        return { message: 'Examination deleted' };
      }
    }
    if (resource === 'questions' && !action && ((!id && post) || (id && (patch || remove)))) {
      allow(role, editors);
      if (remove) {
        one(await sql`DELETE FROM exam_questions q USING exam_examinations e WHERE q.id=${parse(uid,id)} AND e.id=q.examination_id AND e.organization_id=${org} AND NOT EXISTS (SELECT 1 FROM exam_answer_sheets s WHERE s.examination_id=e.id AND s.status='approved') RETURNING q.id`);
        return { message: 'Question deleted' };
      }
      const x = parse(question, await json());
      const parent = one(await sql`SELECT e.id FROM exam_examinations e WHERE e.id=${x.examination_id} AND e.organization_id=${org} AND NOT EXISTS (SELECT 1 FROM exam_answer_sheets s WHERE s.examination_id=e.id AND s.status='approved')`);
      if (post) return one(await sql`INSERT INTO exam_questions (examination_id,question_number,question_text,question_type,max_marks,correct_answer,marking_rubric,alternatives,partial_marking_rules,subquestions) VALUES (${parent.id},${x.question_number},${x.question_text},${x.question_type},${x.max_marks},${x.correct_answer},${x.marking_rubric},${x.alternatives},${x.partial_marking_rules},${JSON.stringify(x.subquestions)}::jsonb) RETURNING *,max_marks::float8`);
      return one(await sql`UPDATE exam_questions SET question_number=${x.question_number},question_text=${x.question_text},question_type=${x.question_type},max_marks=${x.max_marks},correct_answer=${x.correct_answer},marking_rubric=${x.marking_rubric},alternatives=${x.alternatives},partial_marking_rules=${x.partial_marking_rules},subquestions=${JSON.stringify(x.subquestions)}::jsonb,updated_at=now() WHERE id=${parse(uid,id)} AND examination_id=${parent.id} RETURNING *,max_marks::float8`);
    }
    if (resource === 'students' && !action) {
      if (!id && get) {
        const [rows, counts] = await sql.transaction([
          sql`SELECT *,roll_number AS student_id FROM exam_students WHERE organization_id=${org} AND (name ILIKE ${search} OR roll_number ILIKE ${search}) ORDER BY name,id LIMIT ${paging.limit} OFFSET ${offset}`,
          sql`SELECT count(*)::int AS n FROM exam_students WHERE organization_id=${org} AND (name ILIKE ${search} OR roll_number ILIKE ${search})`
        ]);
        return paginated(rows, counts[0].n);
      }
      if ((!id && post) || (id && patch)) {
        allow(role, editors);
        const x = parse(student, await json());
        if (post) return one(await sql`INSERT INTO exam_students (organization_id,name,roll_number,class_grade,section) VALUES (${org},${x.name},${x.roll_number},${x.class_grade},${x.section}) RETURNING *,roll_number AS student_id`);
        return one(await sql`UPDATE exam_students SET name=${x.name},roll_number=${x.roll_number},class_grade=${x.class_grade},section=${x.section},updated_at=now() WHERE id=${parse(uid,id)} AND organization_id=${org} RETURNING *,roll_number AS student_id`);
      }
      if (id && remove) {
        allow(role, editors);
        one(await sql`DELETE FROM exam_students WHERE id=${parse(uid,id)} AND organization_id=${org} RETURNING id`);
        return { message: 'Student deleted' };
      }
    }
    if (resource === 'answer-sheets') {
      if (id === 'upload' && !action && post) {
        allow(role, uploaders);
        return await uploadSheet(event, org, identity.id);
      }
      if (!id && get) {
        const filters = parse(z.object({examination_id: uid.optional(), student_id: uid.optional(), status: z.string().max(40).optional()}), q);
        const [rows, counts] = await sql.transaction([
          sql`SELECT s.*, e.name AS exam_name, st.name AS student_name, (SELECT count(*)::int FROM exam_answer_sheet_pages p WHERE p.answer_sheet_id=s.id) AS total_pages FROM exam_answer_sheets s JOIN exam_examinations e ON s.examination_id=e.id JOIN exam_students st ON s.student_id=st.id WHERE s.organization_id=${org} AND (${filters.examination_id ?? null}::uuid IS NULL OR s.examination_id=${filters.examination_id ?? null}) AND (${filters.student_id ?? null}::uuid IS NULL OR s.student_id=${filters.student_id ?? null}) AND (${filters.status ?? null}::text IS NULL OR s.status=${filters.status ?? null}) AND (e.name ILIKE ${search} OR st.name ILIKE ${search}) ORDER BY s.created_at DESC,s.id LIMIT ${paging.limit} OFFSET ${offset}`,
          sql`SELECT count(*)::int AS n FROM exam_answer_sheets s JOIN exam_examinations e ON s.examination_id=e.id JOIN exam_students st ON s.student_id=st.id WHERE s.organization_id=${org} AND (${filters.examination_id ?? null}::uuid IS NULL OR s.examination_id=${filters.examination_id ?? null}) AND (${filters.student_id ?? null}::uuid IS NULL OR s.student_id=${filters.student_id ?? null}) AND (${filters.status ?? null}::text IS NULL OR s.status=${filters.status ?? null}) AND (e.name ILIKE ${search} OR st.name ILIKE ${search})`
        ]);
        return paginated(rows, counts[0].n);
      }
      if (id && get && !action) {
        const sheet = one(await sql`SELECT s.*, e.name AS exam_name, st.name AS student_name FROM exam_answer_sheets s JOIN exam_examinations e ON e.id=s.examination_id JOIN exam_students st ON st.id=s.student_id WHERE s.id=${parse(uid,id)} AND s.organization_id=${org}`);
        const pages = await sql`SELECT id,page_number,media_type FROM exam_answer_sheet_pages WHERE answer_sheet_id=${sheet.id} ORDER BY page_number`;
        return { ...sheet, total_pages: pages.length, pages: pages.map(p => ({ ...p, url: `/api/sheet-files/${p.id}` })) };
      }
    }
    if (resource === 'sheet-files' && id && !action && get) return await privatePage(org, parse(uid,id));
    if (resource === 'sheet-reviews' && id) {
      const sheetId = parse(uid,id);
      if (!action && get) return await reviewState(role, sheetId);
      if (action && post) return await actOnReview(role, identity.id, sheetId, action, await json());
    }
    if (resource === 'activity' && !id && get) return await workspaceActivity(org, 50);
    if (resource === 'dashboard' && id === 'stats' && !action && get) {
      const [exams, latest, statuses, evaluated] = await sql.transaction([
        sql`SELECT count(*)::int AS n FROM exam_examinations WHERE organization_id=${org}`,
        sql`SELECT *,total_marks::float8,passing_marks::float8 FROM exam_examinations WHERE organization_id=${org} ORDER BY created_at DESC LIMIT 5`,
        sql`SELECT status,count(*)::int AS n FROM exam_answer_sheets WHERE organization_id=${org} GROUP BY status`,
        sql`SELECT count(DISTINCT student_id)::int AS n FROM exam_answer_sheets WHERE organization_id=${org} AND status='approved'`
      ]);
      const count = (status: string) => statuses.find(row => row.status === status)?.n ?? 0;
      const review = count('ocr_review') + count('needs_teacher_review') + count('provisional_result');
      return { total_examinations: exams[0].n, total_students: evaluated[0].n, pending_sheets: statuses.filter(row => !['approved','rejected'].includes(row.status)).reduce((n,row) => n + row.n, 0), completed_evaluations: count('approved'), pending_reviews: review, recent_examinations: latest, recent_activities: await workspaceActivity(org, 4), evaluation_progress: [ { label: 'Uploaded', value: count('uploaded') }, { label: 'OCR processing', value: count('ocr_processing') }, { label: 'AI grading', value: count('ai_grading') }, { label: 'Teacher review', value: review }, { label: 'Approved', value: count('approved') } ] };
    }
    if (resource === 'ai-provider-settings' && !action) {
      allow(role, orgAdmins);
      if (!id && get) {
        const rows = await sql`SELECT id,provider,api_endpoint,model_name,is_active,created_at,updated_at FROM exam_ai_provider_settings WHERE organization_id=${org} ORDER BY created_at DESC`;
        return rows;
      }
      if (!id && post) {
        const body = parse(z.object({ provider: z.enum(['openai','anthropic','google','azure','custom']), api_endpoint: z.string().url().optional().nullable(), model_name: text(120), is_active: z.boolean().default(true) }), await json());
        return one(await sql`INSERT INTO exam_ai_provider_settings (organization_id,provider,api_endpoint,model_name,is_active) VALUES (${org},${body.provider},${body.api_endpoint ?? null},${body.model_name},${body.is_active}) RETURNING *`);
      }
      if (id && patch) {
        const body = parse(z.object({ provider: z.enum(['openai','anthropic','google','azure','custom']).optional(), api_endpoint: z.string().url().optional().nullable(), model_name: text(120).optional(), is_active: z.boolean().optional() }), await json());
        return one(await sql`UPDATE exam_ai_provider_settings SET provider=COALESCE(${body.provider ?? null},provider), api_endpoint=COALESCE(${body.api_endpoint ?? null},api_endpoint), model_name=COALESCE(${body.model_name ?? null},model_name), is_active=COALESCE(${body.is_active ?? null},is_active), updated_at=now() WHERE id=${parse(uid,id)} AND organization_id=${org} RETURNING *`);
      }
    }
    if (resource === 'grading-preferences' && !action) {
      allow(role, orgAdmins);
      if (!id && get) {
        const rows = await sql`SELECT id,grading_system,passing_percentage,grade_scale,created_at,updated_at FROM exam_grading_preferences WHERE organization_id=${org} ORDER BY created_at DESC`;
        return rows;
      }
      if (!id && post) {
        const body = parse(z.object({ grading_system: z.enum(['percentage','gpa','grade_points','custom']), passing_percentage: z.number().min(0).max(100), grade_scale: z.string().max(1000).optional().nullable() }), await json());
        return one(await sql`INSERT INTO exam_grading_preferences (organization_id,grading_system,passing_percentage,grade_scale) VALUES (${org},${body.grading_system},${body.passing_percentage},${body.grade_scale ?? null}) RETURNING *`);
      }
      if (id && patch) {
        const body = parse(z.object({ grading_system: z.enum(['percentage','gpa','grade_points','custom']).optional(), passing_percentage: z.number().min(0).max(100).optional(), grade_scale: z.string().max(1000).optional().nullable() }), await json());
        return one(await sql`UPDATE exam_grading_preferences SET grading_system=COALESCE(${body.grading_system ?? null},grading_system), passing_percentage=COALESCE(${body.passing_percentage ?? null},passing_percentage), grade_scale=COALESCE(${body.grade_scale ?? null},grade_scale), updated_at=now() WHERE id=${parse(uid,id)} AND organization_id=${org} RETURNING *`);
      }
    }
    if (resource === 'usage-records' && !id && get) {
      allow(role, orgAdmins);
      const rows = await sql`SELECT id,feature,count,date FROM exam_usage_records WHERE organization_id=${org} ORDER BY date DESC LIMIT 100`;
      return rows;
    }
    return fail(404, 'Route not found');
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === '23505') return fail(409, 'A record with these details already exists');
    if (code === '23503') return fail(409, 'This record is still linked to an answer sheet');
    throw error;
  }
});

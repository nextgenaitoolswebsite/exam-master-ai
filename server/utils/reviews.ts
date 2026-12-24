import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { sql } from './db';
import { allow, fail, marks, one, parse, reviewers, uid, uploaders, type Membership } from './exam-input';
import { readHandwriting, suggestGrade } from './providers';
import { suggestMappings, type OCRPage } from './segmentation';

const version = z.number().int().min(0);
const transcript = z.string().max(14000);
const markTotal = (values: number[]) => values.reduce((n,v) => n + Math.round(v * 100), 0) / 100;
const workRoles = [...new Set([...uploaders,...reviewers])];
type ReviewState = { version: number; page_ocr: OCRPage[]; question_answers: Record<string,string>; provisional: Record<string,Awaited<ReturnType<typeof suggestGrade>>>; final_result: unknown; last_error: string | null; working: boolean };

async function sheetContext(org: string, id: string) {
  return one(await sql`SELECT s.id,s.status,s.examination_id,e.subject,e.class_grade,e.instructions,e.total_marks::float8,e.passing_marks::float8 FROM exam_answer_sheets s JOIN exam_examinations e ON e.id=s.examination_id WHERE s.organization_id=${org} AND s.id=${id}`);
}
async function readState(id: string): Promise<ReviewState> {
  const [row] = await sql`SELECT version,page_ocr,question_answers,provisional,final_result,last_error,coalesce(operation_expires_at > now(),false) AS working FROM exam_sheet_reviews WHERE answer_sheet_id=${id}`;
  return row ? row as ReviewState : { version: 0, page_ocr: [], question_answers: {}, provisional: {}, final_result: null, working: false, last_error: null };
}

export async function reviewState(member: Membership, id: string) {
  const sheet = await sheetContext(member.organization_id,id);
  return { ...(await readState(id)), status: sheet.status };
}

export async function actOnReview(member: Membership, actor: string, id: string, action: string, body: unknown) {
  allow(member, ['approve','reject','reopen'].includes(action) ? reviewers : workRoles);
  const org = member.organization_id;
  const sheet = await sheetContext(org,id);
  const current = await readState(id);
  if (current.working) return fail(409, 'Another operation is processing this sheet');
  if (sheet.status === 'approved') return fail(409, 'Approved results are locked');
  if (sheet.status === 'rejected' && action !== 'reopen') return fail(409, 'Reopen the sheet before making changes');
  const inputs = parse(z.object({ version }),body);
  if (inputs.version !== current.version) return fail(409, 'This sheet has changed. Reload the review before continuing.');
  const questionList = async () => sql`SELECT id,question_number,question_text,question_type,max_marks::float8,correct_answer,marking_rubric,alternatives,partial_marking_rules,subquestions FROM exam_questions WHERE examination_id=${sheet.examination_id} ORDER BY question_number`;
  const forGrading = async () => {
    const questions = await questionList();
    if (!questions.length || markTotal(questions.map(q => Number(q.max_marks))) !== sheet.total_marks) return fail(422, 'Question marks must add up to the examination total first');
    return questions;
  };
  const start = async (status: string) => {
    const configured = status === 'ocr_processing' ? process.env.GOOGLE_VISION_API_KEY : process.env.OPENAI_API_KEY;
    if (!configured) return fail(503, `${status === 'ocr_processing' ? 'Google Vision' : 'OpenAI'} is not configured. Continue manually or contact your administrator.`);
    if (!(process.env.PROVIDER_WORKSPACE_IDS ?? '').split(',').map(value=>value.trim()).includes(org)) return fail(403,'External providers are not enabled for this school workspace. Continue manually or contact your administrator.');
    const [usage] = await sql`INSERT INTO exam_provider_usage (organization_id,window_start,requests) VALUES (${org},date_trunc('hour',now()),1) ON CONFLICT (organization_id,window_start) DO UPDATE SET requests=exam_provider_usage.requests+1 WHERE exam_provider_usage.requests<60 RETURNING requests`;
    if (!usage) return fail(429,'The workspace provider limit has been reached. Try again next hour or continue manually.');
    const op = randomUUID();
    const [row] = await sql`WITH lease AS (
      UPDATE exam_sheet_reviews r SET operation_id=${op},operation_expires_at=now()+interval '45 seconds',last_error=NULL,updated_at=now()
      FROM exam_answer_sheets s WHERE r.answer_sheet_id=s.id AND s.id=${id} AND s.organization_id=${org} AND s.status<>'approved' AND r.version=${current.version}
      AND (r.operation_expires_at IS NULL OR r.operation_expires_at<=now()) RETURNING r.answer_sheet_id
    ) UPDATE exam_answer_sheets s SET status=${status},updated_at=now() FROM lease WHERE s.id=lease.answer_sheet_id RETURNING s.id`;
    if (!row) return fail(409, 'The review changed while processing was starting');
    return op;
  };
  const finish = async (next: Partial<ReviewState>, status: string, label: string, audit: unknown, op: string | null = null, before: unknown = null) => {
    const [row] = await sql`WITH change AS (
      UPDATE exam_sheet_reviews r SET version=r.version+1,page_ocr=${JSON.stringify(next.page_ocr ?? current.page_ocr)}::jsonb,
        question_answers=${JSON.stringify(next.question_answers ?? current.question_answers)}::jsonb,
        provisional=${JSON.stringify(next.provisional ?? current.provisional)}::jsonb,
        final_result=${next.final_result ? JSON.stringify(next.final_result) : null}::jsonb,
        operation_id=NULL,operation_expires_at=NULL,last_error=${next.last_error ?? null},updated_at=now()
      FROM exam_answer_sheets s WHERE r.answer_sheet_id=s.id AND s.id=${id} AND s.organization_id=${org} AND s.status<>'approved' AND r.version=${current.version}
        AND ((${op}::uuid IS NULL AND (r.operation_expires_at IS NULL OR r.operation_expires_at<=now())) OR r.operation_id=${op}::uuid) RETURNING r.answer_sheet_id
    ), logged AS (
      INSERT INTO exam_review_events (answer_sheet_id,actor_id,action,previous_state,new_state)
      SELECT answer_sheet_id,${actor},${label},${before === null ? null : JSON.stringify(before)}::jsonb,${audit === null ? null : JSON.stringify(audit)}::jsonb FROM change
    ) UPDATE exam_answer_sheets s SET status=${status},updated_at=now() FROM change WHERE s.id=change.answer_sheet_id RETURNING s.id`;
    if (!row) return fail(409, 'This sheet was changed by another user. Reload and try again.');
    return reviewState(member,id);
  };
  const onProviderError = async (op: string, provider: string, error: unknown) => {
    const details = error as { statusMessage?: string; statusText?: string } | null;
    await finish({last_error: details?.statusMessage || details?.statusText || `${provider} request failed. Retry or continue manually.`},'failed','Processing failed',{ provider },op);
    if (details?.statusMessage || details?.statusText) throw error;
    return fail(502, `${provider} request failed. Retry or continue manually.`);
  };
  await sql`INSERT INTO exam_sheet_reviews (answer_sheet_id) VALUES (${id}) ON CONFLICT DO NOTHING`;

  if (action === 'ocr' || action === 'transcribe') {
    const page = parse(z.object({page_id:uid}), body);
    const record = one(await sql`SELECT id,page_number,media_type FROM exam_answer_sheet_pages WHERE id=${page.page_id} AND answer_sheet_id=${id}`);
    const save = (text: string, confidence: number | null, op: string | null) => finish({ page_ocr: [...current.page_ocr.filter(p => p.page_id!==page.page_id), {page_id:page.page_id,page_number:record.page_number,text,confidence}], question_answers: {}, provisional: {} },'ocr_review',action === 'ocr' ? 'OCR completed' : 'Transcription saved',{ page_number:record.page_number },op, gradeSummary(current.provisional));
    if (action === 'transcribe') return save(parse(z.object({text:transcript}),body).text,null,null);
    if (record.media_type === 'application/pdf') return fail(422, 'PDF OCR is not enabled. Open the PDF and enter the text manually, or scan its pages as images.');
    const { language } = parse(z.object({language:z.enum(['auto','bn','en']), allow_provider:z.literal(true)}),body);
    const source = one(await sql`SELECT encode(image_bytes,'base64') AS bytes FROM exam_answer_sheet_pages WHERE id=${page.page_id} AND answer_sheet_id=${id} AND image_bytes IS NOT NULL`);
    const op = await start('ocr_processing');
    let extracted: Awaited<ReturnType<typeof readHandwriting>>;
    try { extracted = await readHandwriting(source.bytes,language); }
    catch (error) { return onProviderError(op,'Google Vision',error); }
    return save(extracted.text,extracted.confidence,op);
  }
  if (action === 'suggest-mappings') {
    const questions = await questionList();
    return { ...current, status: sheet.status, suggestions: suggestMappings(current.page_ocr, questions.map(q => ({id:String(q.id),question_number:Number(q.question_number)}))) };
  }
  if (action === 'mapping') {
    const { question_id, answer } = parse(z.object({question_id:uid,answer:transcript}),body);
    one(await sql`SELECT id FROM exam_questions WHERE id=${question_id} AND examination_id=${sheet.examination_id}`);
    const amended = { ...current.provisional };
    delete amended[question_id];
    return finish({ question_answers:{...current.question_answers,[question_id]:answer},provisional:amended },Object.keys(amended).length ? 'needs_teacher_review' : 'ready_for_grading','Question mapping confirmed',{question_id,blank:!answer.trim()},null,current.provisional[question_id] ? {awarded_marks:current.provisional[question_id].awarded_marks} : null);
  }
  if (action === 'grade') {
    const { question_id } = parse(z.object({question_id:uid,allow_provider:z.literal(true)}),body);
    const questions = await forGrading();
    const question = questions.find(q => q.id === question_id) ?? fail(404,'Question not found');
    const answer = current.question_answers[question_id];
    if (!answer?.trim()) return fail(422,'Confirm the mapped answer before requesting an AI suggestion');
    const op = await start('ai_grading');
    let suggestion: Awaited<ReturnType<typeof suggestGrade>>;
    try { suggestion = await suggestGrade(question, answer, {subject:sheet.subject,grade:sheet.class_grade,instructions:sheet.instructions}); }
    catch (error) { return onProviderError(op,'OpenAI',error); }
    return finish({ provisional:{ ...current.provisional,[question_id]:suggestion } },'needs_teacher_review','AI evaluation completed',{question_id,awarded_marks:suggestion.awarded_marks,needs_teacher_review:suggestion.needs_teacher_review},op,current.provisional[question_id] ? {awarded_marks:current.provisional[question_id].awarded_marks} : null);
  }
  const comments = z.string().trim().max(4000).default('');
  if (action === 'reject') {
    const payload = parse(z.object({comments:z.string().trim().min(1).max(4000)}),body);
    return finish({},'rejected','Evaluation rejected',payload,null,gradeSummary(current.provisional));
  }
  if (action === 'approve') {
    if (sheet.status === 'rejected') return fail(409,'Reopen the sheet before approving it');
    const questions = await forGrading();
    const payload = parse(z.object({ marks:z.record(uid,marks),comments }),body);
    if (Object.keys(payload.marks).length !== questions.length || questions.some(q => payload.marks[String(q.id)] === undefined || payload.marks[String(q.id)] > q.max_marks)) return fail(422,'Enter a valid mark for every question');
    const total = markTotal(Object.values(payload.marks));
    const final = { ...payload, total, maximum:sheet.total_marks, percentage:Math.round(total / sheet.total_marks * 10000) / 100, pass:total >= sheet.passing_marks, approved_at:new Date().toISOString(), approved_by:actor };
    return finish({final_result:final},'approved','Results approved',final,null,gradeSummary(current.provisional));
  }
  if (action === 'reopen' && sheet.status === 'rejected') return finish({},'needs_teacher_review','Evaluation reopened',null);
  return fail(404,'Review action not found');
}

function gradeSummary(provisional: ReviewState['provisional']) {
  return Object.fromEntries(Object.entries(provisional).map(([id,item]) => [id,item.awarded_marks]));
}

export function workspaceActivity(org: string, limit: number) {
  return sql`SELECT id,action,created_at,answer_sheet_id FROM (
    SELECT e.id,e.action,e.created_at,e.answer_sheet_id FROM exam_review_events e JOIN exam_answer_sheets s ON s.id=e.answer_sheet_id WHERE s.organization_id=${org}
    UNION ALL SELECT s.id,'Upload completed',s.created_at,s.id FROM exam_answer_sheets s WHERE s.organization_id=${org}
  ) activity ORDER BY created_at DESC,id LIMIT ${limit}`;
}

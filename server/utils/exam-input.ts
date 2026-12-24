import { createError } from 'nitro/h3';
import { z } from 'zod';

export const fail = (statusCode: number, statusMessage: string): never => { throw createError({ statusCode, statusMessage }); };
export function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) return fail(400, `Invalid ${result.error.issues[0].path.join('.') || 'request'}`);
  return result.data;
}
export const uid = z.string().uuid();
export const text = (max: number) => z.string().trim().min(1).max(max);
export const marks = z.number().min(0).max(1_000_000).refine(v => Math.abs(v * 100 - Math.round(v * 100)) < 0.000001);
const note = z.string().trim().max(12000).default('');
export const examination = z.object({ name: text(200), institution: text(160), class_grade: text(80), subject: text(120), exam_type: z.enum(['mid_term','final_term','unit_test','mock_test','board_exam','other']), exam_date: z.string().date(), duration_minutes: z.number().int().min(1).max(1440), total_marks: marks.refine(v => v > 0), passing_marks: marks, academic_year: text(40), instructions: note }).refine(d => d.passing_marks <= d.total_marks, { path: ['passing_marks'] });
export const student = z.object({ name: text(200), roll_number: text(80), class_grade: text(80), section: z.string().trim().max(80).default('') });
export const question = z.object({ examination_id: uid, question_number: z.number().int().min(1).max(1000), question_text: text(12000), question_type: z.enum(['mcq','short_answer','descriptive','mathematics','science']), max_marks: marks.refine(v => v > 0), correct_answer: text(12000), marking_rubric: note, alternatives: note, partial_marking_rules: note, subquestions: z.array(z.object({ sub_question_label: text(40), sub_question_text: text(4000), max_marks: marks.refine(v => v > 0), correct_answer: note })).max(30).default([]) }).refine(q => !q.subquestions.length || q.subquestions.reduce((sum, sq) => sum + Math.round(sq.max_marks * 100), 0) === Math.round(q.max_marks * 100), { path: ['subquestions: marks must add up to the question maximum'] });

export const one = <T>(rows: T[]): T => rows[0] ?? fail(404, 'Record not found');
export type Membership = { organization_id: string; role: string };
export function allow(member: Membership, roles: string[]) {
  if (!roles.includes(member.role)) fail(403, 'Your organization role does not allow this action');
}
export const editors = ['super_admin', 'org_admin', 'head_examiner', 'teacher'];
export const uploaders = [...editors, 'examiner'];
export const reviewers = [...editors, 'reviewer'];
export const orgAdmins = ['super_admin', 'org_admin'];

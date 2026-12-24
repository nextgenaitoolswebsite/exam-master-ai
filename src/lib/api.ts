import type { Examination, Student, QuestionType, AnswerSheet, PaginatedResponse, User } from '@/types';

export class ApiFailure extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const form = body instanceof FormData;
  const response = await fetch(`/api/${path}`, { method, credentials: 'same-origin', headers: body && !form ? { 'Content-Type': 'application/json' } : undefined, body: body === undefined ? undefined : form ? body : JSON.stringify(body) });
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) throw new ApiFailure(response.status, data?.statusMessage || data?.message || (response.ok ? 'The server did not return application data.' : `Request failed (${response.status}).`));
  return data as T;
}
function list(path: string, options: { search?: string; page?: number; limit?: number } = {}) {
  const params = new URLSearchParams({ page: String(options.page ?? 1), limit: String(options.limit ?? 25), search: options.search ?? '' });
  return `${path}?${params}`;
}
export type ExamInput = Omit<Examination, 'id' | 'created_at' | 'updated_at' | 'organization_id' | 'created_by' | 'is_published'>;
export type StudentInput = Pick<Student, 'name' | 'roll_number' | 'class_grade' | 'section'>;
export type QuestionInput = { examination_id: string; question_number: number; question_text: string; question_type: QuestionType; max_marks: number; correct_answer: string; marking_rubric: string; alternatives: string; partial_marking_rules: string; subquestions: { sub_question_label: string; sub_question_text: string; max_marks: number; correct_answer: string }[] };
export type QuestionRecord = QuestionInput & { id: string };
export type ScanRecord = AnswerSheet & { exam_name: string; student_name: string };
export type SheetDetail = ScanRecord & { pages: { id: string; page_number: number; media_type: string; url: string }[] };
export type PageText = { page_id: string; page_number: number; text: string; confidence: number | null };
export type Suggestion = { awarded_marks: number; explanation: string; evidence: string[]; correct_concepts: string[]; missing_concepts: string[]; mistakes: string[]; confidence: number; needs_teacher_review: boolean };
export type FinalMarks = { total: number; maximum: number; percentage: number; pass: boolean; marks: Record<string, number>; comments: string; approved_at: string };
export type ReviewData = { version: number; status: string; page_ocr: PageText[]; question_answers: Record<string, string>; provisional: Record<string, Suggestion>; final_result: FinalMarks | null; working: boolean; last_error: string | null; suggestions?: Record<string, string> };
export type Activity = { id: string; action: string; created_at: string; answer_sheet_id: string };
export type Stats = { total_examinations: number; total_students: number; pending_sheets: number; completed_evaluations: number; pending_reviews: number; recent_examinations: Examination[]; recent_activities: Activity[]; evaluation_progress: { label: string; value: number }[] };

export const api = {
  getProfile: () => request<User>('me'),
  createWorkspace: (name: string) => request('workspace', 'POST', { name }),
  getExaminations: (options?: Parameters<typeof list>[1]) => request<PaginatedResponse<Examination>>(list('examinations', options)),
  getExamination: (id: string) => request<Examination>(`examinations/${id}`),
  createExamination: (body: ExamInput) => request<Examination>('examinations', 'POST', body),
  updateExamination: (id: string, body: ExamInput) => request<Examination>(`examinations/${id}`, 'PATCH', body),
  deleteExamination: (id: string) => request(`examinations/${id}`, 'DELETE'),
  getQuestions: (id: string) => request<QuestionRecord[]>(`examinations/${id}/questions`),
  createQuestion: (body: QuestionInput) => request<QuestionRecord>('questions', 'POST', body),
  updateQuestion: (id: string, body: QuestionInput) => request<QuestionRecord>(`questions/${id}`, 'PATCH', body),
  deleteQuestion: (id: string) => request(`questions/${id}`, 'DELETE'),
  getStudents: (options?: Parameters<typeof list>[1]) => request<PaginatedResponse<Student>>(list('students', options)),
  createStudent: (body: StudentInput) => request<Student>('students', 'POST', body),
  updateStudent: (id: string, body: StudentInput) => request<Student>(`students/${id}`, 'PATCH', body),
  deleteStudent: (id: string) => request(`students/${id}`, 'DELETE'),
  getAnswerSheets: (options?: Parameters<typeof list>[1] & { student?: string; status?: string }) => request<PaginatedResponse<ScanRecord>>(`${list('answer-sheets', options)}${options?.student ? `&student_id=${encodeURIComponent(options.student)}` : ''}${options?.status ? `&status=${encodeURIComponent(options.status)}` : ''}`),
  getAnswerSheet: (id: string) => request<SheetDetail>(`answer-sheets/${id}`),
  uploadAnswerSheet: (form: FormData) => request<AnswerSheet>('answer-sheets/upload', 'POST', form),
  getDashboardStats: () => request<Stats>('dashboard/stats'),
  getReview: (id: string) => request<ReviewData>(`sheet-reviews/${id}`),
  reviewAction: (id: string, action: string, body: unknown) => request<ReviewData>(`sheet-reviews/${id}/${action}`, 'POST', body),
  getActivity: () => request<Activity[]>('activity'),
  // AI provider settings
  getAIProviderSettings: () => request<any[]>('ai-provider-settings'),
  createAIProviderSettings: (body: any) => request<any>('ai-provider-settings', 'POST', body),
  updateAIProviderSettings: (id: string, body: any) => request<any>(`ai-provider-settings/${id}`, 'PATCH', body),
  // Grading preferences
  getGradingPreferences: () => request<any[]>('grading-preferences'),
  createGradingPreferences: (body: any) => request<any>('grading-preferences', 'POST', body),
  updateGradingPreferences: (id: string, body: any) => request<any>(`grading-preferences/${id}`, 'PATCH', body),
  // Usage records
  getUsageRecords: () => request<any[]>('usage-records'),
};

// Core types for ExamMaster AI

export type UserRole = "super_admin" | "org_admin" | "head_examiner" | "teacher" | "examiner" | "reviewer";

export type Language = "en" | "bn";

export type Theme = "light" | "dark" | "system";

export type AnswerSheetStatus =
  | "uploaded"
  | "ocr_processing"
  | "ocr_review"
  | "ready_for_grading"
  | "ai_grading"
  | "provisional_result"
  | "needs_teacher_review"
  | "approved"
  | "rejected"
  | "failed";

export type ExamType = "mid_term" | "final_term" | "unit_test" | "mock_test" | "board_exam" | "other";

export type QuestionType = "mcq" | "short_answer" | "descriptive" | "mathematics" | "science";

export type GradingSystem = "percentage" | "gpa" | "grade_points" | "custom";

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  avatar_url?: string;
  language: Language;
  theme: Theme;
  organization_id?: string;
  is_email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Organization {
  id: string;
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logo_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  organization_id: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface Examination {
  id: string;
  organization_id: string;
  created_by: string;
  name: string;
  institution: string;
  class_grade: string;
  subject: string;
  exam_type: ExamType;
  exam_date: string;
  duration_minutes: number;
  total_marks: number;
  passing_marks: number;
  academic_year: string;
  instructions?: string;
  question_paper_url?: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Question {
  id: string;
  examination_id: string;
  question_number: number;
  question_text: string;
  question_type: QuestionType;
  max_marks: number;
  subquestions?: SubQuestion[];
  correct_answer?: string;
  marking_rubric?: MarkingRubric[];
  alternative_answers?: string[];
  partial_marking_rules?: PartialMarkingRule[];
  created_at: string;
  updated_at: string;
}

export interface SubQuestion {
  id: string;
  question_id: string;
  sub_question_label: string; // e.g., "a", "b", "c" or "1", "2", "3"
  sub_question_text: string;
  max_marks: number;
  correct_answer?: string;
  marking_rubric?: MarkingRubric[];
  created_at: string;
}

export interface MarkingRubric {
  id: string;
  question_id: string;
  sub_question_id?: string;
  criteria: string;
  marks_allocated: number;
  is_mandatory: boolean;
}

export interface PartialMarkingRule {
  id: string;
  question_id: string;
  condition: string;
  marks_awarded: number;
}

export interface Student {
  id: string;
  organization_id: string;
  student_id: string; // roll number
  name: string;
  father_name?: string;
  mother_name?: string;
  class_grade: string;
  section?: string;
  roll_number: string;
  email?: string;
  phone?: string;
  photo_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ExamEnrollment {
  id: string;
  examination_id: string;
  student_id: string;
  enrolled_at: string;
}

export interface AnswerSheet {
  id: string;
  examination_id: string;
  student_id: string;
  uploaded_by: string;
  status: AnswerSheetStatus;
  total_pages: number;
  ocr_confidence_score?: number;
  ai_confidence_score?: number;
  total_marks_obtained?: number;
  percentage?: number;
  grade?: string;
  gpa?: number;
  pass_fail?: "pass" | "fail";
  teacher_reviewed_by?: string;
  teacher_reviewed_at?: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface AnswerSheetPage {
  id: string;
  answer_sheet_id: string;
  page_number: number;
  image_url: string;
  thumbnail_url?: string;
  ocr_text?: string;
  ocr_confidence?: number;
  is_legible: boolean;
  created_at: string;
}

export interface OCRResult {
  id: string;
  answer_sheet_id: string;
  page_id?: string;
  extracted_text: string;
  confidence_score: number;
  language_detected: string;
  processing_time_ms: number;
  created_at: string;
}

export interface QuestionAnswerMapping {
  id: string;
  answer_sheet_id: string;
  question_id: string;
  sub_question_id?: string;
  page_id: string;
  matched_text: string;
  confidence_score: number;
  is_manually_corrected: boolean;
  created_at: string;
}

export interface GradingJob {
  id: string;
  answer_sheet_id: string;
  status: "pending" | "processing" | "completed" | "failed";
  error_message?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface QuestionEvaluation {
  id: string;
  grading_job_id: string;
  question_id: string;
  sub_question_id?: string;
  max_marks: number;
  awarded_marks: number;
  evaluation_explanation: string;
  evidence_from_answer: string;
  correct_concepts: string[];
  missing_concepts: string[];
  mistakes: string[];
  confidence_score: number;
  needs_teacher_review: boolean;
  ai_model_used: string;
  created_at: string;
}

export interface TeacherReview {
  id: string;
  question_evaluation_id: string;
  reviewed_by: string;
  original_awarded_marks: number;
  revised_awarded_marks: number;
  teacher_comments?: string;
  action: "approved" | "marks_changed" | "rejected" | "re_evaluation_requested";
  created_at: string;
}

export interface FinalResult {
  id: string;
  answer_sheet_id: string;
  student_id: string;
  examination_id: string;
  total_marks: number;
  marks_obtained: number;
  percentage: number;
  grade: string;
  gpa: number;
  pass_fail: "pass" | "fail";
  rank?: number;
  is_approved: boolean;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  is_read: boolean;
  data?: Record<string, any>;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  ip_address?: string;
  created_at: string;
}

export interface AIProviderSettings {
  id: string;
  organization_id: string;
  provider: "openai" | "anthropic" | "google" | "azure" | "custom";
  api_endpoint?: string;
  model_name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UsageRecord {
  id: string;
  organization_id: string;
  feature: string;
  count: number;
  date: string;
}

// API request/response types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  organization_name?: string;
  role?: UserRole;
  language?: Language;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refresh_token: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface ApiError {
  message: string;
  status_code: number;
  statusMessage?: string;
  status_message?: string;
  errors?: Record<string, string[]>;
}
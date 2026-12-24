// API Client for ExamMaster AI
// All API credentials are stored securely on the backend - never exposed to the client

import type {
  PaginatedResponse,
  ApiError,
  Examination,
  Question,
  SubQuestion,
  Student,
  AnswerSheet,
  AnswerSheetPage,
  OCRResult,
  QuestionAnswerMapping,
  GradingJob,
  QuestionEvaluation,
  TeacherReview,
  FinalResult,
  Notification,
  AuditLog,
} from "@/types";

const API_BASE_URL = "/api";

type Workspace = { organization: { id: string; name: string; role: string } | null };

type QuestionInput = Omit<Question, "id" | "created_at" | "updated_at" | "subquestions"> & {
  subquestions?: Pick<SubQuestion, "sub_question_label" | "sub_question_text" | "max_marks">[];
};

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = new Headers(options.headers);
    if (typeof options.body === "string" && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    let response: Response;
    try {
      response = await fetch(url, { ...options, headers });
    } catch {
      throw new Error("Could not reach the ExamMaster service. Check your connection and try again.");
    }
    const json = response.headers.get("Content-Type")?.includes("application/json");
    if (!response.ok) {
      const failure: ApiError | undefined = json ? await response.json().catch(() => undefined) : undefined;
      throw new Error(failure?.message || `The ExamMaster service returned an error (${response.status}).`);
    }
    if (!json) throw new Error("The ExamMaster API is not connected or returned an unexpected response.");
    return response.json();
  }

  getWorkspace() {
    return this.request<Workspace>("/workspace");
  }

  createWorkspace(name: string) {
    return this.request<Workspace>("/workspace", { method: "POST", body: JSON.stringify({ name }) });
  }

  // Examinations
  async getExaminations(params?: {
    page?: number;
    limit?: number;
    search?: string;
    subject?: string;
    status?: string;
  }): Promise<PaginatedResponse<Examination>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.search) searchParams.set("search", params.search);
    if (params?.subject) searchParams.set("subject", params.subject);
    if (params?.status) searchParams.set("status", params.status);
    return this.request<PaginatedResponse<Examination>>(
      `/examinations?${searchParams.toString()}`
    );
  }

  async getExamination(id: string): Promise<Examination> {
    return this.request<Examination>(`/examinations/${id}`);
  }

  async createExamination(data: Omit<Examination, "id" | "created_at" | "updated_at" | "organization_id" | "created_by" | "is_published">): Promise<Examination> {
    return this.request<Examination>("/examinations", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateExamination(id: string, data: Partial<Examination>): Promise<Examination> {
    return this.request<Examination>(`/examinations/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deleteExamination(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/examinations/${id}`, {
      method: "DELETE",
    });
  }

  // Questions
  async getQuestions(examinationId: string): Promise<Question[]> {
    return this.request<Question[]>(`/examinations/${examinationId}/questions`);
  }

  async createQuestion(data: QuestionInput): Promise<Question> {
    return this.request<Question>("/questions", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateQuestion(id: string, data: Partial<QuestionInput>): Promise<Question> {
    return this.request<Question>(`/questions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deleteQuestion(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/questions/${id}`, {
      method: "DELETE",
    });
  }

  // Students
  async getStudents(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PaginatedResponse<Student>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.search) searchParams.set("search", params.search);
    return this.request<PaginatedResponse<Student>>(
      `/students?${searchParams.toString()}`
    );
  }

  async createStudent(data: Omit<Student, "id" | "created_at" | "updated_at" | "organization_id">): Promise<Student> {
    return this.request<Student>("/students", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateStudent(id: string, data: Partial<Student>): Promise<Student> {
    return this.request<Student>(`/students/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deleteStudent(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/students/${id}`, {
      method: "DELETE",
    });
  }

  // Answer Sheets
  async getAnswerSheets(params?: {
    page?: number;
    limit?: number;
    examination_id?: string;
    student_id?: string;
    status?: string;
  }): Promise<PaginatedResponse<AnswerSheet>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.examination_id) searchParams.set("examination_id", params.examination_id);
    if (params?.student_id) searchParams.set("student_id", params.student_id);
    if (params?.status) searchParams.set("status", params.status);
    return this.request<PaginatedResponse<AnswerSheet>>(
      `/answer-sheets?${searchParams.toString()}`
    );
  }

  async getAnswerSheet(id: string): Promise<AnswerSheet> {
    return this.request<AnswerSheet>(`/answer-sheets/${id}`);
  }

  async uploadAnswerSheet(data: { examination_id: string; student_id: string; files: File[] }) {
    const form = new FormData();
    form.append("examination_id", data.examination_id);
    form.append("student_id", data.student_id);
    for (const file of data.files) form.append("files", file);
    return this.request<{ id: string; status: "uploaded"; total_pages: number }>("/uploads/answer-sheets", { method: "POST", body: form });
  }

  getUploadedSheets() {
    return this.request<{ id: string; status: string; examination_name: string; student_name: string; roll_number: string; pages: { id: string; number: number }[] }[]>("/uploads/answer-sheets");
  }

  async updateAnswerSheetStatus(
    id: string,
    status: string
  ): Promise<AnswerSheet> {
    return this.request<AnswerSheet>(`/answer-sheets/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  // OCR
  async getOCRResults(answerSheetId: string): Promise<OCRResult[]> {
    return this.request<OCRResult[]>(`/answer-sheets/${answerSheetId}/ocr`);
  }

  async correctOCRText(
    pageId: string,
    correctedText: string
  ): Promise<OCRResult> {
    return this.request<OCRResult>(`/ocr/pages/${pageId}/correct`, {
      method: "POST",
      body: JSON.stringify({ corrected_text: correctedText }),
    });
  }

  // Question-Answer Mapping
  async getMappings(answerSheetId: string): Promise<QuestionAnswerMapping[]> {
    return this.request<QuestionAnswerMapping[]>(
      `/answer-sheets/${answerSheetId}/mappings`
    );
  }

  async correctMapping(
    mappingId: string,
    questionId: string,
    subQuestionId?: string
  ): Promise<QuestionAnswerMapping> {
    return this.request<QuestionAnswerMapping>(
      `/mappings/${mappingId}/correct`,
      {
        method: "POST",
        body: JSON.stringify({ question_id: questionId, sub_question_id: subQuestionId }),
      }
    );
  }

  // Grading
  async getGradingJobs(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<PaginatedResponse<GradingJob>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.status) searchParams.set("status", params.status);
    return this.request<PaginatedResponse<GradingJob>>(
      `/grading-jobs?${searchParams.toString()}`
    );
  }

  async startGrading(answerSheetId: string): Promise<GradingJob> {
    return this.request<GradingJob>(`/grading-jobs`, {
      method: "POST",
      body: JSON.stringify({ answer_sheet_id: answerSheetId }),
    });
  }

  async getEvaluations(gradingJobId: string): Promise<QuestionEvaluation[]> {
    return this.request<QuestionEvaluation[]>(
      `/grading-jobs/${gradingJobId}/evaluations`
    );
  }

  // Teacher Review
  async getTeacherReviews(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<PaginatedResponse<TeacherReview>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.status) searchParams.set("status", params.status);
    return this.request<PaginatedResponse<TeacherReview>>(
      `/teacher-reviews?${searchParams.toString()}`
    );
  }

  async submitTeacherReview(data: {
    question_evaluation_id: string;
    revised_awarded_marks: number;
    teacher_comments?: string;
    action: "approved" | "marks_changed" | "rejected" | "re_evaluation_requested";
  }): Promise<TeacherReview> {
    return this.request<TeacherReview>("/teacher-reviews", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Final Results
  async getFinalResults(params?: {
    page?: number;
    limit?: number;
    examination_id?: string;
    student_id?: string;
  }): Promise<PaginatedResponse<FinalResult>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.examination_id) searchParams.set("examination_id", params.examination_id);
    if (params?.student_id) searchParams.set("student_id", params.student_id);
    return this.request<PaginatedResponse<FinalResult>>(
      `/final-results?${searchParams.toString()}`
    );
  }

  async generateMarksheet(
    answerSheetId: string
  ): Promise<{ pdf_url: string; excel_url: string }> {
    return this.request<{ pdf_url: string; excel_url: string }>(
      `/final-results/${answerSheetId}/marksheet`,
      { method: "POST" }
    );
  }

  // Notifications
  async getNotifications(params?: {
    page?: number;
    limit?: number;
    unread_only?: boolean;
  }): Promise<PaginatedResponse<Notification>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.unread_only) searchParams.set("unread_only", "true");
    return this.request<PaginatedResponse<Notification>>(
      `/notifications?${searchParams.toString()}`
    );
  }

  async markNotificationRead(id: string): Promise<Notification> {
    return this.request<Notification>(`/notifications/${id}/read`, {
      method: "PATCH",
    });
  }

  // Audit Logs
  async getAuditLogs(params?: {
    page?: number;
    limit?: number;
    user_id?: string;
    entity_type?: string;
  }): Promise<PaginatedResponse<AuditLog>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.user_id) searchParams.set("user_id", params.user_id);
    if (params?.entity_type) searchParams.set("entity_type", params.entity_type);
    return this.request<PaginatedResponse<AuditLog>>(
      `/audit-logs?${searchParams.toString()}`
    );
  }

  // Dashboard stats
  async getDashboardStats(): Promise<{
    total_examinations: number;
    total_students: number;
    pending_sheets: number;
    completed_evaluations: number;
    pending_reviews: number;
    recent_examinations: Examination[];
    recent_activities: AuditLog[];
    evaluation_progress: { label: string; value: number }[];
  }> {
    return this.request("/dashboard/stats");
  }
}

export const api = new ApiClient();
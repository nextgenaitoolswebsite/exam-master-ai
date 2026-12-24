import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);
const marks = z.number().min(0).max(999999).refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, "Use at most two decimal places");
const positiveMarks = marks.refine((value) => value > 0, "Maximum marks must be greater than zero");

export const examInput = z.object({
  name: text(200), institution: text(200), class_grade: text(80), subject: text(120),
  exam_type: z.enum(["mid_term", "final_term", "unit_test", "mock_test", "board_exam", "other"]),
  exam_date: z.string().date(), duration_minutes: z.number().int().min(1).max(1440),
  total_marks: positiveMarks, passing_marks: marks, academic_year: text(30),
  instructions: z.string().trim().max(8000).default(""),
}).refine((exam) => exam.passing_marks <= exam.total_marks, "Passing marks cannot exceed total marks");

export const studentInput = z.object({
  name: text(200), class_grade: text(80), roll_number: text(80), section: z.string().trim().max(80).default(""),
});

export const questionInput = z.object({
  examination_id: z.string().uuid(), question_number: z.number().int().min(1).max(1000),
  question_text: text(12000), question_type: z.enum(["mcq", "short_answer", "descriptive", "mathematics", "science"]), max_marks: positiveMarks,
  correct_answer: z.string().trim().max(12000).default(""),
  subquestions: z.array(z.object({ sub_question_label: text(20), sub_question_text: text(4000), max_marks: positiveMarks })).max(25).default([]),
}).refine((question) => !question.subquestions.length || question.subquestions.reduce((sum, part) => sum + Math.round(100 * part.max_marks), 0) === Math.round(100 * question.max_marks), "Subquestion marks must add up to the question maximum");

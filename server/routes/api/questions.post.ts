import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const body = await readBody<{
    examination_id: string;
    question_number: number;
    question_text: string;
    question_type: string;
    max_marks: number;
    correct_answer?: string;
    alternative_answers?: string[];
    partial_marking_rules?: any[];
  }>(event);

  if (!body.examination_id || !body.question_text || !body.question_number) {
    return { statusCode: 400, body: { error: "Missing required fields" } };
  }

  const result = await sql`
    INSERT INTO questions (
      examination_id, question_number, question_text, question_type,
      max_marks, correct_answer, alternative_answers, partial_marking_rules
    )
    VALUES (
      ${body.examination_id}, ${body.question_number}, ${body.question_text},
      ${body.question_type || "descriptive"}, ${body.max_marks || 0},
      ${body.correct_answer || null},
      ${body.alternative_answers || []},
      ${body.partial_marking_rules || []}
    )
    RETURNING id, examination_id, question_number, question_text, question_type,
              max_marks, correct_answer, alternative_answers, partial_marking_rules,
              created_at, updated_at
  `;

  return {
    statusCode: 201,
    body: result.rows[0],
  };
});

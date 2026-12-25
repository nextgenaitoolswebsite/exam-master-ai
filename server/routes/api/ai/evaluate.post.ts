import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const body = await readBody<{
    answer_sheet_id: string;
  }>(event);

  if (!body.answer_sheet_id) {
    return { statusCode: 400, body: { error: "answer_sheet_id is required" } };
  }

  // Verify answer sheet exists
  const sheets = await sql`SELECT id, examination_id, student_id FROM answer_sheets WHERE id = ${body.answer_sheet_id} LIMIT 1`;
  if (sheets.length === 0) {
    return { statusCode: 404, body: { error: "Answer sheet not found" } };
  }

  const sheet = sheets[0];

  // Get the examination details
  const exam = await sql`SELECT id, name, subject, total_marks FROM examinations WHERE id = ${sheet.examination_id} LIMIT 1`;
  const examination = exam[0];

  // Simulate evaluation - in production, call actual AI API (OpenAI, Anthropic, Gemini, etc.)
  const simulatedScore = Math.floor(Math.random() * examination.total_marks) + 1;
  const confidence = Math.random() * 0.3 + 0.7; // 0.7 to 1.0 confidence

  // Create evaluation record
  const evaluation = await sql`
    INSERT INTO evaluations (answer_sheet_id, question_evaluation_id, awarded_marks, confidence_score, status)
    VALUES (
      ${body.answer_sheet_id},
      gen_random_uuid(),
      ${simulatedScore},
      ${confidence},
      'pending_review'
    )
    RETURNING id, answer_sheet_id, awarded_marks, confidence_score, status, created_at
  `;

  // Update answer sheet status
  await sql`
    UPDATE answer_sheets SET status = 'ai_grading' WHERE id = ${body.answer_sheet_id}
  `;

  return {
    statusCode: 200,
    body: { 
      message: "AI evaluation completed", 
      evaluation: evaluation.rows[0],
      simulatedScore,
      confidence
    },
  };
});

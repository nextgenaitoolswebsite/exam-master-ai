import { defineHandler } from "nitro";
import { getRouterParam, getQuery } from "nitro/h3";
import { sql } from "../../../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const examId = getRouterParam(event, "id");

  const questions = await sql`
    SELECT id, examination_id, question_number, question_text, question_type,
           max_marks, correct_answer, alternative_answers, partial_marking_rules,
           created_at, updated_at
    FROM questions
    WHERE examination_id = ${examId}
    ORDER BY question_number ASC
  `;

  return {
    statusCode: 200,
    body: questions,
  };
});

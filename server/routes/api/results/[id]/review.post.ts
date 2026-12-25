import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const authHeader = event.node.req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { statusCode: 401, body: { error: "Unauthorized" } };
  }

  const answerSheetId = await readBody<{ answer_sheet_id: string }>(event);
  if (!answerSheetId?.answer_sheet_id) {
    return { statusCode: 400, body: { error: "answer_sheet_id is required" } };
  }

  // In a real implementation, we would parse the form data from the request
  // For now, we'll use query parameters or body
  const body = await readBody<{
    action: "approved" | "marks_changed" | "rejected" | "re_evaluation_requested";
    revised_marks?: number;
    teacher_comments?: string;
  }>(event);

  if (!body.action) {
    return { statusCode: 400, body: { error: "action is required" } };
  }

  // Verify answer sheet exists
  const sheets = await sql`SELECT id, status, student_id, examination_id FROM answer_sheets WHERE id = ${answerSheetId.answer_sheet_id} LIMIT 1`;
  if (sheets.length === 0) {
    return { statusCode: 404, body: { error: "Answer sheet not found" } };
  }

  const sheet = sheets[0];

  // Record the teacher review
  const review = await sql`
    INSERT INTO answer_sheet_reviews (answer_sheet_id, action, revised_marks, teacher_comments, reviewed_by)
    VALUES (
      ${answerSheetId.answer_sheet_id},
      ${body.action},
      ${body.revised_marks},
      ${body.teacher_comments},
      current_setting('app.user_id', true)
    )
    RETURNING id, answer_sheet_id, action, revised_marks, teacher_comments, created_at
  `;

  // Update answer sheet status based on action
  let newStatus = sheet.status;
  if (body.action === "approved") {
    newStatus = "approved";
  } else if (body.action === "rejected") {
    newStatus = "rejected";
  } else if (body.action === "marks_changed") {
    newStatus = "needs_teacher_review"; // Keep for re-evaluation
  } else if (body.action === "re_evaluation_requested") {
    newStatus = "needs_teacher_review";
  }

  await sql`
    UPDATE answer_sheets SET status = ${newStatus} WHERE id = ${answerSheetId.answer_sheet_id}
  `;

  return {
    statusCode: 200,
    body: { 
      message: "Teacher review submitted", 
      review: review.rows[0],
      newStatus 
    },
  };
});

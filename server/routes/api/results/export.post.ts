import { defineHandler } from "nitro";
import { readBody, createError } from "nitro/h3";
import { sql } from "../utils/db";

export default defineHandler(async (event) => {
  try {
    const body = await readBody<{ examinationId: string; studentIds: string[] }>(event);
    const { examinationId, studentIds } = body;

    if (!examinationId || studentIds.length === 0) {
      throw createError({ statusCode: 400, statusMessage: "examinationId and studentIds are required" });
    }

    // Build the WHERE clause for student IDs
    const studentIdPlaceholders = studentIds.map(() => "$").join(",");
    const params: any[] = [examinationId];

    if (studentIds.length > 0) {
      params.push(studentIdPlaceholders);
    }

    // Get final results with student and examination details
    const results = await sql.query(`
      SELECT fr.id, fr.answer_sheet_id, fr.student_id, fr.examination_id,
             fr.total_marks, fr.marks_obtained, fr.percentage, fr.grade,
             fr.gpa, fr.pass_fail, fr.rank, fr.is_approved, fr.approved_by,
             fr.approved_at, fr.created_at, fr.updated_at,
             s.name as student_name, s.student_id as roll_number,
             e.name as examination_name, e.subject
      FROM final_results fr
      JOIN students s ON fr.student_id = s.id
      JOIN examinations e ON fr.examination_id = e.id
      WHERE fr.examination_id = $${examinationId}
    `, params);

    // Filter by selected students if any
    const filteredResults = studentIds.length > 0
      ? results.rows.filter((row: any) => studentIds.includes(row.student_id))
      : results.rows;

    return {
      statusCode: 200,
      body: {
        data: filteredResults,
        examinationId,
        studentCount: filteredResults.length,
        generatedAt: new Date().toISOString(),
      },
    };
  } catch (error: any) {
    console.error("Export error:", error);
    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.message || "Export failed",
    });
  }
});
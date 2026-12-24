import { defineHandler } from "nitro";
import { sql } from "../../../utils/db";
import { requireWorkspace } from "../../../utils/workspace";

export default defineHandler(async (event) => {
  const { org } = await requireWorkspace(event);
  return sql`
    SELECT s.id, s.status, s.created_at, e.name AS examination_name, st.name AS student_name, st.roll_number,
      COALESCE(json_agg(json_build_object('id', p.id, 'number', p.page_number) ORDER BY p.page_number) FILTER (WHERE p.id IS NOT NULL), '[]') AS pages
    FROM exam_answer_sheets s JOIN exam_examinations e ON e.id=s.examination_id JOIN exam_students st ON st.id=s.student_id
    LEFT JOIN exam_answer_sheet_pages p ON p.answer_sheet_id=s.id WHERE s.organization_id=${org.id}
    GROUP BY s.id,e.name,st.name,st.roll_number ORDER BY s.created_at DESC LIMIT 50
  `;
});

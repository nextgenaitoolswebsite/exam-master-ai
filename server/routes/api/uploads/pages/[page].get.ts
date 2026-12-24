import { defineHandler } from "nitro";
import { getRouterParam } from "nitro/h3";
import { sql } from "../../../../utils/db";
import { found, requireWorkspace, uuid } from "../../../../utils/workspace";

export default defineHandler(async (event) => {
  const { org } = await requireWorkspace(event);
  const page = uuid(getRouterParam(event, "page") ?? "");
  const [row] = await sql`SELECT p.media_type, encode(p.image_bytes,'base64') AS content FROM exam_answer_sheet_pages p JOIN exam_answer_sheets s ON s.id=p.answer_sheet_id WHERE s.organization_id=${org.id} AND p.id=${page} AND p.image_bytes IS NOT NULL`;
  const stored = found(row);
  return new Response(new Uint8Array(Buffer.from(stored.content, "base64")), { headers: {
    "content-type": stored.media_type,
    "cache-control": "private, no-store",
    "x-content-type-options": "nosniff",
    "cross-origin-resource-policy": "same-origin",
  } });
});

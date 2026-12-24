import { defineHandler } from "nitro";
import { createError } from "nitro/h3";
import { z } from "zod";
import { sql } from "../../utils/db";
import { currentUser, validated, workspace } from "../../utils/workspace";

export default defineHandler(async (event) => {
  const user = currentUser(event);
  if (event.method === "GET") return { organization: await workspace(user.id) ?? null };
  if (event.method !== "POST") throw createError({ statusCode: 405 });
  const { name } = await validated(event, z.object({ name: z.string().trim().min(1).max(160) }));
  await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(hashtextextended(${user.id}::text, 0))`,
    sql`WITH org AS (
      INSERT INTO exam_organizations(name) SELECT ${name} WHERE NOT EXISTS (SELECT 1 FROM exam_memberships WHERE user_id = ${user.id}) RETURNING id
    ) INSERT INTO exam_memberships(user_id, organization_id, role) SELECT ${user.id}, id, 'org_admin' FROM org`,
  ]);
  return { organization: await workspace(user.id) };
});

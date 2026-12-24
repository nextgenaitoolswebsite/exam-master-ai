import { createError, readBody, type H3Event } from "nitro/h3";
import { z } from "zod";
import { sql } from "./db";
import type { AuthUser } from "./session";

export async function workspace(userId: string) {
  const [row] = await sql`SELECT o.id, o.name, m.role FROM exam_memberships m JOIN exam_organizations o ON o.id = m.organization_id WHERE m.user_id = ${userId}`;
  return row as { id: string; name: string; role: string } | undefined;
}

export function currentUser(event: H3Event) {
  const user = event.context.examUser as AuthUser | undefined;
  if (!user) throw createError({ statusCode: 401, message: "Please sign in" });
  return user;
}

export async function requireWorkspace(event: H3Event, write = false) {
  const user = currentUser(event);
  const org = await workspace(user.id);
  if (!org) throw createError({ statusCode: 403, message: "Create an organization first" });
  if (write && !["super_admin", "org_admin", "head_examiner", "teacher"].includes(org.role)) {
    throw createError({ statusCode: 403, message: "Your role cannot manage these records" });
  }
  return { org, user };
}

export async function validated<T>(event: H3Event, schema: z.ZodType<T>) {
  const parsed = schema.safeParse(await readBody(event));
  if (!parsed.success) throw createError({ statusCode: 400, message: parsed.error.issues[0]?.message || "Invalid data" });
  return parsed.data;
}

export function uuid(value: string) {
  if (!z.string().uuid().safeParse(value).success) throw createError({ statusCode: 400, message: "Invalid record ID" });
  return value;
}

export function found<Row>(row: Row | undefined): Row {
  if (!row) throw createError({ statusCode: 404, message: "Record not found" });
  return row;
}

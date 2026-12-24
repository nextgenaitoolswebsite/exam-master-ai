import { z } from 'zod';
import { sql } from './db';
import { allow, fail, one, parse, uid, type Membership } from './exam-input';
import type { Identity } from './session';

const orgAdmins = ['org_admin','super_admin'];
const limited = z.enum(['head_examiner','teacher','examiner','reviewer']);
export async function workspaceInvitations(identity: Identity, method: string, id: string | undefined) {
  if (!identity.emailVerified) {
    if (method === 'GET') return [];
    return fail(403, 'Verify your email before accepting an invitation');
  }
  const email = identity.email.toLowerCase();
  if (!id && method === 'GET') return sql`SELECT i.id,i.role,i.expires_at,o.name AS organization_name FROM exam_workspace_invitations i JOIN exam_organizations o ON o.id=i.organization_id WHERE i.email=${email} AND i.expires_at>now() ORDER BY i.created_at DESC LIMIT 20`;
  if (id && method === 'POST') return one(await sql`WITH invitation AS (DELETE FROM exam_workspace_invitations WHERE id=${parse(uid,id)} AND email=${email} AND expires_at>now() RETURNING organization_id,role) INSERT INTO exam_memberships (user_id,organization_id,role) SELECT ${identity.id},organization_id,role FROM invitation RETURNING organization_id`);
  return fail(404,'Invitation route not found');
}
export async function manageWorkspace(member: Membership, identity: Identity, method: string, resource: string | undefined, id: string | undefined, json: () => Promise<unknown>) {
  allow(member,orgAdmins);
  const org = member.organization_id;
  if (resource === 'invitations') {
    if (!id && method === 'GET') return sql`SELECT id,email,role,expires_at FROM exam_workspace_invitations WHERE organization_id=${org} AND expires_at>now() ORDER BY created_at DESC LIMIT 100`;
    if (!id && method === 'POST') {
      const input = parse(z.object({email:z.string().trim().email().max(254).transform(e=>e.toLowerCase()),role:limited}),await json());
      return one(await sql`INSERT INTO exam_workspace_invitations (organization_id,email,role,invited_by) VALUES (${org},${input.email},${input.role},${identity.id}) ON CONFLICT (organization_id,email) DO UPDATE SET role=EXCLUDED.role,invited_by=EXCLUDED.invited_by,created_at=now(),expires_at=now()+interval '7 days' RETURNING id,email,role,expires_at`);
    }
    if (id && method === 'DELETE') { one(await sql`DELETE FROM exam_workspace_invitations WHERE organization_id=${org} AND id=${parse(uid,id)} RETURNING id`); return {message:'Invitation cancelled'}; }
  }
  if (resource === 'members') {
    if (!id && method === 'GET') return sql`SELECT m.user_id,m.role,u.name,u.email FROM exam_memberships m LEFT JOIN neon_auth."user" u ON u.id::text=m.user_id WHERE m.organization_id=${org} ORDER BY m.created_at LIMIT 100`;
    if (id && method === 'PATCH') {
      const input = parse(z.object({role:limited}),await json());
      return one(await sql`UPDATE exam_memberships SET role=${input.role} WHERE organization_id=${org} AND user_id=${id} AND role IN ('head_examiner','teacher','examiner','reviewer') RETURNING user_id,role`);
    }
    if (id && method === 'DELETE') {
      one(await sql`DELETE FROM exam_memberships WHERE organization_id=${org} AND user_id=${id} AND role IN ('head_examiner','teacher','examiner','reviewer') RETURNING user_id`);
      return {message:'Member removed'};
    }
  }
  return fail(404,'Workspace route not found');
}

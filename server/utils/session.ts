import { createError } from 'nitro/h3';

export const authBase = process.env.NEON_AUTH_BASE_URL?.replace(/\/$/, '');
export type Identity = { id: string; name: string; email: string; emailVerified: boolean; createdAt: string; updatedAt: string; image?: string };

export function normalizeAuthCookieHeader(header: string, isHttp: boolean) {
  const cookies = new Map<string, string>();
  for (const pair of header.split(';')) {
    const index = pair.indexOf('=');
    if (index < 0) continue;
    let name = pair.slice(0, index).trim();
    const preview = name.startsWith('__Secure_') || name.startsWith('__Host_');
    const secure = name.startsWith('__Secure-') || name.startsWith('__Host-');
    if ((isHttp && secure) || (!isHttp && preview)) continue;
    if (preview) name = name.replace('__Secure_', '__Secure-').replace('__Host_', '__Host-');
    if (!name.startsWith('__Secure-neon-auth.') && !name.startsWith('__Host-neon-auth.') && !name.startsWith('neon-auth.')) continue;
    if (!cookies.has(name)) cookies.set(name, pair.slice(index + 1).trim());
  }
  return [...cookies].map(([name, value]) => `${name}=${value}`).join('; ');
}

export async function getSessionFromCookie(header: string, isHttp: boolean): Promise<Identity | null> {
  if (!authBase) throw createError({ statusCode: 503, statusMessage: 'Neon Auth endpoint is not configured' });
  const cookie = normalizeAuthCookieHeader(header, isHttp);
  if (!cookie) return null;
  const response = await fetch(`${authBase}/get-session`, { headers: { cookie }, signal: AbortSignal.timeout(12000), redirect: 'error' });
  if (response.status >= 500 || response.status === 429) throw createError({ statusCode: 503, statusMessage: 'Authentication is temporarily unavailable' });
  if (!response.ok) return null;
  return ((await response.json()) as { user?: Identity } | null)?.user ?? null;
}

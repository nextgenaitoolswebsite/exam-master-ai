export const neonAuthUrl = process.env.NEON_AUTH_BASE_URL?.replace(/\/+$/, "");
export type AuthUser = { id: string; name: string; email: string; emailVerified: boolean; image?: string };

export function normalizeAuthCookieHeader(raw: string, http: boolean) {
  const cookies = new Map<string, string>();
  for (const part of raw.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    let name = part.slice(0, index).trim();
    const preview = name.startsWith("__Secure_") || name.startsWith("__Host_");
    const secure = name.startsWith("__Secure-") || name.startsWith("__Host-");
    if ((http && secure) || (!http && preview)) continue;
    if (preview) name = name.replace("__Secure_", "__Secure-").replace("__Host_", "__Host-");
    if (!cookies.has(name)) cookies.set(name, part.slice(index + 1).trim());
  }
  return [...cookies].map(([key, value]) => `${key}=${value}`).join("; ");
}

export async function getSessionFromCookie(raw: string, http: boolean) {
  const cookie = normalizeAuthCookieHeader(raw, http);
  if (!cookie || !neonAuthUrl) return null;
  const response = await fetch(`${neonAuthUrl}/get-session`, { headers: { cookie }, redirect: "error", signal: AbortSignal.timeout(10_000) });
  if (!response.ok) return null;
  const session = await response.json() as { user?: AuthUser } | null;
  return session?.user?.id ? session.user : null;
}

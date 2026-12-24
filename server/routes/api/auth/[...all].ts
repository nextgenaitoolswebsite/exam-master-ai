import { defineHandler } from "nitro";
import { getRequestHeaders, getRequestURL, readRawBody } from "nitro/h3";
import { neonAuthUrl, normalizeAuthCookieHeader } from "../../../utils/session";

const allowed = new Set(["accept", "accept-language", "authorization", "content-type", "cookie", "origin", "referer", "user-agent", "x-forwarded-for"]);

export default defineHandler(async (event) => {
  if (!neonAuthUrl) return Response.json({ message: "Neon Auth is not configured." }, { status: 503 });
  const url = getRequestURL(event);
  const http = url.protocol === "http:";
  const prefix = "/api/auth";
  const path = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) || "/" : url.pathname;
  const headers = new Headers();
  for (const [name, value] of Object.entries(getRequestHeaders(event))) {
    const key = name.toLowerCase();
    if (value && allowed.has(key) && (key !== "x-forwarded-for" || process.env.TRUST_AUTH_PROXY_IP === "true")) headers.set(key, value);
  }
  const cookie = normalizeAuthCookieHeader(headers.get("cookie") ?? "", http);
  if (cookie) headers.set("cookie", cookie);
  else headers.delete("cookie");

  const body = event.method === "GET" || event.method === "HEAD" ? undefined : await readRawBody(event, false);
  let upstream: Response;
  try {
    upstream = await fetch(`${neonAuthUrl}${path}${url.search}`, {
      method: event.method, headers, body: body as BodyInit | undefined,
      redirect: "manual", signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return Response.json({ message: "Neon Auth is temporarily unavailable. Please try again." }, { status: 502 });
  }

  const responseHeaders = new Headers({ "cache-control": "no-store" });
  for (const name of ["content-type", "location", "retry-after"]) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  for (let value of upstream.headers.getSetCookie?.() ?? []) {
    value = value.replace(/;[ ]*Domain=[^;]*/gi, "");
    if (http) {
      value = value.replaceAll("__Secure-", "__Secure_").replaceAll("__Host-", "__Host_")
        .replaceAll("; Secure", "").replaceAll(";Secure", "").replaceAll("; Partitioned", "").replaceAll(";Partitioned", "")
        .replaceAll("; SameSite=None", "; SameSite=Lax").replaceAll(";SameSite=None", ";SameSite=Lax");
    }
    responseHeaders.append("set-cookie", value);
  }
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
});

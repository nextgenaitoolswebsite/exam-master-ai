import { defineHandler } from 'nitro';
import { createError, getRequestHeaders, getRequestURL, readRawBody } from 'nitro/h3';
import { authBase, normalizeAuthCookieHeader } from '../../../utils/session';

const forwarded = new Set(['accept', 'accept-language', 'authorization', 'content-type', 'cookie', 'origin', 'referer', 'user-agent']);

export default defineHandler(async (event) => {
  if (!authBase) throw createError({ statusCode: 503, statusMessage: 'Neon Auth endpoint is not configured' });
  const url = getRequestURL(event);
  const path = url.pathname.slice('/api/auth'.length);
  if (!/^\/[a-z0-9/_-]+$/i.test(path)) throw createError({ statusCode: 404, statusMessage: 'Auth route not found' });
  const isHttp = url.protocol === 'http:';
  const headers = new Headers();
  for (const [name, value] of Object.entries(getRequestHeaders(event))) {
    if (value && forwarded.has(name)) headers.set(name, value);
  }
  const cookie = normalizeAuthCookieHeader(headers.get('cookie') ?? '', isHttp);
  if (cookie) headers.set('cookie', cookie);
  else headers.delete('cookie');
  const body = ['GET', 'HEAD'].includes(event.method) ? undefined : await readRawBody(event, false);
  const upstream = await fetch(`${authBase}${path}${url.search}`, { method: event.method, body: body as BodyInit | undefined, headers, redirect: 'manual', signal: AbortSignal.timeout(15000) });
  const responseHeaders = new Headers({ 'cache-control': 'no-store' });
  upstream.headers.forEach((value, key) => {
    if (!['set-cookie', 'content-length', 'content-encoding', 'cache-control', 'transfer-encoding', 'connection'].includes(key)) responseHeaders.set(key, value);
  });
  for (let cookie of upstream.headers.getSetCookie()) {
    cookie = cookie.replace(/;[ ]*Domain=[^;]*/gi, '');
    if (isHttp) {
      cookie = cookie.replaceAll('__Secure-', '__Secure_').replaceAll('__Host-', '__Host_')
        .replaceAll('; Secure', '').replaceAll(';Secure', '').replaceAll('; Partitioned', '').replaceAll(';Partitioned', '')
        .replaceAll('; SameSite=None', '; SameSite=Lax').replaceAll(';SameSite=None', ';SameSite=Lax');
    }
    responseHeaders.append('set-cookie', cookie);
  }
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
});

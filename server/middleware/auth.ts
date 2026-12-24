import { defineHandler } from 'nitro';
import { createError, getRequestHeader, getRequestURL, setResponseHeader } from 'nitro/h3';
import { getSessionFromCookie } from '../utils/session';

export default defineHandler(async (event) => {
  const url = getRequestURL(event);
  if (!url.pathname.startsWith('/api/') || url.pathname.startsWith('/api/auth/')) return;
  setResponseHeader(event, 'Cache-Control', 'private, no-store');
  const origin = getRequestHeader(event, 'origin');
  if (!['GET', 'HEAD'].includes(event.method) && (origin !== (process.env.APP_ORIGIN || url.origin) || getRequestHeader(event, 'sec-fetch-site') === 'cross-site')) {
    throw createError({ statusCode: 403, statusMessage: 'Cross-origin writes are not allowed' });
  }
  const identity = await getSessionFromCookie(getRequestHeader(event, 'cookie') ?? '', url.protocol === 'http:');
  if (!identity) throw createError({ statusCode: 401, statusMessage: 'Sign in to continue' });
  event.context.identity = identity;
});

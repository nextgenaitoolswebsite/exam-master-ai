import { defineHandler } from "nitro";
import { createError, getRequestHeader, getRequestURL, setResponseHeader } from "nitro/h3";
import { getSessionFromCookie } from "../utils/session";

export default defineHandler(async (event) => {
  const url = getRequestURL(event);
  if (!url.pathname.startsWith("/api/") || url.pathname.startsWith("/api/auth/")) return;
  setResponseHeader(event, "cache-control", "private, no-store");
  const origin = getRequestHeader(event, "origin");
  if (!["GET", "HEAD"].includes(event.method) && origin !== (process.env.APP_ORIGIN || url.origin)) {
    throw createError({ statusCode: 403, message: "Invalid origin" });
  }
  const user = await getSessionFromCookie(getRequestHeader(event, "cookie") ?? "", url.protocol === "http:").catch(() => {
    throw createError({ statusCode: 503, message: "Could not verify your session" });
  });
  if (!user) throw createError({ statusCode: 401, message: "Please sign in" });
  event.context.examUser = user;
});

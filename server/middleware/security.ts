import {
  defineEventHandler,
  getHeader,
  setResponseHeaders,
  createError,
} from "h3";
import { useRuntimeConfig } from "#imports";
export default defineEventHandler((event) => {
  setResponseHeaders(event, {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "same-origin",
    "Cache-Control": "no-store",
  });
  if (["POST", "PUT", "PATCH", "DELETE"].includes(event.method)) {
    const config = useRuntimeConfig(event);
    if (getHeader(event, "origin") !== config.publicOrigin)
      throw createError({
        statusCode: 403,
        statusMessage: "This action requires the application origin.",
      });
    if (
      !/^application\/json(?:;|$)/i.test(getHeader(event, "content-type") ?? "")
    )
      throw createError({
        statusCode: 415,
        statusMessage: "Use application/json.",
      });
    if (Number(getHeader(event, "content-length") ?? 0) > 65536)
      throw createError({
        statusCode: 413,
        statusMessage: "Request is too large.",
      });
  }
});

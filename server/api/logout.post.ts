import { defineEventHandler } from "h3";
import { requireIdentity, sessionCookie } from "../utils/auth";
export default defineEventHandler((event) => {
  requireIdentity(event);
  sessionCookie(event, "", 0);
  return { ok: true };
});

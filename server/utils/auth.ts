import type { H3Event } from "h3";
import { getCookie, setCookie, createError, getRequestIP } from "h3";
import { useRuntimeConfig } from "#imports";
import { verifySession, type Identity } from "../../shared/session";
export const identities: Identity[] = [
  {
    userId: "owner",
    tenantId: "11111111-1111-4111-8111-111111111111",
    email: "owner@example.com",
    workspace: "Studio Demo",
  },
  {
    userId: "harbor",
    tenantId: "22222222-2222-4222-8222-222222222222",
    email: "harbor@example.com",
    workspace: "Harbor Shop",
  },
];
export function requireIdentity(event: H3Event): Identity {
  const config = useRuntimeConfig(event),
    identity = verifySession(
      getCookie(event, "funnel_session") ?? "",
      config.sessionSecret,
    );
  if (!identity)
    throw createError({
      statusCode: 401,
      statusMessage: "Sign in to your workspace.",
    });
  return identity;
}
export function sessionCookie(event: H3Event, value: string, age: number) {
  const config = useRuntimeConfig(event);
  setCookie(event, "funnel_session", value, {
    httpOnly: true,
    sameSite: "strict",
    secure: String(config.secureCookies) === "true",
    path: "/",
    maxAge: age,
  });
}
const buckets = new Map<string, { count: number; expires: number }>();
export function limitLogin(event: H3Event) {
  const now = Date.now(),
    key = getRequestIP(event, { xForwardedFor: false }) ?? "unknown";
  for (const [id, bucket] of buckets)
    if (bucket.expires <= now) buckets.delete(id);
  let bucket = buckets.get(key);
  if (!bucket) {
    if (buckets.size >= 10000)
      throw createError({
        statusCode: 429,
        statusMessage: "Please wait before trying again.",
      });
    bucket = { count: 0, expires: now + 60000 };
    buckets.set(key, bucket);
  }
  if (++bucket.count > 20)
    throw createError({
      statusCode: 429,
      statusMessage: "Please wait before trying again.",
    });
}

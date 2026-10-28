import { z } from "zod";
import { timingSafeEqual } from "node:crypto";
import { defineEventHandler, readBody, createError } from "h3";
import { useRuntimeConfig } from "#imports";
import { identities, limitLogin, sessionCookie } from "../utils/auth";
import { signSession } from "../../shared/session";
export default defineEventHandler(async (event) => {
  limitLogin(event);
  const parsed = z
    .object({ email: z.email().max(254), password: z.string().min(1).max(128) })
    .strict()
    .safeParse(await readBody(event));
  if (!parsed.success)
    throw createError({
      statusCode: 400,
      statusMessage: "Enter a valid email and password.",
    });
  const config = useRuntimeConfig(event),
    identity = identities.find(
      (i) => i.email === parsed.data.email.toLowerCase(),
    ),
    a = Buffer.from(parsed.data.password),
    b = Buffer.from(config.demoPassword);
  if (!identity || a.length !== b.length || !timingSafeEqual(a, b))
    throw createError({
      statusCode: 401,
      statusMessage: "Invalid email or password.",
    });
  sessionCookie(event, signSession(identity, config.sessionSecret), 900);
  return identity;
});

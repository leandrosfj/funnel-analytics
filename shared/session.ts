import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
export interface Identity {
  userId: string;
  tenantId: string;
  email: string;
  workspace: string;
}
const claimSchema = z
  .object({
    v: z.literal(1),
    userId: z.string().min(1).max(48),
    tenantId: z.uuid(),
    email: z.email(),
    workspace: z.string().min(1).max(80),
    iat: z.number().int(),
    exp: z.number().int(),
  })
  .strict();
export function signSession(
  identity: Identity,
  secret: string,
  now = Date.now(),
): string {
  if (Buffer.byteLength(secret) < 32)
    throw new Error("Session secret must be at least 32 bytes.");
  const payload = Buffer.from(
    JSON.stringify({ v: 1, ...identity, iat: now, exp: now + 900000 }),
  ).toString("base64url");
  return (
    payload +
    "." +
    createHmac("sha256", secret).update(payload).digest("base64url")
  );
}
export function verifySession(
  token: string,
  secret: string,
  now = Date.now(),
): Identity | null {
  try {
    if (token.length > 2048 || Buffer.byteLength(secret) < 32) return null;
    const parts = token.split(".");
    if (parts.length !== 2 || !parts.every((p) => /^[A-Za-z0-9_-]+$/.test(p)))
      return null;
    const expected = createHmac("sha256", secret).update(parts[0]!).digest(),
      provided = Buffer.from(parts[1]!, "base64url");
    if (
      expected.length !== provided.length ||
      !timingSafeEqual(expected, provided)
    )
      return null;
    const result = claimSchema.safeParse(
      JSON.parse(Buffer.from(parts[0]!, "base64url").toString("utf8")),
    );
    if (!result.success) return null;
    const c = result.data;
    if (c.iat > now || c.exp <= now || c.exp - c.iat !== 900000) return null;
    return {
      userId: c.userId,
      tenantId: c.tenantId,
      email: c.email,
      workspace: c.workspace,
    };
  } catch {
    return null;
  }
}

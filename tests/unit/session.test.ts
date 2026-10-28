import { it, expect } from "vitest";
import { signSession, verifySession } from "../../shared/session";
const identity = {
  userId: "owner",
  tenantId: "11111111-1111-4111-8111-111111111111",
  email: "owner@example.com",
  workspace: "Studio Demo",
};
const secret = "test-only-session-secret-with-at-least-32-bytes";
it("accepts an authentic session and rejects tampering, wrong key and expiry", () => {
  const token = signSession(identity, secret, 1000);
  expect(verifySession(token, secret, 2000)).toEqual(identity);
  expect(verifySession(token + "x", secret, 2000)).toBeNull();
  expect(
    verifySession(token, "a-different-secret-that-is-long-enough", 2000),
  ).toBeNull();
  expect(verifySession(token, secret, 901001)).toBeNull();
});

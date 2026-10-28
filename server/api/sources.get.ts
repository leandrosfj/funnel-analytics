import { defineEventHandler, createError } from "h3";
import { requireIdentity } from "../utils/auth";
import { tenantDb } from "../utils/database";
import { sources } from "../utils/schema";
export default defineEventHandler(async (event) => {
  const identity = requireIdentity(event);
  try {
    return await tenantDb(identity.tenantId, (tx) =>
      tx
        .select({
          id: sources.id,
          name: sources.name,
          channel: sources.channel,
        })
        .from(sources),
    );
  } catch {
    throw createError({
      statusCode: 503,
      statusMessage: "Sources could not be loaded.",
    });
  }
});

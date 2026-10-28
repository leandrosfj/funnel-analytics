import { defineEventHandler, createError } from "h3";
import { requireIdentity } from "../utils/auth";
import { tenantDb } from "../utils/database";
import { funnels } from "../utils/schema";
export default defineEventHandler(async (event) => {
  const identity = requireIdentity(event);
  let rows;
  try {
    rows = await tenantDb(identity.tenantId, (tx) =>
      tx.select().from(funnels).limit(1),
    );
  } catch {
    throw createError({
      statusCode: 503,
      statusMessage: "The canvas could not be loaded.",
    });
  }
  if (!rows[0])
    throw createError({ statusCode: 404, statusMessage: "Canvas not found." });
  return {
    id: rows[0].id,
    name: rows[0].name,
    revision: rows[0].revision,
    canvas: rows[0].canvas,
  };
});

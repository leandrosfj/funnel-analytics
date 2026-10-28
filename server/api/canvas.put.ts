import { defineEventHandler, readBody, createError } from "h3";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { canvasSchema } from "../../shared/canvas";
import { requireIdentity } from "../utils/auth";
import { tenantDb } from "../utils/database";
import { sources, funnels } from "../utils/schema";
export default defineEventHandler(async (event) => {
  const identity = requireIdentity(event),
    parsed = z
      .object({
        expectedRevision: z.number().int().positive(),
        canvas: canvasSchema,
      })
      .strict()
      .safeParse(await readBody(event));
  if (!parsed.success)
    throw createError({
      statusCode: 400,
      statusMessage:
        "Check node types, identifiers, source bindings, positions and forward connections.",
    });
  try {
    return await tenantDb(identity.tenantId, async (tx) => {
      const existing = (await tx.select().from(funnels).limit(1))[0];
      if (!existing)
        throw createError({
          statusCode: 404,
          statusMessage: "Canvas not found.",
        });
      const ids = new Set(
        (await tx.select({ id: sources.id }).from(sources)).map((s) => s.id),
      );
      if (
        parsed.data.canvas.nodes.some((n) => n.sourceId && !ids.has(n.sourceId))
      )
        throw createError({
          statusCode: 400,
          statusMessage: "A source is not available in this workspace.",
        });
      const rows = await tx
        .update(funnels)
        .set({
          canvas: parsed.data.canvas,
          revision: existing.revision + 1,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(funnels.id, existing.id),
            eq(funnels.revision, parsed.data.expectedRevision),
          ),
        )
        .returning();
      if (!rows[0])
        throw createError({
          statusCode: 409,
          statusMessage:
            "The canvas changed in another tab. Reload before saving.",
        });
      return {
        id: rows[0].id,
        name: rows[0].name,
        revision: rows[0].revision,
        canvas: rows[0].canvas,
      };
    });
  } catch (error) {
    if (error && typeof error === "object" && "statusCode" in error)
      throw error;
    throw createError({
      statusCode: 503,
      statusMessage: "The canvas could not be saved.",
    });
  }
});

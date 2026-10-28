import { defineEventHandler, getQuery, createError } from "h3";
import { z } from "zod";
import { requireIdentity } from "../utils/auth";
import { tenantDb } from "../utils/database";
import { funnels, sources } from "../utils/schema";
import { sourceMetrics } from "../utils/provider";
import {
  periodRange,
  summarizeSource,
  consolidate,
  compare,
} from "../../shared/metrics";
export default defineEventHandler(async (event) => {
  const identity = requireIdentity(event);
  const parsed = z
    .object({
      from: z.string(),
      to: z.string(),
      scenario: z
        .enum(["live", "zero", "empty", "degraded", "offline"])
        .default("live"),
    })
    .strict()
    .safeParse(getQuery(event));
  if (!parsed.success)
    throw createError({
      statusCode: 400,
      statusMessage: "Use valid period and scenario parameters.",
    });
  const { from, to, scenario } = parsed.data;
  let range;
  try {
    range = periodRange(from, to);
  } catch (error) {
    throw createError({
      statusCode: 400,
      statusMessage: error instanceof Error ? error.message : "Invalid period.",
    });
  }
  let records;
  let allowed = new Set<string>();
  try {
    const snapshot = await tenantDb(identity.tenantId, async (tx) => ({
      records: await tx.select().from(funnels).limit(1),
      sources: await tx.select({ id: sources.id }).from(sources),
    }));
    records = snapshot.records;
    allowed = new Set(snapshot.sources.map((s) => s.id));
  } catch {
    throw createError({
      statusCode: 503,
      statusMessage: "Required storage is unavailable.",
    });
  }
  const funnel = records[0];
  if (!funnel)
    throw createError({ statusCode: 404, statusMessage: "Canvas not found." });
  const ids = [
    ...new Set(
      funnel.canvas.nodes.flatMap((n) => (n.sourceId ? [n.sourceId] : [])),
    ),
  ];
  const periods = await Promise.all(
    ids.map(async (id) => ({
      id,
      current: allowed.has(id)
        ? await sourceMetrics(id, from, to, scenario)
        : summarizeSource(id, null, from, to),
      previous: allowed.has(id)
        ? await sourceMetrics(
            id,
            range.previousFrom,
            range.previousTo,
            scenario,
          )
        : summarizeSource(id, null, range.previousFrom, range.previousTo),
    })),
  );
  const current = consolidate(periods.map((p) => p.current)),
    previous = consolidate(periods.map((p) => p.previous));
  const nodes = funnel.canvas.nodes.map((node) => ({
    id: node.id,
    current:
      periods.find((p) => p.id === node.sourceId)?.current ??
      summarizeSource(null, [], from, to),
    previous:
      periods.find((p) => p.id === node.sourceId)?.previous ??
      summarizeSource(null, [], range.previousFrom, range.previousTo),
  }));
  return {
    revision: funnel.revision,
    from,
    to,
    previousFrom: range.previousFrom,
    previousTo: range.previousTo,
    scenario,
    nodes,
    current,
    previous,
    comparison: compare(current, previous),
    comparisonReason: compare(current, previous)
      ? null
      : "Comparison requires complete data for the same connected sources in both periods.",
  };
});

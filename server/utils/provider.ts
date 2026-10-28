import { useRuntimeConfig } from "#imports";
import { summarizeSource, type SourcePeriod } from "../../shared/metrics";
export async function sourceMetrics(
  sourceId: string,
  from: string,
  to: string,
  scenario: string,
): Promise<SourcePeriod> {
  const c = useRuntimeConfig();
  try {
    const query = new URLSearchParams({ sourceId, from, to, scenario });
    const response = await fetch(c.metricsUrl + "/metrics?" + query, {
      headers: { "x-api-key": c.metricsKey },
      signal: AbortSignal.timeout(1000),
    });
    if (!response.ok) throw new Error("Provider unavailable");
    if (Number(response.headers.get("content-length") ?? 0) > 131072)
      throw new Error("Provider response too large");
    const body = await response.text();
    if (body.length > 131072) throw new Error("Provider response too large");
    const parsed: unknown = JSON.parse(body);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !("rows" in parsed) ||
      !Array.isArray(parsed.rows)
    )
      throw new Error("Invalid provider schema");
    return summarizeSource(sourceId, parsed.rows, from, to);
  } catch {
    return summarizeSource(sourceId, null, from, to);
  }
}

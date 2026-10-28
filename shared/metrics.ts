import { z } from "zod";
export type DataState =
  | "has-data"
  | "no-source-for-period"
  | "no-source-bound"
  | "source-degraded"
  | "upstream-unreachable";
export interface Raw {
  impressions: number;
  clicks: number;
  leads: number;
  sales: number;
  costCents: number;
  revenueCents: number;
}
export interface Daily extends Raw {
  date: string;
}
export interface Rates {
  ctr: number | null;
  cplCents: number | null;
  conversion: number | null;
  costPerSaleCents: number | null;
  leadRate: number | null;
}
export interface SourcePeriod {
  sourceId: string | null;
  state: DataState;
  raw: Raw | null;
  rates: Rates | null;
  days: Array<Daily | null>;
  from: string;
  to: string;
}
export interface Consolidated {
  sourceIds: string[];
  raw: Raw | null;
  rates: Rates | null;
  partial: boolean;
  days: Array<{
    date: string;
    clicks: number | null;
    sales: number | null;
    costCents: number | null;
    partial: boolean;
  }>;
}
const DAY = 86400000;
export function validDate(value: string): boolean {
  const date = new Date(value + "T00:00:00Z");
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}
export function periodRange(
  from: string,
  to: string,
): { dates: string[]; previousFrom: string; previousTo: string } {
  if (!validDate(from) || !validDate(to))
    throw new Error("Use valid UTC calendar dates.");
  const start = Date.parse(from + "T00:00:00Z"),
    end = Date.parse(to + "T00:00:00Z"),
    count = (end - start) / DAY;
  if (count < 1 || count > 90)
    throw new Error("Select 1 to 90 days; the end date is exclusive.");
  return {
    dates: Array.from({ length: count }, (_, i) =>
      new Date(start + i * DAY).toISOString().slice(0, 10),
    ),
    previousFrom: new Date(start - count * DAY).toISOString().slice(0, 10),
    previousTo: from,
  };
}
export function sumRows(rows: Raw[]): Raw {
  return rows.reduce(
    (a, b) => ({
      impressions: a.impressions + b.impressions,
      clicks: a.clicks + b.clicks,
      leads: a.leads + b.leads,
      sales: a.sales + b.sales,
      costCents: a.costCents + b.costCents,
      revenueCents: a.revenueCents + b.revenueCents,
    }),
    {
      impressions: 0,
      clicks: 0,
      leads: 0,
      sales: 0,
      costCents: 0,
      revenueCents: 0,
    },
  );
}
export function rates(raw: Raw): Rates {
  const divide = (a: number, b: number) => (b === 0 ? null : a / b);
  return {
    ctr: divide(raw.clicks, raw.impressions),
    cplCents: divide(raw.costCents, raw.leads),
    conversion: divide(raw.sales, raw.leads),
    costPerSaleCents: divide(raw.costCents, raw.sales),
    leadRate: divide(raw.leads, raw.clicks),
  };
}
const number = z.number().int().nonnegative().max(1e9);
const dailySchema = z
  .object({
    date: z.string().refine(validDate),
    impressions: number,
    clicks: number,
    leads: number,
    sales: number,
    costCents: number,
    revenueCents: number,
  })
  .strict();
export function summarizeSource(
  sourceId: string | null,
  rows: unknown[] | null,
  from: string,
  to: string,
): SourcePeriod {
  const { dates } = periodRange(from, to),
    allowed = new Set(dates),
    seen = new Set<string>(),
    valid = new Map<string, Daily>();
  const result = (state: DataState): SourcePeriod => {
    const days = dates.map((d) => valid.get(d) ?? null),
      raw = valid.size ? sumRows([...valid.values()]) : null;
    return {
      sourceId,
      state,
      raw,
      rates: raw ? rates(raw) : null,
      days,
      from,
      to,
    };
  };
  if (!sourceId) return result("no-source-bound");
  if (rows === null || rows.length > 90) return result("upstream-unreachable");
  if (rows.length === 0) return result("no-source-for-period");
  let invalid = false;
  for (const row of rows) {
    const date =
      row && typeof row === "object" && "date" in row
        ? (row as { date: unknown }).date
        : null;
    if (typeof date === "string" && validDate(date)) {
      if (!allowed.has(date) || seen.has(date)) {
        valid.clear();
        return result("upstream-unreachable");
      }
      seen.add(date);
    }
    const parsed = dailySchema.safeParse(row);
    if (parsed.success) valid.set(parsed.data.date, parsed.data);
    else invalid = true;
  }
  if (valid.size === 0) return result("upstream-unreachable");
  return result(
    valid.size === dates.length && !invalid ? "has-data" : "source-degraded",
  );
}
export function consolidate(sources: SourcePeriod[]): Consolidated {
  const unique = new Map<string, SourcePeriod>();
  for (const source of sources)
    if (source.sourceId && !unique.has(source.sourceId))
      unique.set(source.sourceId, source);
  const values = [...unique.values()],
    sourceIds = [...unique.keys()].sort();
  if (values.some((s) => s.from !== values[0]?.from || s.to !== values[0]?.to))
    throw new Error("Source periods must match.");
  const available = values.flatMap((s) => (s.raw ? [s.raw] : [])),
    raw = available.length ? sumRows(available) : null;
  const dates = values[0]
    ? periodRange(values[0].from, values[0].to).dates
    : [];
  const days = dates.map((date, i) => {
    const rows = values.flatMap((s) => (s.days[i] ? [s.days[i]!] : [])),
      daily = rows.length ? sumRows(rows) : null;
    return {
      date,
      clicks: daily?.clicks ?? null,
      sales: daily?.sales ?? null,
      costCents: daily?.costCents ?? null,
      partial: rows.length < values.length,
    };
  });
  return {
    sourceIds,
    raw,
    rates: raw ? rates(raw) : null,
    partial: values.some((s) => s.state !== "has-data"),
    days,
  };
}
export function compare(
  current: Consolidated,
  previous: Consolidated,
): {
  clicksDelta: number;
  salesDelta: number;
  costDeltaCents: number;
  clicksChange: number | null;
} | null {
  if (
    !current.raw ||
    !previous.raw ||
    current.partial ||
    previous.partial ||
    current.sourceIds.join(",") !== previous.sourceIds.join(",")
  )
    return null;
  return {
    clicksDelta: current.raw.clicks - previous.raw.clicks,
    salesDelta: current.raw.sales - previous.raw.sales,
    costDeltaCents: current.raw.costCents - previous.raw.costCents,
    clicksChange:
      previous.raw.clicks === 0
        ? null
        : (current.raw.clicks - previous.raw.clicks) / previous.raw.clicks,
  };
}

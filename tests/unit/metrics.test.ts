import { describe, it, expect } from "vitest";
import {
  rates,
  sumRows,
  periodRange,
  summarizeSource,
  consolidate,
  compare,
  type Daily,
} from "../../shared/metrics";
const row = (date: string, values: Partial<Daily> = {}): Daily => ({
  date,
  impressions: 0,
  clicks: 0,
  leads: 0,
  sales: 0,
  costCents: 0,
  revenueCents: 0,
  ...values,
});
describe("raw metric arithmetic", () => {
  it("recalculates 1/2 and 1/100 as 2/102 rather than average ratios", () => {
    const raw = sumRows([
      row("2026-10-25", {
        impressions: 2,
        clicks: 1,
        costCents: 500,
        leads: 1,
      }),
      row("2026-10-26", {
        impressions: 100,
        clicks: 1,
        costCents: 900,
        leads: 3,
      }),
    ]);
    expect(rates(raw).ctr).toBeCloseTo(2 / 102);
    expect(rates(raw).cplCents).toBe(350);
  });
  it("keeps valid zeros and null undefined ratios", () => {
    expect(rates(row("2026-10-25"))).toEqual({
      ctr: null,
      cplCents: null,
      conversion: null,
      costPerSaleCents: null,
      leadRate: null,
    });
  });
  it("rejects invalid calendar dates and overlong/reversed ranges", () => {
    for (const [from, to] of [
      ["2026-02-30", "2026-03-02"],
      ["2026-01-01", "2026-10-27"],
      ["2026-10-27", "2026-10-27"],
    ])
      expect(() => periodRange(from!, to!)).toThrow();
  });
  it("uses exclusive end and an equal-length previous period", () => {
    expect(periodRange("2026-10-25", "2026-10-28")).toEqual({
      dates: ["2026-10-25", "2026-10-26", "2026-10-27"],
      previousFrom: "2026-10-22",
      previousTo: "2026-10-25",
    });
  });
});
describe("data states", () => {
  it("distinguishes unbound, empty and unreachable without zeros", () => {
    expect(summarizeSource(null, [], "2026-10-25", "2026-10-27").state).toBe(
      "no-source-bound",
    );
    expect(summarizeSource("a", [], "2026-10-25", "2026-10-27").state).toBe(
      "no-source-for-period",
    );
    expect(
      summarizeSource("a", null, "2026-10-25", "2026-10-27"),
    ).toMatchObject({ state: "upstream-unreachable", raw: null });
  });
  it("treats complete zero days as available", () => {
    expect(
      summarizeSource(
        "a",
        [row("2026-10-25"), row("2026-10-26")],
        "2026-10-25",
        "2026-10-27",
      ),
    ).toMatchObject({
      state: "has-data",
      raw: { clicks: 0 },
      rates: { ctr: null },
    });
  });
  it("marks missing days or discarded invalid rows partial with null gaps", () => {
    const result = summarizeSource(
      "a",
      [row("2026-10-25", { clicks: 2 }), { date: "2026-10-26", clicks: 4 }],
      "2026-10-25",
      "2026-10-27",
    );
    expect(result.state).toBe("source-degraded");
    expect(result.raw?.clicks).toBe(2);
    expect(result.days[1]).toBeNull();
  });
  it("rejects duplicate dates, foreign dates and wholly invalid rows", () => {
    for (const rows of [
      [row("2026-10-25"), row("2026-10-25")],
      [row("2026-10-24")],
      [{ date: "2026-10-25", clicks: -1 }],
    ])
      expect(summarizeSource("a", rows, "2026-10-25", "2026-10-27").state).toBe(
        "upstream-unreachable",
      );
  });
  it("deduplicates repeated source bindings before totals", () => {
    const a = summarizeSource(
      "a",
      [row("2026-10-25", { clicks: 2 })],
      "2026-10-25",
      "2026-10-26",
    );
    expect(consolidate([a, a]).raw?.clicks).toBe(2);
  });
  it("never compares failed previous data as zero", () => {
    const a = consolidate([
      summarizeSource(
        "a",
        [row("2026-10-25", { clicks: 2 })],
        "2026-10-25",
        "2026-10-26",
      ),
    ]);
    const failed = consolidate([
      summarizeSource("a", null, "2026-10-24", "2026-10-25"),
    ]);
    expect(failed.raw).toBeNull();
    expect(compare(a, failed)).toBeNull();
  });
  it("compares complete identical source sets and keeps zero-base percentage null", () => {
    const a = consolidate([
      summarizeSource(
        "a",
        [row("2026-10-25", { clicks: 2 })],
        "2026-10-25",
        "2026-10-26",
      ),
    ]);
    const b = consolidate([
      summarizeSource("a", [row("2026-10-24")], "2026-10-24", "2026-10-25"),
    ]);
    expect(compare(a, b)).toMatchObject({ clicksDelta: 2, clicksChange: null });
    const other = consolidate([
      summarizeSource("b", [row("2026-10-24")], "2026-10-24", "2026-10-25"),
    ]);
    expect(compare(a, other)).toBeNull();
  });
});

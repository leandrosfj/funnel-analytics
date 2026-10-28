import http from "node:http";
const key = process.env.METRICS_KEY;
if (!key) throw new Error("METRICS_KEY is required.");
const known = new Map(
  [
    "33333333-3333-4333-8333-333333333331",
    "33333333-3333-4333-8333-333333333332",
    "44444444-4444-4444-8444-444444444441",
    "44444444-4444-4444-8444-444444444442",
  ].map((id, i) => [id, i]),
);
const respond = (res, status, data) => {
  res.writeHead(status, {
    "content-type": "application/json",
    "cache-control": "no-store",
  });
  res.end(JSON.stringify(data));
};
http
  .createServer((req, res) => {
    try {
      const url = new URL(req.url, "http://metrics");
      if (url.pathname === "/health")
        return respond(res, 200, { status: "ok" });
      if (req.method !== "GET" || url.pathname !== "/metrics")
        return respond(res, 404, { error: "Not found" });
      if (req.headers["x-api-key"] !== key)
        return respond(res, 403, { error: "Forbidden" });
      const source = known.get(url.searchParams.get("sourceId")),
        from = url.searchParams.get("from"),
        to = url.searchParams.get("to"),
        scenario = url.searchParams.get("scenario") || "live";
      const valid = (value) =>
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        Number.isFinite(Date.parse(value + "T00:00:00Z")) &&
        new Date(value + "T00:00:00Z").toISOString().slice(0, 10) === value;
      if (
        source === undefined ||
        !valid(from) ||
        !valid(to) ||
        !["live", "empty", "zero", "degraded", "offline"].includes(scenario)
      )
        return respond(res, 400, { error: "Invalid query" });
      const start = Date.parse(from + "T00:00:00Z"),
        count = (Date.parse(to + "T00:00:00Z") - start) / 86400000;
      if (count < 1 || count > 90)
        return respond(res, 400, { error: "Invalid range" });
      if (scenario === "offline")
        return respond(res, 503, {
          error: "Synthetic provider is unavailable",
        });
      const rows = [];
      if (scenario !== "empty")
        for (let i = 0; i < count; i++) {
          if (scenario === "degraded" && i % 3 === 0) continue;
          const date = new Date(start + i * 86400000)
              .toISOString()
              .slice(0, 10),
            day = Math.abs(
              Math.floor((start + i * 86400000) / 86400000) + source * 13,
            ),
            zero = scenario === "zero";
          const sales = zero ? 0 : 3 + (day % 4);
          rows.push({
            date,
            impressions: zero ? 0 : 3000 + (day % 17) * 230 + source * 500,
            clicks: zero ? 0 : 140 + (day % 11) * 17 + source * 25,
            leads: zero ? 0 : 15 + (day % 9) + source * 3,
            sales,
            costCents: zero ? 0 : 12300 + (day % 13) * 1170,
            revenueCents: sales * 4900,
          });
        }
      respond(res, 200, { rows });
    } catch {
      respond(res, 400, { error: "Invalid request" });
    }
  })
  .listen(4000, "0.0.0.0", () =>
    console.log(
      JSON.stringify({ event: "synthetic_metrics_ready", port: 4000 }),
    ),
  );

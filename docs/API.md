# HTTP API

All responses are JSON. Local base URL: `http://localhost:3001`. Mutations require the exact configured Origin and `Content-Type: application/json`; the browser sends these naturally. No caller-supplied tenant parameter is supported. Cookie examples use a disposable local cookie jar; do not commit it.

```sh
curl -sS -c /tmp/funnel-demo.cookies http://localhost:3001/api/login   -H 'Origin: http://localhost:3001' -H 'Content-Type: application/json'   --data '{"email":"owner@example.com","password":"DemoFunnel2026!"}'
curl -sS -b /tmp/funnel-demo.cookies http://localhost:3001/api/sources
curl -sS -b /tmp/funnel-demo.cookies   'http://localhost:3001/api/report?from=2026-10-21&to=2026-10-28&scenario=live'
```

| Method/path      | Input                                 | Result                                                             |
| ---------------- | ------------------------------------- | ------------------------------------------------------------------ |
| GET /api/health  | None                                  | Storage readiness, no credentials                                  |
| POST /api/login  | email, password                       | Signed session cookie and fictional identity                       |
| POST /api/logout | Empty JSON object                     | Expired cookie                                                     |
| GET /api/me      | Session cookie                        | id/email/tenant identity                                           |
| GET /api/sources | Session cookie                        | Visible source id/name/channel only                                |
| GET /api/canvas  | Session cookie                        | id/name/revision/canvas                                            |
| PUT /api/canvas  | expectedRevision, canvas              | New saved revision/canvas                                          |
| GET /api/report  | from, exclusive to, optional scenario | Current/prior totals, per-node states, daily series and comparison |

Report scenarios: `live`, `zero`, `empty`, `degraded`, `offline`. They are synthetic demonstration controls; provider authorization still applies to every metrics call. Repeated query parameters and unexpected fields are rejected by strict query validation.

To edit safely: fetch `/api/canvas`, preserve the returned `revision`, edit permitted node/edge fields, and PUT `{ "expectedRevision": <revision>, "canvas": <edited canvas> }` with the same cookie/Origin/JSON headers. On 409, fetch the latest version and explicitly reapply the desired changes. Do not automatically retry a stale overwrite. A foreign source ID returns 400 even if its UUID is known.

## Report shape

`from`, `to`, `previousFrom`, `previousTo` describe exact intervals. `nodes[]` contains `{id,current,previous}` where each period includes state, sourceId, raw, rates and nullable daily rows. `current` and `previous` contain distinct source IDs, raw/rates, partial and a daily subtotal series. `comparison` contains absolute clicks/sales/cost deltas and nullable relative clicks change, or null with `comparisonReason`. The provider URL/key are never included.

## Errors

400 invalid fields/dates/graph/source; 401 absent/invalid/expired session; 403 mutation Origin mismatch; 409 revision conflict; 413 declared oversized body; 415 non-JSON mutation; 429 bounded login rate limit; 503 unavailable required storage. Upstream metric failures are a successful report with explicit unknown/partial data, not a fabricated zero report. Generic errors avoid database connection strings and provider keys.

The private provider exposes GET `/health` and keyed GET `/metrics?sourceId=...&from=...&to=...&scenario=...` within Compose. It is not a public browser API and no host port is published.

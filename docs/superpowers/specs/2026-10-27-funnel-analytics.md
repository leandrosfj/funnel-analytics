# Funnel Analytics — independent local MVP

Approved direction: the user delegated the next least-complex project and implementation choices, requested unattended execution and will review in the morning. Implement the neutral portfolio guide's complete funnel-analytics MVP; do not request interim approvals. This specification records the assistant's concrete choices, not additional user decisions.

## Scope

A responsive visual campaign funnel with four typed stages (ad, page, lead, sale), editable node positions/connections/source bindings, period and previous-period comparison, consolidated reporting and five explicit data states. All metrics, users and workspaces are fictional. No private source implementation is consulted or copied.

Stack: Nuxt 4/Vue 3, Vue Flow, Chart.js, TypeScript, Nitro Node BFF, Drizzle/node-postgres, PostgreSQL 16. A separate small Node HTTP metrics simulator requires a server-only API key. The BFF runs in Nuxt's server rather than adding a separate API framework; contracts and trust boundaries remain explicit. Compose starts database, versioned migration/seed job, simulator and application. App binds only loopback port 3001; database/provider have no host ports.

## Data and isolation

Tables: tenants(id,name), sources(id,tenant_id,name,channel), funnels(id,tenant_id,name,revision,canvas jsonb,updated_at). Composite source IDs are UUIDs; funnel JSON is validated before persistence and its bindings must resolve to sources visible under the same tenant transaction. Versioned SQL with checksum ledger; idempotent synthetic seed separate from production schema. Default identities are fixed demo users for two different workspaces, authenticated with an environment demo password and an HMAC-signed HttpOnly SameSite=Strict 15-minute cookie. They are a local identity simulator, not account management.

The application connects only as a non-owner, non-superuser, NOBYPASSRLS role. Migration credentials are supplied only to the migration service. All tenant tables have ENABLE and FORCE ROW LEVEL SECURITY, USING and WITH CHECK based on nullif(current_setting('app.tenant_id',true),'')::uuid. Every BFF database action requires a server-authenticated tenant and executes set_config(..., true) in the same Drizzle transaction. Missing context returns no rows. Transaction-local settings must not leak through the pool. No tenant ID from a request is trusted to choose scope.

## Metrics and correctness

Raw daily values: date UTC, impressions, clicks, leads, sales, costCents, revenueCents; nonnegative bounded integers. Sum raw components first. CTR=clicks/impressions, CPL=costCents/leads, conversion=sales/leads, costPerSale=costCents/sales. Zero denominator returns null, never NaN/Infinity. Ratios from multiple rows are never averaged. Money is integer cents until display. Consolidation deduplicates source IDs, because several stages can bind the same source. Display current and equal-length preceding periods, absolute deltas and nullable relative change (no division by zero).

Dates are validated calendar dates; UTC start inclusive/end exclusive, 1–90 days. A bound source with complete rows including all zeros is has-data. Missing binding is no-source-bound; a valid source with no rows is no-source-for-period; incomplete rows are source-degraded; failed/timed-out/invalid upstream is upstream-unreachable. Failed data must not become zeros. Partial totals are labeled partial and include only available data. UI provides explicit demo scenarios for live, zero, empty, degraded and provider unavailable; these create real HTTP behavior in the simulator. Internal API key/URL and credentials never enter client runtimeConfig, payloads or bundles.

## Canvas contract

Up to 30 nodes and 60 edges. Node: id (safe identifier), kind ad/page/lead/sale, label ≤80, sourceId UUID or null, position finite x/y within ±10000. Edges have unique IDs, existing endpoints and forward stage direction; no self edges or cycles. Nodes/edges unique. PUT uses expected revision and returns 409 for stale updates; foreign binding or foreign funnel is rejected without revealing other tenant data. One seeded funnel per tenant; creating extra funnels/tenant administration is future work. Node editing, adding/removing and saving are included.

## HTTP and safety

POST /api/login, POST /api/logout, GET /api/me; GET /api/sources; GET/PUT /api/canvas; GET /api/report?from&to&scenario; GET /api/health. Same-origin browser requests, no CORS. Mutations require matching Origin and application/json; cookies SameSite=Strict. Authentication/scope checked in handlers. Login rate limit inside its handler, not raw path matching; bounded memory and expiry. Validation with Zod; bounded request length; safe generic errors and structured JSON logs with no bodies, keys or cookies. Health checks required DB/role; provider outage is represented as report state. Basic response headers, no external CDN resources. No claim of production-ready identity/security or legal ownership.

## UI and evidence

Product name Funnel Studio. Cool white/ink with violet accent and deliberate stage colors; clear status labels and source inspector. Desktop canvas is interactive via Vue Flow; mobile offers readable stage list and optional canvas. Chart.js shows actual daily data, with equivalent accessible numeric table. Period picker, scenario control, previous-period comparison, add-node menu, inspector binding/label and explicit save feedback. Error/loading states clear stale data and request ordering cannot overwrite newer selections. All strings escaped by Vue, never v-html.

Real reusable original PNGs: login, normal canvas, mobile list, unbound source, zero metrics, empty period, partial data, provider unavailable, saved edited canvas. Catalog viewport/scale/scenario/reproduction. English README plus collapsible PT, API/architecture/data/decisions/security/operations/tests/scope/roadmap. MIT only independent code, local commits, no remote/publish. Preserve full scope and honest implemented/planned matrix.

## Acceptance

Unit tests for weighted math (e.g. 1/2 and 1/100 => 2/102), zero denominators, deduplication, all states, dates, previous-period boundaries, canvas validation and signed session expiry/tamper. Real PostgreSQL checks use the runtime role and prove no-context isolation, separate tenants, forbidden cross-tenant insert/update, and pool reset after commit/rollback. API/browser checks prove source bindings, revision persistence, private provider key, states and identity isolation. Typecheck, unit checks and Nuxt production build; Compose clean start; responsive browser checks and screenshots; independent final read-only review and regression fixes. No hosted CI/load result is invented.

## Execution tasks

1. Shared metrics/canvas/session contracts and failing unit tests, then minimal implementations.
2. Versioned schema/seed, constrained runtime role, Drizzle transaction boundary and real RLS checks.
3. Private simulator, BFF APIs, origin/session/rate guards and production Compose.
4. Canvas/list/inspector/charts, real browser tests and complete reusable screenshots/docs; final independent review.

## Builder-check decisions

Expected coverage is exactly one valid row per requested UTC date. Empty rows = no-source-for-period; valid coverage with missing days/invalid discarded rows = source-degraded; complete rows of zeros = has-data. Duplicate dates or out-of-range rows make the whole provider response unusable; a nonempty response with no valid rows is upstream-unreachable. No component is fabricated for an invalid row.

Node values: ad=impressions (secondary CTR), page=clicks as the explicitly documented tracked-visit proxy (secondary leads/clicks), lead=leads (secondary CPL), sale=sales (secondary cost per sale). Edges express visual organization only; they do not imply measured cohort transitions. Node rates always use the bound source's raw components.

Each source has its own state in each period. Consolidation deduplicates IDs and sums only available raw components, with partial=true whenever any bound source lacks complete coverage. Totals are labeled for connected sources; unbound nodes stay visibly unbound. Comparison values are returned only when both periods are complete and use the identical set of bound source IDs; otherwise comparison=null with a reason. A failed previous period never becomes zero. Daily series keep null gaps and mark partial coverage rather than fabricating zero.

Dependency decision: the latest Nuxt 3 release reported unresolved moderate framework advisories with a fix in the current Nuxt 4 series. Since this is a new independent project, use the patched Nuxt 4 release with the same Vue/Nitro behavior rather than retaining a vulnerable major merely to mirror an older guide. Preserve the original functional scope; use the supported app/ directory layout.

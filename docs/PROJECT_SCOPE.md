# Full project scope

An independently designed portfolio demonstration for creators, digital products and online shops. All identities, campaigns and metrics are fictional. The implementation matrix is in ROADMAP.md; unchecked items are not claimed as delivered.

## Complete MVP from the guide

1. Separate synthetic metrics provider: daily ads, clicks, leads, sales and cost, including real simulated HTTP failure/incomplete/empty/zero responses.
2. Server-side BFF: only the server knows the provider key and URL; no direct browser access or secret in runtime payloads.
3. Vue Flow drag-and-drop canvas: typed ad/page/lead/sale nodes, source bindings, edges, saved positions and metrics for the chosen period.
4. Correct CTR, CPL, conversion and cost-per-sale: aggregate raw components first; weighted calculation, never average ratios; tests for misleading averages and zero denominators.
5. Five explicit states: has-data, no-source-for-period, no-source-bound, source-degraded, upstream-unreachable. Numeric zero is valid data. Failures remain unknown rather than fabricated zeros.
6. Multiple tenants: server-required tenant scope and PostgreSQL RLS, enabled and forced, with a separate non-owner runtime role and automated real database isolation checks.
7. Equal-length previous-period comparison and a consolidated view that deduplicates sources bound to several stages.

## Concrete first implementation

Nuxt 3/Vue 3/TypeScript, Vue Flow, Chart.js, Nitro BFF, Drizzle/node-postgres and PostgreSQL 16. A separate Node HTTP process is the fake provider. Nitro replaces an additional API framework so this small local application has fewer deployment boundaries. Versioned SQL migrations with checksum ledger; isolated migration credentials and reproducible demo seed. Two fixed demo identities map to different workspaces; identity administration is not implemented.

One seeded editable funnel per workspace; up to 30 nodes and 60 forward edges. Add/edit/remove nodes, source binding and saved positions/edges with optimistic revision checks. Server-authenticated scope cannot be chosen by request fields. A signed HttpOnly SameSite=Strict local session, mutation Origin/content-type checks, handler-local login limits, validation, safe JSON logs and healthcheck form the safety baseline.

## Shared quality rules

Docker Compose starts everything locally; fictional .env.example; no production keys, private names or internal URLs. MIT applies to independently authored code intended for reuse. Small descriptive English commits; local-only until publication is approved. English README with collapsible Portuguese overview, Mermaid architecture, decisions/trade-offs, run/test commands, real images and roadmap.

Documentation must explain actual usage, architecture/model/migrations, API/examples, security, operation/observability, tests/CI and limitations. Every frontend delivery includes original real desktop/mobile PNGs and a viewport/scenario/reproduction catalog. Never fabricate working states in images. Public docs describe generic behavior; provenance and private IP review stay outside the repository. Complete documentation is not permission to reveal proprietary differentiators.

## Beyond this MVP

Tenant/user administration, production identity provider, live advertising connectors, arbitrary URLs, billing, ingestion scheduling, background refresh, exports, realtime collaboration and hosted deployment are intentionally deferred. These are evolution ideas, not missing promises from the guide's seven-group MVP. Publication metadata/badge/profile updates require a real remote and separate authorization.

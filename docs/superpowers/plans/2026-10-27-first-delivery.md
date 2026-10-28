# Funnel Analytics Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. The user delegated implementation choices and review until morning; execute inline without a new handoff approval. Checkboxes track verified outcomes.

**Goal:** Deliver the seven-group analytical MVP locally with real isolation evidence and reusable images.
**Architecture:** Nuxt/Nitro BFF and Vue UI; a separate synthetic HTTP provider; Drizzle transaction-scoped PostgreSQL access under a non-owner role. A migration-only service owns schema credentials.
**Tech Stack:** Nuxt 4, Vue 3, Vue Flow, Chart.js, TypeScript, Drizzle/node-postgres, Zod, Vitest, Playwright, PostgreSQL 16, Compose.
**Spec:** docs/superpowers/specs/2026-10-27-funnel-analytics.md and docs/PROJECT_SCOPE.md.

## Global Constraints

Independent synthetic business behavior; no private source. API key/runtime DB/session config server-only. Cookie identity determines tenant. FORCE RLS/non-owner/NOBYPASSRLS; transaction-local setting. UTC [from,to), 1–90 days. Money in integer cents; zero denominator null; never average rates. Five exact states and no failed-to-zero conversion. Real original desktop/mobile PNGs, complete EN docs plus PT overview, no publication.

## Review Focus

1. Weighted averages, duplicate bound sources and valid zeros (domain unit tests).
2. Missing/invalid/duplicate dates and previous-provider failures must remain partial/unknown (domain and real provider/API checks).
3. Cross-tenant reads/writes, unbound scope and connection reuse (real runtime-role PostgreSQL checks).
4. Foreign source IDs, invalid graph edges and stale revision writes (schema unit and API/browser tests).
5. Session tampering, cross-origin mutations, private-key exposure, stale UI requests and canvas persistence (unit/API/browser checks).

## Task 1: Contracts and arithmetic

Files: shared/metrics.ts, shared/canvas.ts, shared/session.ts; tests/unit/*.test.ts; package.json, nuxt.config.ts, tsconfig.json, vitest.config.ts.
Interfaces: periodRange(from,to) yields UTC dates and preceding range; summarizeSource(id,rows,from,to) yields explicit state/raw/rates/series; consolidate(results) deduplicates IDs; compare(current,previous) yields deltas only for complete matching sources. Canvas schema validates the spec; session functions sign/verify bounded expiring claims.

- [x] Write literal weighted (2/102), zero/missing/partial/dedup/date/canvas/session tests and run RED against minimal stubs.
- [x] Implement minimal functions; `npm test` passes. Install versions verified against the public registry.
- [x] Include verified contracts in the local implementation commit.

## Task 2: Real PostgreSQL boundary

Files: migrations/001_schema.sql, seed/demo.sql, scripts/migrate.mjs, scripts/check-rls.mjs, server/utils/schema.ts, server/utils/database.ts, Dockerfile/compose.yaml.
Interface: tenantDb(tenantId, callback) sets a parameterized LOCAL setting within the same Drizzle transaction; callback accesses typed tables. A migration service uses admin URL; app has only app URL. Migration ledger rejects changed applied checksums; seed is idempotent.

- [x] Add a real database checker that initially fails without schema/policies.
- [x] Implement schema, grants, checksums/seed and scoped wrapper. Check no scope, A/B, forbidden write, pool after commit/rollback; all pass.
- [x] Include verified database boundary in the local implementation commit.

## Task 3: Provider and BFF

Files: metrics/server.mjs, server/api/*.ts, server/utils/auth.ts, server/middleware/security.ts, server/plugins/config.ts.
Interfaces: login/logout/me; sources; canvas GET/PUT(expected revision); report(from,to,scenario). Provider requires private key; 1s timeout and validated/bounded response. Demo identities are two fixed synthetic accounts, explicitly not production user management.

- [x] Test actual provider authorization, all scenarios, auth/Origin rejection, tenant API isolation, foreign bindings and 409 revision.
- [x] Implement handlers and bounded local rate state; typecheck/build and Compose clean start succeed; prove no key in frontend output.
- [x] Include verified provider/API in the local implementation commit.

## Task 4: Product UI and delivery proof

Files: app.vue, components/MetricNode.vue and DailyChart.vue, assets/main.css; tests/browser; docs, README, CI and screenshot PNGs/catalog.
Interface: actual Vue Flow nodes/edges save through canvas API; inspector edits label/source; scenario/period controls refresh a request-versioned report; mobile readable list alongside optional canvas. Chart has accessible table.

- [x] Browser tests exercise login, real drag/save/reload, binding/unbinding, five scenarios/zero, date comparison, second identity isolation and revision conflict; observe RED before completing UI.
- [x] Capture and inspect actual desktop/mobile states; fill documentation and roadmap with actual checks.
- [x] Run typecheck/unit/build, real DB/API/browser gates and independent final review; fix significant findings with regression tests.
- [x] Commit complete documentation and visual evidence separately from implementation.

## Verified delivery notes

The implementation and final independent review were completed inline. Meaningful RED cases and resulting fixes are recorded in docs/REVIEW.md; final local outcomes and limits are in docs/TESTING.md. Stale revision 409 is exercised by the real HTTP smoke; browser regressions cover a report revision mismatch. Screenshot scenarios use the real provider. The final dependency audit has seven low entries from an unpatched transitive advisory; no moderate/high/critical finding. Future product scope remains in ROADMAP.md.

# Delivery matrix and roadmap

Status: implementation starting; the user delegated unattended execution and will review the result later. All completion claims require actual checks.

| Capability | MVP acceptance | Status |
|---|---|---|
| Synthetic provider | Isolated service, server key, five scenarios | Planned |
| BFF | Private credentials, bounded provider requests, validated data | Planned |
| Canvas | Four types, editable bindings/positions/edges, save/reload | Planned |
| Rates | Raw sums, weighted results, null for zero denominator | Planned |
| States | All five explicit states, valid zero retained | Planned |
| Isolation | RLS forced, non-owner role, missing/cross-tenant tests | Planned |
| Comparison | Equal prior period, deduplicated consolidation | Planned |
| Quality | Typecheck, unit/build, real DB/browser, CI configuration | Planned |
| Evidence | Complete docs and real desktop/mobile screenshot gallery | Planned |

## MVP acceptance checklist

- [ ] Correct weighted arithmetic, date/state/canvas/session unit checks.
- [ ] Versioned migrations, checksum validation and idempotent synthetic seed.
- [ ] Real runtime-role RLS tests: no scope, each tenant, foreign writes, commit/rollback reset.
- [ ] Private provider and authenticated BFF with no key in client output.
- [ ] Actual canvas editing and revision-conflict behavior.
- [ ] Five states, zero activity, previous period and consolidation visible.
- [ ] Typecheck/build/Compose and real browser checks pass.
- [ ] Real desktop/mobile images inspected and cataloged.
- [ ] Complete docs, independent code review and confidentiality scan.

## Later evolution

- [ ] Production identity/accounts and workspace administration.
- [ ] Live public-provider adapters after credentials/rights are explicitly approved.
- [ ] Scheduled ingestion, caching with explicit freshness and durable refresh jobs.
- [ ] Export, collaboration, richer chart/canvas controls and accessibility audits.
- [ ] Measured load tests and hosted CI result; no invented performance figures.
- [ ] If authorized: remote publication, actual badge/description/topics and profile changes.

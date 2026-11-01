# Delivery matrix and roadmap

Status: all seven MVP capabilities delivered and verified locally. Full evolution scope remains below. Private GitHub backup was created on 2026-10-31; owner review and public release remain pending. See TESTING.md for hosted CI evidence.

| Capability         | MVP acceptance                                                 | Status            |
| ------------------ | -------------------------------------------------------------- | ----------------- |
| Synthetic provider | Isolated service, server key, five scenarios                   | Delivered locally |
| BFF                | Private credentials, bounded provider requests, validated data | Delivered locally |
| Canvas             | Four types, editable bindings/positions/edges, save/reload     | Delivered locally |
| Rates              | Raw sums, weighted results, null for zero denominator          | Delivered locally |
| States             | All five explicit states, valid zero retained                  | Delivered locally |
| Isolation          | RLS forced, non-owner role, missing/cross-tenant tests         | Delivered locally |
| Comparison         | Equal prior period, deduplicated consolidation                 | Delivered locally |
| Quality            | Typecheck, unit/build, real DB/browser, CI configuration       | Delivered locally |
| Evidence           | Complete docs and real desktop/mobile screenshot gallery       | Delivered locally |

## MVP acceptance checklist

- [x] Correct weighted arithmetic, date/state/canvas/session unit checks.
- [x] Versioned migrations, checksum validation and idempotent synthetic seed.
- [x] Real runtime-role RLS tests: no scope, each tenant, foreign writes, commit/rollback reset.
- [x] Private provider and authenticated BFF with no key in client output.
- [x] Actual canvas editing and revision-conflict behavior.
- [x] Five states, zero activity, previous period and consolidation visible.
- [x] Typecheck/build/Compose and real browser checks pass.
- [x] Real desktop/mobile images inspected and cataloged.
- [x] Complete docs, independent code review and confidentiality scan.

## Later evolution

- [ ] Production identity/accounts and workspace administration.
- [ ] Live public-provider adapters after credentials/rights are explicitly approved.
- [ ] Scheduled ingestion, caching with explicit freshness and durable refresh jobs.
- [ ] Export, collaboration, richer chart/canvas controls and accessibility audits.
- [ ] Measured load tests and hosted CI result; no invented performance figures.
- [ ] If authorized: remote publication, actual badge/description/topics and profile changes.

- [x] Address deepmerge via a documented, regression-tested temporary local fix; audit now returns zero.
- [ ] Replace the temporary fork with a compatible official upstream fix once available.

## Private backup checkpoint — 2026-10-31

- [x] Private user-owned GitHub repository, complete history and original screenshot assets backed up; remote blob hashes verified.
- [x] Local services/processes checked and stopped; persistent volumes preserved.
- [ ] Owner reviews the implementation and decides whether to make any material public.
- [x] Resolve glob/minimatch advisories with pinned overrides and full regression run; see SECURITY.md.
- [x] First hosted CI passed on the original backup snapshot; run and exact commit recorded in TESTING.md.

# Verification and practical limits

Local verification during the 27 October 2026 delivery (UTC screenshots extend into 28 October). These are actual local runs, not a hosted CI badge or performance claim.

| Check                                     | Result / evidence                                                                                                                                                                               |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                | 17 passing Vitest checks across metrics, canvas and signed sessions                                                                                                                             |
| `npm run typecheck`                       | Passed strict Nuxt/Vue TypeScript checks                                                                                                                                                        |
| `npm run lint`                            | Passed Prettier source/document formatting check; this is formatting, not a separate semantic linter                                                                                            |
| `npm run build` / Docker production build | Passed Nuxt 4.6.3 build; Node 22 production container healthy                                                                                                                                   |
| Compose startup                           | postgres/provider healthy; migration job exits successfully; app ready on loopback 3001                                                                                                         |
| Real RLS checker                          | 11 checks pass using the actual app role, including non-owner/forced policies, no scope, A/B reads, cross writes and pool reuse after commit/rollback                                           |
| Real HTTP smoke                           | Passed auth/Origin, isolated sources/funnels, foreign binding rejection, stale revision 409, positions, five states, zero, dedup, prior period, malformed dates/query, key exclusion and logout |
| Playwright Chromium                       | 4 tests pass: main acceptance plus concurrency/error regressions in desktop and mobile                                                                                                          |
| Real image gallery                        | 17 original PNGs, with dimensions/scenarios and reproduction catalog                                                                                                                            |
| Dependency audit                          | 7 low, 0 moderate/high/critical; known unpatched transitive deepmerge advisory, see SECURITY.md                                                                                                 |
| Independent review                        | Findings reproduced and fixed, with regression evidence in REVIEW.md                                                                                                                            |

## What the tests establish

Arithmetic checks use literal expected values, including 2/102 rather than averaging per-row percentages. Tests distinguish complete zero rows, empty sources, missing bindings, missing/invalid days, duplicate/out-of-range dates, zero denominators and previous-period failures. Signed tokens reject tampering, expiry and a different key. Graph tests reject duplicate/reverse/dangling edges and nonfinite coordinates. Canvas equality rejects actual movement/binding changes while ignoring JSONB property ordering and tolerating incomplete label drafts.

The RLS proof uses PostgreSQL 16, not a mocked repository. One pooled connection intentionally proves transaction-local settings reset after both commit and rollback. It checks three actual public tables with ENABLE/FORCE RLS and a runtime role that owns none of them. Forbidden INSERT is denied by PostgreSQL; foreign UPDATE affects zero records. The checker does not rely on the HTTP API's tenant filtering.

Browser checks authenticate through the real API, inspect the actual Vue Flow DOM and mobile list, exercise each supported provider scenario, unbind/rebind a source, save and reload a dragged position, then enter a second isolated workspace. They assert no horizontal page overflow and collect unhandled page errors. Separate fault-injection tests deliberately hold responses or inject a 503/revision mismatch to verify stale workspace protection, drafts typed during save, matching source/revision metrics and visible initial-load failure. These injected failures are not used for the portfolio gallery.

The historical RED runs found dirty JSON ordering, incomplete draft rendering, loss of edits during pending save and missing visible conversion. The reviewer also reproduced session/revision races independently. Final acceptance uses the corrected production container. Repeated browser runs restore the four starting positions so tests do not accumulate layout drift.

## Reproduce

Use the commands in README.md against the local Compose stack. `scripts/smoke.py` accepts `--base-url`; Playwright supports `BASE_URL`, with the default fixture Origin intentionally matching the provided Compose demo. The public local password is in README and `.env.example`. Run stateful browser/smoke checks sequentially; both edit the same fictional canvas. Avoid rapid repeated full browser runs within one minute because the real login limiter permits 20 requests per socket address/minute.

The CI workflow defines the same verification path on Ubuntu/Node 22 with Docker and Chromium. It has not run on a remote repository. No load test, full accessibility audit, live provider integration, penetration test, production deployment or resilience SLA was performed. Host Node 25 emits engine warnings and is unsupported; the verified production image uses supported Node 22.

# Architecture and data model

## Request path

Nuxt serves a Vue application and Nitro JSON endpoints in a single deployable Node service. Browser requests use a same-origin HttpOnly cookie. The server verifies its HMAC signature and expiry, obtains the fixed demo identity's tenant, and performs each database callback in one Drizzle transaction. `SELECT set_config('app.tenant_id', tenantId, true)` is parameterized and transaction-local. The connection pool never holds a persistent tenant setting.

All three tenant-bearing tables have both ENABLE and FORCE ROW LEVEL SECURITY. Policies use the same setting in USING and WITH CHECK. An unset setting matches no records. The `funnel_app` runtime role is neither owner, superuser nor BYPASSRLS; it has SELECT on tenants/sources and SELECT/INSERT/UPDATE/DELETE on funnels. The migration-only job owns schema credentials, applies SQL and seed, then exits. The running app does not receive the admin URL.

The report endpoint snapshots the visible funnel and sources inside the database transaction, closes that transaction, then requests current and previous synthetic metrics per distinct source. Provider failures never hold database connections. Stored bindings are rechecked against visible sources before upstream requests.

## Tables

| Table             | Main columns                                                    | Ownership / purpose                 |
| ----------------- | --------------------------------------------------------------- | ----------------------------------- |
| tenants           | UUID id, name                                                   | Fixed fictional workspaces          |
| sources           | UUID id, tenant_id FK, name, channel                            | Workspace-visible provider bindings |
| funnels           | UUID id, tenant_id FK, name, revision, canvas JSONB, updated_at | One seeded diagram per workspace    |
| schema_migrations | name, SHA-256 checksum, applied_at                              | Admin-only migration ledger         |

Tenant FK columns are indexed. JSONB stores nodes `{id,kind,label,sourceId,position}` and edges `{id,source,target}`. The API validates at most 30 nodes and 60 unique forward edges, known types/IDs, finite bounded positions and workspace-owned sources. Revision is a positive integer; UPDATE matches the expected revision and increments atomically. Concurrent stale writes return 409.

## Analytics contract

Amounts are integer USD cents; daily counts are nonnegative integers bounded by the input schema. Dates are exact UTC calendar strings. API intervals are `[from,to)` with 1–90 daily buckets; preceding period ends at `from` and has the same length. Each source must have exactly one valid row per expected day to be complete.

Raw daily components are summed before CTR=clicks/impressions, CPL=cost/leads, conversion=sales/leads, cost-per-sale=cost/sales and lead-rate=leads/clicks. Zero denominators return null. Zero numerators with nonzero denominators remain numeric zero. Rates are fractions, and the UI formats percentages; cost rate values stay in cents until presentation.

| State                | Meaning                                                                 | Numeric treatment                              |
| -------------------- | ----------------------------------------------------------------------- | ---------------------------------------------- |
| has-data             | All expected daily rows valid, including all-zero rows                  | Real summed values                             |
| no-source-for-period | Bound source returned an empty row array                                | Unknown, not zero                              |
| no-source-bound      | Stage has no selected source                                            | Unknown, excluded from consolidated source set |
| source-degraded      | Some valid rows, incomplete coverage or discarded invalid rows          | Available subtotal, explicitly partial         |
| upstream-unreachable | Failure, invalid envelope, duplicate/out-of-range rows or no valid rows | Unknown                                        |

Repeated stage bindings are deduplicated by source ID. Partial consolidated totals contain only known contributions and carry a partial flag. A day without any known contribution remains null in the chart. When some sources are known, the subtotal is marked partial. Comparison is available only with complete current and previous raw values and an identical source-ID set; previous zero makes relative change unknown while the absolute delta remains valid.

## UI state

A report request generation counter prevents an older response replacing a newer selection. Starting refresh clears prior metrics. Logout/401 clears identity, sources, canvas and report. Changing a binding hides its old stage metrics until saved. Dirty comparison normalizes persisted canvas content independently of JSONB key order, and tolerates invalid drafts. Chart.js instances are destroyed before replacement; a numeric disclosure table provides the series without relying on the canvas graphic.

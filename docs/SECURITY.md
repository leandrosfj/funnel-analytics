# Security, privacy and intellectual-property boundary

This repository is an independently authored demonstration of generic analytics behavior. Names, UUIDs, campaigns, accounts, daily events, passwords and provider keys are fictional local fixtures. No commercial source code, customer records, proprietary prompts, source mappings or distinctive business heuristics are required to run it. Detailed private provenance checks belong outside this repository.

## Implemented boundaries

- Signed HMAC-SHA256 15-minute sessions; signature checked with timing-safe comparison, bounded strict claims and expiry. HttpOnly, SameSite=Strict cookies; secure-cookie option for HTTPS. Logout expires the browser cookie; there is no server-side revocation store.
- Tenant derives from the verified session. Requests cannot select arbitrary tenants. PostgreSQL policies apply to reads and writes with ENABLE/FORCE RLS, transaction-local scope and a restricted non-owner role. Missing scope sees no rows. Admin credentials exist only in the one-shot migration service.
- Canvas bindings must belong to the visible tenant; report retrieval rechecks stored source IDs. Optimistic revision writes prevent stale overwrites. Strict validation limits graph size, field lengths and coordinates.
- Mutations require exact Origin and JSON. Login limits are handler-local per actual socket address, not attacker-controlled forwarding headers; bounded in-memory state is a local-demo measure.
- Provider key/URL, database URL and session secret stay in server runtime config. Browser calls the BFF, never the provider. Provider requests have a one-second deadline and bounded accepted response size; invalid/error responses become unknown states.
- Loopback-only app port, no published DB/provider ports, non-root runtime container, dropped Linux capabilities, no-new-privileges and safe error messages.

## Limits

Public fixed demo credentials are not production authentication. HMAC tokens remain valid until expiry even after browser logout if stolen. No MFA, password storage, account lifecycle, revocation service or distributed limiter exists. Local HTTP sets Secure=false. General ingress/body-size enforcement and a production CSP require a deployment-specific review. There is no promise of resistance to an untrusted or compromised host/database administrator.

The internal metrics provider is a controlled synthetic service. Do not allow user-defined provider URLs or arbitrary adapters without SSRF and response-stream review. Do not treat a fictional API key as a deployable secret. Dependencies are pinned with a lockfile; an audit result is point-in-time evidence rather than a vulnerability-free guarantee.

## Publication checklist for the owner

The user authorized private GitHub backup on 2026-10-31; public release remains unapproved. Before publishing, inspect the entire Git history, ignored artifacts, screenshots, docs/examples, logs and workflow settings; rotate any real secret and remove unrelated private material. Choose what to expose deliberately: public generic behavior and synthetic examples can demonstrate engineering, while commercial differentiation, customer identities, precise internal workflows and real operational mappings can remain private. Comprehensive documentation should explain this demo thoroughly without revealing another project's implementation.

MIT licenses only this independent code. It cannot grant rights over third-party proprietary assets. This boundary is an engineering exposure review, not a legal determination of ownership.

## Dependency audit at delivery

The final `npm audit --json` reports **7 low-severity affected package entries, zero moderate/high/critical**. They share the transitive `deepmerge@4.3.1` advisory [GHSA-gcqx-w48m-w2h4](https://github.com/advisories/GHSA-gcqx-w48m-w2h4), updated 27 October 2026. The reviewed advisory lists no patched version; the npm registry's latest deepmerge was 4.3.1 when checked. The dependency chain is Nuxt → Nitro → Rollup node-resolve plugin → deepmerge. The earlier installation audit had reported zero; the final refreshed audit supersedes that snapshot.

This occurrence is in build tooling in the installed dependency tree; no runtime exploitation path was demonstrated in this review. That is a scoped observation, not a guarantee. Keep build configuration/dependencies trusted, monitor the upstream fix and re-audit before publication/deployment. A forced downgrade suggested by audit would abandon the verified framework version and is not applied blindly. No claim of a clean dependency audit is made.

## Refreshed dependency audit — 2026-10-31

A new `npm audit --json` returns **12 moderate and 2 low affected package entries, zero high/critical**. This is the current result; the delivery audit above is historical. Entries can include several packages affected by one transitive advisory and are not fourteen independent demonstrated exploits.

- `glob`: [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), cancellation can leave filesystem traversal running; upstream lists 14.0.2 as patched.
- `minimatch`: [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), pattern amplification/denial of service; upstream lists 11.0.1 as patched.
- The earlier low-severity deepmerge advisory also remains in the installed tree.

The installed occurrences come through Nitro's build/tracing/archive dependencies (including glob 10/13 and minimatch 5/9/10). A major override across these callers requires compatibility checks, not just a smaller audit count. The application does not accept user-supplied glob patterns or provider URLs; no runtime exploit was established in this review, and this observation is not an exemption from fixing the dependencies.

Follow-up: update a compatible upstream dependency chain (or test narrowly scoped overrides), prove clean installation, typecheck/unit/build, real DB/API and browser flows, inspect the final runtime artifact, then repeat audit. Preserve this private snapshot while that work is reviewed. No dependency or lockfile changes were made by the backup task.

## Remediation — 2026-10-31

The three advisory families above have been addressed. All resolved glob copies now use 14.0.3 and minimatch copies use 11.0.3 through explicit overrides. The framework was later raised from Nuxt 4.6.3 to 4.7.0 (2026-11-29) to close new Nuxt and node-forge advisories; `npm audit --audit-level=low` reports zero again, and the archive check was adapted to the archiver 8 class API. New major transitive versions were checked through real Nitro NFT dynamic-require tracing, glob cancellation/listing and archive generation, followed by production build/API/browser acceptance.

No official deepmerge fix is published. `vendor/deepmerge` is an explicitly maintained, MIT-licensed copy of the published 4.3.1 CommonJS distribution with original-source SHA-256 and provenance. It replaces the three assignments to destination keys with `Object.defineProperty` own data properties, so copying `__proto__` from either input cannot invoke the inherited setter. The patched local package has a distinct name and is not an upstream release. Regression tests resolve it through the actual Rollup caller; they first failed against the original package and then passed against the fix. Array/symbol/custom-merge behavior is preserved.

The current audit result is **zero advisory entries in registry-auditable dependencies**. npm does not audit the unpublished local fork, so its source review and regression tests are essential and the audit result alone is insufficient evidence. No severity filters, advisory suppression or force downgrade was used. CI now executes `npm audit --audit-level=low`. Replace the temporary fork with a compatible official fix when one is available, after the same regression gates.

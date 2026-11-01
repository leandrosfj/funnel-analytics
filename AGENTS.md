# Project instructions

- Respond to the owner in Brazilian Portuguese. Read HANDOFF.md when resuming.
- Build only the neutral independent demonstration in docs/PROJECT_SCOPE.md; never copy private source, schemas, prompts, commercial heuristics, customers or source mappings.
- No remote publication without explicit authorization.
- Keep provider keys and database/session configuration server-only. Derive tenant identity from the signed session; every database query requires a transaction-local tenant and real RLS.
- Sum raw components before rates, preserve valid zeros, and never turn unavailable data into zero.
- Keep complete EN documentation with PT README overview, full scope/roadmap and real desktop/mobile screenshot originals plus reproducible catalog.
- Verify npm run typecheck, npm test, npm run build, real PostgreSQL isolation checks and browser flow before claiming completion.

- Since 2026-10-31, the owner authorizes backup to this project's private GitHub repository only. Keep it private until the owner explicitly approves public release. Finish work with this project's local services and background processes stopped; preserve volumes.

# Project instructions

- Build only the neutral demonstration described in docs/PROJECT_SCOPE.md; never add third-party source, schemas, customers or credentials.
- Keep provider keys and database/session configuration server-only. Derive tenant identity from the signed session; every database query requires a transaction-local tenant and real RLS.
- Sum raw components before rates, preserve valid zeros, and never turn unavailable data into zero.
- Keep documentation, tests and the screenshot catalog in sync with behavior.

# Local operation and troubleshooting

## Start and stop

```sh
docker compose up --build -d --wait
docker compose ps
docker compose logs --tail=100 app migrate metrics
docker compose down
```

`down` preserves the named PostgreSQL volume. Avoid `down -v` unless intentionally deleting all demo layouts and data. Migrations use an advisory lock and a SHA-256 ledger; modifying an already applied SQL file fails instead of silently drifting. Add a new numbered migration. The seed inserts fictional rows idempotently and does not overwrite a saved canvas.

A fresh PostgreSQL volume runs `docker/init.sql`, which creates the restricted role. Changing an environment password after volume initialization does not rotate an existing database role. The example defaults are explicitly local fixtures. Production secrets/role provisioning must use a real secret manager and separate deployment work.

## Configuration

Copy `.env.example` to `.env` only if changing local defaults. The file is ignored. `PORT` and `PUBLIC_ORIGIN` must match, including scheme/host/port; use localhost consistently rather than switching to 127.0.0.1. `SESSION_SECRET`, `DEMO_PASSWORD`, `METRICS_KEY`, `POSTGRES_PASSWORD` are local demonstration settings. Runtime keys are mapped to `NUXT_*` private config, never `runtimeConfig.public`.

Host UI development can use `npm ci` then `npm run dev` with reachable PostgreSQL/provider URLs and matching private Nuxt configuration. Compose intentionally does not publish their ports; exposing development ports is a conscious local change. The reproducible supported path is the complete Compose stack, not a partially configured host process.

## Readiness and failure modes

`/api/health` checks database connectivity and runtime role properties. Provider has its own healthcheck. Metrics errors appear as per-source unavailable states; storage errors fail the request with 503. A provider outage does not make a healthy database unhealthy. Migration JSON logs report completion/failure without dumping environment variables. Docker logs and endpoint status are the local observability baseline; there is no metrics/alerting deployment or performance SLA.

An expired 15-minute session returns to login. Revision conflicts mean another writer saved first: reload after preserving any desired manual edits. No source for period means the provider returned no rows, while zero activity means complete zero rows. Partial totals must not be presented as a complete period.

## Repeat evidence

```sh
docker compose --profile test run --rm --build checks
python3 scripts/smoke.py
npm run test:e2e
npm run screenshots
```

Run against disposable fictional data. The HTTP smoke restores the original canvas; browser editing may leave a moved stage and increments revisions. Seed will not reset it. Both fixed identities remain available for morning review. Test screenshots and traces can contain workspace data; only the deliberate fictional gallery is intended for reuse.

## Before a real deployment

Replace fixed demo identity/auth, rotate all fixtures, provision roles separately, enforce HTTPS and secure cookies, configure trusted proxy/ingress body limits and distributed rate limiting, review CSP/logging/backups, load-test and audit accessibility. These are documented future work, not verified production capabilities.

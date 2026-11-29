# Funnel Studio

[![CI](https://github.com/leandrosfj/funnel-analytics/actions/workflows/ci.yml/badge.svg)](https://github.com/leandrosfj/funnel-analytics/actions/workflows/ci.yml)

A visual funnel analytics portfolio demo: arrange stages, bind metric sources and understand coverage before trusting the totals. All people, campaigns and metrics are fictional.

![Desktop workspace](docs/screenshots/v0.1.0-workspace-desktop.png)

**Stack:** Nuxt 4.6.3 · Vue 3 · TypeScript · Vue Flow · Chart.js · Nitro · Drizzle · PostgreSQL 16.

## Run locally

Requirements: Docker Engine with Compose. For host development, use a supported Node LTS (22.22.3+ or 24.15+). Node 25 is outside the supported engine range. The production image uses Node 22.

```sh
docker compose up --build -d --wait
```

Open http://localhost:3001. Sign in as `owner@example.com` or `harbor@example.com`, password `DemoFunnel2026!`. These are public, synthetic local demo accounts. The app binds only to loopback. The provider and database have no published host port.

Select dates/scenarios, drag stages, choose a stage's source in the inspector, then **Save canvas**. Mobile opens a readable stage list; Canvas remains available. **Reload** discards a draft only after confirmation. A concurrent save returns a conflict rather than overwriting another revision.

The UI's **Through** date is inclusive; API `to` is exclusive. All periods use UTC, from 1 to 90 days. A connected source contributes only once even when all four stages use it. Page visits are a click proxy, not independently measured page views. Edges organize the diagram; they do not establish cohort attribution.

## What is delivered

- Separate authenticated synthetic HTTP provider and private server-side BFF.
- Four typed editable stages, forward connections, persisted positions and optimistic revision checks.
- Weighted rates from summed raw values, explicit zero/unknown distinction and five coverage states.
- Equal previous period and consolidated totals with deduplicated sources.
- Two isolated workspaces enforced by actual PostgreSQL FORCE RLS under a non-owner runtime role.
- Real desktop/mobile screenshots and reproducible tests.

## Architecture

```mermaid
flowchart LR
  Browser[Vue / Vue Flow / Chart.js] -->|same-origin session| BFF[Nuxt Nitro BFF]
  BFF -->|private key + 1 second deadline| Provider[Synthetic HTTP provider]
  BFF -->|app role / transaction-local tenant| DB[(PostgreSQL FORCE RLS)]
  Migrate[One-shot migration job] -->|admin role| DB
```

## Verification

```sh
npm ci
npm run typecheck
npm test
npm run lint
npm run build
docker compose --profile test run --rm --build checks
python3 scripts/smoke.py
npx playwright install chromium
npm run test:e2e
npm run screenshots
```

The last command writes real PNG originals to `docs/screenshots/` and modifies the synthetic demo canvas. Keep screenshots from controlled local data. See [testing evidence](docs/TESTING.md) for results and boundaries; CI runs in the private GitHub repository; recorded outcomes are in TESTING.md. No load measurement is claimed.

## Documentation

- [Complete scope](docs/PROJECT_SCOPE.md) and [delivery/evolution matrix](docs/ROADMAP.md)
- [Architecture and model](docs/ARCHITECTURE.md), [decisions](docs/DECISIONS.md)
- [API examples](docs/API.md), [operations and troubleshooting](docs/OPERATIONS.md)
- [Security and exposure](docs/SECURITY.md), [verification](docs/TESTING.md), [review](docs/REVIEW.md)
- [Screenshot catalog](docs/screenshots/README.md)

<details>
<summary>Resumo em português</summary>

Segundo MVP do portfólio, com dados totalmente fictícios. O canvas permite organizar etapas e associar fontes; o backend calcula taxas ponderadas, diferencia ausência de dados de zero e compara períodos iguais. O PostgreSQL isola os dois ambientes com RLS real. A galeria contém prints reais para reaproveitar no portfólio. O escopo completo e as evoluções permanecem documentados. Está salvo em repositório privado no GitHub, aguardando revisão, e não deve ser apresentado como integração real ou sistema pronto para produção.

</details>

## Limits and reuse

Synthetic metrics only; one seeded funnel per workspace; fixed demo identities; 15-minute signed sessions; no production identity management, ingestion scheduling, billing or hosted deployment. Read the [security boundaries](docs/SECURITY.md) before adapting it. MIT covers this independent implementation; it grants no rights over unrelated proprietary projects. A private GitHub backup exists; public release remains unapproved.

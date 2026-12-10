---
name: figueolis-testes-ci-deploy
description: Padrão Figueolis's de testes (Jest unit/int/e2e na API, Vitest e Playwright no front, Cypress separado), CI no GitHub Actions e deploy na Vercel (API serverless + Next). Carregue ao escrever testes, mexer na CI ou preparar deploy.
---

# Testes, CI e deploy

Templates: `templates/.github/workflows/ci.yml`, `templates/apps/api/{jest.config.js,eslint.config.mjs,vercel.json,api/index.js}`, `apps/*/{vitest.config.mts,playwright.config.ts,vercel.json}`.

## Testes da API (Jest 29 + ts-jest + supertest)
`jest.config.js` com **3 projetos** e os mesmos aliases do tsconfig:
- `unit`: `test/unit/**/*.spec.ts`, tudo com mocks.
- `int`: `test/integration/**/*.spec.ts`, Nest + Mongo de teste, sem HTTP, `--runInBand`.
- `e2e`: `test/e2e/**/*.spec.ts` (ou `*.e2e-spec.ts`), HTTP com supertest sobre `configureApp()` (mesma config da produção), `--runInBand`.
- `test/setup-env.ts` define env de teste; `test/tsconfig.json`; `test/helpers|support` para fábricas e login.
- `testTimeout: 60000`; cobertura exclui `*.dto|model|schema.ts`, `main.ts`, `serverless.ts`, `*.cli.ts`, `mocks`.
- Scripts: `test`, `test:unit`, `test:int`, `test:e2e`, `test:cov`. Raiz: `test`, `test:unit`, `test:e2e`.
- Regra de domínio no shared (score, permissões, transições) tem teste unitário próprio; é onde o bug custa mais.

## Testes do front
- **Vitest** + `@testing-library/react` + `user-event` + `jest-dom` + `jsdom` + `@vitejs/plugin-react`: `test: vitest run`, `test:watch`.
- **Playwright** (`@playwright/test`): `test:e2e`, specs em `e2e/`, `playwright.config.ts` por app.
- Código com `server-only` precisa de mock/alias no vitest.

## E2E de sistema (Cypress, registration-system)
Projeto **separado** em `e2e/` (não entra no pnpm install nem no Docker; `npm --prefix e2e`). Scripts: `e2e:setup`, `e2e`, `e2e:open`, `e2e:leitura` (não cria nada, seguro em produção), `e2e:jornada` (cria e apaga ficha de teste). Workflow `e2e-producao.yml` é **manual** (`workflow_dispatch`, input `escopo: leitura|tudo`); URLs e conta de teste ficam em Secrets/Environment, nunca no repo.

## Qualidade
- API: ESLint 9 flat (`typescript-eslint`, `eslint-config-prettier`, `no-explicit-any` off, `no-unused-vars` com `ignoreRestSiblings`). `lint` corrige; `lint:ci` com `--max-warnings=0`.
- Front: `next lint` (`eslint-config-next`, eslint 8).
- `typecheck`: `tsc --noEmit` em API, web e admin (shared compilado antes).

## CI (`.github/workflows/ci.yml`)
- Gatilho: push em `**`, `pull_request`, `workflow_dispatch`; `concurrency` cancela execução anterior do mesmo ref.
- `env`: `NODE_VERSION: "24.16.0"`, `PNPM_VERSION: "9.15.0"`.
- Job **lint**: checkout → `pnpm/action-setup@v4` → `actions/setup-node@v4` (cache pnpm) → `pnpm install --frozen-lockfile` → `pnpm --filter @<sigla>/shared build` → `pnpm lint:ci` → `pnpm typecheck`.
- Job **build**: install → `pnpm build` com env falsa de CI (`NEXT_PUBLIC_API_URL`, `API_INTERNAL_URL`, `NEXT_PUBLIC_API_KEY`, `API_KEY`, `SESSION_SECRET`, `NEXT_PUBLIC_WEB_URL`).
- Vaga reservada para job `api` com serviço `mongo:7` quando os testes entrarem; `.github/ci.env` reservado.

## Deploy (Vercel)
Três projetos Vercel, um por app, mesmo repo:
- **Next (web/admin)** `vercel.json`: `framework: nextjs`, `installCommand: cd ../.. && npx -y pnpm@9.15.0 install --frozen-lockfile --prod=false`, `buildCommand: cd ../.. && pnpm --filter @<sigla>/shared build && pnpm --filter @<sigla>/<app> build`.
- **API**: serverless. `apps/api/api/index.js` carrega o `dist/serverless` (que usa `createApp()` sem `listen`); `vercel.json` da API roteia tudo para essa função. Cron (lembretes de cobrança) via `billing/cron/reminders` + `CRON_SECRET`.
- Produção: Mongo gerenciado (índices criados pelo `mongo-init.js` rodado à mão/migração, pois `autoIndex` está off), `NODE_ENV=production`, chaves novas (`openssl rand -hex 32`), `CORS_ORIGINS` com as URLs reais, Stripe live (webhook via `stripe-webhook-hub`, ver `figueolis-billing-stripe`), SMTP real.
- Ordem de deploy: API primeiro, depois web/admin com `API_INTERNAL_URL` apontando para ela.

---
name: figueolis-monorepo
description: Estrutura da raiz do monorepo pnpm Figueolis's, scripts padrão do package.json, pacote shared, configs base (.nvmrc, .npmrc, prettier, gitignore) e convenções de código. Carregue ao criar ou mexer na raiz, nos scripts ou no packages/shared.
---

# Monorepo Figueolis's

## Árvore
```
<projeto>/
├── apps/{api,web,admin}
├── packages/shared            # @<sigla>/shared
├── .docker/                   # entrypoints, mongo-init.js, diagnose.sh, permission.sh, README.md
├── .github/workflows/ci.yml
├── scripts/theme.mjs          # gera o tema dos dois apps
├── tools/                     # utilitários sem dependência (stripe-local, seed-scenarios)
├── docker-compose.yml         # (+ docker-compose.stripe-local.yml)
├── package.json  pnpm-workspace.yaml  .nvmrc  .npmrc  .prettierrc  .gitignore
└── README.md CLAUDE.md AUTHENTICATION.md PERMISSIONS.md BILLING.md DEPLOYMENT.md TESTING.md
```
Arquivos na raiz de `templates/` (package.json, pnpm-workspace.yaml, .nvmrc, .npmrc, .prettierrc, .gitignore, scripts/theme.mjs).

## Config base
- `pnpm-workspace.yaml`: `apps/*` e `packages/*`.
- `.nvmrc`: `v24.16.0`. `packageManager`: `pnpm@9.15.0`.
- `.npmrc`: `shamefully-hoist=false`, `strict-peer-dependencies=false`, `auto-install-peers=true`, `confirm-modules-purge=false`.
- `.prettierrc`: `trailingComma: all`, `singleQuote: false`, `printWidth: 80`, `semi: true`, `endOfLine: auto`.
- `pnpm.overrides` no raiz para fixar `sucrase`, `fast-glob`, `@nodelib/*` (builds reprodutíveis).
- `.gitignore`: `node_modules`, `.pnpm-store`, `dist`, `.next`, `*.tsbuildinfo`, `.env*` (exceto `.env.example`).
- `.env` **por app**, com `.env.example` versionado; o entrypoint copia no primeiro boot.

## Scripts padrão (raiz)
```
up / up:d / down / reset / logs    docker compose (stack completa)
dev                                shared build + start:dev paralelo, sem Docker
build / lint / lint:ci / typecheck pnpm -r ... ; lint:ci sem --fix e --max-warnings=0
shared:build / shared:watch        obrigatório após editar o shared
seed / seed:reset                  docker compose run --rm seed [--force]
openapi                            gera openapi.json da API
theme                              node scripts/theme.mjs
```
`typecheck` = `tsc --noEmit` da API + `pnpm --filter web exec tsc --noEmit` + admin.

## packages/shared
- `main`/`types` apontam para `dist/`; `exports["."]` com `types` e `default`. Dependência única: `zod`.
- `build`: `rm -rf dist && tsc -p tsconfig.json`; `start:dev`: `tsc --watch --preserveWatchOutput`.
- `src/index.ts` reexporta tudo, contrato público explícito. Conteúdo típico: `constants.ts`, `schemas/*` (zod), `types/*`, `permissions.ts` (`PERMISSIONS`, `SYSTEM_ROLES`, `hasPermission`), `billing.ts`, regras de domínio (ex.: `lead-scoring.ts`), `*-labels.ts`, `notifications.ts`.
- Os apps consomem o `dist/`. Depois de editar: `pnpm shared:build` antes de typecheck/lint. Next usa `transpilePackages: ['@<sigla>/shared']` e path alias para `../../packages/shared/src`.
- Enum de domínio: array `as const` em `constants.ts` + tipo derivado + `z.enum`. Model Mongoose e DTO importam o mesmo array.

## Convenções de código
- Aspas duplas e `;` na API/shared (Prettier); o front mistura aspas simples nos arquivos gerados — rode Prettier, não discuta.
- Comentários explicam o **porquê** (decisão, risco, armadilha), em português. Sem comentário que repete o código.
- Dinheiro em **centavos** (`monthlyIncomeCents`), datas ISO/UTC, `TZ=America/Sao_Paulo` na API.
- Nome de pasta/arquivo da API: `kebab-case` com sufixo de papel: `lead.service.ts`, `lead.admin.controller.ts`, `lead.model.ts`, `lead.schema.ts`, `lead.dto.ts`, `jwt-auth.guard.ts`, `public.decorator.ts`.
- Componentes React: `PascalCase.tsx`; libs: `kebab-case.ts`.
- Commits e PRs: CI (lint, typecheck, build) precisa passar. Commits sempre com `git-cz` (ver `figueolis-git-commits`).

## Docs obrigatórios no repo
`CLAUDE.md` (visão, comandos, arquitetura, mapa do código, convenções), `README.md` (arquitetura, stack, visual), `AUTHENTICATION.md`, `PERMISSIONS.md`, `DEPLOYMENT.md`; `BILLING.md` e `TESTING.md` quando existirem. Em português.

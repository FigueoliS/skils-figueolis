# {{NAME}}

Monorepo pnpm no padrão figueolis's. Skills de referência: `figueolis-*` (stack, monorepo, api, frontend, tema, docker, segurança, testes/CI/deploy, billing).

- `apps/api` NestJS 11 + Mongoose (porta 3333) · `apps/web` Next 14 (3000) · `apps/admin` Next 14 (3001) · `packages/shared` (`@{{SIGLA}}/shared`, zod, regra de negócio).
- Subir: `cp apps/*/.env.example apps/*/.env` (cada app) e `pnpm up`. Mail: http://localhost:8025 · Swagger: /api/swagger.
- Regras: regra de negócio e permissões no shared; browser sem token (Server Actions); cores só via tokens do tema (`pnpm theme`); índices em `.docker/mongo-init.js`.

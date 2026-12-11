---
name: figueolis-stack
description: Padrão de stack, tecnologias e versões dos projetos Figueolis's (registration-system, inquilino-certo). Carregue ao iniciar qualquer projeto novo ou ao decidir tecnologia, biblioteca ou estrutura geral. É o índice das demais skills figueolis-*.
---

# Stack padrão Figueolis's

Todo projeto novo segue esta stack. Referências vivas: `registration-system` (`@rs/*`) e `inquilino-certo` (`@ic/*`). Nenhuma troca de tecnologia sem decisão explícita do dono.

## Forma do produto
Monorepo **pnpm** com 3 apps + 1 pacote compartilhado:

| Parte | Tech | Porta |
| --- | --- | --- |
| `apps/api` | NestJS 11 + Express, Mongoose 8, MongoDB 7 | 3333 |
| `apps/web` | Next.js 14 (App Router), React 18, público | 3000 |
| `apps/admin` | Next.js 14 (App Router), painel autenticado | 3001 |
| `packages/shared` (`@<sigla>/shared`) | TypeScript + zod: contratos, regras, permissões | — |

Sigla do projeto: 2 letras (`rs`, `ic`). Escopo `@<sigla>/api|web|admin|shared`.

## Tecnologias (versões em uso)
- **Runtime**: Node `24.16.0` (`.nvmrc`), pnpm `9.15.0` (`packageManager`), TypeScript `^5.8`.
- **API**: `@nestjs/*` ^11, `@nestjs/mongoose`, `@nestjs/jwt` + `passport-jwt`, `@nestjs/throttler`, `@nestjs/swagger`, `@nestjs/config`, `class-validator`/`class-transformer` (DTO + Swagger), `zod` (schemas compartilhados), `argon2`, `helmet`, `nest-winston`/`winston`, `nodemailer`, `exceljs`, `pdfkit`, `stripe` ^18.
- **Front**: `next` ^14.2, `react` ^18.3, `tailwindcss` 3.4.13 + `postcss` + `autoprefixer`, `jose` (sessão), `zod`.
- **Banco**: MongoDB 7, conexão nomeada, índices em `.docker/mongo-init.js` (produção) e `autoIndex` só fora de produção.
- **Cache**: LRU em memória do processo com TTL. **Sem Redis.**
- **Email dev**: Mailpit (`axllent/mailpit`) SMTP 1025 / UI 8025.
- **Pagamentos**: Stripe (cartão, Pix, boleto), com fake local em `tools/stripe-local`; webhooks via hub `stripe-webhook-hub` (ver `figueolis-billing-stripe`).
- **Testes**: Jest 29 + ts-jest + supertest (API, 3 projetos unit/int/e2e); Vitest + Testing Library + Playwright (front); Cypress separado em `e2e/` (registration-system).
- **Qualidade**: ESLint 9 flat config (API), `next lint` (front), Prettier 3.5.
- **Infra**: Docker Compose (dev), Vercel (deploy: API serverless + 2 Next), GitHub Actions (CI).

## Princípios (valem para tudo)
1. **Regra de negócio no `shared`**: score, permissões, schemas zod, labels, constantes. API grava, painéis explicam. Nunca duplicar lógica num app.
2. **Servidor é a fonte da verdade**: o cliente nunca envia valor derivado (score, status final, papel). Zod do shared roda no browser (conveniência) **e** na API (controle).
3. **Browser nunca guarda token da API**: cookie httpOnly assinado + chamadas só em Server Actions/Server Components.
4. **Dado pessoal cifrado em repouso** (AES-256-GCM) com blind index HMAC para busca. Listagens nunca decifram.
5. **Falhar no boot** com config inválida (validação zod do env; chave de exemplo em produção é erro fatal).
6. **Um `.env` por app**; segredo de um app nunca entra no outro.
7. **Idioma**: UI, comentários e docs em português (pt-BR, com acentos); identificadores, rotas e nomes de arquivo em inglês.
8. **Tema único** gerado por `scripts/theme.mjs`; nada de cor fixa.
9. Docs de domínio na raiz em Markdown: `README.md`, `AUTHENTICATION.md`, `PERMISSIONS.md`, `BILLING.md`, `DEPLOYMENT.md`, `TESTING.md`, `CLAUDE.md`.

## Mapa das skills
- `figueolis-monorepo`: raiz, workspace, scripts, shared, config base.
- `figueolis-api-nestjs`: arquitetura e padrões da API.
- `figueolis-frontend-nextjs`: arquitetura e **layout padrão** do front.
- `figueolis-design-tema`: tema claro/escuro, tokens, componentes CSS.
- `figueolis-docker`: Dockerfile, compose, entrypoints, mongo-init.
- `figueolis-seguranca-auth`: JWT, refresh, permissões, cripto, rate limit.
- `figueolis-testes-ci-deploy`: testes, CI, Vercel.
- `figueolis-billing-stripe`: assinaturas (quando o projeto cobra).
- `templates/` (raiz do repo skils-figueolis): árvore genérica de um projeto completo com placeholders. Não copie arquivos de projetos existentes.

## Quando usar monorepo ou projeto isolado
- Front **e** back juntos: monorepo completo (`tipo full`: apps/api + web + admin + packages/shared).
- Só API ou só front: projeto isolado, **sem `apps/`** (`tipo api | admin | web`). Raiz = o app; o shared vira `src/shared`, importado igual (`@<sigla>/shared`); compose só com o necessário. Mesma stack, tema, segurança e convenções.

## Como começar um projeto novo
Placeholders do template: `{{SLUG}}` kebab (meu-app), `{{SNAKE}}` snake (meu_app), `{{SIGLA}}` 2-3 letras (escopo `@sigla/*`), `{{NAME}}` nome de exibição, `{{DB}}` banco PascalCase.
1. `<repo skils-figueolis>/new-project.sh <slug> <sigla> "<Nome>" <Banco> [destino] [full|api|admin|web]` (copia `templates/` e substitui os placeholders; cria os `.env`).
   Sem o script: replique a árvore de `templates/` substituindo os placeholders.
2. `pnpm install && pnpm theme && pnpm up`.
3. Acrescente módulos de domínio (api `src/modules/*`, `packages/shared/src`, páginas dos fronts, coleções/índices em `.docker/mongo-init.js`) seguindo as demais skills.
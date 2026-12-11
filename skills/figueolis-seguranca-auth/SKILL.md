---
name: figueolis-seguranca-auth
description: Padrões de autenticação (JWT + refresh rotation), permissões/papéis, criptografia de dados pessoais (AES-256-GCM + blind index), rate limit, API key e LGPD dos projetos Figueolis's. Carregue ao mexer em login, sessão, permissões, dados sensíveis ou segredos.
---

# Segurança e autenticação

Implemente conforme esta skill; o template traz a base (env, filtro, pipes, bootstrap) e `packages/shared/src/permissions.ts`.

## Autenticação
- JWT **access 15 min** + **refresh 7 dias com rotação** (cada uso emite par novo; refresh antigo invalida). Segredos distintos: `client_secret` e `REFRESH_SECRET` (≥24 chars; `EXPIRES_TOKEN`, `EXPIRES_REFRESH_TOKEN` configuráveis).
- Senha com **argon2**. Login: 5 req/min; refresh: 20/min (`@Throttle`). **5 senhas erradas = conta bloqueada 15 min.**
- Fluxos: `auth/login|signup|refresh|logout|me|verify-email|resend-verification|forgot-password|reset-password[/check]`. E-mail verificado antes de usar o painel; token de reset/verificação de uso único e com expiração.
- Painel: sessão em cookie httpOnly assinado com `jose` (ver `figueolis-frontend-nextjs`). Em 401 o painel tenta refresh e, se falhar, destrói a sessão e manda para `/login?next=`.
- Sempre `@Public()` explícito em rota sem JWT; o padrão é protegido.

## Chave de aplicação (X-Api-Key)
Toda rota exige `X-Api-Key` (`APP_API_KEY`) via `ApiKeyGuard` global, exceto `@SkipApiKey()` (ex.: webhook, health, cron). O front público leva `NEXT_PUBLIC_API_KEY`: ela **não é segredo**, é só um filtro; a defesa real é throttle + validação.

## Permissões e papéis
- **Permissões vivem no código** (`packages/shared/src/permissions.ts`: `PERMISSIONS`, `SYSTEM_ROLES`, `hasPermission`). Cada uma protege uma rota (`@RequirePermissions('x.y')`) e um botão (`hasPermission(user,'x.y')`).
- **Papéis vivem no banco** (coleção `Roles`): nome + conjunto de permissões, editáveis pelo super admin. `SUPER_ADMIN` recebe permissão nova sozinho no próximo boot.
- Chave no formato `<recurso>.<ação>`: `leads.read`, `leads.read_sensitive`, `users.manage`, `roles.manage`, `plans.manage`, `system.cache`.
- Separar leitura mascarada (`*.read`) de leitura em claro (`*.read_sensitive`).
- Nova permissão: entrada em `PERMISSIONS` → `pnpm shared:build` → decorador na rota → condicional na UI/menu.
- Planos também no banco (`Plans` + Price no Stripe); `SubscriptionGuard` bloqueia acesso sem assinatura/teste.

## Conta delegada (membro de equipe convidado)

Quando um usuário trabalha na conta de outro (ex.: auxiliar de um titular):
- Guarde o vínculo no usuário (`accountOwnerId`, esparso e indexado) e leve `ownerId`/`ownerEmail` nos claims; o escopo de dados usa o dono efetivo, a autoria continua sendo de quem agiu.
- A estratégia JWT relê o usuário a cada requisição, então desativar o titular derruba o membro na hora.
- Convite por e-mail: token aleatório de uso único, só o hash SHA-256 no banco, validade curta, reenvio renova e invalida o link anterior. Rotas públicas de checagem e aceite com `@Throttle`; erros 404 (desconhecido), 410 (usado/cancelado/expirado), 403 (titular inativo).
- Permissão de gerenciar a equipe só para o titular; o membro não a recebe. Ao remover, anonimize o e-mail para liberar o endereço.
- Índices novos vão no schema e em `.docker/mongo-init.js`.

## Criptografia de dados pessoais
- **AES-256-GCM** em repouso para CPF, RG, nascimento, endereço, fiador, referência, anexos (lista em `ENCRYPTED_FIELD_PATHS` no shared). `ENCRYPTION_KEY` = 32 bytes hex.
- **Blind index HMAC-SHA256** (`BLIND_INDEX_KEY`, 32 bytes hex) para busca/unicidade por CPF sem decifrar (`cpfBlindIndex`).
- Fica em claro só o que a listagem filtra/ordena (renda, valor, cidade, bairros). **Listagens nunca decifram** (CPF mascarado).
- Rota que decifra: `@NoCache()` + permissão `*.read_sensitive` + **registro de auditoria** ("cada consulta a dados pessoais fica registrada").
- Trocar `ENCRYPTION_KEY` com dados no banco torna tudo ilegível: nunca rotacionar sem migração. Por isso o boot valida o formato.
- Anexos: validar magic bytes (não confiar no mime), SHA-256, limite 4 MB/arquivo, 12 MB total, 8 arquivos.

## Hardening
- `helmet` **ativo** na API (`configureApp`): nosniff, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, sem `X-Powered-By`; CSP **desligada** na API (só JSON e Swagger). Não usar `app.use(json())`: quebra o `rawBody`. Coberto por `test/unit/bootstrap.spec.ts` (headers, CORS, rawBody). CORS restrito por `CORS_ORIGINS` em produção.
- Flags só de dev (`THROTTLE_DISABLED`, `SEED_ENABLED`) são **ignoradas com `NODE_ENV=production`** via `@config/env-flags` (`isThrottleDisabled`, `isSeedEnabled`), com teste unitário. Todo código que as lê usa o helper, nunca `process.env` direto; se o projeto tem seed no boot, ele loga aviso e não roda em produção (e tem spec disso).
- Headers de segurança nos Next (`X-Frame-Options: DENY`, `nosniff`, `no-referrer`, `no-store`, `noindex`, `Permissions-Policy`) e `Content-Security-Policy-Report-Only` com a origem da API em `connect-src`. **Promover a CSP**: publique, confira o console do navegador (checkout, vídeo, formulário) e, sem violações, troque a chave para `Content-Security-Policy`. O Next injeta script inline sem nonce, então `script-src` mantém `'unsafe-inline'`.
- `robots.ts`: admin com `disallow: /`; web com `allow: /` e rotas privadas em `disallow`, `sitemap` só se `NEXT_PUBLIC_SITE_URL` existir.
- `ValidationPipe` com `whitelist + forbidNonWhitelisted`; zod revalida tudo no servidor.
- Segredos de exemplo em produção = **erro fatal no boot** (`change-me`, `0123456789abcdef`, `fedcba9876543210`). Gerar: `openssl rand -hex 32`.
- Cron/webhook protegidos: `CRON_SECRET` para `billing/cron/reminders`; assinatura Stripe via `rawBody` (com o hub de webhooks, o secret é o compartilhado com o hub: ver `figueolis-billing-stripe`).
- Sem Redis: cache LRU por processo; nada sensível em cache.

## LGPD / privacidade
Página `/privacidade` **só no admin**; o web não a replica e aponta para ela com `NEXT_PUBLIC_PRIVACY_URL` (ex.: `https://painel.../privacidade`). Também: consentimento explícito (`consent.allowsWhatsappContact`, aceite de termos no signup), `NEXT_PUBLIC_PRIVACY_EMAIL`, exclusão controlada por permissão (`*.delete`), auditoria de acesso a dado pessoal.

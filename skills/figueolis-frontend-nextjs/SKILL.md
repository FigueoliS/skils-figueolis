---
name: figueolis-frontend-nextjs
description: Arquitetura e layout padrão do front Figueolis's (Next.js 14 App Router) - site público (web) e painel (admin), Shell com sidebar, sessão em cookie httpOnly, Server Actions, middleware, estrutura de pastas, formulários. Carregue ao criar ou alterar páginas, componentes ou layout em apps/web e apps/admin.
---

# Front Next.js (apps/web e apps/admin)

Template genérico em `templates/` (repo skils-figueolis; placeholders `{{SLUG}} {{SNAKE}} {{SIGLA}} {{NAME}} {{DB}}`). Front em `templates/apps/{web,admin}` (layout, Shell em `apps/admin/src/components/Shell.tsx`, ThemeToggle, session, api server-only, middleware, configs). Reproduza esta estrutura; páginas de domínio são por projeto.

## Dois apps, dois papéis
- **web** (3000): público, sem login. Home, formulário, acompanhar por protocolo, correção. Identificação do dono por `?ref=<código>`.
- **admin** (3001): painel autenticado. Dashboard, listagens, detalhe, usuários, papéis, planos, assinatura, perfil, landing/signup/login, páginas de conteúdo (`/privacidade`, `/como-usar`).

## Estrutura de pastas
```
src/
├── app/
│   ├── layout.tsx  page.tsx  globals.css  theme.css(gerado)
│   ├── <rota>/page.tsx            # Server Component por padrão
│   ├── <rota>/[id]/{page,not-found}.tsx
│   ├── <rota>/route.ts            # downloads (xlsx/pdf) via route handler
│   └── actions/*.ts               # "use server": TODA chamada à API que muta
├── components/
│   ├── Shell.tsx  AuthCard.tsx  StatusBadge.tsx ...   # genéricos
│   ├── <dominio>/                 # leads/, orders/, form/, track/ ...
│   ├── theme/ThemeToggle.tsx  live/  tour/  landing/
└── lib/
    ├── api.ts          # "server-only": fetch único p/ API
    ├── session.ts      # "server-only": cookie httpOnly + jose
    ├── access.ts  auth-client.ts  protected-route.tsx  next-path.ts
    └── zodResolver.ts  (validação no cliente com o zod do shared)
middleware.ts           # admin: redireciona sem cookie para /login?next=
```
Aliases: `@/*`, `@lib/*`, `@components/*`, `@<sigla>/shared`.

## Regras de arquitetura
1. **O browser nunca guarda token da API.** `accessToken`/`refreshToken` ficam num cookie httpOnly assinado (`<sigla>_admin_session`, `jose` HS256, 7 dias, `sameSite: lax`, `secure` em produção).
2. Toda chamada autenticada acontece em **Server Action** (`app/actions/*`) ou **Server Component** via `lib/api.ts`. Ele injeta `Authorization: Bearer` e `X-Api-Key`, usa `API_INTERNAL_URL` (rede Docker, `http://api:3333/api`), `cache: "no-store"`, e converte falhas em `ApiError(message, status)` (rede fora = 503).
3. Exceção: no **web** público o formulário chama a API direto do navegador (`NEXT_PUBLIC_API_URL` + `NEXT_PUBLIC_API_KEY`); a chave pública só libera rotas públicas com throttle.
4. `middleware.ts` do admin: rotas públicas listadas em `PUBLIC_ROUTES`; **página pública nova precisa entrar ali**.
5. Filtros de listagem ficam **na URL** (searchParams), nunca em estado de componente.
6. Validação: mesmo schema zod do shared no cliente (`zodResolver`) e na API. Regras de negócio e permissões vêm do shared (`hasPermission`), nunca reimplementadas.
7. Páginas com dado pessoal: headers `Cache-Control: no-store, private`, `X-Robots-Tag: noindex, nofollow`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: no-referrer` (em `next.config.mjs`, `poweredByHeader: false`). Em web e admin o mesmo arquivo também envia `Permissions-Policy` (`camera=(), microphone=(), geolocation=(), payment=(), usb=()`) e `Content-Security-Policy-Report-Only` (origem da API, via `NEXT_PUBLIC_API_URL`, em `connect-src`; `'unsafe-eval'`/`ws:` só em dev). Depois de publicar e conferir o console sem violações, promova trocando a chave para `Content-Security-Policy`. Acrescente origens (vídeo, Stripe etc.) em `frame-src`/`img-src` conforme o produto. `app/robots.ts`: admin `disallow: /`; web `allow: /` + rotas privadas em `disallow` e `sitemap` se houver `NEXT_PUBLIC_SITE_URL`.
8. Ações que não podem travar o usuário (ex.: registrar contato WhatsApp) não são aguardadas; envio automático de mensagem é proibido, só link `<a target="_blank">` após consentimento.
9. Tipos de API vêm de `@<sigla>/shared`; nunca declarar o contrato de novo no front.
10. Server Components por padrão; `"use client"` só onde há estado/efeito/evento.

## Layout padrão do painel (Shell)
Composição em `components/Shell.tsx`, usada por toda página autenticada: `<Shell session title subtitle>{children}</Shell>`.

```
┌───────────────┬──────────────────────────────────────────────┐
│ aside w-60    │ header  (sticky, bg-paper/90, backdrop-blur)  │
│ sticky h-screen│  [Brand (mobile)]          [ThemeToggle][Nome/papel][Sair] │
│ border-r      ├──────────────────────────────────────────────┤
│ bg-surface    │ nav horizontal rolável (só < lg)               │
│  Brand        ├──────────────────────────────────────────────┤
│  nav pills    │ main mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 │
│  nota rodapé  │  h1 título (clamp 26–34px, font-extrabold)      │
│               │  subtítulo (max 60ch, slate-600)                │
│ (hidden <lg)  │  [TrialBar se teste grátis]  {children}         │
└───────────────┴──────────────────────────────────────────────┘
```
- Container raiz: `flex min-h-screen bg-paper`.
- Sidebar visível só em `lg:`; abaixo disso vira Brand no header + nav horizontal rolável.
- Item de menu: pílula `rounded-full px-4 py-2 text-[15px]`; ativo = `bg-accent-50 font-bold text-ink-deep` + `aria-current="page"`; inativo = `font-medium text-slate-600 hover:bg-sunken hover:text-ink-deep`.
- `NAV_ITEMS` com `{ href, label, permission?, billingOnly?, tour? }`; filtrados por `hasPermission(session.user, item.permission)`. `data-tour` alimenta o `ProductTour`.
- Montados no Shell: `SessionSync`, `PanelNotifications` (só se `canUsePanel`), `ProductTour`, `TrialBar`.
- **Brand**: quadrado `bg-ink rounded-lg 30px` com triângulo (telhado) `border-b-[#fafbf8]` e sombra `sun`; texto `font-extrabold text-ink-deep`, vira `sr-only` abaixo de 400px.
- Páginas de auth (login, signup, reset, verify-email) usam `AuthCard` (cartão central; lado `bg-forest` com `text-forest-on`).
- Site público: sem Shell; página de formulário em coluna única, `Field` (`components/ui/Field.tsx`) para label+erro, `ThemeToggle` no topo, seções em cartões `bg-surface shadow-card rounded-2xl`.

## Componentes recorrentes
`StatusBadge`/`SubscriptionStatusBadge` (badge por status com cores de status do tema), `CopyLinkButton`, `PrintButton`, `OpenDocumentButton`, `ExportX` (download via `route.ts`), `*Filters` (form GET que escreve na URL), `*Actions`, `*Manager` (CRUD de papéis/planos/usuários), `TestModeBanner` (Stripe em modo teste), `live/*` (SessionSync, notificações, espera de email/pagamento por polling).

## Env do front
- admin: `NODE_ENV, PORT, API_INTERNAL_URL, API_KEY, SESSION_SECRET, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_API_KEY, NEXT_PUBLIC_WEB_URL, NEXT_PUBLIC_PRIVACY_EMAIL, NEXT_PUBLIC_TUTORIAL_VIDEO_URL`.
- web: `API_INTERNAL_URL, API_KEY, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_API_KEY, NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_PRIVACY_URL` (a página `/privacidade` vive só no admin). `API_KEY` do admin é lida no servidor e tem o mesmo valor de `APP_API_KEY` da API.
- `SESSION_SECRET` padrão de dev contém `change-me`: a API/painel recusam em produção.
- No build do Next (CI/Vercel) as variáveis acima precisam existir (valores falsos servem no CI).

## Scripts
`build: next build`, `start:dev: next dev -p ${PORT:-3001}`, `start`, `lint: next lint`, `test: vitest run`, `test:e2e: playwright test`.

## Checklist de página nova
1. `app/<rota>/page.tsx` (Server Component) dentro de `<Shell>`; entrada em `NAV_ITEMS` com permission.
2. Se pública: `PUBLIC_ROUTES` do middleware.
3. Mutação = Server Action em `app/actions/`; leitura = `lib/api.ts`.
4. Filtros na URL; estados vazio/erro/carregando; só tokens de cor.
5. Teste (Vitest para lógica/componente, Playwright para fluxo).

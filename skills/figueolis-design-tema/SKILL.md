---
name: figueolis-design-tema
description: Sistema visual Figueolis's - tema claro/escuro gerado por scripts/theme.mjs (papel, verde-tinta, sol), tokens Tailwind, classes .btn/.input/.panel/.badge, tipografia arredondada, acessibilidade e impressão. Carregue ao estilizar qualquer tela, criar componente ou mexer em cores.
---

# Design e tema

Template genérico em `templates/` (repo skils-figueolis; placeholders `{{SLUG}} {{SNAKE}} {{SIGLA}} {{NAME}} {{DB}}`). Tema: `templates/scripts/theme.mjs`, `apps/*/tailwind.config.ts`, `globals.css`, `components/theme/ThemeToggle.tsx`, `layout.tsx`. Gere o projeto com `new-project.sh`, não copie arquivos de outros projetos.

## Identidade
Papel, tinta verde, sol e fonte arredondada, em claro **e** escuro. Mesmo visual no `web` e no `admin`.

## Fonte única de cores: `scripts/theme.mjs`
- Mudou cor? Edite **só** o `theme.mjs` e rode `pnpm theme`. Ele escreve em cada app `src/app/theme.css` (variáveis CSS) e `theme.colors.ts` (cores do Tailwind lendo as variáveis). **Nunca edite os gerados.**
- CSS: `:root` (claro) + `@media (prefers-color-scheme: dark) :root:not([data-theme="light"])` + `:root[data-theme="dark"]`. Variáveis `--c-<nome>` em canais RGB (`rgb(var(--c-x) / <alpha-value>)`, então `bg-ink/20` funciona).
- Paleta nomeada (claro → escuro): `paper #fafbf8 → #0e1412`, `surface #fff → #161e1b`, `sunken #f3f6f2 → #111916`, `ink #1f5b4b → #2f7d66`, `ink-deep #163f35 → #cfe9dd`, `sun #f2c14e` (igual nos dois), `carbon #2e4fa3 → #9db7f2` (foco/links), `rule/margin`, `forest #163f35 → #12302a` (cartão verde, escuro nos dois temas) com `on-forest #e9f3ee`.
- Escalas 50–950: `slate` (neutros esverdeados), `accent`/`brand` (= escala `ink`), e status `emerald`, `amber`, `red`, `blue`. No escuro as escalas de status são recalculadas (fundo tingido escuro, texto claro) para que `bg-red-50 text-red-700` leia nos dois temas.
- Sombra do cartão em `--shadow-card`.

## Tokens que se usa nas telas
`bg-paper` (fundo página), `bg-surface` (cartões, inputs), `bg-sunken` (hover/área rebaixada), `border-line`, `text-heading` / `text-ink-deep` (títulos), `bg-ink` (primário), `bg-sun`, `bg-forest text-forest-on`, `text-slate-900/700/600/500` (texto), `bg-accent-50`, `text-accent-700`, `bg-red-50 text-red-700` (erro), `bg-amber-50 text-amber-900` (aviso), `bg-emerald-50 text-emerald-700` (ok).
**Proibido**: `#fff`, `bg-white`, `text-[#...]`, `bg-black`: somem no outro tema. Única exceção: a impressão e o triângulo da marca.

## Tailwind
`tailwind.config.ts`: `content: ['./src/**/*.{ts,tsx}']`, `colors: themeColors`, `fontFamily.sans: roundedFont` (`ui-rounded, SF Pro Rounded, Nunito, Segoe UI Variable Display, Segoe UI, system-ui, sans-serif`), `mono` do sistema, `boxShadow.card`. Tailwind **3.4.13** (não migrar para 4).

## `globals.css` (padrão)
- `@layer base`: `line-height 1.55`, `h1,h2,h3 { text-wrap: balance }`, `table { tabular-nums }`, `:focus-visible` com outline 3px `carbon`; inputs usam anel próprio; `::selection` em `sun/45%`.
- `@layer components` (use estas, não reinvente):
  - `.label`: `mb-1.5 block text-sm font-semibold text-slate-700`
  - `.input`: `rounded-xl border-slate-300 bg-surface px-3.5 py-2.5 text-sm`, foco `border-accent-500 ring-4 ring-accent-500/15`, disabled `bg-sunken`
  - `.btn` base pílula `rounded-full px-5 py-2.5 text-sm font-bold`; `.btn-primary` (`bg-ink text-white hover:bg-accent-600`), `.btn-secondary` (`bg-surface text-ink-deep ring-2 ring-accent-500/70`), `.btn-danger` (`text-red-700 ring-red-300`)
  - `.panel`: `rounded-2xl border border-line bg-surface shadow-card`
  - `.badge`: `rounded-full px-2.5 py-0.5 text-xs font-bold`
  - tabelas: `.th` (`text-xs font-semibold text-slate-500`) e `.cell` (`px-4 py-3 text-sm`)
- Utilitário `.text-heading`; animação `.notice-in` (toast desliza da direita, respeita `prefers-reduced-motion`); `@media print` força papel branco e tinta escura.

## Tema claro/escuro/automático
- `ThemeToggle` (client): escolha `system | light | dark` salva em `localStorage` (chave `<sigla>-theme`) e aplicada em `<html data-theme>`; automático remove o atributo e segue o sistema.
- `themeScript` injetado no `<head>` do `layout.tsx` com `dangerouslySetInnerHTML` para aplicar o tema **antes do primeiro paint**; `<html lang="pt-BR" suppressHydrationWarning>`.
- Body: `min-h-screen bg-paper font-sans text-slate-900 antialiased`.

## Padrões de UI
- Cantos grandes (`rounded-xl` inputs, `rounded-2xl` cartões, `rounded-full` botões/menu/badges).
- Título de página `text-[clamp(26px,3.2vw,34px)] font-extrabold tracking-tight text-heading`.
- Aviso/alerta em faixa: `rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900`.
- Mobile-first; menu vira nav horizontal rolável < `lg`; nada com largura fixa; testar 360px.
- Acessibilidade: `aria-current="page"`, foco visível, `sr-only` onde o texto some, contraste mantido nos dois temas, `lang="pt-BR"`.
- Textos de UI em português, tom direto e humano, sem jargão técnico para o usuário final.

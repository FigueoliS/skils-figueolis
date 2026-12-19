# skils-figueolis

Padrão único dos projetos Figueolis's (`registration-system`, `inquilino-certo`): stack, arquitetura, layout do front, Docker e configs. Fonte para criar projetos novos e manter os atuais iguais.

**Não é carregado automaticamente.** Use sob demanda (veja abaixo).

## Conteúdo
| Pasta | O que tem |
| --- | --- |
| `skills/figueolis-stack` | Índice: tecnologias, versões, princípios, como começar |
| `skills/figueolis-monorepo` | Raiz pnpm, scripts, shared, configs base, convenções |
| `skills/figueolis-api-nestjs` | API NestJS/Mongo: módulos, aliases, guards, cache, validação |
| `skills/figueolis-frontend-nextjs` | Next 14, sessão httpOnly, Server Actions, **layout padrão (Shell)** |
| `skills/figueolis-design-tema` | Tema claro/escuro, tokens, classes de UI |
| `skills/figueolis-ux-ui` | **Marca (o F e o sol)**, estados obrigatórios de tela, formulários, avisos, acessibilidade, texto de interface |
| `skills/figueolis-docker` | Dockerfile, compose, entrypoints, mongo-init |
| `skills/figueolis-seguranca-auth` | JWT, permissões, cripto, rate limit, LGPD |
| `skills/figueolis-testes-ci-deploy` | Jest/Vitest/Playwright/Cypress, CI, Vercel |
| `skills/figueolis-billing-stripe` | Assinatura, webhook, Stripe fake local |
| `skills/figueolis-git-commits` | **Commits com git-cz** (padrão), branch + PR, master protegida, repositório novo na organização |
| `templates/` | Projeto-base **genérico** com placeholders (`{{SLUG}} {{SNAKE}} {{SIGLA}} {{NAME}} {{DB}}`): monorepo, api, web, admin, shared, docker, CI |
| `new-project.sh` | Gera um projeto novo a partir de `templates/` |

`figueolis-design-tema` e `figueolis-ux-ui` andam juntas: a primeira diz com o que desenhar (cores, tokens, classes), a segunda diz como decidir a tela e como o texto fala. A marca em SVG fica em `skills/figueolis-ux-ui/marca/`.

## Como carregar como contexto
- **Instalar como skills** (Claude Code as descobre pelo `description`):
`./install.sh` (global) ou `./install.sh ../meu-projeto` (só no projeto).
- **Pontual numa conversa**: peça "leia `../skils-figueolis/skills/figueolis-stack/SKILL.md`" e as que precisar.
- **Projeto novo**: `./new-project.sh meu-app ma "Meu App" MeuApp ../meu-app [full|api|admin|web]` (full = monorepo front+back; api/admin/web = isolado, sem `apps/`), ou peça "crie o projeto seguindo `../skils-figueolis`" (o Claude replica `templates/` sem copiar de outros projetos).

## Manutenção
Mudou o padrão num projeto? Atualize aqui a skill e o template correspondente no mesmo dia. `templates/` é genérico: nada específico de projeto (sem leads, billing ou nomes). Módulos de domínio ficam fora; billing é opcional (ver skill).

## Manter igual em várias máquinas
1. Máquina nova: `git clone <repo> ~/git/skils-figueolis && ~/git/skils-figueolis/install.sh` (cria symlinks em `~/.claude/skills`).
2. Depois de subir algo na `master`, nas outras máquinas basta `git pull` (ou `./update.sh`): os symlinks já apontam para o repo, nada a reinstalar.
3. `new-project.sh` e `templates/` também vêm do repo, então ficam atualizados no mesmo pull.

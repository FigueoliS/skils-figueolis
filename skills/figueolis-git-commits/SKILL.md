---
name: figueolis-git-commits
description: Padrão Figueolis's de commits e fluxo Git. Todo commit é feito com git-cz (Conventional Commits com emoji), em branch + PR, com master protegida. Carregue ao commitar, abrir PR, criar repositório ou configurar proteção de branch.
---

# Commits e fluxo Git (padrão: git-cz)

## Regra
**Todo commit sai do `git-cz`** (pacote npm `git-cz`, comandos `git-cz` ou `gitcz`). Nunca `git commit -m "texto livre"`.

Formato gerado: `tipo(escopo): <emoji> assunto`, ex.: `feat(router): 🎸 escalonamento por tempo e falha`.

## Instalação
```bash
npm i -g git-cz            # ou: npm i -g --prefix ~/.local git-cz  (sem sudo; ~/.local/bin no PATH)
# opcional, por projeto: devDependency + "commit": "git-cz" no package.json
```

## Uso
- Interativo (humano): `git add -A && git-cz`.
- Não interativo (agentes, scripts, CI):
```bash
git-cz --non-interactive --type=feat --scope=bench \
  --subject="adiciona política ctx_route" \
  --body="descrição curta do porquê" \
  [--breaking="o que quebra"] [--issues="closes #12"]
```
- Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Assunto: imperativo, minúsculo, sem ponto final, até ~72 caracteres. Escopo = módulo ou pasta (`api`, `web`, `router`, `skills`, `bench`).
- Um commit = uma mudança lógica. Relatórios e dados vão em `docs:` ou `chore(data):`, separados do código.

## Fluxo
1. `master` é protegida: nada de push direto nem force-push.
2. Branch por mudança: `feat/<assunto>`, `fix/<assunto>`, `docs/<assunto>`.
3. Commits via git-cz, push da branch, PR para `master`. CI (lint, typecheck, build) precisa passar.
4. Merge por PR (merge commit, como nos PRs já existentes do repositório de skills).

## Repositório novo na organização FigueoliS
```bash
gh repo create FigueoliS/<nome> --public --description "<texto>"
# primeiro push na master; depois ativar a proteção:
gh api -X PUT repos/FigueoliS/<nome>/branches/master/protection --input - <<'JSON'
{"required_status_checks":null,"enforce_admins":false,
 "required_pull_request_reviews":{"required_approving_review_count":0},
 "restrictions":null,"allow_force_pushes":false,"allow_deletions":false,
 "required_linear_history":false,"required_conversation_resolution":true}
JSON
```
- Repositório **público**: antes de subir, procure segredos (`sk_live_`, `whsec_`, tokens, `.env`) e caminhos/dados pessoais (`/home/<usuario>`, e-mails).
- Em conta gratuita, proteção de branch só existe em repositório público.
- `enforce_admins:false` deixa o dono ajustar em emergência; ponha `true` para valer também para ele.

## Exemplo de referência
`FigueoliS/hybrid-llm`: benchmark de LLM local + Claude, todos os commits via git-cz.

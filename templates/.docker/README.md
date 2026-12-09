# .docker/

| Arquivo | Serve para |
| --- | --- |
| `entrypoint.api.sh` | Boot da API (NestJS) |
| `entrypoint.web.sh` | Boot do site público (Next.js) |
| `entrypoint.admin.sh` | Boot do painel (Next.js) |
| `entrypoint.seed.sh` | Popula o banco e encerra |
| `mongo-init.js` | Roda uma vez, em volume vazio: coleções e índices |

## Como o entrypoint relativo funciona

```yaml
entrypoint: .docker/entrypoint.api.sh
volumes:
  - .:/home/node/app
```

```dockerfile
WORKDIR /home/node/app
```

O caminho do entrypoint é relativo ao `WORKDIR`, e o `WORKDIR` é exatamente onde
o bind mount coloca a raiz do repositório. As três peças precisam concordar: se o
`WORKDIR` mudar para dentro de um app, o Docker procura o script no lugar errado e
falha com `stat .docker/entrypoint.api.sh: no such file or directory`.

## Envs isoladas por app

Cada app tem o seu próprio arquivo, e nenhum deles lê o do outro:

| App | Arquivo | Exemplo |
| --- | --- | --- |
| API | `apps/api/.env` | `apps/api/.env.example` |
| Site público | `apps/web/.env` | `apps/web/.env.example` |
| Painel | `apps/admin/.env` | `apps/admin/.env.example` |

O entrypoint copia o `.env.example` do próprio app no primeiro boot, se o `.env`
não existir. Segredo de um app não aparece no ambiente do outro: o compose usa
`env_file` apontando só para o arquivo daquele serviço.

## Por que o install roda na raiz, e não dentro do app

Este é um workspace pnpm. Diferente de um repo com apps independentes, o
`pnpm install` precisa ver `apps/*` e `packages/*` na mesma árvore para linkar
`@{{SIGLA}}/shared` como dependência local. Rodando dentro de `apps/api`, o pnpm
procuraria esse pacote no registry público.

Por isso a ordem em cada entrypoint é:

1. `pnpm install` na raiz (o `WORKDIR` já está lá)
2. `pnpm --filter @{{SIGLA}}/shared build`, porque a API resolve o pacote via
   `node_modules` → `dist` e precisa do `.d.ts`
3. `cd ./apps/<app>` e `pnpm run start:dev`

## Recriar do zero

```bash
docker compose down -v
docker compose up --build
```

O `-v` é obrigatório se você alterou o `mongo-init.js`: o init do Mongo só roda
quando o dataDir está vazio, senão o script é ignorado em silêncio.

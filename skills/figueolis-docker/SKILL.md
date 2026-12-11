---
name: figueolis-docker
description: Padrão Docker Figueolis's - Dockerfile Node+pnpm, docker-compose (db Mongo, mail Mailpit, api, web, admin, seed, stripe), entrypoints com bind mount, mongo-init.js, WSL2 polling, rede e volumes. Carregue ao criar, mudar ou depurar Docker/compose do projeto.
---

# Docker (dev)

Template genérico em `templates/` (repo skils-figueolis; placeholders `{{SLUG}} {{SNAKE}} {{SIGLA}} {{NAME}} {{DB}}`). Docker: `templates/docker-compose.yml`, `apps/*/Dockerfile`, `.docker/` (entrypoints, mongo-init.js, permission/diagnose).

## Dockerfile (um por app, contexto = `./apps/<app>`)
```dockerfile
FROM node:24.16.0
RUN npm install -g pnpm@9.15.0 @nestjs/cli     # @nestjs/cli só na API
USER root
WORKDIR /home/node/app
```
A imagem é só ferramenta. **Código e deps vêm do bind mount** (`.:/home/node/app`), por isso o `WORKDIR` é a raiz do repo e o entrypoint é relativo a ele (`.docker/entrypoint.api.sh`). Se o WORKDIR mudar para dentro de um app: `stat .docker/entrypoint.api.sh: no such file`.

## Compose: serviços
| Serviço | Imagem | Notas |
| --- | --- | --- |
| `db` | `mongo:7` | `MONGO_INITDB_DATABASE`, volume `mongodb_data_dev`, `./.docker/mongo-init.js` em `/docker-entrypoint-initdb.d:ro`, `command: mongod --bind_ip_all`, healthcheck `mongosh --eval db.adminCommand('ping').ok` (10s/5s/5 retries/start 30s), `attach: false` |
| `mail` | `axllent/mailpit` | 1025 SMTP, 8025 UI, `MP_SMTP_AUTH_ACCEPT_ANY/ALLOW_INSECURE=1`, `MP_MAX_MESSAGES=500` |
| `api` | build `apps/api` | 3333; `depends_on: db(service_healthy), mail(service_started)` |
| `web` | build `apps/web` | 3000; `depends_on: api` |
| `admin` | build `apps/admin` | 3001; `depends_on: api` |
| `seed` | build `apps/api` | `profiles: [seed]`, `restart: "no"`; `docker compose run --rm seed --force` |
| `stripe-local` | `node:22-alpine` + `tools/stripe-local` | 12111; Stripe falso com estado; entrega webhooks assinados no `hub` |
| `hub` | build `${HUB_CONTEXT:-../stripe-webhook-hub}` | 3400; hub real de webhooks, `TARGETS` = só a API do projeto (`http://api:3333/api/billing/webhook`) |

Padrões de cada serviço de app:
- `container_name: <proj>_<svc>_dev`, `restart: unless-stopped`, `entrypoint: .docker/entrypoint.<svc>.sh`.
- `env_file: ./apps/<svc>/.env` (**só o dele**) + `environment:` com o que depende da rede Docker (`MONGODB_URI: mongodb://db:27017/`, `SMTP_HOST: mail`, `API_INTERNAL_URL: http://api:3333/api`, URLs públicas, `APP_API_KEY` de dev, `SEED_ENABLED: "${SEED_ENABLED:-true}"`).
- `ports` + `expose`, `volumes: [".:/home/node/app"]`, rede única `<proj>_network_dev` (bridge), volume `mongodb_data_dev`.
- Front no WSL2: `WATCHPACK_POLLING=true` e `CHOKIDAR_USEPOLLING=true` (sem polling o watcher não vê mudança em bind mount).
- `stripe-local` e `hub` fazem parte do stack padrão (`pnpm up`): fluxo `stripe-local -> hub -> api`. A API recebe `STRIPE_API_BASE_URL`, `STRIPE_SECRET_KEY=sk_test_local_...`, `STRIPE_WEBHOOK_SECRET=hub_local_<sigla>_...` (secret hub->app) e `THROTTLE_DISABLED=true`; o hub recebe o `whsec_local_...` que o fake usa para assinar. Tudo só local: os guards da API recusam isso em produção.
- `env_file` dos apps com `required: false` (o entrypoint copia o `.env.example` no 1º boot).
- Portas do host configuráveis por env (`HUB_PORT`, `DB_PORT`...) para rodar dois produtos sem conflito.

## Entrypoints (`.docker/`)
- **api**: copia `.env.example → .env` se faltar → `pnpm install --force` **na raiz** → apaga `apps/api/dist` e `tsbuildinfo` (dist velho no bind mount faz o tsc não emitir nada) → apaga e recompila `packages/shared` → `cd apps/api && pnpm run start:dev`.
- **web/admin**: copia `.env` → apaga `node_modules` raiz e dos apps → `pnpm install --force --no-frozen-lockfile` → apaga `.next` e tsbuildinfo → build do shared → `cd apps/<app> && pnpm run start:dev`.
- **seed**: instala, builda shared, roda o seed CLI.
- Por que install na raiz: workspace pnpm precisa ver `apps/*` e `packages/*` para linkar `@<sigla>/shared`; dentro do app ele iria ao registry público.
- `permission.sh`: acerta dono/permissão de arquivos criados como root no bind mount. `diagnose.sh`: `docker compose exec api bash .docker/diagnose.sh` (dist existe? variáveis? Mongo? SMTP?).

## `mongo-init.js`
Roda **uma vez**, em volume vazio. Usa `process.env.MONGO_INITDB_DATABASE`, `createCollection` e `createIndex` nomeados (`uniq_protocol`, `owner_status_recent`...). Alterou? `docker compose down -v` (ou `pnpm reset`). Deve espelhar os `schema.index(...)` da API.

## Comandos
```
pnpm up | up:d | down | reset | logs      docker compose up --build | -d | down | down -v && up | logs -f api
docker compose ps db                       saúde do Mongo
docker compose exec api env | sort         conferir variáveis
docker compose run --rm seed --force       recomeçar dados de teste
```

## Armadilhas conhecidas
- `MONGODB_URI` com `localhost` dentro do container: use o nome do serviço `db`.
- `ENCRYPTION_KEY`/`BLIND_INDEX_KEY` precisam de 64 hex; erro aparece no boot.
- Troca de branch deixa `dist`/`.next` velhos: os entrypoints já limpam; em dúvida, `pnpm reset`.
- `.env` nunca vai para o git; `.env.example` sim, com valores de exemplo (não usar em produção).
- Produção **não** usa este compose: API e Next vão para a Vercel (ver `figueolis-testes-ci-deploy`); Mongo gerenciado.

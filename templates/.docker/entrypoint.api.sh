#!/bin/bash

# Cria o .env a partir do exemplo no primeiro boot.
[ -f ./apps/api/.env ] || cp ./apps/api/.env.example ./apps/api/.env

# Install na raiz: workspace pnpm, precisa ver apps/* e packages/* junto.
pnpm install --force

# Artefato de build sobrevive no bind mount entre versoes do projeto. Um dist
# antigo com estrutura diferente, ou um tsbuildinfo que nao corresponde ao dist
# atual, faz o tsc compilar sem emitir nada e o node falhar em dist/main.
rm -rf ./apps/api/dist ./apps/api/tsconfig.tsbuildinfo

# O shared e resolvido via node_modules -> dist, entao precisa existir compilado.
rm -rf ./packages/shared/dist ./packages/shared/tsconfig.tsbuildinfo
pnpm --filter @{{SIGLA}}/shared build

cd ./apps/api
pnpm run start:dev

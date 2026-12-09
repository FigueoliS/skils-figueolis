#!/bin/bash

[ -f ./apps/api/.env ] || cp ./apps/api/.env.example ./apps/api/.env

pnpm install --force

# O seed roda via ts-node, sem passar por dist, mas o shared sim.
rm -rf ./packages/shared/dist ./packages/shared/tsconfig.tsbuildinfo
pnpm --filter @{{SIGLA}}/shared build

cd ./apps/api

echo ""
echo "🌱 Populando o MongoDB..."
echo "   Passa pelo serviço de criptografia da API, não por mongoimport:"
echo "   Campos sensíveis entram no banco já cifrados (AES-256-GCM)."
echo ""

# Args vem de: docker compose run --rm seed --force
pnpm run seed -- "$@"

#!/bin/bash

[ -f ./apps/web/.env ] || cp ./apps/web/.env.example ./apps/web/.env

rm -rf ./node_modules ./apps/admin/node_modules ./apps/web/node_modules
pnpm install --force --no-frozen-lockfile

# .next de outra versao do projeto causa erro de chunk que nao existe mais.
rm -rf ./apps/web/.next ./apps/web/tsconfig.tsbuildinfo

pnpm --filter @{{SIGLA}}/shared build
node scripts/theme.mjs

cd ./apps/web
pnpm run start:dev

#!/bin/bash

[ -f ./apps/admin/.env ] || cp ./apps/admin/.env.example ./apps/admin/.env

rm -rf ./node_modules ./apps/admin/node_modules ./apps/web/node_modules
pnpm install --force --no-frozen-lockfile

rm -rf ./apps/admin/.next ./apps/admin/tsconfig.tsbuildinfo

pnpm --filter @{{SIGLA}}/shared build
node scripts/theme.mjs

cd ./apps/admin
pnpm run start:dev

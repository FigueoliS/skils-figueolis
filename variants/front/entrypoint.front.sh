#!/bin/bash
[ -f ./.env ] || cp ./.env.example ./.env
pnpm install --force
rm -rf ./.next ./tsconfig.tsbuildinfo
node scripts/theme.mjs
pnpm run start:dev

#!/bin/bash
[ -f ./.env ] || cp ./.env.example ./.env
pnpm install --force
rm -rf ./dist ./tsconfig.tsbuildinfo
pnpm run start:dev

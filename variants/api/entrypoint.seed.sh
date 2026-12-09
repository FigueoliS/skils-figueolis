#!/bin/bash
[ -f ./.env ] || cp ./.env.example ./.env
pnpm install --force
echo "🌱 Populando o MongoDB (passa pelo serviço de criptografia da API)..."
pnpm run seed -- "$@"

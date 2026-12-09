#!/bin/bash
#
# Roda dentro do container da API e imprime o estado real das dependências.
#   docker compose exec api bash .docker/diagnose.sh
#
# Serve para separar "a API nem compilou" de "compilou e nao conecta".

echo "═══════════════ 1. o build gerou o entry point? ═══════════════"
ls -la ./apps/api/dist/main.js 2>/dev/null || echo "  AUSENTE: dist/main.js nao existe"
echo "  arquivos em dist: $(find ./apps/api/dist -name '*.js' 2>/dev/null | wc -l)"
find ./apps/api -name "*.tsbuildinfo" 2>/dev/null | sed 's/^/  cache: /'

echo
echo "═══════════════ 2. variaveis obrigatorias ═══════════════"
for var in MONGODB_URI MONGODB_DATABASE SMTP_HOST PORT; do
  printf '  %-26s %s\n' "$var" "${!var:-<VAZIA>}"
done
for var in client_secret REFRESH_SECRET ENCRYPTION_KEY BLIND_INDEX_KEY; do
  value="${!var}"
  printf '  %-26s %s chars\n' "$var" "${#value}"
done

echo
echo "═══════════════ 3. o mongo responde? ═══════════════"
node -e "
const net = require('net');
const uri = process.env.MONGODB_URI || '';
const match = uri.match(/mongodb:\/\/([^:\/]+):?(\d+)?/);
const host = match ? match[1] : 'db';
const port = match && match[2] ? Number(match[2]) : 27017;

const socket = net.createConnection({ host, port, timeout: 5000 });
socket.on('connect', () => { console.log('  OK   TCP ' + host + ':' + port); socket.end(); });
socket.on('timeout', () => { console.log('  FALHA  timeout em ' + host + ':' + port); socket.destroy(); process.exitCode = 1; });
socket.on('error', (e) => { console.log('  FALHA  ' + host + ':' + port + ' -> ' + e.message); process.exitCode = 1; });
"

echo
echo "═══════════════ 4. o smtp responde? ═══════════════"
node -e "
const net = require('net');
const host = process.env.SMTP_HOST || 'mail';
const port = Number(process.env.SMTP_PORT || 1025);
const socket = net.createConnection({ host, port, timeout: 5000 });
socket.on('connect', () => { console.log('  OK   TCP ' + host + ':' + port); socket.end(); });
socket.on('timeout', () => { console.log('  FALHA  timeout em ' + host + ':' + port); socket.destroy(); });
socket.on('error', (e) => { console.log('  FALHA  ' + host + ':' + port + ' -> ' + e.message); });
"

echo
echo "═══════════════ 5. o shared esta compilado? ═══════════════"
ls ./packages/shared/dist/index.js >/dev/null 2>&1 \
  && echo "  OK   packages/shared/dist/index.js" \
  || echo "  AUSENTE  rode: pnpm --filter @{{SIGLA}}/shared build"

echo
echo "═══════════════ 6. sobe a API em primeiro plano ═══════════════"
echo "  (o erro real aparece abaixo; Ctrl+C para sair)"
echo
cd ./apps/api && node dist/main.js

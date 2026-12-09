#!/usr/bin/env bash
# Gera um projeto novo no padrão figueolis's a partir de templates/.
# Uso: ./new-project.sh <slug> <sigla> "<Nome>" <NomeDoBanco> [destino] [tipo]
#   slug kebab (meu-app) · sigla 2-3 letras (ma) · Nome exibição · banco PascalCase (MeuApp)
#   tipo: full (padrão: monorepo api+web+admin+shared) | api | admin | web
#   full = front e back juntos. api/admin/web = projeto ISOLADO, sem apps/ (raiz = o app;
#   o shared vira src/shared, importável como @<sigla>/shared).
set -euo pipefail
[ $# -ge 4 ] || { sed -n 2,7p "$0"; exit 1; }
SLUG=$1; SIGLA=$2; NAME=$3; DB=$4; DEST=${5:-./$SLUG}; TIPO=${6:-full}
SNAKE=${SLUG//-/_}
BASE="$(cd "$(dirname "$0")" && pwd)"; SRC="$BASE/templates"
[ ! -e "$DEST" ] || { echo "destino já existe: $DEST"; exit 1; }
mkdir -p "$DEST"; cp -a "$SRC/." "$DEST/"
cd "$DEST"

if [ "$TIPO" != full ]; then
  APP=$TIPO
  mkdir -p /tmp/_fig_$$ && cp -a apps/$APP/. /tmp/_fig_$$/ && cp -a packages/shared/src /tmp/_fig_$$/src/shared
  rm -rf apps packages pnpm-workspace.yaml package.json CLAUDE.md README.md .github
  cp -a /tmp/_fig_$$/. . && rm -rf /tmp/_fig_$$
  if [ "$APP" = api ]; then
    cp -a "$BASE/variants/api/docker-compose.yml" .
    cp "$BASE/variants/api/"entrypoint.*.sh .docker/
    rm -f .docker/entrypoint.web.sh .docker/entrypoint.admin.sh scripts/theme.mjs; rmdir scripts 2>/dev/null || true
    python3 - "$SIGLA" <<'PY'
import json,sys,re
sg=sys.argv[1]
p=json.load(open('package.json')); p['dependencies'].pop('@{{SIGLA}}/shared',None)
p['scripts'].update({"up":"docker compose up --build","down":"docker compose down","seed:docker":"docker compose run --rm seed"})
p['packageManager']='pnpm@9.15.0'; json.dump(p,open('package.json','w'),indent=2)
t=open('tsconfig.json').read()
t=t.replace('"paths": {','"paths": {\n      "@%s/shared": ["src/shared"],'%sg,1); open('tsconfig.json','w').write(t)
j=open('jest.config.js').read()
j=j.replace('const moduleNameMapper = {','const moduleNameMapper = {\n  "^@%s/shared$": "<rootDir>/src/shared",'%sg,1); open('jest.config.js','w').write(j)
v=open('vercel.json').read().replace('cd ../.. && ','').replace('pnpm --filter @{{SIGLA}}/shared build && pnpm --filter @{{SIGLA}}/api build','pnpm build'); open('vercel.json','w').write(v)
PY
  else
    cp -a "$BASE/variants/front/docker-compose.yml" .
    cp "$BASE/variants/front/"entrypoint.front.sh .docker/
    rm -f .docker/entrypoint.{api,seed,web,admin}.sh .docker/mongo-init.js
    sed -i -e 's#join(root, "apps/admin/package.json")#join(root, "package.json")#' -e 's#for (const app of \["admin", "web"\])#for (const app of ["."])#' -e 's#join(root, "apps", app, #join(root, #g' scripts/theme.mjs
    sed -i "/transpilePackages/d" next.config.mjs
    python3 - "$SIGLA" <<'PY'
import json,sys
sg=sys.argv[1]
p=json.load(open('package.json')); p['dependencies'].pop('@{{SIGLA}}/shared',None)
p['scripts'].update({"theme":"node scripts/theme.mjs","typecheck":"tsc --noEmit","up":"docker compose up --build","down":"docker compose down"})
p['name']='{{SLUG}}'; p['packageManager']='pnpm@9.15.0'; json.dump(p,open('package.json','w'),indent=2)
t=open('tsconfig.json').read().replace('../../packages/shared/src','./src/shared'); open('tsconfig.json','w').write(t)
PY
    for f in vitest.config.mts; do sed -i 's#\.\./\.\./packages/shared/src#./src/shared#' $f; done
  fi
fi

grep -rlI '{{' . | while read -r f; do
  sed -i -e "s/{{SLUG}}/$SLUG/g" -e "s/{{SNAKE}}/$SNAKE/g" -e "s/{{SIGLA}}/$SIGLA/g" \
         -e "s/{{NAME}}/$NAME/g" -e "s/{{DB}}/$DB/g" "$f"
done
chmod +x .docker/*.sh 2>/dev/null || true
if [ "$TIPO" = full ]; then for a in api web admin; do cp "apps/$a/.env.example" "apps/$a/.env"; done
else cp .env.example .env; fi
echo "Projeto ($TIPO) criado em $DEST. Próximo: pnpm install$([ "$TIPO" = api ] || echo ' && pnpm theme') && pnpm up"

#!/bin/bash
# Instala as skills figueolis-* como SYMLINKS para este repo: `git pull` atualiza tudo.
#   ./install.sh            -> global (~/.claude/skills)
#   ./install.sh <projeto>  -> só naquele projeto (<projeto>/.claude/skills)
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"
DEST="${1:+$1/.claude/skills}"; DEST="${DEST:-$HOME/.claude/skills}"
mkdir -p "$DEST"
for s in "$AQUI"/skills/*/; do
  nome="$(basename "$s")"
  rm -rf "$DEST/$nome" && ln -s "${s%/}" "$DEST/$nome"
  echo "linkada: $DEST/$nome -> ${s%/}"
done

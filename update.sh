#!/bin/bash
# Atualiza este repo (master) e reaplica os links. Rode em cada máquina.
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"
git -C "$AQUI" pull --ff-only
"$AQUI/install.sh"

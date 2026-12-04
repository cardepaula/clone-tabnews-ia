#!/usr/bin/env bash
# Instala o Google Chrome no container (Debian) caso ainda não esteja presente.
# Executado pelo postCreateCommand do devcontainer.
set -euo pipefail

if command -v google-chrome >/dev/null 2>&1; then
  echo "Google Chrome já instalado: $(google-chrome --version)"
  exit 0
fi

echo "Baixando Google Chrome..."
curl -fsSL --retry 3 -o /tmp/google-chrome-stable_current_amd64.deb \
  https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb

echo "Instalando Google Chrome e dependências..."
sudo DEBIAN_FRONTEND=noninteractive apt-get update -qq
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq \
  /tmp/google-chrome-stable_current_amd64.deb

rm -f /tmp/google-chrome-stable_current_amd64.deb
google-chrome --version

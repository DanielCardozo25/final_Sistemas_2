#!/usr/bin/env bash
set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/[COMPLETAR]/tienda-insumos-informaticos.git}"
APP_DIR="${APP_DIR:-/opt/tienda-insumos-informaticos}"
NODE_MAJOR="${NODE_MAJOR:-20}"

echo "==> Instalando Node.js LTS (${NODE_MAJOR}.x)"
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | sudo -E bash -
  sudo apt-get install -y nodejs
fi

echo "==> Instalando dependencias del sistema"
sudo apt-get update
sudo apt-get install -y git

echo "==> Clonando el repositorio en ${APP_DIR}"
if [ -d "${APP_DIR}/.git" ]; then
  git -C "${APP_DIR}" pull --ff-only
else
  sudo git clone "${REPO_URL}" "${APP_DIR}"
  sudo chown -R "$USER":"$USER" "${APP_DIR}"
fi

echo "==> Instalando dependencias de Node"
cd "${APP_DIR}"
npm install

echo "==> Listo. Copie .env.example a .env y complete los valores."
echo "    Luego instale el servicio: sudo cp deploy-vm/tienda.service /etc/systemd/system/"
echo "    sudo systemctl daemon-reload && sudo systemctl enable --now tienda"
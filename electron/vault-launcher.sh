#!/bin/bash
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"

# Arranca el contenedor si no está corriendo
if ! docker ps --format '{{.Names}}' | grep -q '^vault-app$'; then
  echo "[vault] Iniciando contenedor..."
  docker compose -f "$APP_DIR/docker-compose.yml" up -d
fi

# Espera a que Spring Boot responda
echo "[vault] Esperando al servidor..."
until curl -sf http://localhost:8080/api/vault > /dev/null 2>&1; do
  sleep 1
done

# Lanza Electron
DEV_PORT=8080 NODE_ENV=development \
  "$APP_DIR/electron/node_modules/.bin/electron" \
  "$APP_DIR/electron"

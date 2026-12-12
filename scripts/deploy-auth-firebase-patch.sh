#!/usr/bin/env bash
# Run ON THE VPS inside backend/ after git pull or copying latest src/.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "Installing dependencies..."
npm install --omit=dev

if [[ -f scripts/vps-set-firebase-env.sh ]]; then
  bash scripts/vps-set-firebase-env.sh || true
fi

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart ashlar-api || PORT=8080 pm2 start src/index.js --name ashlar-api
  pm2 save || true
else
  echo "pm2 not found — restart node manually on PORT=8080"
fi

sleep 2
curl -s "http://127.0.0.1:${PORT:-8080}/health" || curl -s http://127.0.0.1:8080/health
echo ""
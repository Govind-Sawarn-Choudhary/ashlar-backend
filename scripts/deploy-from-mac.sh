#!/usr/bin/env bash
# Run on YOUR Mac from repo backend/ — SSH password will prompt if needed.
set -euo pipefail

VPS_HOST="${VPS_HOST:-160.191.14.97}"
VPS_USER="${VPS_USER:-root}"
REMOTE_DIR="${REMOTE_DIR:-/root/Ashlarlawyerhub/backend}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ ! -f .firebase-service-account.json ]]; then
  echo "Missing $ROOT/.firebase-service-account.json"
  exit 1
fi

echo "→ Uploading Firebase service account (if needed)..."
scp .firebase-service-account.json "${VPS_USER}@${VPS_HOST}:${REMOTE_DIR}/"

echo "→ Git pull + restart on VPS..."
ssh "${VPS_USER}@${VPS_HOST}" bash -s <<REMOTE
set -euo pipefail
cd "${REMOTE_DIR}"
git pull origin main
npm install --omit=dev
bash scripts/vps-set-firebase-env.sh || true
pm2 restart ashlar-api || PORT=8080 pm2 start src/index.js --name ashlar-api
sleep 2
curl -s http://127.0.0.1:8080/health
echo ""
REMOTE

echo "→ Public health:"
curl -s "http://${VPS_HOST}:8080/health"
echo ""
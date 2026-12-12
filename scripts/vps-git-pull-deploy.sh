#!/usr/bin/env bash
# Run on VPS inside the ashlar-backend clone after git pull.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "Pulling latest from origin/main..."
git pull origin main

if [[ -f .firebase-service-account.json ]]; then
  python3 scripts/write-firebase-env-line.py 2>/dev/null || bash scripts/vps-set-firebase-env.sh || true
else
  echo "Note: no .firebase-service-account.json — using existing .env / auto-load if configured."
fi

bash scripts/deploy-auth-firebase-patch.sh
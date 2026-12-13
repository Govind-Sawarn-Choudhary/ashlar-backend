#!/usr/bin/env bash
# Run on VPS inside the ashlar-backend clone after git pull.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "Pulling latest from origin/main..."
git pull origin main

if [[ -f .firebase-service-account.json ]] && [[ -f scripts/write-firebase-env-line.py ]]; then
  python3 scripts/write-firebase-env-line.py 2>/dev/null || true
fi
# Prefer FIREBASE_SERVICE_ACCOUNT_JSON in .env (see VPS_MANUAL_SETUP.md).

bash scripts/deploy-auth-firebase-patch.sh
#!/usr/bin/env bash
# Run on VPS inside the ashlar-backend clone after git pull.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "Pulling latest from origin/main..."
git pull origin main

if [[ ! -f .firebase-service-account.json ]]; then
  echo ""
  echo "Missing .firebase-service-account.json in $ROOT"
  echo "Copy once from your machine (NOT in git):"
  echo "  scp backend/.firebase-service-account.json USER@160.191.14.97:$ROOT/"
  echo ""
  echo "Or set FIREBASE_SERVICE_ACCOUNT_JSON in .env via scripts/vps-set-firebase-env.sh"
  exit 1
fi

bash scripts/deploy-auth-firebase-patch.sh
#!/usr/bin/env bash
# Run on VPS inside backend/ after placing .firebase-service-account.json (not in git).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SA="$ROOT/.firebase-service-account.json"
ENV_FILE="$ROOT/.env"

if [[ ! -f "$SA" ]]; then
  echo "Missing $SA — run git pull in backend."
  exit 1
fi

if command -v python3 >/dev/null 2>&1; then
  python3 "$ROOT/scripts/write-firebase-env-line.py"
  exit 0
fi

LINE="FIREBASE_SERVICE_ACCOUNT_JSON=$(node -e "console.log(JSON.stringify(JSON.parse(require('fs').readFileSync('$SA','utf8'))))")"

if grep -q '^FIREBASE_SERVICE_ACCOUNT_JSON=' "$ENV_FILE" 2>/dev/null; then
  sed -i.bak '/^FIREBASE_SERVICE_ACCOUNT_JSON=/d' "$ENV_FILE"
fi
echo "$LINE" >> "$ENV_FILE"
echo "Updated $ENV_FILE — restart: pm2 restart ashlar-api"
#!/usr/bin/env bash
# Example: deploy backend auth changes to VPS (edit USER/HOST/PATH).
# Usage: bash scripts/upload-and-restart.example.sh
set -euo pipefail

VPS_USER="root"
VPS_HOST="160.191.14.97"
REMOTE_DIR="/root/Ashlarlawyerhub/backend"   # adjust to your VPS path

rsync -avz --exclude node_modules --exclude data.sqlite \
  "$(cd "$(dirname "$0")/.." && pwd)/" \
  "${VPS_USER}@${VPS_HOST}:${REMOTE_DIR}/"

ssh "${VPS_USER}@${VPS_HOST}" "cd ${REMOTE_DIR} && bash scripts/deploy-auth-firebase-patch.sh"
curl -s "http://${VPS_HOST}:8080/health"
echo ""
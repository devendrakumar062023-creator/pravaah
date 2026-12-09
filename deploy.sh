#!/usr/bin/env bash
set -euo pipefail

CSV_FILE="domains.csv"
REMOTE_DIR="/opt/pravah"

if ! command -v sshpass >/dev/null 2>&1; then
  echo "sshpass not found. Install it first: sudo apt-get install -y sshpass"
  exit 1
fi

tail -n +2 "$CSV_FILE" | while IFS=',' read -r DOMAIN VPS_IP VPS_PASS DEPLOY_ENABLED TRAEFIK_NET; do
  if [[ "$DEPLOY_ENABLED" != "true" ]]; then
    echo "Skipping $DOMAIN (DeployEnabled=$DEPLOY_ENABLED)"
    continue
  fi

  echo "=========================================="
  echo "Deploying $DOMAIN to $VPS_IP..."
  echo "=========================================="

  sshpass -p "$VPS_PASS" ssh -o StrictHostKeyChecking=no "root@$VPS_IP" "mkdir -p $REMOTE_DIR"

  sshpass -p "$VPS_PASS" rsync -avz --delete \
    --exclude 'domains.csv' \
    --exclude 'deploy.sh' \
    --exclude 'google-sheet-script.gs' \
    -e "ssh -o StrictHostKeyChecking=no" \
    ./ "root@$VPS_IP:$REMOTE_DIR/"

  sshpass -p "$VPS_PASS" ssh -o StrictHostKeyChecking=no "root@$VPS_IP" bash -s <<EOF
    cd $REMOTE_DIR
    DOMAIN="$DOMAIN" TRAEFIK_NETWORK="$TRAEFIK_NET" docker compose up -d --build
EOF

  echo "Deployed https://$DOMAIN successfully!"
done

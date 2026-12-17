#!/bin/bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$APP_DIR"

echo "[1/4] Installing frontend packages..."
npm install --include=dev

echo "[2/4] Building production frontend..."
npm run build

echo "[3/4] Adding React Router .htaccess..."
cp .htaccess.production dist/.htaccess

echo "[4/4] Creating ready-to-upload ZIP..."
cd dist
rm -f "$HOME/nasg-frontend-public-html.zip"
zip -qr "$HOME/nasg-frontend-public-html.zip" .

echo
echo "DONE"
echo "Ready file: $HOME/nasg-frontend-public-html.zip"
echo "Upload/extract its CONTENTS into public_html after taking a backup."

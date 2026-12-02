#!/usr/bin/env bash
# Regenerates package-lock.json with the same Node/npm version CI uses (node:22),
# so `npm ci` in CI accepts it. Run after any `npm install` / `npm uninstall`.
# Different npm versions resolve some packages differently; a lockfile written by
# a local npm that differs from CI's can make CI fail at install.
set -euo pipefail

cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp package.json package-lock.json "$work/"

docker run --rm -v "$work:/app" -w /app node:22 sh -c '
  npm install --package-lock-only --ignore-scripts >/dev/null
  npm ci --ignore-scripts --dry-run >/dev/null
  echo "lockfile OK for $(npm -v) on node $(node -v)"
'

cp "$work/package-lock.json" package-lock.json
npm ci --no-audit --no-fund >/dev/null
echo "lockfile OK for local npm $(npm -v)"

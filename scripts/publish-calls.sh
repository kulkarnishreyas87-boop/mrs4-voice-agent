#!/bin/sh
# Syncs calls from Bolna, refuses to continue if a key or phone number is in the changes, then pushes.
cd "$(dirname "$0")/.." || exit 1
node scripts/sync-calls.mjs || exit 1
K=$(grep '^BOLNA_API_KEY=' .env | cut -d= -f2- | tr -d '\r'); M=$(grep '^MESA_API_KEY=' .env | cut -d= -f2- | tr -d '\r')
[ -n "$K" ] && [ -n "$M" ] || { echo "keys missing in .env"; exit 1; }
git add dashboard/data/calls.json
git diff --cached --quiet || git commit -qm "Update call dashboard data" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
if git log origin/main..HEAD -p | grep -qF -e "$K" -e "$M" || git log origin/main..HEAD -p | grep -qE '^\+.*(bn-[a-f0-9]{8}|pg27\.mesaschool|[+]91[0-9]{10})'; then echo "SENSITIVE TEXT FOUND, not pushing"; exit 1; fi
git push -q origin main && echo "pushed $(git rev-parse --short HEAD)"

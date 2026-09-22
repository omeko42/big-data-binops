#!/usr/bin/env bash
set -euo pipefail

test "$(sha256sum /tmp/frontend-perma-court-payload.tgz | awk '{print $1}')" = '9cb5241788846c48bff2a9d823b66b27fe90e5bcde8dcb26adcb4843280a6705'
current_hash="$(docker exec bdb-web sha256sum /usr/src/app/.next/static/chunks/13l__5axs3e0m.js | awk '{print $1}')"
test "$current_hash" = 'a0671d37660d4fe3f20d4a3564f12849a1fc2e12c65d3b1034fe1200847580b0'

docker cp /tmp/frontend-perma-court-payload.tgz bdb-web:/tmp/frontend-perma-court-payload.tgz
docker exec bdb-web sh -lc '
set -eu
root=/usr/src/app
backup=$root/.rollback/perma-tipiring-20260907
stage=/tmp/perma-court-frontend-stage
mkdir -p "$backup"
tar -czf "$backup/frontend-before-perma-court.tgz" -C "$root" \
  .next/static/chunks/13l__5axs3e0m.js \
  .next/server/app/cms
rm -rf "$stage"
mkdir -p "$stage"
tar -xzf /tmp/frontend-perma-court-payload.tgz -C "$stage"
cp "$stage/.next/static/chunks/13l-perma-court-1c433719b3e0.js" "$root/.next/static/chunks/13l-perma-court-1c433719b3e0.js"
cp "$stage/.next/static/chunks/13l-perma-court-1c433719b3e0.js" "$root/.next/static/chunks/13l__5axs3e0m.js"
grep -rl "13l__5axs3e0m.js" "$root/.next/server/app" 2>/dev/null | while IFS= read -r file; do
  sed -i "s/13l__5axs3e0m.js/13l-perma-court-1c433719b3e0.js/g" "$file"
done
node --check "$root/.next/static/chunks/13l-perma-court-1c433719b3e0.js"
grep -q "includes(n)?\[n\]" "$root/.next/static/chunks/13l-perma-court-1c433719b3e0.js"
! grep -R "13l__5axs3e0m.js" "$root/.next/server/app/cms/laporan-polisi"
'
docker restart bdb-web >/dev/null
docker commit bdb-web bdb-web:perma-court-20260907 >/dev/null
docker ps --filter name=bdb-web --format '{{.Names}} {{.Status}}'

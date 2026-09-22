#!/usr/bin/env bash
set -Eeuo pipefail

container='bdb-api'
app='/usr/src/app'
staging='/tmp/register-performance-fix-20260905'
pihak_js="$app/dist/bdb/pihak-terlibat/pihak-terlibat.service.js"
pihak_ts="$app/src/bdb/pihak-terlibat/pihak-terlibat.service.ts"
bb_js="$app/dist/bdb/barang-bukti/barang-bukti.service.js"
bb_ts="$app/src/bdb/barang-bukti/barang-bukti.service.ts"
backup="/home/clouduser/codex-backups/bdb-api/register-performance-$(date -u +%Y%m%d-%H%M%S)"

changed=0
rollback() {
  rc=$?
  trap - ERR
  if [ "$changed" = 1 ]; then
    docker cp "$backup/pihak-terlibat.service.js" "$container:$pihak_js"
    docker cp "$backup/pihak-terlibat.service.ts" "$container:$pihak_ts"
    docker cp "$backup/barang-bukti.service.js" "$container:$bb_js"
    docker cp "$backup/barang-bukti.service.ts" "$container:$bb_ts"
    docker restart "$container" >/dev/null
  fi
  echo "REGISTER_PERFORMANCE_BACKEND_FAILED BACKUP=$backup"
  exit "$rc"
}
trap rollback ERR

docker exec -e NODE_PATH="$app/node_modules" "$container" node /tmp/guard-idle.js
test "$(docker exec "$container" sha256sum "$pihak_js" | awk '{print $1}')" = '1d86ae4ee2049e7fa23bb3900ece357c3d2d8c8e5214c6575110c566441944cc'
test "$(docker exec "$container" sha256sum "$pihak_ts" | awk '{print $1}')" = '5c0f293ba49a5f5e9a09942b64e3a2676e64c5cf3289f860a264c6cfc67cf9d1'
test "$(docker exec "$container" sha256sum "$bb_js" | awk '{print $1}')" = '18003d5edafa6ab6a2fffadea3d3526ba84f372aa30ee8057a6a78243b11aba5'
test "$(docker exec "$container" sha256sum "$bb_ts" | awk '{print $1}')" = '677b7452c9488c2ea20acd406d22296fc8501c2e1639dcf1ae9591e5143be4cb'
docker exec "$container" node --check "$staging/pihak-terlibat.service.candidate.js"
docker exec "$container" node --check "$staging/barang-bukti.service.candidate.js"
docker exec -e NODE_PATH="$app/node_modules" "$container" node "$staging/test-backend-runtime.js" \
  "$staging/pihak-terlibat.service.candidate.js" "$staging/barang-bukti.service.candidate.js"

mkdir -p "$backup"
chmod 700 "$backup"
docker cp "$container:$pihak_js" "$backup/pihak-terlibat.service.js"
docker cp "$container:$pihak_ts" "$backup/pihak-terlibat.service.ts"
docker cp "$container:$bb_js" "$backup/barang-bukti.service.js"
docker cp "$container:$bb_ts" "$backup/barang-bukti.service.ts"

changed=1
docker exec "$container" cp "$staging/pihak-terlibat.service.candidate.js" "$pihak_js"
docker exec "$container" cp "$staging/pihak-terlibat.service.candidate.ts" "$pihak_ts"
docker exec "$container" cp "$staging/barang-bukti.service.candidate.js" "$bb_js"
docker exec "$container" cp "$staging/barang-bukti.service.candidate.ts" "$bb_ts"
docker exec "$container" node --check "$pihak_js"
docker exec "$container" node --check "$bb_js"
docker restart "$container" >/dev/null

ready=0
for _ in $(seq 1 120); do
  code="$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
  if [ "$code" = 200 ]; then
    ready=1
    break
  fi
  sleep 1
done
test "$ready" = 1
docker exec -e NODE_PATH="$app/node_modules" "$container" node "$staging/test-backend-runtime.js" "$pihak_js" "$bb_js"
docker exec -e NODE_PATH="$app/node_modules" "$container" node /tmp/guard-idle.js

changed=0
echo "REGISTER_PERFORMANCE_BACKEND_LIVE=1 BACKUP=$backup"

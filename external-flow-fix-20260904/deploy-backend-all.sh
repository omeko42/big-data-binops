#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-api
P=/usr/src/app
T=/tmp/external-flow-fix-20260904
B=/home/clouduser/codex-backups/bdb-api/external-flow-$(date -u +%Y%m%d-%H%M%S)
changed=0
restarted=0
files=(
  dist/bdb/kinerja-perkara/kinerja-perkara.service.js
  src/bdb/kinerja-perkara/kinerja-perkara.service.ts
  dist/bdb/laporan-polisi/laporan-polisi.service.js
  src/bdb/laporan-polisi/laporan-polisi.service.ts
  dist/bdb/lp-pelimpahan/lp-pelimpahan.service.js
  src/bdb/lp-pelimpahan/lp-pelimpahan.service.ts
)
names=(
  kinerja-perkara.service.js
  kinerja-perkara.service.ts
  laporan-polisi.service.js
  laporan-polisi.service.ts
  lp-pelimpahan.service.js
  lp-pelimpahan.service.ts
)
expected=(
  881f7e75fd39888e9ae36e92aa36443e67db47f699c112a2120685d228a2d751
  e02c6bebf6d823cb5984488974eaccd7d5ea9155ec8008644bb041f8f52968bd
  31b4109abc128bcc361c73bb52a458c73da16378e9460cd06208ce351ce024fa
  3343e977283240d7f3f5f869c6b9cfddbc7dabe781af2873cdc61b0d10ea1016
  087b482d53d277c178ddf9da311b941d38fb9f3040ed4c8627c491f70e43e700
  d03c07cda6a931cb5aa9bc29d0c83235b1877fbd2664a54626a8fd6979ebe7e6
)
rollback(){
  rc=$?; trap - ERR
  if [ "$changed" = 1 ]; then
    for i in "${!files[@]}"; do docker cp "$B/${names[$i]}" "$C:$P/${files[$i]}"; done
  fi
  if [ "$restarted" = 1 ]; then docker restart "$C" >/dev/null; fi
  echo "EXTERNAL_FLOW_BACKEND_DEPLOY_FAILED BACKUP=$B"; exit "$rc"
}
trap rollback ERR
curl -fsS --max-time 5 -o /dev/null http://127.0.0.1:3850/
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
for i in "${!files[@]}"; do
  actual="$(docker exec "$C" sha256sum "$P/${files[$i]}" | awk '{print $1}')"
  test "$actual" = "${expected[$i]}"
done
mkdir -p "$B"; chmod 700 "$B"
for i in "${!files[@]}"; do docker cp "$C:$P/${files[$i]}" "$B/${names[$i]}"; done
docker exec "$C" cp "$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js" "$T/before.service.js"
docker exec -w "$P" -e NODE_PATH="$P/node_modules" "$C" node "$T/test-kinerja.js"
docker exec -w "$P" -e NODE_PATH="$P/node_modules" "$C" node "$T/test-lp.js"
changed=1
for i in "${!files[@]}"; do docker exec "$C" cp "$T/${names[$i]}" "$P/${files[$i]}"; done
docker exec "$C" node --check "$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"
docker exec "$C" node --check "$P/dist/bdb/laporan-polisi/laporan-polisi.service.js"
docker exec "$C" node --check "$P/dist/bdb/lp-pelimpahan/lp-pelimpahan.service.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
restarted=1
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 150); do
  code="$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
  if [ "$code" = 200 ]; then ready=1; break; fi
  sleep 1
done
test "$ready" = 1
docker exec -w "$P" -e NODE_PATH="$P/node_modules" -e VERIFY_LIVE=1 "$C" node "$T/test-kinerja.js"
docker exec -w "$P" -e NODE_PATH="$P/node_modules" -e VERIFY_LIVE=1 "$C" node "$T/test-lp.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
changed=0
echo "EXTERNAL_FLOW_BACKEND_LIVE=1 BACKUP=$B"

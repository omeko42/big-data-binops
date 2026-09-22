#!/usr/bin/env bash
set -Eeuo pipefail

C=bdb-api
P=/usr/src/app
T=/tmp/external-flow-fix-20260904
B=/home/clouduser/codex-backups/bdb-api/external-label-$(date -u +%Y%m%d-%H%M%S)
JS=dist/bdb/laporan-polisi/laporan-polisi.service.js
TS=src/bdb/laporan-polisi/laporan-polisi.service.ts
EXPECTED_JS=a96340b9481c9f2a1ae9fc8700cf9d399e5d45e61dfe3f222a01388842fd4681
EXPECTED_TS=b3301217c103c2fd979e1bece6c919878053bbf3104b25819ddd7ba30a167241
changed=0
restarted=0

rollback(){
  rc=$?; trap - ERR
  if [ "$changed" = 1 ]; then
    docker cp "$B/laporan-polisi.service.js" "$C:$P/$JS"
    docker cp "$B/laporan-polisi.service.ts" "$C:$P/$TS"
  fi
  if [ "$restarted" = 1 ]; then docker restart "$C" >/dev/null; fi
  echo "EXTERNAL_LABEL_BACKEND_FAILED BACKUP=$B"
  exit "$rc"
}
trap rollback ERR

curl -fsS --max-time 5 -o /dev/null http://127.0.0.1:3850/
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
test "$(docker exec "$C" sha256sum "$P/$JS" | awk '{print $1}')" = "$EXPECTED_JS"
test "$(docker exec "$C" sha256sum "$P/$TS" | awk '{print $1}')" = "$EXPECTED_TS"

mkdir -p "$B"
chmod 700 "$B"
docker cp "$C:$P/$JS" "$B/laporan-polisi.service.js"
docker cp "$C:$P/$TS" "$B/laporan-polisi.service.ts"

docker exec -w "$P" -e NODE_PATH="$P/node_modules" "$C" node "$T/test-lp.js"
docker exec "$C" node --check "$T/laporan-polisi.service.js"

changed=1
docker exec "$C" cp "$T/laporan-polisi.service.js" "$P/$JS"
docker exec "$C" cp "$T/laporan-polisi.service.ts" "$P/$TS"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js

restarted=1
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 60); do
  code="$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
  if [ "$code" = 200 ]; then ready=1; break; fi
  sleep 1
done
test "$ready" = 1
docker exec -w "$P" -e NODE_PATH="$P/node_modules" -e VERIFY_LIVE=1 "$C" node "$T/test-lp.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
changed=0
echo "EXTERNAL_LABEL_BACKEND_LIVE=1 BACKUP=$B"

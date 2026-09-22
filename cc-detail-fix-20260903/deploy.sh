#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-api
P=/usr/src/app
T=/tmp/cc-detail-fix-20260903
B=/home/clouduser/codex-backups/bdb-api/cc-detail-$(date -u +%Y%m%d-%H%M%S)
changed=0
restarted=0
rollback(){
 rc=$?;trap - ERR
 if [ "$changed" = 1 ];then
  docker cp "$B/kinerja-perkara.service.js" "$C:$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"
  docker cp "$B/kinerja-perkara.service.ts" "$C:$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts"
 fi
 if [ "$restarted" = 1 ];then docker restart "$C" >/dev/null;fi
 echo "CC_DETAIL_DEPLOY_FAILED BACKUP=$B";exit "$rc"
}
trap rollback ERR
curl -fsS --max-time 5 -o /dev/null http://127.0.0.1:3850/
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
test "$(docker exec "$C" sha256sum "$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js" | awk '{print $1}')" = dbc08229df19635ba8ea911c278849b88cf13c22248bfaffcad0f6bc79f9defd
test "$(docker exec "$C" sha256sum "$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts" | awk '{print $1}')" = fa37c2f75a83797f3c0c14009e51e33427bcb0aaeee0dd4297c0a0b2287fb451
mkdir -p "$B";chmod 700 "$B"
docker cp "$C:$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js" "$B/kinerja-perkara.service.js"
docker cp "$C:$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts" "$B/kinerja-perkara.service.ts"
changed=1
docker exec "$C" cp "$T/kinerja-perkara.service.js" "$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"
docker exec "$C" cp "$T/kinerja-perkara.service.ts" "$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts"
docker exec "$C" node --check "$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
restarted=1
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 150);do
 code="$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
 if [ "$code" = 200 ];then ready=1;break;fi
 sleep 1
done
test "$ready" = 1
docker exec -w "$P" -e NODE_PATH="$P/node_modules" -e VERIFY_LIVE=1 "$C" node "$T/test.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
changed=0
echo "CC_DETAIL_REPAIR_LIVE=1 BACKUP=$B"

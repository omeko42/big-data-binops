#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-api
P=/usr/src/app
T=/tmp/regional-master-repair-20260903
S=/home/clouduser/regional-lp-audit-20260903
B=/home/clouduser/codex-backups/bdb-api/regional-master-$(date -u +%Y%m%d-%H%M%S)
changed=0
data_applied=0
restarted=0
rollback(){
 rc=$?;trap - ERR
 if [ "$changed" = 1 ];then
  docker cp "$B/satker.service.js" "$C:$P/dist/bdb/satker/satker.service.js"
  docker cp "$B/satker.service.ts" "$C:$P/src/bdb/satker/satker.service.ts"
 fi
 if [ "$data_applied" = 1 ];then docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/rollback-regional-data.js;fi
 if [ "$restarted" = 1 ];then docker restart "$C" >/dev/null;fi
 echo "REGIONAL_DEPLOY_FAILED BACKUP=$B";exit "$rc"
}
trap rollback ERR
for f in verify-regional-data.js rollback-regional-data.js guard-idle.js;do docker cp "$S/$f" "$C:/tmp/$f";done
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
test "$(docker exec "$C" sha256sum "$P/dist/bdb/satker/satker.service.js" | awk '{print $1}')" = a56e9394fa9a66df086dbb83f1a27f678d7ffe64e34e53a21d711f81b21d3f0e
test "$(docker exec "$C" sha256sum "$P/src/bdb/satker/satker.service.ts" | awk '{print $1}')" = a667be08f0f72a27e569d209f8f64744bc1779907b322b02803d7478bb9f1f3b
mkdir -p "$B";chmod 700 "$B"
docker cp "$C:$P/dist/bdb/satker/satker.service.js" "$B/satker.service.js"
docker cp "$C:$P/src/bdb/satker/satker.service.ts" "$B/satker.service.ts"
changed=1
docker exec "$C" cp "$T/satker.service.js" "$P/dist/bdb/satker/satker.service.js"
docker exec "$C" cp "$T/satker.service.ts" "$P/src/bdb/satker/satker.service.ts"
docker exec "$C" node --check "$P/dist/bdb/satker/satker.service.js"
docker exec -w "$P" -e NODE_PATH="$P/node_modules" "$C" node /tmp/repair-regional-data.js --apply
data_applied=1
docker cp "$C:$T/data-before.json" "$B/data-before.json";chmod 600 "$B/data-before.json"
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
docker exec -w "$P" -e NODE_PATH="$P/node_modules" "$C" node /tmp/verify-regional-data.js
changed=0;data_applied=0
echo "REGIONAL_MASTER_REPAIR_LIVE=1 BACKUP=$B"

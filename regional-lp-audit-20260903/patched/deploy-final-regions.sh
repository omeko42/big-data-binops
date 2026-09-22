#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-api
P=/usr/src/app
T=/tmp/final-regions-repair-v2-20260903
S=/home/clouduser/regional-lp-audit-20260903
B=/home/clouduser/codex-backups/bdb-api/final-regions-v2-$(date -u +%Y%m%d-%H%M%S)
changed=0
data_applied=0
restarted=0
rollback(){
 rc=$?;trap - ERR
 if [ "$changed" = 1 ];then
  docker cp "$B/satker.service.js" "$C:$P/dist/bdb/satker/satker.service.js"
  docker cp "$B/satker.service.ts" "$C:$P/src/bdb/satker/satker.service.ts"
 fi
 if [ "$data_applied" = 1 ];then docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/rollback-final-regions.js;fi
 if [ "$restarted" = 1 ];then docker restart "$C" >/dev/null;fi
 echo "FINAL_REGIONS_DEPLOY_FAILED BACKUP=$B";exit "$rc"
}
trap rollback ERR
curl -fsS --max-time 5 -o /dev/null http://127.0.0.1:3850/
for f in verify-final-regions.js rollback-final-regions.js guard-idle.js;do docker cp "$S/$f" "$C:/tmp/$f";done
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
test "$(docker exec "$C" sha256sum "$P/dist/bdb/satker/satker.service.js" | awk '{print $1}')" = 44c69789ccf1abcec0d2a6a7016e84a242d38ba89cc599f7c81ae18a0c066d60
test "$(docker exec "$C" sha256sum "$P/src/bdb/satker/satker.service.ts" | awk '{print $1}')" = 72f7405382c7dfaac95a29d708c6ba74f7c6db69cd8d6a959d54669fd815ee0d
mkdir -p "$B";chmod 700 "$B"
docker cp "$C:$P/dist/bdb/satker/satker.service.js" "$B/satker.service.js"
docker cp "$C:$P/src/bdb/satker/satker.service.ts" "$B/satker.service.ts"
changed=1
docker exec "$C" cp "$T/satker.service.js" "$P/dist/bdb/satker/satker.service.js"
docker exec "$C" cp "$T/satker.service.ts" "$P/src/bdb/satker/satker.service.ts"
docker exec "$C" node --check "$P/dist/bdb/satker/satker.service.js"
docker exec -w "$P" -e NODE_PATH="$P/node_modules" "$C" node /tmp/repair-final-regions.js --apply
data_applied=1
docker cp "$C:$T/data-before.json" "$B/data-before.json";chmod 600 "$B/data-before.json"
docker exec -w "$P" -e NODE_PATH="$P/node_modules" "$C" node /tmp/verify-final-regions.js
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
docker exec -w "$P" -e NODE_PATH="$P/node_modules" "$C" node /tmp/verify-final-regions.js
docker exec -w "$P" -e NODE_PATH="$P/node_modules" "$C" node /tmp/verify-regional-data.js
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
changed=0;data_applied=0
echo "FINAL_REGIONS_REPAIR_LIVE=1 BACKUP=$B"

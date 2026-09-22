#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-api
S=/home/clouduser/pr-period-patch-20260903
P=/usr/src/app
B=/home/clouduser/codex-backups/bdb-api/pr-period-$(date -u +%Y%m%d-%H%M%S)
changed=0
restarted=0
rollback(){
 rc=$?;trap - ERR
 if [ "$changed" = 1 ];then
  docker cp "$B/kinerja-perkara.service.ts" "$C:$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts"
  docker cp "$B/kinerja-perkara.service.js" "$C:$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"
  if [ "$restarted" = 1 ];then docker restart "$C" >/dev/null;fi
 fi
 echo "DEPLOY_FAILED BACKUP=$B";exit "$rc"
}
trap rollback ERR
hash(){ docker exec "$C" sha256sum "$1" | awk '{print $1}'; }
test "$(hash "$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts")" = 67a22a3e9a5ff0295ad023a6dfb3ede2be0abbd2f49d4bc6f8aea62b9b45d298
test "$(hash "$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js")" = 0dd064a1f0208a49bfca4f8afd1dfe425b07fc31922098009f9ff16ba80c5c41
docker cp "$S/guard-no-sync.js" "$C:/tmp/pr-period-patch-20260903/guard-no-sync.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/pr-period-patch-20260903/guard-no-sync.js
mkdir -p "$B"
docker cp "$C:$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts" "$B/kinerja-perkara.service.ts"
docker cp "$C:$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js" "$B/kinerja-perkara.service.js"
docker cp "$S/processed-rate.util.ts" "$C:$P/src/bdb/kinerja-perkara/processed-rate.util.ts"
docker cp "$S/processed-rate.util.js" "$C:$P/dist/bdb/kinerja-perkara/processed-rate.util.js"
changed=1
docker cp "$S/kinerja-perkara.service.ts" "$C:$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts"
docker cp "$S/kinerja-perkara.service.js" "$C:$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"
docker exec "$C" node --check "$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"
docker exec "$C" node --check "$P/dist/bdb/kinerja-perkara/processed-rate.util.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/pr-period-patch-20260903/guard-no-sync.js
restarted=1
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 150);do
 code="$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
 if [ "$code" = 200 ];then ready=1;break;fi
 sleep 1
done
test "$ready" = 1
changed=0
echo "PR_BACKEND_LIVE=1 BACKUP=$B"


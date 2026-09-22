#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-api
P=/usr/src/app
S=/home/clouduser/regional-lp-audit-20260903
T=/tmp/regional-lp-scope-candidate-20260903
B=/home/clouduser/codex-backups/bdb-api/regional-owner-scope-$(date -u +%Y%m%d-%H%M%S)
changed=0
restarted=0
items=(
"lp-scope.util.js|dist/bdb/common/lp-scope.util.js|349bde832801b4fc2b1bc27d9444b876710c8bf47d8e667314dc6793c281b034"
"lp-scope.util.ts|src/bdb/common/lp-scope.util.ts|9ec25bf4cc7ad8f6d09524f215530e8f7cc7e41753c5eb79aa6fb0c29ead7ab2"
)
rollback(){
 rc=$?;trap - ERR
 if [ "$changed" = 1 ];then
  for item in "${items[@]}";do
   IFS='|' read -r source rel expected <<< "$item"
   docker cp "$B/$rel" "$C:$P/$rel"
  done
  if [ "$restarted" = 1 ];then docker restart "$C" >/dev/null;fi
 fi
 echo "DEPLOY_FAILED BACKUP=$B";exit "$rc"
}
trap rollback ERR
for item in "${items[@]}";do
 IFS='|' read -r source rel expected <<< "$item"
 test "$(docker exec "$C" sha256sum "$P/$rel" | awk '{print $1}')" = "$expected"
 test -f "$S/$source"
done
for file in guard-idle.js scope.test.js verify-live.js;do docker cp "$S/$file" "$C:$T/$file";done
docker exec -e NODE_PATH="$P/node_modules" "$C" node "$T/guard-idle.js"
for item in "${items[@]}";do
 IFS='|' read -r source rel expected <<< "$item"
 mkdir -p "$B/$(dirname "$rel")"
 docker cp "$C:$P/$rel" "$B/$rel"
done
changed=1
for item in "${items[@]}";do
 IFS='|' read -r source rel expected <<< "$item"
 docker cp "$S/$source" "$C:$P/$rel"
 test "$(docker exec "$C" sha256sum "$P/$rel" | awk '{print $1}')" = "$(sha256sum "$S/$source" | awk '{print $1}')"
 if [[ "$rel" = *.js ]];then docker exec "$C" node --check "$P/$rel";fi
done
docker exec -e VERIFY_LIVE=1 -e NODE_PATH="$P/node_modules" "$C" node --test "$T/scope.test.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node "$T/guard-idle.js"
restarted=1
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 150);do
 code="$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
 if [ "$code" = 200 ];then ready=1;break;fi
 sleep 1
done
test "$ready" = 1
docker exec -e NODE_PATH="$P/node_modules" "$C" node "$T/verify-live.js"
changed=0
echo "REGIONAL_OWNER_SCOPE_LIVE=1 BACKUP=$B"

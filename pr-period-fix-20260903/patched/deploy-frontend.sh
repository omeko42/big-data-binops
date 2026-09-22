#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-web
S=/home/clouduser/pr-period-patch-20260903
R=/usr/src/app/.next/server/app/cms/report/kinerja-perkara
CH=/usr/src/app/.next/static/chunks
OLD=kinerja-cr-period-20260903.js
NEW=kinerja-pr-period-20260903.js
B=/home/clouduser/codex-backups/bdb-web/pr-period-$(date -u +%Y%m%d-%H%M%S)
changed=0
rollback(){ rc=$?;trap - ERR;if [ "$changed" = 1 ];then docker cp "$B/route.tar.gz" "$C:/tmp/pr-route-rollback.tar.gz";docker exec "$C" tar -xzf /tmp/pr-route-rollback.tar.gz -C "$R";docker restart "$C" >/dev/null;fi;echo "DEPLOY_FAILED BACKUP=$B";exit "$rc";}
trap rollback ERR
test "$(docker exec "$C" sha256sum "$CH/$OLD" | awk '{print $1}')" = e5647bcc1237b1eabcdcb8b4b2b880bcb85d9c2ea7309c3c011746430614a2c8
mkdir -p "$B"
docker cp "$C:$CH/$OLD" "$B/$OLD"
docker exec "$C" tar -czf /tmp/pr-route-before.tar.gz -C "$R" .
docker cp "$C:/tmp/pr-route-before.tar.gz" "$B/route.tar.gz"
docker cp "$S/patch-ui.js" "$C:/tmp/pr-patch-ui.js"
docker cp "$S/replace_route_refs.js" "$C:/tmp/pr-replace-route.js"
docker exec "$C" node /tmp/pr-patch-ui.js "$CH/$OLD" "$CH/$NEW"
docker exec "$C" node --check "$CH/$NEW"
changed=1
docker exec "$C" node /tmp/pr-replace-route.js "$R" "$OLD" "$NEW"
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 40);do
 if curl -fsS -o /dev/null http://127.0.0.1:3000/cms/report/kinerja-perkara;then ready=1;break;fi
 sleep 1
done
test "$ready" = 1
test -z "$(docker exec "$C" grep -RIl "$OLD" "$R" || true)"
test -n "$(docker exec "$C" grep -RIl "$NEW" "$R")"
curl -fsS "http://127.0.0.1:3000/_next/static/chunks/$NEW" -o /tmp/pr-live-ui.js
grep -q 'PR Baru maksimal 100%' /tmp/pr-live-ui.js
changed=0
echo "PR_FRONTEND_LIVE=1 BACKUP=$B"


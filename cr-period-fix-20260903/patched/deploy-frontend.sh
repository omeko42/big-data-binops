#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-web
S=/home/clouduser/cr-period-patch-20260903
R=/usr/src/app/.next/server/app/cms/report/kinerja-perkara
CH=/usr/src/app/.next/static/chunks
OLD=kinerja-v6-20260830.js
NEW=kinerja-cr-period-20260903.js
B=/home/clouduser/codex-backups/bdb-web/cr-period-$(date -u +%Y%m%d-%H%M%S)
changed=0
rollback(){ rc=$?;trap - ERR;if [ "$changed" = 1 ];then docker cp "$B/route.tar.gz" "$C:/tmp/cr-route-rollback.tar.gz";docker exec "$C" tar -xzf /tmp/cr-route-rollback.tar.gz -C "$R";docker restart "$C" >/dev/null;fi;echo "DEPLOY_FAILED backup=$B";exit "$rc";}
trap rollback ERR
test "$(docker exec "$C" sha256sum "$CH/$OLD" | awk '{print $1}')" = de5f7d6ed7f12bb16ea85b628570f2ee52a732a97eeed992c82f92b457690b3d
mkdir -p "$B"
docker cp "$C:$CH/$OLD" "$B/$OLD"
docker exec "$C" tar -czf /tmp/cr-route-before.tar.gz -C "$R" .
docker cp "$C:/tmp/cr-route-before.tar.gz" "$B/route.tar.gz"
docker cp "$S/patch-ui.js" "$C:/tmp/cr-patch-ui.js"
docker cp "$S/replace_route_refs.js" "$C:/tmp/cr-replace-route.js"
docker exec "$C" node /tmp/cr-patch-ui.js "$CH/$OLD" "$CH/$NEW"
docker exec "$C" node --check "$CH/$NEW"
changed=1
docker exec "$C" node /tmp/cr-replace-route.js "$R" "$OLD" "$NEW"
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 40);do
 if curl -fsS -o /dev/null http://127.0.0.1:3000/cms/report/kinerja-perkara;then ready=1;break;fi
 sleep 1
done
test "$ready" = 1
test -z "$(docker exec "$C" grep -RIl "$OLD" "$R" || true)"
test -n "$(docker exec "$C" grep -RIl "$NEW" "$R")"
curl -fsS "http://127.0.0.1:3000/_next/static/chunks/$NEW" -o /tmp/cr-live-ui.js
grep -q 'CR Baru maksimal 100%' /tmp/cr-live-ui.js
changed=0
echo "CR_FRONTEND_LIVE=1 BACKUP=$B"


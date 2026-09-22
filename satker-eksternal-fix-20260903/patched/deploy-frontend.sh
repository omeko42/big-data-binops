#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-web
S=/home/clouduser/satker-eksternal-fix-20260903
R=/usr/src/app/.next/server/app/cms/master/satker-eksternal
CH=/usr/src/app/.next/static/chunks
OLD=1yixcwazh7jpx.js
NEW=satker-eksternal-paged-20260903.js
B=/home/clouduser/codex-backups/bdb-web/external-paged-$(date -u +%Y%m%d-%H%M%S)
changed=0
rollback(){ rc=$?;trap - ERR;if [ "$changed" = 1 ];then docker cp "$B/route.tar.gz" "$C:/tmp/external-route-rollback.tar.gz";docker exec "$C" tar -xzf /tmp/external-route-rollback.tar.gz -C "$R";docker restart "$C" >/dev/null;fi;echo "DEPLOY_FAILED BACKUP=$B";exit "$rc";}
trap rollback ERR
test "$(docker exec "$C" sha256sum "$CH/$OLD" | awk '{print $1}')" = ff4a3b680151bc65847c6ad0018228367c86628c8109fc712aaca01f701e5c88
test -n "$(docker exec "$C" grep -RIl "$OLD" "$R")"
mkdir -p "$B"
docker cp "$C:$CH/$OLD" "$B/$OLD"
docker exec "$C" tar -czf /tmp/external-route-before.tar.gz -C "$R" .
docker cp "$C:/tmp/external-route-before.tar.gz" "$B/route.tar.gz"
docker cp "$S/replace_route_refs.js" "$C:/tmp/external-replace-route.js"
docker cp "$S/$NEW" "$C:$CH/$NEW"
test "$(docker exec "$C" sha256sum "$CH/$NEW" | awk '{print $1}')" = "$(sha256sum "$S/$NEW" | awk '{print $1}')"
docker exec "$C" node --check "$CH/$NEW"
changed=1
docker exec "$C" node /tmp/external-replace-route.js "$R" "$OLD" "$NEW"
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 40);do
 if curl -fsS -o /dev/null http://127.0.0.1:3000/cms/master/satker-eksternal;then ready=1;break;fi
 sleep 1
done
test "$ready" = 1
test -z "$(docker exec "$C" grep -RIl "$OLD" "$R" || true)"
test -n "$(docker exec "$C" grep -RIl "$NEW" "$R")"
curl -fsS "http://127.0.0.1:3000/_next/static/chunks/$NEW" -o /tmp/external-live-ui.js
test "$(sha256sum /tmp/external-live-ui.js | awk '{print $1}')" = "$(sha256sum "$S/$NEW" | awk '{print $1}')"
changed=0
echo "EXTERNAL_FRONTEND_LIVE=1 BACKUP=$B"


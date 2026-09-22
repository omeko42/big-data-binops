#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-web
P=/usr/src/app
T=/tmp/external-flow-fix-20260904
R=$P/.next/server/app/cms/report/kinerja-perkara
CH=$P/.next/static/chunks
OLD=kinerja-pr-period-20260903.js
NEW=kinerja-external-20260904.js
B=/home/clouduser/codex-backups/bdb-web/external-metric-$(date -u +%Y%m%d-%H%M%S)
EXPECTED=95fd639f821f313b69d5cbc6dd73d6107640362bd6d211135fc34808403f7ddf
changed=0
rollback(){
  rc=$?; trap - ERR
  if [ "$changed" = 1 ]; then
    docker cp "$B/route.tar.gz" "$C:/tmp/external-route-rollback.tar.gz"
    docker exec "$C" tar -xzf /tmp/external-route-rollback.tar.gz -C "$R"
    docker restart "$C" >/dev/null
  fi
  echo "EXTERNAL_METRIC_UI_DEPLOY_FAILED BACKUP=$B"; exit "$rc"
}
trap rollback ERR
test "$(docker exec "$C" sha256sum "$CH/$OLD" | awk '{print $1}')" = "$EXPECTED"
if docker exec "$C" test -e "$CH/$NEW"; then
  test "$(docker exec "$C" sha256sum "$CH/$NEW" | awk '{print $1}')" = "$(docker exec "$C" sha256sum "$T/$NEW" | awk '{print $1}')"
fi
mkdir -p "$B"; chmod 700 "$B"
docker exec "$C" tar -czf /tmp/external-route-before.tar.gz -C "$R" .
docker cp "$C:/tmp/external-route-before.tar.gz" "$B/route.tar.gz"
docker cp "$C:$CH/$OLD" "$B/$OLD"
docker exec "$C" cp "$T/$NEW" "$CH/$NEW"
docker exec "$C" node --check "$CH/$NEW"
docker exec "$C" node "$T/test-ui.js" "$CH/$NEW"
changed=1
docker exec "$C" sh -c "grep -RIl '$OLD' '$R' | xargs -r sed -i 's/$OLD/$NEW/g'"
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 60); do
  if curl -fsS -o /dev/null http://127.0.0.1:3000/cms/report/kinerja-perkara; then ready=1; break; fi
  sleep 1
done
test "$ready" = 1
test -z "$(docker exec "$C" grep -RIl "$OLD" "$R" || true)"
test -n "$(docker exec "$C" grep -RIl "$NEW" "$R")"
curl -fsS "http://127.0.0.1:3000/_next/static/chunks/$NEW" -o /tmp/external-live-ui.js
docker cp /tmp/external-live-ui.js "$C:$T/external-live-ui.js"
docker exec "$C" node "$T/test-ui.js" "$T/external-live-ui.js"
changed=0
echo "EXTERNAL_METRIC_UI_LIVE=1 BACKUP=$B"

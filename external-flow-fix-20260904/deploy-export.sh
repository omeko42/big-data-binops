#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-api
P=/usr/src/app
T=/tmp/external-flow-fix-20260904
B=/home/clouduser/codex-backups/bdb-api/external-export-$(date -u +%Y%m%d-%H%M%S)
OLD_JS=4d4504c0cadc279def892a04d3c6cba51894ce9107b181d408dc1fcd73416546
OLD_TS=a180aacada81217abc7b67648c4e827e7bc94f5a068e5ca5e96a2efdec6a2d6c
changed=0
restarted=0
rollback(){
  rc=$?; trap - ERR
  if [ "$changed" = 1 ]; then
    docker cp "$B/kinerja-perkara.controller.js" "$C:$P/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js"
    docker cp "$B/kinerja-perkara.controller.ts" "$C:$P/src/bdb/kinerja-perkara/kinerja-perkara.controller.ts"
  fi
  if [ "$restarted" = 1 ]; then docker restart "$C" >/dev/null; fi
  echo "EXTERNAL_EXPORT_DEPLOY_FAILED BACKUP=$B"; exit "$rc"
}
trap rollback ERR
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
test "$(docker exec "$C" sha256sum "$P/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js" | awk '{print $1}')" = "$OLD_JS"
test "$(docker exec "$C" sha256sum "$P/src/bdb/kinerja-perkara/kinerja-perkara.controller.ts" | awk '{print $1}')" = "$OLD_TS"
mkdir -p "$B"; chmod 700 "$B"
docker cp "$C:$P/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js" "$B/kinerja-perkara.controller.js"
docker cp "$C:$P/src/bdb/kinerja-perkara/kinerja-perkara.controller.ts" "$B/kinerja-perkara.controller.ts"
docker exec "$C" node "$T/test-export.js" "$T/kinerja-perkara.controller.js"
changed=1
docker exec "$C" cp "$T/kinerja-perkara.controller.js" "$P/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js"
docker exec "$C" cp "$T/kinerja-perkara.controller.ts" "$P/src/bdb/kinerja-perkara/kinerja-perkara.controller.ts"
docker exec "$C" node --check "$P/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
restarted=1
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 150); do
  code="$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
  if [ "$code" = 200 ]; then ready=1; break; fi
  sleep 1
done
test "$ready" = 1
docker exec "$C" node "$T/test-export.js" "$P/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js"
docker exec -w "$P" -e NODE_PATH="$P/node_modules" -e VERIFY_LIVE=1 "$C" node "$T/test-kinerja.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/guard-idle.js
changed=0
echo "EXTERNAL_EXPORT_LIVE=1 BACKUP=$B"

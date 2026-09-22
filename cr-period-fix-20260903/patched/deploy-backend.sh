#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-api
S=/home/clouduser/cr-period-patch-20260903
P=/usr/src/app
B=/home/clouduser/codex-backups/bdb-api/cr-period-$(date -u +%Y%m%d-%H%M%S)
changed=0
rollback(){ rc=$?; trap - ERR; if [ "$changed" = 1 ]; then docker cp "$B/kinerja-perkara.service.ts" "$C:$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts"; docker cp "$B/kinerja-perkara.service.js" "$C:$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"; docker restart "$C" >/dev/null; fi; echo "DEPLOY_FAILED backup=$B"; exit "$rc"; }
trap rollback ERR
hash(){ docker exec "$C" sha256sum "$1" | awk '{print $1}'; }
test "$(hash "$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts")" = 280d122cc4ed67a0c98f2ec754291404d466358cc0730bcd43b85ded9af4b2df
test "$(hash "$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js")" = ad87d4b03f0bdc8642f665a4c337a8bd4d1b4494e98a95aabf5d0fe3434a6767
docker cp "$S/guard-no-sync.js" "$C:/tmp/cr-period-patch-20260903/guard-no-sync.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/cr-period-patch-20260903/guard-no-sync.js
mkdir -p "$B"
docker cp "$C:$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts" "$B/kinerja-perkara.service.ts"
docker cp "$C:$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js" "$B/kinerja-perkara.service.js"
docker cp "$S/clearance-rate.util.ts" "$C:$P/src/bdb/kinerja-perkara/clearance-rate.util.ts"
docker cp "$S/clearance-rate.util.js" "$C:$P/dist/bdb/kinerja-perkara/clearance-rate.util.js"
changed=1
docker cp "$S/kinerja-perkara.service.ts" "$C:$P/src/bdb/kinerja-perkara/kinerja-perkara.service.ts"
docker cp "$S/kinerja-perkara.service.js" "$C:$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"
docker exec "$C" node --check "$P/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"
docker exec "$C" node --check "$P/dist/bdb/kinerja-perkara/clearance-rate.util.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/cr-period-patch-20260903/guard-no-sync.js
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 150); do
 code="$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
 if [ "$code" = 200 ]; then ready=1; break; fi
 sleep 1
done
test "$ready" = 1
changed=0
echo "CR_BACKEND_LIVE=1 BACKUP=$B"


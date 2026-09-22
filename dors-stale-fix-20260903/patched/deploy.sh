#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-api
STAGE=/home/clouduser/dors-stale-patch-20260903
BACKUP=/home/clouduser/codex-backups/bdb-api/dors-stale-$(date -u +%Y%m%d-%H%M%S)
changed=0
restarted=0
rollback() {
  rc=$?
  trap - ERR
  if [ "$changed" = 1 ]; then
    for service in dors workflow lp-pelimpahan; do
      docker cp "$BACKUP/$service.service.ts" "$C:/usr/src/app/src/bdb/$service/$service.service.ts"
      docker cp "$BACKUP/$service.service.js" "$C:/usr/src/app/dist/bdb/$service/$service.service.js"
    done
    if [ "$restarted" = 1 ]; then docker restart "$C" >/dev/null; fi
  fi
  echo "DEPLOY_FAILED backup=$BACKUP"
  exit "$rc"
}
trap rollback ERR
hash() { docker exec "$C" sha256sum "$1" | awk '{print $1}'; }
test "$(hash /usr/src/app/src/bdb/dors/dors.service.ts)" = 77a1d137048b434711c0df2ff7a7ab80ff1bdba7812a0778479ca833fd324c0e
test "$(hash /usr/src/app/dist/bdb/dors/dors.service.js)" = 7ffdf3d43401631ca2db38728abd294d5851a254ee612b3f4c6baf3678a8642a
test "$(hash /usr/src/app/src/bdb/workflow/workflow.service.ts)" = 3e22545698737e297bfd70c6be60aeb079ec8a824d0aed49d6ea59f55776fcb0
test "$(hash /usr/src/app/dist/bdb/workflow/workflow.service.js)" = 56bc86ebcfdfef7f937e7d29bac5f0c5398763cb340d5d0528a28ccc7da82718
test "$(hash /usr/src/app/src/bdb/lp-pelimpahan/lp-pelimpahan.service.ts)" = e8454144ece1a7da042b723c401d09b9da823caa19513fb90167b3c8d9ba31ad
test "$(hash /usr/src/app/dist/bdb/lp-pelimpahan/lp-pelimpahan.service.js)" = a7dac345dfdddbc633b2507241d04d9d4eab981c7d4f9b4b9d96ff1b05f83bae
docker cp "$STAGE/repair-stale-jobs.js" "$C:/tmp/dors-stale-tests-20260903/repair-stale-jobs.js"
docker exec -e NODE_PATH=/usr/src/app/node_modules "$C" node /tmp/dors-stale-tests-20260903/repair-stale-jobs.js
docker exec -e NODE_PATH=/usr/src/app/node_modules "$C" node --test /tmp/dors-stale-tests-20260903/hotfix.test.js
mkdir -p "$BACKUP"
for service in dors workflow lp-pelimpahan; do
  docker cp "$C:/usr/src/app/src/bdb/$service/$service.service.ts" "$BACKUP/$service.service.ts"
  docker cp "$C:/usr/src/app/dist/bdb/$service/$service.service.js" "$BACKUP/$service.service.js"
done
changed=1
for service in dors workflow lp-pelimpahan; do
  docker cp "$STAGE/$service.service.ts" "$C:/usr/src/app/src/bdb/$service/$service.service.ts"
  docker cp "$STAGE/$service.service.js" "$C:/usr/src/app/dist/bdb/$service/$service.service.js"
  docker exec "$C" node --check "/usr/src/app/dist/bdb/$service/$service.service.js"
done
docker cp "$STAGE/sync-log.store.ts" "$C:/usr/src/app/src/bdb/dors/sync-log.store.ts"
docker cp "$STAGE/sync-log.store.js" "$C:/usr/src/app/dist/bdb/dors/sync-log.store.js"
docker exec "$C" node --check /usr/src/app/dist/bdb/dors/sync-log.store.js
docker exec -e NODE_PATH=/usr/src/app/node_modules "$C" node /tmp/dors-stale-tests-20260903/repair-stale-jobs.js --repair
docker cp "$C:/tmp/dors-stale-jobs-before-20260903.json" "$BACKUP/jobs-before.json"
restarted=1
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 150); do
  code="$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
  if [ "$code" = 200 ]; then ready=1; break; fi
  sleep 1
done
test "$ready" = 1
changed=0
echo "DORS_STALE_FIX_LIVE=1 BACKUP=$BACKUP"
docker inspect -f 'status={{.State.Status}} started={{.State.StartedAt}}' "$C"

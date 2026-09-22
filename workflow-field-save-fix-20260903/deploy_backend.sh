#!/usr/bin/env bash
set -Eeuo pipefail

CONTAINER='bdb-api'
EXPECTED_SRC='3e22545698737e297bfd70c6be60aeb079ec8a824d0aed49d6ea59f55776fcb0'
EXPECTED_DIST='56bc86ebcfdfef7f937e7d29bac5f0c5398763cb340d5d0528a28ccc7da82718'
STAMP="$(date -u +%Y%m%d-%H%M%S)"
BACKUP="/home/clouduser/codex-backups/bdb-api/workflow-field-save-$STAMP"
ROLLED=0

hash_in_container() { docker exec "$CONTAINER" sha256sum "$1" | awk '{print $1}'; }

rollback() {
  code=$?
  trap - ERR
  if [ "$ROLLED" = '1' ]; then
    docker cp "$BACKUP/workflow.service.ts" "$CONTAINER:/usr/src/app/src/bdb/workflow/workflow.service.ts" || true
    docker cp "$BACKUP/workflow.service.js" "$CONTAINER:/usr/src/app/dist/bdb/workflow/workflow.service.js" || true
    docker restart "$CONTAINER" >/dev/null || true
  fi
  exit "$code"
}
trap rollback ERR

test "$(docker inspect -f '{{.State.Status}}' "$CONTAINER")" = 'running'
test "$(hash_in_container /usr/src/app/src/bdb/workflow/workflow.service.ts)" = "$EXPECTED_SRC"
test "$(hash_in_container /usr/src/app/dist/bdb/workflow/workflow.service.js)" = "$EXPECTED_DIST"

mkdir -p "$BACKUP"
docker cp "$CONTAINER:/usr/src/app/src/bdb/workflow/workflow.service.ts" "$BACKUP/workflow.service.ts"
docker cp "$CONTAINER:/usr/src/app/dist/bdb/workflow/workflow.service.js" "$BACKUP/workflow.service.js"
sha256sum "$BACKUP"/* > "$BACKUP/SHA256SUMS.txt"
ROLLED=1

docker cp /home/clouduser/workflow-field-save/patch_backend_workflow.js "$CONTAINER:/tmp/patch_backend_workflow.js"
docker cp /home/clouduser/workflow-field-save/patch_backend_jsonb_compare.js "$CONTAINER:/tmp/patch_backend_jsonb_compare.js"
docker exec "$CONTAINER" node /tmp/patch_backend_workflow.js
docker exec "$CONTAINER" node /tmp/patch_backend_jsonb_compare.js
docker exec "$CONTAINER" node --check /usr/src/app/dist/bdb/workflow/workflow.service.js
docker exec "$CONTAINER" grep -q 'returning id, code, dokumen_prasyarat_id, form_schema, updated_at' /usr/src/app/dist/bdb/workflow/workflow.service.js
docker exec "$CONTAINER" grep -q 'select $1::jsonb = $2::jsonb as ok' /usr/src/app/dist/bdb/workflow/workflow.service.js

docker restart "$CONTAINER" >/dev/null
ready=0
for _ in $(seq 1 30); do
  code="$(curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
  if [ "$code" = '200' ]; then ready=1; break; fi
  sleep 1
done
test "$ready" = '1'

ROLLED=0
echo "BACKEND_DEPLOY_OK=1 BACKUP=$BACKUP"
docker inspect -f 'status={{.State.Status}} restarts={{.RestartCount}}' "$CONTAINER"

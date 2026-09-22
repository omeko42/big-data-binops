#!/usr/bin/env bash
set -Eeuo pipefail

CONTAINER='bdb-web'
OLD_NAME='13l__5axs3e0m.js'
NEW_NAME='alur-dokumen-prereq-clear-20260903.js'
CHUNK_ROOT='/usr/src/app/.next/static/chunks'
ROUTE_ROOT='/usr/src/app/.next/server/app/cms/master/alur-dokumen'
EXPECTED_OLD='a0671d37660d4fe3f20d4a3564f12849a1fc2e12c65d3b1034fe1200847580b0'
STAMP="$(date -u +%Y%m%d-%H%M%S)"
BACKUP="/home/clouduser/codex-backups/bdb-web/workflow-prereq-clear-$STAMP"
ROLLED=0

hash_in_container() { docker exec "$CONTAINER" sha256sum "$1" | awk '{print $1}'; }

rollback() {
  code=$?
  trap - ERR
  if [ "$ROLLED" = '1' ]; then
    docker cp "$BACKUP/route-metadata.tar.gz" "$CONTAINER:/tmp/workflow-route-rollback.tar.gz" || true
    docker exec "$CONTAINER" tar -xzf /tmp/workflow-route-rollback.tar.gz -C "$ROUTE_ROOT" || true
    docker exec "$CONTAINER" rm -f "$CHUNK_ROOT/$NEW_NAME" || true
    docker restart "$CONTAINER" >/dev/null || true
  fi
  exit "$code"
}
trap rollback ERR

test "$(docker inspect -f '{{.State.Status}}' "$CONTAINER")" = 'running'
test "$(hash_in_container "$CHUNK_ROOT/$OLD_NAME")" = "$EXPECTED_OLD"
mkdir -p "$BACKUP"
docker cp "$CONTAINER:$CHUNK_ROOT/$OLD_NAME" "$BACKUP/$OLD_NAME"
docker exec "$CONTAINER" tar -czf /tmp/workflow-route-metadata.tar.gz -C "$ROUTE_ROOT" .
docker cp "$CONTAINER:/tmp/workflow-route-metadata.tar.gz" "$BACKUP/route-metadata.tar.gz"
sha256sum "$BACKUP"/* > "$BACKUP/SHA256SUMS.txt"
ROLLED=1

docker cp /home/clouduser/workflow-prereq-clear/patch_frontend_chunk.js "$CONTAINER:/tmp/patch_frontend_chunk.js"
docker cp /home/clouduser/workflow-prereq-clear/replace_route_refs.js "$CONTAINER:/tmp/replace_route_refs.js"
docker exec "$CONTAINER" node /tmp/patch_frontend_chunk.js "$CHUNK_ROOT/$OLD_NAME" "$CHUNK_ROOT/$NEW_NAME"
docker exec "$CONTAINER" node --check "$CHUNK_ROOT/$NEW_NAME"
docker exec "$CONTAINER" node /tmp/replace_route_refs.js "$ROUTE_ROOT" "$OLD_NAME" "$NEW_NAME"
docker exec "$CONTAINER" grep -q 'assertOk)(await v.apiAuth.post("/bdb/wf/document-types"' "$CHUNK_ROOT/$NEW_NAME"

docker restart "$CONTAINER" >/dev/null
ready=0
for _ in $(seq 1 30); do
  if curl -fsS -o /dev/null http://127.0.0.1:3000/cms/master/alur-dokumen; then ready=1; break; fi
  sleep 1
done
test "$ready" = '1'
page="$(curl -fsS http://127.0.0.1:3000/cms/master/alur-dokumen)"
printf '%s' "$page" | grep -q "$NEW_NAME"
curl -fsS "http://127.0.0.1:3000/_next/static/chunks/$NEW_NAME" | grep -q 'dokumen_prasyarat_id:G.dokumen_prasyarat_id??null'

ROLLED=0
echo "FRONTEND_DEPLOY_OK=1 BACKUP=$BACKUP NEW_CHUNK=$NEW_NAME"
docker inspect -f 'status={{.State.Status}} restarts={{.RestartCount}}' "$CONTAINER"


#!/usr/bin/env bash
set -Eeuo pipefail

CONTAINER='bdb-web'
OLD_NAME='alur-dokumen-prereq-clear-20260903.js'
NEW_NAME='alur-dokumen-field-save-20260903.js'
CHUNK_ROOT='/usr/src/app/.next/static/chunks'
ROUTE_ROOT='/usr/src/app/.next/server/app/cms/master/alur-dokumen'
EXPECTED_OLD='7712f617e43ddc30c1c8595af0e19e9822376979c359bf252108f548b8ec16a7'
STAMP="$(date -u +%Y%m%d-%H%M%S)"
BACKUP="/home/clouduser/codex-backups/bdb-web/workflow-field-save-$STAMP"
ROLLED=0

hash_in_container() { docker exec "$CONTAINER" sha256sum "$1" | awk '{print $1}'; }

rollback() {
  code=$?
  trap - ERR
  if [ "$ROLLED" = '1' ]; then
    docker cp "$BACKUP/route-metadata.tar.gz" "$CONTAINER:/tmp/workflow-field-route-rollback.tar.gz" || true
    docker exec "$CONTAINER" tar -xzf /tmp/workflow-field-route-rollback.tar.gz -C "$ROUTE_ROOT" || true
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
docker exec "$CONTAINER" tar -czf /tmp/workflow-field-route-metadata.tar.gz -C "$ROUTE_ROOT" .
docker cp "$CONTAINER:/tmp/workflow-field-route-metadata.tar.gz" "$BACKUP/route-metadata.tar.gz"
sha256sum "$BACKUP"/* > "$BACKUP/SHA256SUMS.txt"
ROLLED=1

docker cp /home/clouduser/workflow-field-save/patch_frontend_chunk.js "$CONTAINER:/tmp/patch_frontend_chunk.js"
docker cp /home/clouduser/workflow-field-save/replace_route_refs.js "$CONTAINER:/tmp/replace_route_refs.js"
docker exec "$CONTAINER" node /tmp/patch_frontend_chunk.js "$CHUNK_ROOT/$OLD_NAME" "$CHUNK_ROOT/$NEW_NAME"
docker exec "$CONTAINER" node --check "$CHUNK_ROOT/$NEW_NAME"
docker exec "$CONTAINER" node /tmp/replace_route_refs.js "$ROUTE_ROOT" "$OLD_NAME" "$NEW_NAME"
docker exec "$CONTAINER" grep -q 'JSON belum valid — perubahan terakhir belum akan disimpan.' "$CHUNK_ROOT/$NEW_NAME"
docker exec "$CONTAINER" grep -q 'Konfigurasi field belum tersimpan di database. Silakan coba lagi.' "$CHUNK_ROOT/$NEW_NAME"
docker exec "$CONTAINER" grep -q 'Konfigurasi field sudah tersimpan di database.' "$CHUNK_ROOT/$NEW_NAME"

docker restart "$CONTAINER" >/dev/null
ready=0
for _ in $(seq 1 40); do
  if curl -fsS -o /dev/null http://127.0.0.1:3000/cms/master/alur-dokumen; then ready=1; break; fi
  sleep 1
done
test "$ready" = '1'
page="$(curl -fsS http://127.0.0.1:3000/cms/master/alur-dokumen)"
case "$page" in *"$NEW_NAME"*) ;; *) echo 'Route belum menunjuk chunk baru' >&2; false;; esac
curl -fsS "http://127.0.0.1:3000/_next/static/chunks/$NEW_NAME" -o /tmp/workflow-field-live-chunk.js
grep -q 'Konfigurasi field sudah tersimpan di database.' /tmp/workflow-field-live-chunk.js

ROLLED=0
echo "FRONTEND_DEPLOY_OK=1 BACKUP=$BACKUP NEW_CHUNK=$NEW_NAME"
docker inspect -f 'status={{.State.Status}} restarts={{.RestartCount}}' "$CONTAINER"

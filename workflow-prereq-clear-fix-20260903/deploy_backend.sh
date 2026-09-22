#!/usr/bin/env bash
set -Eeuo pipefail

CONTAINER='bdb-api'
EXPECTED_SRC='124e75bfc24b61753fc763117e2684f330a6dc8da168b51bdd334927ae519316'
EXPECTED_DIST='ebf42a3a6aa833d72da7bfaab196119c03b686c1e78d27738a540bf6b6fdb905'
STAMP="$(date -u +%Y%m%d-%H%M%S)"
BACKUP="/home/clouduser/codex-backups/bdb-api/workflow-prereq-clear-$STAMP"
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

docker cp /home/clouduser/workflow-prereq-clear/patch_backend_workflow.js "$CONTAINER:/tmp/patch_backend_workflow.js"
docker exec "$CONTAINER" node /tmp/patch_backend_workflow.js
docker exec "$CONTAINER" node --check /usr/src/app/dist/bdb/workflow/workflow.service.js
docker exec "$CONTAINER" grep -q 'returning id, dokumen_prasyarat_id' /usr/src/app/dist/bdb/workflow/workflow.service.js

docker restart "$CONTAINER" >/dev/null
for _ in $(seq 1 30); do
  test "$(docker inspect -f '{{.State.Status}}' "$CONTAINER")" = 'running' && break
  sleep 1
done
test "$(docker inspect -f '{{.State.Status}}' "$CONTAINER")" = 'running'

docker cp /home/clouduser/workflow-prereq-clear/apply_lhp_prerequisite.js "$CONTAINER:/tmp/apply_lhp_prerequisite.js"
docker exec "$CONTAINER" node /tmp/apply_lhp_prerequisite.js

ROLLED=0
echo "BACKEND_DEPLOY_OK=1 BACKUP=$BACKUP"
docker inspect -f 'status={{.State.Status}} restarts={{.RestartCount}}' "$CONTAINER"


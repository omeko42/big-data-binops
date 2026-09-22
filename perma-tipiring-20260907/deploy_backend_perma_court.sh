#!/usr/bin/env bash
set -euo pipefail

echo '92b347d79605e00ba65bf581e3e1f7b8135e68bd4684a9667b270ea055662cca  /tmp/workflow-current.ts' >/tmp/perma-court-expected-ts
echo '94fb1ee06cedbfac3975e6628c41e5fd3d9e59d5043cffcdaaef8aab12e04c76  /tmp/workflow-current.js' >/tmp/perma-court-expected-js
test "$(sha256sum /tmp/backend-perma-court-payload.tgz | awk '{print $1}')" = 'f7acb3b0e022983865275bd5669b1230112447e50eea10ebedbec2de36f41810'
docker cp bdb-api:/usr/src/app/src/bdb/workflow/workflow.service.ts /tmp/workflow-current.ts
docker cp bdb-api:/usr/src/app/dist/bdb/workflow/workflow.service.js /tmp/workflow-current.js
sha256sum -c /tmp/perma-court-expected-ts
sha256sum -c /tmp/perma-court-expected-js

docker cp /tmp/backend-perma-court-payload.tgz bdb-api:/tmp/backend-perma-court-payload.tgz
docker exec bdb-api sh -lc '
set -eu
root=/usr/src/app
backup=$root/.rollback/perma-tipiring-20260907
stage=/tmp/perma-court-backend-stage
mkdir -p "$backup"
tar -czf "$backup/backend-before-perma-court.tgz" -C "$root" \
  src/bdb/workflow/workflow.service.ts \
  dist/bdb/workflow/workflow.service.js
rm -rf "$stage"
mkdir -p "$stage"
tar -xzf /tmp/backend-perma-court-payload.tgz -C "$stage"
node --check "$stage/dist/bdb/workflow/workflow.service.js"
cp "$stage/src/bdb/workflow/workflow.service.ts" "$root/src/bdb/workflow/workflow.service.ts"
cp "$stage/dist/bdb/workflow/workflow.service.js" "$root/dist/bdb/workflow/workflow.service.js"
node --check "$root/dist/bdb/workflow/workflow.service.js"
grep -q "satker_eksternal:pengadilan_negeri" "$root/dist/bdb/workflow/workflow.service.js"
'
docker restart bdb-api >/dev/null
docker commit bdb-api bdb-api:perma-court-20260907 >/dev/null
docker ps --filter name=bdb-api --format '{{.Names}} {{.Status}}'

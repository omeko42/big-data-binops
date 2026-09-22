#!/bin/sh
set -eu

build_container='bdb-api-kinerja-v5-build-20260830'
live_container='bdb-api'
transfer_root='/home/clouduser/codex-transfer-kinerja-v5'
stamp="$(date -u +%Y%m%d-%H%M%S)"
backup_root="/home/clouduser/codex-backups/bdb-api/kinerja-v5-$stamp"
candidate_root="$transfer_root/compiled-$stamp"
rollback_enabled=0

finish() {
    code=$?
    trap - EXIT
    if [ "$code" -ne 0 ] && [ "$rollback_enabled" -eq 1 ]; then
        echo "DEPLOY_FAILED_ROLLING_BACK=$backup_root" >&2
        docker cp "$backup_root/src/kinerja-perkara.controller.ts" "$live_container:/usr/src/app/src/bdb/kinerja-perkara/kinerja-perkara.controller.ts" || true
        docker cp "$backup_root/src/kinerja-perkara.service.ts" "$live_container:/usr/src/app/src/bdb/kinerja-perkara/kinerja-perkara.service.ts" || true
        docker cp "$backup_root/dist/kinerja-perkara.controller.js" "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js" || true
        docker cp "$backup_root/dist/kinerja-perkara.controller.js.map" "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js.map" || true
        docker cp "$backup_root/dist/kinerja-perkara.service.js" "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.service.js" || true
        docker cp "$backup_root/dist/kinerja-perkara.service.js.map" "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.service.js.map" || true
        docker restart "$live_container" >/dev/null || true
    fi
    exit "$code"
}
trap finish EXIT

mkdir -p "$backup_root/src" "$backup_root/dist" "$candidate_root/src" "$candidate_root/dist"

docker cp "$live_container:/usr/src/app/src/bdb/kinerja-perkara/kinerja-perkara.controller.ts" "$backup_root/src/"
docker cp "$live_container:/usr/src/app/src/bdb/kinerja-perkara/kinerja-perkara.service.ts" "$backup_root/src/"
docker cp "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js" "$backup_root/dist/"
docker cp "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js.map" "$backup_root/dist/"
docker cp "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.service.js" "$backup_root/dist/"
docker cp "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.service.js.map" "$backup_root/dist/"

docker cp "$build_container:/usr/src/app/src/bdb/kinerja-perkara/kinerja-perkara.controller.ts" "$candidate_root/src/"
docker cp "$build_container:/usr/src/app/src/bdb/kinerja-perkara/kinerja-perkara.service.ts" "$candidate_root/src/"
docker cp "$build_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js" "$candidate_root/dist/"
docker cp "$build_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js.map" "$candidate_root/dist/"
docker cp "$build_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.service.js" "$candidate_root/dist/"
docker cp "$build_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.service.js.map" "$candidate_root/dist/"

node --check "$candidate_root/dist/kinerja-perkara.controller.js"
node --check "$candidate_root/dist/kinerja-perkara.service.js"
grep -q "meta/scope-options" "$candidate_root/dist/kinerja-perkara.controller.js"
grep -q "scopeSatkerId" "$candidate_root/dist/kinerja-perkara.service.js"

rollback_enabled=1
docker cp "$candidate_root/src/kinerja-perkara.controller.ts" "$live_container:/usr/src/app/src/bdb/kinerja-perkara/kinerja-perkara.controller.ts"
docker cp "$candidate_root/src/kinerja-perkara.service.ts" "$live_container:/usr/src/app/src/bdb/kinerja-perkara/kinerja-perkara.service.ts"
docker cp "$candidate_root/dist/kinerja-perkara.controller.js" "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js"
docker cp "$candidate_root/dist/kinerja-perkara.controller.js.map" "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js.map"
docker cp "$candidate_root/dist/kinerja-perkara.service.js" "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.service.js"
docker cp "$candidate_root/dist/kinerja-perkara.service.js.map" "$live_container:/usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.service.js.map"
docker cp "$transfer_root/candidate/verify_candidate_v5.js" "$live_container:/tmp/verify_candidate_v5.js"

docker restart "$live_container" >/dev/null
i=0
while [ "$i" -lt 30 ]; do
    if [ "$(docker inspect "$live_container" --format '{{.State.Running}}')" = 'true' ]; then
        break
    fi
    i=$((i + 1))
    sleep 1
done
test "$(docker inspect "$live_container" --format '{{.State.Running}}')" = 'true'
docker exec "$live_container" node --check /usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js
docker exec "$live_container" node --check /usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.service.js
docker exec "$live_container" node /tmp/verify_candidate_v5.js

rollback_enabled=0
echo "BACKEND_DEPLOY_OK=1"
echo "BACKEND_BACKUP=$backup_root"
echo "BACKEND_CANDIDATE=$candidate_root"
docker inspect "$live_container" --format 'BACKEND_STATE={{.State.Status}} RESTARTS={{.RestartCount}}'
docker exec "$live_container" sha256sum /usr/src/app/src/bdb/kinerja-perkara/kinerja-perkara.controller.ts /usr/src/app/src/bdb/kinerja-perkara/kinerja-perkara.service.ts /usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.controller.js /usr/src/app/dist/bdb/kinerja-perkara/kinerja-perkara.service.js

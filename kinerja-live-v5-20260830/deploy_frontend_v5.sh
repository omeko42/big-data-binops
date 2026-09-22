#!/bin/sh
set -eu

live_container='bdb-web'
chunk='/usr/src/app/.next/static/chunks/kinerja-v6-20260830.js'
transfer_root='/home/clouduser/codex-transfer-kinerja-v5'
candidate="$transfer_root/candidate/kinerja-v6-20260830.js"
stamp="$(date -u +%Y%m%d-%H%M%S)"
backup_root="/home/clouduser/codex-backups/bdb-web/kinerja-v5-$stamp"
expected_live='e7862f51d22347ad7d542444eb506e6555a26b9e0abec38c7f6f211a98fae314'
expected_candidate='de5f7d6ed7f12bb16ea85b628570f2ee52a732a97eeed992c82f92b457690b3d'
rollback_enabled=0

finish() {
    code=$?
    trap - EXIT
    if [ "$code" -ne 0 ] && [ "$rollback_enabled" -eq 1 ]; then
        echo "DEPLOY_FAILED_ROLLING_BACK=$backup_root" >&2
        docker cp "$backup_root/kinerja-v6-20260830.js" "$live_container:$chunk" || true
        docker restart "$live_container" >/dev/null || true
    fi
    exit "$code"
}
trap finish EXIT

live_hash="$(docker exec "$live_container" sha256sum "$chunk" | awk '{print $1}')"
candidate_hash="$(sha256sum "$candidate" | awk '{print $1}')"
test "$live_hash" = "$expected_live"
test "$candidate_hash" = "$expected_candidate"

mkdir -p "$backup_root"
docker cp "$live_container:$chunk" "$backup_root/"
docker cp "$candidate" "$live_container:/tmp/kinerja-v5-candidate.js"
docker exec "$live_container" node --check /tmp/kinerja-v5-candidate.js
grep -q 'children:"Wilayah Regional:"' "$candidate"
grep -q 'meta/scope-options' "$candidate"
grep -q 'scope_satker_id:' "$candidate"
if grep -q 'disabled:!kCanRefresh' "$candidate"; then
    echo 'Kelompok Fungsi masih disabled pada kandidat.' >&2
    exit 1
fi

rollback_enabled=1
docker cp "$candidate" "$live_container:$chunk"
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
docker exec "$live_container" node --check "$chunk"
docker exec "$live_container" grep -q 'children:"Wilayah Regional:"' "$chunk"
docker exec "$live_container" grep -q 'meta/scope-options' "$chunk"
docker exec "$live_container" grep -q 'scope_satker_id:' "$chunk"

rollback_enabled=0
echo "FRONTEND_DEPLOY_OK=1"
echo "FRONTEND_BACKUP=$backup_root"
docker inspect "$live_container" --format 'FRONTEND_STATE={{.State.Status}} RESTARTS={{.RestartCount}}'
docker exec "$live_container" sha256sum "$chunk"

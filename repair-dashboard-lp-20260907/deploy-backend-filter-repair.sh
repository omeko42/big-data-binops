#!/usr/bin/env bash
set -Eeuo pipefail

CONTAINER='bdb-api'
STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP="/home/clouduser/codex-backups/repair-dashboard-lp-20260907/backend-${STAMP}"
SRC_DIR='/usr/src/app/src/bdb/laporan-polisi'
DIST_DIR='/usr/src/app/dist/bdb/laporan-polisi'
CANDIDATE_DIST='/tmp/laporan-polisi-dist-candidate-20260907b'

expect_hash() {
  local expected="$1"
  local path="$2"
  local actual
  actual="$(sha256sum "$path" | awk '{print $1}')"
  [[ "$actual" == "$expected" ]] || {
    echo "Hash tidak cocok: $path ($actual)" >&2
    return 1
  }
}

expect_container_hash() {
  local expected="$1"
  local path="$2"
  local actual
  actual="$(docker exec "$CONTAINER" sha256sum "$path" | awk '{print $1}')"
  [[ "$actual" == "$expected" ]] || {
    echo "Hash aktif berubah: $path ($actual)" >&2
    return 1
  }
}

expect_hash c17ea0be818f9c8b9be4aa9de5608b67e6199c792bd60811effb93149af9ce13 /tmp/laporan-polisi.service.candidate.ts
expect_hash 7b0629fc50956978b52673bdba72336b8e3ae15ffdeb9640e6ec9a18bd5f556d /tmp/laporan-polisi.controller.candidate.ts
expect_hash 909aa4224dc712e76596e687589c944cbf6abb3a781088a6762091858f29b833 "$CANDIDATE_DIST/laporan-polisi.service.js"
expect_hash 4ade37a7767b08ce8f0f107ffcde6a2eff087825d3f03f9ccd59df02971169f2 "$CANDIDATE_DIST/laporan-polisi.controller.js"

expect_container_hash b01fd3a012e2522011d909af40884a05aa3a70c81b0baa4343427c576cc8589c "$SRC_DIR/laporan-polisi.service.ts"
expect_container_hash cbb377c4f487cdd34b07c8ea5d518dc6db9098adc9c019d206a7670aa87d36c5 "$SRC_DIR/laporan-polisi.controller.ts"
expect_container_hash 785901710d2360eb2ddafa443eea8be983c930ba8ba026218dea5455af4cacb1 "$DIST_DIR/laporan-polisi.service.js"
expect_container_hash dc8629d57011fea400bb0536de3d6cffcfe8960f0bc84850a45b89a1082f0dca "$DIST_DIR/laporan-polisi.controller.js"

mkdir -p "$BACKUP/src" "$BACKUP/dist"
docker cp "$CONTAINER:$SRC_DIR/laporan-polisi.service.ts" "$BACKUP/src/laporan-polisi.service.ts"
docker cp "$CONTAINER:$SRC_DIR/laporan-polisi.controller.ts" "$BACKUP/src/laporan-polisi.controller.ts"
for base in laporan-polisi.service laporan-polisi.controller; do
  for ext in js js.map d.ts; do
    docker cp "$CONTAINER:$DIST_DIR/${base}.${ext}" "$BACKUP/dist/${base}.${ext}"
  done
done

rollback() {
  local code=$?
  trap - ERR
  set +e
  echo "Deploy backend gagal; memulihkan backup $BACKUP" >&2
  docker cp "$BACKUP/src/laporan-polisi.service.ts" "$CONTAINER:$SRC_DIR/laporan-polisi.service.ts"
  docker cp "$BACKUP/src/laporan-polisi.controller.ts" "$CONTAINER:$SRC_DIR/laporan-polisi.controller.ts"
  for base in laporan-polisi.service laporan-polisi.controller; do
    for ext in js js.map d.ts; do
      docker cp "$BACKUP/dist/${base}.${ext}" "$CONTAINER:$DIST_DIR/${base}.${ext}"
    done
  done
  docker restart "$CONTAINER" >/dev/null
  exit "$code"
}
trap rollback ERR

docker cp /tmp/laporan-polisi.service.candidate.ts "$CONTAINER:$SRC_DIR/laporan-polisi.service.ts"
docker cp /tmp/laporan-polisi.controller.candidate.ts "$CONTAINER:$SRC_DIR/laporan-polisi.controller.ts"
for base in laporan-polisi.service laporan-polisi.controller; do
  for ext in js js.map d.ts; do
    docker cp "$CANDIDATE_DIST/${base}.${ext}" "$CONTAINER:$DIST_DIR/${base}.${ext}"
  done
done

docker exec "$CONTAINER" node --check "$DIST_DIR/laporan-polisi.service.js"
docker exec "$CONTAINER" node --check "$DIST_DIR/laporan-polisi.controller.js"
docker restart "$CONTAINER" >/dev/null

for attempt in $(seq 1 30); do
  if [[ "$(docker inspect -f '{{.State.Running}}' "$CONTAINER")" == 'true' ]]; then
    break
  fi
  sleep 1
done
[[ "$(docker inspect -f '{{.State.Running}}' "$CONTAINER")" == 'true' ]]
sleep 3
docker exec -w /usr/src/app "$CONTAINER" node lp-filter-postdeploy-readonly.cjs

trap - ERR
echo "BACKEND_DEPLOY_OK backup=$BACKUP"

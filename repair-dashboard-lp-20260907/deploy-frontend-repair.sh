#!/usr/bin/env bash
set -Eeuo pipefail

CONTAINER='bdb-web'
STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP="/home/clouduser/codex-backups/repair-dashboard-lp-20260907/frontend-${STAMP}"
APP='/usr/src/app'
CHUNKS="$APP/.next/static/chunks"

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

expect_hash d76b08a0fc43ea021eddc2f0556beb4dca3d70e1170013d579fa6dc70a087256 /tmp/dashboard-repair-d76b08a0fc43.js
expect_hash a5c742c0b4ae184fdb7c852d97e589a68b9aba30a7c8f4f3d45925e83a964ab7 /tmp/kinerja-prevmonth-a5c742c0b4ae.js
expect_hash 50f10501998b17c8a1af6d4f0166d38a7ff4582682cf3a63cfa2f75e82854202 /tmp/laporan-filter-linked-50f10501998b.js
expect_container_hash 79de4cddc9e65f125bb6ff7cafec568ebf61694bee28a3691ec7af7a48c3416f "$CHUNKS/dashboard-ct-total-79de4cddc9e6.js"
expect_container_hash e7862f51d22347ad7d542444eb506e6555a26b9e0abec38c7f6f211a98fae314 "$CHUNKS/kinerja-v6-20260830.js"
expect_container_hash c61da3e4cd713b2c3829a02d7f6b07968d2cb3b5d29057d660eca509eca20c2d "$CHUNKS/laporan-list-numbering-ba7ce8518953.js"

mkdir -p "$BACKUP"
docker exec "$CONTAINER" tar -C "$APP" -czf /tmp/frontend-repair-backup.tgz \
  .next/static/chunks/dashboard-ct-total-79de4cddc9e6.js \
  .next/static/chunks/kinerja-v6-20260830.js \
  .next/static/chunks/laporan-list-numbering-ba7ce8518953.js \
  .next/server/app/cms/dashboard/main.html \
  .next/server/app/cms/dashboard/main.rsc \
  .next/server/app/cms/dashboard/main.segments/cms/dashboard/main/__PAGE__.segment.rsc \
  .next/server/app/cms/dashboard/main.segments/_full.segment.rsc \
  .next/server/app/cms/dashboard/main/page_client-reference-manifest.js \
  .next/server/app/cms/report/kinerja-perkara.html \
  .next/server/app/cms/report/kinerja-perkara.rsc \
  .next/server/app/cms/report/kinerja-perkara.segments/cms/report/kinerja-perkara/__PAGE__.segment.rsc \
  .next/server/app/cms/report/kinerja-perkara.segments/_full.segment.rsc \
  .next/server/app/cms/report/kinerja-perkara/page_client-reference-manifest.js \
  .next/server/app/cms/laporan-polisi.html \
  .next/server/app/cms/laporan-polisi.rsc \
  .next/server/app/cms/laporan-polisi.segments/cms/laporan-polisi/__PAGE__.segment.rsc \
  .next/server/app/cms/laporan-polisi.segments/_full.segment.rsc \
  .next/server/app/cms/laporan-polisi/page_client-reference-manifest.js
docker cp "$CONTAINER:/tmp/frontend-repair-backup.tgz" "$BACKUP/frontend-repair-backup.tgz"

rollback() {
  local code=$?
  trap - ERR
  set +e
  echo "Deploy frontend gagal; memulihkan backup $BACKUP" >&2
  docker cp "$BACKUP/frontend-repair-backup.tgz" "$CONTAINER:/tmp/frontend-repair-backup.tgz"
  docker exec "$CONTAINER" tar -C "$APP" -xzf /tmp/frontend-repair-backup.tgz
  docker restart "$CONTAINER" >/dev/null
  exit "$code"
}
trap rollback ERR

docker cp /tmp/dashboard-repair-d76b08a0fc43.js "$CONTAINER:$CHUNKS/dashboard-repair-d76b08a0fc43.js"
docker cp /tmp/kinerja-prevmonth-a5c742c0b4ae.js "$CONTAINER:$CHUNKS/kinerja-prevmonth-a5c742c0b4ae.js"
docker cp /tmp/laporan-filter-linked-50f10501998b.js "$CONTAINER:$CHUNKS/laporan-filter-linked-50f10501998b.js"
docker cp /tmp/frontend-replace-refs.cjs "$CONTAINER:/tmp/frontend-replace-refs.cjs"

docker exec "$CONTAINER" node --check "$CHUNKS/dashboard-repair-d76b08a0fc43.js"
docker exec "$CONTAINER" node --check "$CHUNKS/kinerja-prevmonth-a5c742c0b4ae.js"
docker exec "$CONTAINER" node --check "$CHUNKS/laporan-filter-linked-50f10501998b.js"
docker exec "$CONTAINER" node /tmp/frontend-replace-refs.cjs

[[ "$(docker exec "$CONTAINER" sh -lc "grep -R -l 'dashboard-repair-d76b08a0fc43' $APP/.next/server/app/cms/dashboard/main* | wc -l")" == '5' ]]
[[ "$(docker exec "$CONTAINER" sh -lc "grep -R -l 'kinerja-prevmonth-a5c742c0b4ae' $APP/.next/server/app/cms/report/kinerja-perkara* | wc -l")" == '5' ]]
[[ "$(docker exec "$CONTAINER" sh -lc "grep -R -l 'laporan-filter-linked-50f10501998b' $APP/.next/server/app/cms/laporan-polisi* | wc -l")" == '5' ]]

docker restart "$CONTAINER" >/dev/null
for attempt in $(seq 1 30); do
  if [[ "$(docker inspect -f '{{.State.Running}}' "$CONTAINER")" == 'true' ]]; then
    break
  fi
  sleep 1
done
[[ "$(docker inspect -f '{{.State.Running}}' "$CONTAINER")" == 'true' ]]

trap - ERR
echo "FRONTEND_DEPLOY_OK backup=$BACKUP"

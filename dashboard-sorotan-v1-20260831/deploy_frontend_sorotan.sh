#!/usr/bin/env bash
set -Eeuo pipefail

CONTAINER="bdb-web"
BACKUP_DIR="/home/clouduser/codex-backups/bdb-web/dashboard-sorotan-v1-20260831"
CLIENT_OLD="/usr/src/app/.next/static/chunks/dashboard-ct-total-79de4cddc9e6.js"
CLIENT_NEW="/usr/src/app/.next/static/chunks/dashboard-sorotan-07b62e8958e3.js"
SSR="/usr/src/app/.next/server/chunks/ssr/app_cms_dashboard_main_page_tsx_0z6-c10._.js"
DASH_ROOT="/usr/src/app/.next/server/app/cms/dashboard"
META_TMP="/tmp/dashboard-metadata-candidate-20260831.tar.gz"

EXPECTED_CLIENT_OLD="79de4cddc9e65f125bb6ff7cafec568ebf61694bee28a3691ec7af7a48c3416f"
EXPECTED_SSR_OLD="823d308eb1319dfbc4ef210fc8d20048781cc66d399e68f15cc83fee5407fb17"
EXPECTED_CLIENT_NEW="07b62e8958e34920705abf1b1b02ec0e610ed257f86e7f75ec9afaa057a52232"
EXPECTED_SSR_NEW="e957f275b85d02e0644eb389cb393d5ef3556d97259dd32519a27686576dbd7c"

hash_in_container() {
  docker exec "$CONTAINER" sha256sum "$1" | awk '{print $1}'
}

rollback() {
  code=$?
  trap - ERR
  echo "Deployment gagal; memulihkan baseline..."
  docker cp "$BACKUP_DIR/dashboard-ssr.baseline.js" "$CONTAINER:$SSR"
  docker cp "$BACKUP_DIR/dashboard-metadata-baseline.tar.gz" "$CONTAINER:/tmp/dashboard-metadata-rollback.tar.gz"
  docker exec "$CONTAINER" tar -xzf /tmp/dashboard-metadata-rollback.tar.gz -C "$DASH_ROOT"
  docker restart "$CONTAINER" >/dev/null
  echo "Rollback selesai."
  exit "$code"
}

test "$(docker inspect -f '{{.State.Status}}' "$CONTAINER")" = "running"
test "$(hash_in_container "$CLIENT_OLD")" = "$EXPECTED_CLIENT_OLD"
test "$(hash_in_container "$SSR")" = "$EXPECTED_SSR_OLD"
test "$(sha256sum /tmp/dashboard-sorotan-07b62e8958e3.js | awk '{print $1}')" = "$EXPECTED_CLIENT_NEW"
test "$(sha256sum /tmp/dashboard-ssr-candidate-20260831.js | awk '{print $1}')" = "$EXPECTED_SSR_NEW"
if test ! -e "$BACKUP_DIR"; then
  mkdir -p "$BACKUP_DIR"
  docker cp "$CONTAINER:$CLIENT_OLD" "$BACKUP_DIR/dashboard-client.active-baseline.js"
  docker cp "$CONTAINER:$SSR" "$BACKUP_DIR/dashboard-ssr.baseline.js"
  docker exec "$CONTAINER" tar -czf /tmp/dashboard-metadata-baseline.tar.gz -C "$DASH_ROOT" main.html main.rsc main.segments main/page_client-reference-manifest.js
  docker cp "$CONTAINER:/tmp/dashboard-metadata-baseline.tar.gz" "$BACKUP_DIR/dashboard-metadata-baseline.tar.gz"
  docker inspect "$CONTAINER" > "$BACKUP_DIR/container-inspect.json"
  sha256sum "$BACKUP_DIR"/* > "$BACKUP_DIR/SHA256SUMS.txt"
else
  test "$(sha256sum "$BACKUP_DIR/dashboard-client.active-baseline.js" | awk '{print $1}')" = "$EXPECTED_CLIENT_OLD"
  test "$(sha256sum "$BACKUP_DIR/dashboard-ssr.baseline.js" | awk '{print $1}')" = "$EXPECTED_SSR_OLD"
  test -s "$BACKUP_DIR/dashboard-metadata-baseline.tar.gz"
fi

trap rollback ERR

docker cp /tmp/dashboard-sorotan-07b62e8958e3.js "$CONTAINER:$CLIENT_NEW"
docker cp /tmp/dashboard-ssr-candidate-20260831.js "$CONTAINER:$SSR"
docker cp /tmp/dashboard-metadata-candidate-20260831.tar.gz "$CONTAINER:$META_TMP"
docker exec "$CONTAINER" tar -xzf "$META_TMP" -C "$DASH_ROOT"

test "$(hash_in_container "$CLIENT_NEW")" = "$EXPECTED_CLIENT_NEW"
test "$(hash_in_container "$SSR")" = "$EXPECTED_SSR_NEW"
new_refs=$(docker exec "$CONTAINER" sh -c "grep -Rho 'dashboard-sorotan-07b62e8958e3.js' '$DASH_ROOT/main.html' '$DASH_ROOT/main.rsc' '$DASH_ROOT/main/page_client-reference-manifest.js' '$DASH_ROOT/main.segments/_full.segment.rsc' '$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc' | wc -l")
old_refs=$(docker exec "$CONTAINER" sh -c "grep -Rho 'dashboard-ct-total-79de4cddc9e6.js' '$DASH_ROOT/main.html' '$DASH_ROOT/main.rsc' '$DASH_ROOT/main/page_client-reference-manifest.js' '$DASH_ROOT/main.segments/_full.segment.rsc' '$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc' | wc -l")
test "$new_refs" = "12"
test "$old_refs" = "0"

docker restart "$CONTAINER" >/dev/null
test "$(docker inspect -f '{{.State.Status}}' "$CONTAINER")" = "running"

ready=0
for attempt in $(seq 1 30); do
  if curl -fsS -o /dev/null http://127.0.0.1:3000/cms/dashboard/main; then
    ready=1
    break
  fi
  sleep 1
done
test "$ready" = "1"

page=$(curl -fsS http://127.0.0.1:3000/cms/dashboard/main)
printf '%s' "$page" | grep -q 'dashboard-sorotan-07b62e8958e3.js'
chunk=$(curl -fsS http://127.0.0.1:3000/_next/static/chunks/dashboard-sorotan-07b62e8958e3.js)
printf '%s' "$chunk" | grep -q 'Kasus Atensi / Menonjol'

trap - ERR
echo "DEPLOY_OK backup=$BACKUP_DIR new_refs=$new_refs old_refs=$old_refs"
docker inspect -f 'status={{.State.Status}} restarts={{.RestartCount}}' "$CONTAINER"

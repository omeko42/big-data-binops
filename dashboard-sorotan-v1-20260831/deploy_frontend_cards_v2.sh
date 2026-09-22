#!/usr/bin/env bash
set -Eeuo pipefail

CONTAINER="bdb-web"
BACKUP_DIR="/home/clouduser/codex-backups/bdb-web/dashboard-sorotan-v2-ops-dpo-20260831"
CLIENT_OLD="/usr/src/app/.next/static/chunks/dashboard-sorotan-07b62e8958e3.js"
CLIENT_NEW="/usr/src/app/.next/static/chunks/dashboard-sorotan-cards-cb4a6820f717.js"
SSR="/usr/src/app/.next/server/chunks/ssr/app_cms_dashboard_main_page_tsx_0z6-c10._.js"
DASH_ROOT="/usr/src/app/.next/server/app/cms/dashboard"
META_TMP="/tmp/dashboard-metadata-cards-v2.tar.gz"

EXPECTED_CLIENT_OLD="07b62e8958e34920705abf1b1b02ec0e610ed257f86e7f75ec9afaa057a52232"
EXPECTED_SSR_OLD="e957f275b85d02e0644eb389cb393d5ef3556d97259dd32519a27686576dbd7c"
EXPECTED_CLIENT_NEW="cb4a6820f717a67df37e442979ab16134c63454a58960d9655311a96e69692c6"
EXPECTED_SSR_NEW="e0adef422c2f7cb519ded301fe7e1fb04b81d2b06705b5ff6bef39d5234fdd71"

hash_in_container() {
  docker exec "$CONTAINER" sha256sum "$1" | awk '{print $1}'
}

rollback() {
  code=$?
  trap - ERR
  echo "Deployment gagal; memulihkan Dashboard sebelumnya..."
  docker cp "$BACKUP_DIR/dashboard-ssr.v1.js" "$CONTAINER:$SSR"
  docker cp "$BACKUP_DIR/dashboard-metadata-v1.tar.gz" "$CONTAINER:/tmp/dashboard-metadata-v1-rollback.tar.gz"
  docker exec "$CONTAINER" tar -xzf /tmp/dashboard-metadata-v1-rollback.tar.gz -C "$DASH_ROOT"
  docker restart "$CONTAINER" >/dev/null
  echo "Rollback selesai."
  exit "$code"
}

test "$(docker inspect -f '{{.State.Status}}' "$CONTAINER")" = "running"
test "$(hash_in_container "$CLIENT_OLD")" = "$EXPECTED_CLIENT_OLD"
test "$(hash_in_container "$SSR")" = "$EXPECTED_SSR_OLD"
test "$(hash_in_container "$DASH_ROOT/main.html")" = "64e698af7c5e8c42a22ae03dcf80bf925b1635848dff687c7ea2f806435b000f"
test "$(hash_in_container "$DASH_ROOT/main.rsc")" = "2813af82504d1d4af74d5dbf901d532895b05a55fabcf3ec77ee3f203ae77f1f"
test "$(hash_in_container "$DASH_ROOT/main/page_client-reference-manifest.js")" = "f7b0a843ffda94b2187b51f8953370bf4d4516e1b9443fad9a52081061690fd3"
test "$(hash_in_container "$DASH_ROOT/main.segments/_full.segment.rsc")" = "2813af82504d1d4af74d5dbf901d532895b05a55fabcf3ec77ee3f203ae77f1f"
test "$(hash_in_container "$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc")" = "7cbc0f269da9dcc3de24eac056f0b7d91ba155cd5c05a6062de04818ff9ff80e"
test "$(sha256sum /tmp/dashboard-sorotan-cards-cb4a6820f717.js | awk '{print $1}')" = "$EXPECTED_CLIENT_NEW"
test "$(sha256sum /tmp/dashboard-ssr-cards-v2.js | awk '{print $1}')" = "$EXPECTED_SSR_NEW"
test ! -e "$BACKUP_DIR"

mkdir -p "$BACKUP_DIR"
docker cp "$CONTAINER:$CLIENT_OLD" "$BACKUP_DIR/dashboard-client.v1.js"
docker cp "$CONTAINER:$SSR" "$BACKUP_DIR/dashboard-ssr.v1.js"
docker exec "$CONTAINER" tar -czf /tmp/dashboard-metadata-v1.tar.gz -C "$DASH_ROOT" main.html main.rsc main.segments main/page_client-reference-manifest.js
docker cp "$CONTAINER:/tmp/dashboard-metadata-v1.tar.gz" "$BACKUP_DIR/dashboard-metadata-v1.tar.gz"
docker inspect "$CONTAINER" > "$BACKUP_DIR/container-inspect.json"
sha256sum "$BACKUP_DIR"/* > "$BACKUP_DIR/SHA256SUMS.txt"

trap rollback ERR

docker cp /tmp/dashboard-sorotan-cards-cb4a6820f717.js "$CONTAINER:$CLIENT_NEW"
docker cp /tmp/dashboard-ssr-cards-v2.js "$CONTAINER:$SSR"
docker cp /tmp/dashboard-metadata-cards-v2.tar.gz "$CONTAINER:$META_TMP"
docker exec "$CONTAINER" tar -xzf "$META_TMP" -C "$DASH_ROOT"

test "$(hash_in_container "$CLIENT_NEW")" = "$EXPECTED_CLIENT_NEW"
test "$(hash_in_container "$SSR")" = "$EXPECTED_SSR_NEW"
new_refs=$(docker exec "$CONTAINER" sh -c "grep -Rho 'dashboard-sorotan-cards-cb4a6820f717.js' '$DASH_ROOT/main.html' '$DASH_ROOT/main.rsc' '$DASH_ROOT/main/page_client-reference-manifest.js' '$DASH_ROOT/main.segments/_full.segment.rsc' '$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc' | wc -l")
old_refs=$(docker exec "$CONTAINER" sh -c "grep -Rho 'dashboard-sorotan-07b62e8958e3.js' '$DASH_ROOT/main.html' '$DASH_ROOT/main.rsc' '$DASH_ROOT/main/page_client-reference-manifest.js' '$DASH_ROOT/main.segments/_full.segment.rsc' '$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc' | wc -l")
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
printf '%s' "$page" | grep -q 'dashboard-sorotan-cards-cb4a6820f717.js'
chunk=$(curl -fsS http://127.0.0.1:3000/_next/static/chunks/dashboard-sorotan-cards-cb4a6820f717.js)
printf '%s' "$chunk" | grep -q 'Kasus Atensi / Menonjol'
printf '%s' "$chunk" | grep -q 'Operasi & Satgas'
printf '%s' "$chunk" | grep -q 'title:"DPO"'
printf '%s' "$chunk" | grep -q 'keterlibatan:"DPO"'

trap - ERR
echo "DEPLOY_OK backup=$BACKUP_DIR new_refs=$new_refs old_refs=$old_refs"
docker inspect -f 'status={{.State.Status}} restarts={{.RestartCount}}' "$CONTAINER"

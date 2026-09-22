#!/usr/bin/env bash
set -Eeuo pipefail

CONTAINER="bdb-web"
BACKUP_DIR="/home/clouduser/codex-backups/bdb-web/dashboard-sorotan-v3-3col-navfix-20260831"
CLIENT_OLD="/usr/src/app/.next/static/chunks/dashboard-sorotan-cards-cb4a6820f717.js"
CLIENT_NEW="/usr/src/app/.next/static/chunks/dashboard-sorotan-3col-beb8987d1527.js"
SSR="/usr/src/app/.next/server/chunks/ssr/app_cms_dashboard_main_page_tsx_0z6-c10._.js"
DASH_ROOT="/usr/src/app/.next/server/app/cms/dashboard"

EXPECTED_CLIENT_OLD="cb4a6820f717a67df37e442979ab16134c63454a58960d9655311a96e69692c6"
EXPECTED_SSR_OLD="e0adef422c2f7cb519ded301fe7e1fb04b81d2b06705b5ff6bef39d5234fdd71"
EXPECTED_CLIENT_NEW="beb8987d15274689bbe8f8c85993b09d555e023131184c322ed736e0f93fb72c"
EXPECTED_SSR_NEW="7e2f49f3cb11a3568253685258b81ea845bb4d4819393d7a9afee0c73f0e064c"

hash_in_container() {
  docker exec "$CONTAINER" sha256sum "$1" | awk '{print $1}'
}

rollback() {
  code=$?
  trap - ERR
  echo "Deployment gagal; memulihkan Dashboard sebelumnya..."
  docker cp "$BACKUP_DIR/dashboard-ssr.v2.js" "$CONTAINER:$SSR"
  docker cp "$BACKUP_DIR/dashboard-metadata-v2.tar.gz" "$CONTAINER:/tmp/dashboard-metadata-v2-rollback.tar.gz"
  docker exec "$CONTAINER" tar -xzf /tmp/dashboard-metadata-v2-rollback.tar.gz -C "$DASH_ROOT"
  docker restart "$CONTAINER" >/dev/null
  echo "Rollback selesai."
  exit "$code"
}

test "$(docker inspect -f '{{.State.Status}}' "$CONTAINER")" = "running"
test "$(hash_in_container "$CLIENT_OLD")" = "$EXPECTED_CLIENT_OLD"
test "$(hash_in_container "$SSR")" = "$EXPECTED_SSR_OLD"
test "$(hash_in_container "$DASH_ROOT/main.html")" = "e8308490d723fa6503a003dcc2629607dec4f2fa40e3e343254af4bad3f4a9b7"
test "$(hash_in_container "$DASH_ROOT/main.rsc")" = "6a1351a75305154e64d9cf35e86986f0a16a254e083ad6e744e4e9ecc9b22ff4"
test "$(hash_in_container "$DASH_ROOT/main/page_client-reference-manifest.js")" = "86bd9ffba50c87fb400638d8317a07381cce7424443538a35dfabc85a799870e"
test "$(hash_in_container "$DASH_ROOT/main.segments/_full.segment.rsc")" = "6a1351a75305154e64d9cf35e86986f0a16a254e083ad6e744e4e9ecc9b22ff4"
test "$(hash_in_container "$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc")" = "a8174316a459655692466d3a55e995166fdb46f6b3f3187d1089f81a2d153252"
test "$(sha256sum /tmp/dashboard-sorotan-3col-beb8987d1527.js | awk '{print $1}')" = "$EXPECTED_CLIENT_NEW"
test "$(sha256sum /tmp/dashboard-ssr-cards-v3.js | awk '{print $1}')" = "$EXPECTED_SSR_NEW"
test ! -e "$BACKUP_DIR"

mkdir -p "$BACKUP_DIR"
docker cp "$CONTAINER:$CLIENT_OLD" "$BACKUP_DIR/dashboard-client.v2.js"
docker cp "$CONTAINER:$SSR" "$BACKUP_DIR/dashboard-ssr.v2.js"
docker exec "$CONTAINER" tar -czf /tmp/dashboard-metadata-v2.tar.gz -C "$DASH_ROOT" main.html main.rsc main.segments main/page_client-reference-manifest.js
docker cp "$CONTAINER:/tmp/dashboard-metadata-v2.tar.gz" "$BACKUP_DIR/dashboard-metadata-v2.tar.gz"
docker inspect "$CONTAINER" > "$BACKUP_DIR/container-inspect.json"
sha256sum "$BACKUP_DIR"/* > "$BACKUP_DIR/SHA256SUMS.txt"

trap rollback ERR

docker cp /tmp/dashboard-sorotan-3col-beb8987d1527.js "$CONTAINER:$CLIENT_NEW"
docker cp /tmp/dashboard-ssr-cards-v3.js "$CONTAINER:$SSR"
docker cp /tmp/dashboard-metadata-cards-v3.tar.gz "$CONTAINER:/tmp/dashboard-metadata-cards-v3.tar.gz"
docker exec "$CONTAINER" tar -xzf /tmp/dashboard-metadata-cards-v3.tar.gz -C "$DASH_ROOT"

test "$(hash_in_container "$CLIENT_NEW")" = "$EXPECTED_CLIENT_NEW"
test "$(hash_in_container "$SSR")" = "$EXPECTED_SSR_NEW"
new_refs=$(docker exec "$CONTAINER" sh -c "grep -Rho 'dashboard-sorotan-3col-beb8987d1527.js' '$DASH_ROOT/main.html' '$DASH_ROOT/main.rsc' '$DASH_ROOT/main/page_client-reference-manifest.js' '$DASH_ROOT/main.segments/_full.segment.rsc' '$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc' | wc -l")
old_refs=$(docker exec "$CONTAINER" sh -c "grep -Rho 'dashboard-sorotan-cards-cb4a6820f717.js' '$DASH_ROOT/main.html' '$DASH_ROOT/main.rsc' '$DASH_ROOT/main/page_client-reference-manifest.js' '$DASH_ROOT/main.segments/_full.segment.rsc' '$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc' | wc -l")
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
printf '%s' "$page" | grep -q 'dashboard-sorotan-3col-beb8987d1527.js'
chunk=$(curl -fsS http://127.0.0.1:3000/_next/static/chunks/dashboard-sorotan-3col-beb8987d1527.js)
printf '%s' "$chunk" | grep -q 'repeat(3,minmax(0,1fr))'
printf '%s' "$chunk" | grep -q 'window.location.assign'
printf '%s' "$chunk" | grep -q 'Operasi & Satgas'
printf '%s' "$chunk" | grep -q 'title:"DPO"'
curl -fsS -o /dev/null http://127.0.0.1:3000/cms/master/operasi-satgas
curl -fsS -o /dev/null http://127.0.0.1:3000/_next/static/chunks/operasi-satgas-acl-a7aec9d53fb4.js

trap - ERR
echo "DEPLOY_OK backup=$BACKUP_DIR new_refs=$new_refs old_refs=$old_refs"
docker inspect -f 'status={{.State.Status}} restarts={{.RestartCount}}' "$CONTAINER"

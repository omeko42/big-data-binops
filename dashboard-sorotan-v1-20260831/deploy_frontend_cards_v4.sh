#!/usr/bin/env bash
set -Eeuo pipefail

CONTAINER="bdb-web"
BACKUP_DIR="/home/clouduser/codex-backups/bdb-web/dashboard-sorotan-v4-max5-20260831"
CLIENT_OLD="/usr/src/app/.next/static/chunks/dashboard-sorotan-3col-beb8987d1527.js"
CLIENT_NEW="/usr/src/app/.next/static/chunks/dashboard-sorotan-max5-824e2575b681.js"
SSR="/usr/src/app/.next/server/chunks/ssr/app_cms_dashboard_main_page_tsx_0z6-c10._.js"
DASH_ROOT="/usr/src/app/.next/server/app/cms/dashboard"

EXPECTED_CLIENT_OLD="beb8987d15274689bbe8f8c85993b09d555e023131184c322ed736e0f93fb72c"
EXPECTED_SSR_OLD="7e2f49f3cb11a3568253685258b81ea845bb4d4819393d7a9afee0c73f0e064c"
EXPECTED_CLIENT_NEW="824e2575b6818ad4235b9227c0c6e279879f8b7131621c270bddcb198a6401e2"
EXPECTED_SSR_NEW="7796e422701d61b0300ef0bacef1550305fb714f3affa7fa12f2936696c8999a"

hash_in_container() {
  docker exec "$CONTAINER" sha256sum "$1" | awk '{print $1}'
}

rollback() {
  code=$?
  trap - ERR
  echo "Deployment gagal; memulihkan Dashboard sebelumnya..."
  docker cp "$BACKUP_DIR/dashboard-ssr.v3.js" "$CONTAINER:$SSR"
  docker cp "$BACKUP_DIR/dashboard-metadata-v3.tar.gz" "$CONTAINER:/tmp/dashboard-metadata-v3-rollback.tar.gz"
  docker exec "$CONTAINER" tar -xzf /tmp/dashboard-metadata-v3-rollback.tar.gz -C "$DASH_ROOT"
  docker restart "$CONTAINER" >/dev/null
  echo "Rollback selesai."
  exit "$code"
}

test "$(docker inspect -f '{{.State.Status}}' "$CONTAINER")" = "running"
test "$(hash_in_container "$CLIENT_OLD")" = "$EXPECTED_CLIENT_OLD"
test "$(hash_in_container "$SSR")" = "$EXPECTED_SSR_OLD"
test "$(hash_in_container "$DASH_ROOT/main.html")" = "aa21c8d9bf0bd6a7151b4ca076a3530114c53c36c0b1b2762a3c9fe54bc12db7"
test "$(hash_in_container "$DASH_ROOT/main.rsc")" = "511e9d2605374d89ef5930f1120fc1c9586eceb8dd4869898944476c3cb2983e"
test "$(hash_in_container "$DASH_ROOT/main/page_client-reference-manifest.js")" = "04a3464713ea08137e3c6076b99fd4fe4039450d4938ed851efee2790a83242f"
test "$(hash_in_container "$DASH_ROOT/main.segments/_full.segment.rsc")" = "511e9d2605374d89ef5930f1120fc1c9586eceb8dd4869898944476c3cb2983e"
test "$(hash_in_container "$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc")" = "06a16c0512073663deaa3291d68e6485daf9992d3601594b3ae4d812c5341d41"
test "$(sha256sum /tmp/dashboard-sorotan-max5-824e2575b681.js | awk '{print $1}')" = "$EXPECTED_CLIENT_NEW"
test "$(sha256sum /tmp/dashboard-ssr-cards-v4.js | awk '{print $1}')" = "$EXPECTED_SSR_NEW"
test ! -e "$BACKUP_DIR"

mkdir -p "$BACKUP_DIR"
docker cp "$CONTAINER:$CLIENT_OLD" "$BACKUP_DIR/dashboard-client.v3.js"
docker cp "$CONTAINER:$SSR" "$BACKUP_DIR/dashboard-ssr.v3.js"
docker exec "$CONTAINER" tar -czf /tmp/dashboard-metadata-v3.tar.gz -C "$DASH_ROOT" main.html main.rsc main.segments main/page_client-reference-manifest.js
docker cp "$CONTAINER:/tmp/dashboard-metadata-v3.tar.gz" "$BACKUP_DIR/dashboard-metadata-v3.tar.gz"
docker inspect "$CONTAINER" > "$BACKUP_DIR/container-inspect.json"
sha256sum "$BACKUP_DIR"/* > "$BACKUP_DIR/SHA256SUMS.txt"

trap rollback ERR

docker cp /tmp/dashboard-sorotan-max5-824e2575b681.js "$CONTAINER:$CLIENT_NEW"
docker cp /tmp/dashboard-ssr-cards-v4.js "$CONTAINER:$SSR"
docker cp /tmp/dashboard-metadata-cards-v4.tar.gz "$CONTAINER:/tmp/dashboard-metadata-cards-v4.tar.gz"
docker exec "$CONTAINER" tar -xzf /tmp/dashboard-metadata-cards-v4.tar.gz -C "$DASH_ROOT"

test "$(hash_in_container "$CLIENT_NEW")" = "$EXPECTED_CLIENT_NEW"
test "$(hash_in_container "$SSR")" = "$EXPECTED_SSR_NEW"
new_refs=$(docker exec "$CONTAINER" sh -c "grep -Rho 'dashboard-sorotan-max5-824e2575b681.js' '$DASH_ROOT/main.html' '$DASH_ROOT/main.rsc' '$DASH_ROOT/main/page_client-reference-manifest.js' '$DASH_ROOT/main.segments/_full.segment.rsc' '$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc' | wc -l")
old_refs=$(docker exec "$CONTAINER" sh -c "grep -Rho 'dashboard-sorotan-3col-beb8987d1527.js' '$DASH_ROOT/main.html' '$DASH_ROOT/main.rsc' '$DASH_ROOT/main/page_client-reference-manifest.js' '$DASH_ROOT/main.segments/_full.segment.rsc' '$DASH_ROOT/main.segments/cms/dashboard/main/__PAGE__.segment.rsc' | wc -l")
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
printf '%s' "$page" | grep -q 'dashboard-sorotan-max5-824e2575b681.js'
chunk=$(curl -fsS http://127.0.0.1:3000/_next/static/chunks/dashboard-sorotan-max5-824e2575b681.js)
printf '%s' "$chunk" | grep -q 'repeat(3,minmax(0,1fr))'
printf '%s' "$chunk" | grep -q 'slice(0,5)'
printf '%s' "$chunk" | grep -q 'window.location.assign'
curl -fsS -o /dev/null http://127.0.0.1:3000/cms/master/operasi-satgas

trap - ERR
echo "DEPLOY_OK backup=$BACKUP_DIR new_refs=$new_refs old_refs=$old_refs"
docker inspect -f 'status={{.State.Status}} restarts={{.RestartCount}}' "$CONTAINER"

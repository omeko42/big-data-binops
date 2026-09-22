#!/usr/bin/env bash
set -Eeuo pipefail

container='bdb-web'
app='/usr/src/app'
route_parent="$app/.next/server/app/cms/laporan"
chunks="$app/.next/static/chunks"
staging='/tmp/register-performance-fix-20260905'
old_pihak='register-pihak-v6-summary-scroll-20260904.js'
new_pihak='register-pihak-v7-fast-20260905.js'
old_bb='2ujgx3l9cne0r.js'
new_bb='register-bb-fast-20260905.js'
expected_pihak='912808d21f49772711031b26f5812eb8c30f26809fccfe44f09bfebdc098a0d7'
expected_bb='0d4b97646b608241ddeaebfff24769bed971a68ba29c93203248c807ce9ec07c'
backup="/home/clouduser/codex-backups/bdb-web/register-performance-$(date -u +%Y%m%d-%H%M%S)"

changed=0
rollback() {
  rc=$?
  trap - ERR
  if [ "$changed" = 1 ]; then
    docker cp "$backup/routes.tar.gz" "$container:/tmp/register-performance-routes-rollback.tar.gz"
    docker exec "$container" tar -xzf /tmp/register-performance-routes-rollback.tar.gz -C "$route_parent"
    docker exec "$container" rm -f "$chunks/$new_pihak" "$chunks/$new_bb"
    docker restart "$container" >/dev/null
  fi
  echo "REGISTER_PERFORMANCE_FRONTEND_FAILED BACKUP=$backup"
  exit "$rc"
}
trap rollback ERR

test "$(docker exec "$container" sha256sum "$chunks/$old_pihak" | awk '{print $1}')" = "$expected_pihak"
test "$(docker exec "$container" sha256sum "$chunks/$old_bb" | awk '{print $1}')" = "$expected_bb"
docker exec "$container" test ! -e "$chunks/$new_pihak"
docker exec "$container" test ! -e "$chunks/$new_bb"
docker exec "$container" node --check "$staging/$new_pihak"
docker exec "$container" node --check "$staging/$new_bb"
docker exec "$container" node "$staging/test-frontend-performance.js" "$staging/$new_pihak" "$staging/$new_bb"

mkdir -p "$backup"
chmod 700 "$backup"
docker exec "$container" tar -czf /tmp/register-performance-routes-before.tar.gz -C "$route_parent" \
  rekap-pihak-terlibat rekap-pihak-terlibat.rsc rekap-pihak-terlibat.segments rekap-pihak-terlibat.meta rekap-pihak-terlibat.html \
  rekap-barang-bukti rekap-barang-bukti.rsc rekap-barang-bukti.segments rekap-barang-bukti.meta rekap-barang-bukti.html
docker cp "$container:/tmp/register-performance-routes-before.tar.gz" "$backup/routes.tar.gz"
docker cp "$container:$chunks/$old_pihak" "$backup/$old_pihak"
docker cp "$container:$chunks/$old_bb" "$backup/$old_bb"

docker exec "$container" cp "$staging/$new_pihak" "$chunks/$new_pihak"
docker exec "$container" cp "$staging/$new_bb" "$chunks/$new_bb"
changed=1
docker exec "$container" sh -lc "grep -RIl '$old_pihak' '$route_parent/rekap-pihak-terlibat'* | xargs -r sed -i 's/$old_pihak/$new_pihak/g'"
docker exec "$container" sh -lc "grep -RIl '$old_bb' '$route_parent/rekap-barang-bukti'* | xargs -r sed -i 's/$old_bb/$new_bb/g'"
docker restart "$container" >/dev/null

ready=0
for _ in $(seq 1 60); do
  if curl -fsS -o /dev/null 'http://127.0.0.1:3000/cms/laporan/rekap-pihak-terlibat' \
    && curl -fsS -o /dev/null 'http://127.0.0.1:3000/cms/laporan/rekap-barang-bukti'; then
    ready=1
    break
  fi
  sleep 1
done
test "$ready" = 1

test "$(docker exec "$container" sh -lc "grep -RIl '$old_pihak' '$route_parent/rekap-pihak-terlibat'* 2>/dev/null | wc -l")" -eq 0
test "$(docker exec "$container" sh -lc "grep -RIl '$new_pihak' '$route_parent/rekap-pihak-terlibat'* 2>/dev/null | wc -l")" -ge 1
test "$(docker exec "$container" sh -lc "grep -RIl '$old_bb' '$route_parent/rekap-barang-bukti'* 2>/dev/null | wc -l")" -eq 0
test "$(docker exec "$container" sh -lc "grep -RIl '$new_bb' '$route_parent/rekap-barang-bukti'* 2>/dev/null | wc -l")" -ge 1

curl -fsS "http://127.0.0.1:3000/_next/static/chunks/$new_pihak" -o /tmp/register-pihak-v7-live.js
curl -fsS "http://127.0.0.1:3000/_next/static/chunks/$new_bb" -o /tmp/register-bb-fast-live.js
docker cp /tmp/register-pihak-v7-live.js "$container:$staging/register-pihak-v7-live.js"
docker cp /tmp/register-bb-fast-live.js "$container:$staging/register-bb-fast-live.js"
docker exec "$container" node "$staging/test-frontend-performance.js" "$staging/register-pihak-v7-live.js" "$staging/register-bb-fast-live.js"

changed=0
echo "REGISTER_PERFORMANCE_FRONTEND_LIVE=1 BACKUP=$backup"

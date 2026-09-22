#!/usr/bin/env bash
set -Eeuo pipefail

container='bdb-web'
app='/usr/src/app'
route_parent="$app/.next/server/app/cms/laporan"
route_name='rekap-pihak-terlibat'
route="$route_parent/$route_name"
chunks="$app/.next/static/chunks"
old_chunk='register-pihak-v5-6478da3b8c2c.js'
new_chunk='register-pihak-v6-summary-scroll-20260904.js'
expected_old_sha='6478da3b8c2c121ef33189b10b72392dad7f21e05779da4445b8c9a3a386fb66'
staging='/tmp/register-pihak-layout-fix-20260904'
backup="/home/clouduser/codex-backups/bdb-web/register-pihak-v6-$(date -u +%Y%m%d-%H%M%S)"

changed=0
rollback() {
  rc=$?
  trap - ERR
  if [ "$changed" = 1 ]; then
    docker cp "$backup/route.tar.gz" "$container:/tmp/register-pihak-route-rollback.tar.gz"
    docker exec "$container" tar -xzf /tmp/register-pihak-route-rollback.tar.gz -C "$route_parent"
    docker exec "$container" rm -f "$chunks/$new_chunk"
    docker restart "$container" >/dev/null
  fi
  echo "REGISTER_PIHAK_DEPLOY_FAILED BACKUP=$backup"
  exit "$rc"
}
trap rollback ERR

test "$(docker exec "$container" sha256sum "$chunks/$old_chunk" | awk '{print $1}')" = "$expected_old_sha"
docker exec "$container" test ! -e "$chunks/$new_chunk"
docker exec "$container" node "$staging/test-register-pihak.js" "$staging/$new_chunk"
docker exec "$container" node --check "$staging/$new_chunk"

mkdir -p "$backup"
chmod 700 "$backup"
docker exec "$container" tar -czf /tmp/register-pihak-route-before.tar.gz -C "$route_parent" "$route_name" "$route_name.rsc" "$route_name.segments" "$route_name.meta" "$route_name.html"
docker cp "$container:/tmp/register-pihak-route-before.tar.gz" "$backup/route.tar.gz"
docker cp "$container:$chunks/$old_chunk" "$backup/$old_chunk"

docker exec "$container" cp "$staging/$new_chunk" "$chunks/$new_chunk"
changed=1
docker exec "$container" sh -lc "grep -RIl '$old_chunk' '$route'* | xargs -r sed -i 's/$old_chunk/$new_chunk/g'"
docker exec "$container" node --check "$chunks/$new_chunk"
docker restart "$container" >/dev/null

ready=0
for _ in $(seq 1 60); do
  if curl -fsS -o /dev/null "http://127.0.0.1:3000/cms/laporan/rekap-pihak-terlibat"; then
    ready=1
    break
  fi
  sleep 1
done
test "$ready" = 1
old_refs="$(docker exec "$container" sh -lc "grep -RIl '$old_chunk' '$route_parent/$route_name'* 2>/dev/null | wc -l")"
new_refs="$(docker exec "$container" sh -lc "grep -RIl '$new_chunk' '$route_parent/$route_name'* 2>/dev/null | wc -l")"
test "$old_refs" -eq 0
test "$new_refs" -ge 1
curl -fsS "http://127.0.0.1:3000/_next/static/chunks/$new_chunk" -o /tmp/register-pihak-live.js
docker cp /tmp/register-pihak-live.js "$container:$staging/register-pihak-live.js"
docker exec "$container" node "$staging/test-register-pihak.js" "$staging/register-pihak-live.js"

changed=0
echo "REGISTER_PIHAK_LIVE=1 BACKUP=$backup"

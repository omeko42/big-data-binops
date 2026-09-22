#!/usr/bin/env bash
set -euo pipefail

expected_payload='ce3e6191157163575fb7638d93517ea1590849ebbceb34339b2dc4c8c5560ee6'
actual_payload="$(sha256sum /tmp/frontend-kinerja-external-payload.tgz | awk '{print $1}')"
test "$actual_payload" = "$expected_payload"

docker cp /tmp/frontend-kinerja-external-payload.tgz bdb-web:/tmp/frontend-kinerja-external-payload.tgz
docker exec bdb-web sh -lc '
set -eu
root=/usr/src/app
backup=$root/.rollback/perma-tipiring-20260907
stage=/tmp/kinerja-external-stage
mkdir -p "$backup"
tar -czf "$backup/frontend-before-limpah-external.tgz" -C "$root" \
  .next/static/chunks/kinerja-perma-0647765591b2.js \
  .next/server/app/cms/report/kinerja-perkara
rm -rf "$stage"
mkdir -p "$stage"
tar -xzf /tmp/frontend-kinerja-external-payload.tgz -C "$stage"
cp "$stage/.next/static/chunks/kinerja-perma-external-a42edc88f706.js" "$root/.next/static/chunks/kinerja-perma-external-a42edc88f706.js"
cp "$stage/.next/static/chunks/kinerja-perma-external-a42edc88f706.js" "$root/.next/static/chunks/kinerja-perma-0647765591b2.js"
grep -rl "kinerja-perma-0647765591b2.js" "$root/.next/server/app" 2>/dev/null | while IFS= read -r file; do
  sed -i "s/kinerja-perma-0647765591b2.js/kinerja-perma-external-a42edc88f706.js/g" "$file"
done
node --check "$root/.next/static/chunks/kinerja-perma-external-a42edc88f706.js"
grep -q "limpah_eksternal" "$root/.next/static/chunks/kinerja-perma-external-a42edc88f706.js"
grep -q "LIMPAH" "$root/.next/static/chunks/kinerja-perma-external-a42edc88f706.js"
! grep -R "kinerja-perma-0647765591b2.js" "$root/.next/server/app/cms/report/kinerja-perkara"
'
docker restart bdb-web >/dev/null
docker commit bdb-web bdb-web:perma-external-20260907 >/dev/null
docker ps --filter name=bdb-web --format '{{.Names}} {{.Status}}'

#!/usr/bin/env bash
set -euo pipefail

expected_payload='42b8f652aec9011e0c3dcfb886d17b6f15a61c5ba6017733831934ca1928d8c5'
actual_payload="$(sha256sum /tmp/frontend-perma-payload.tgz | awk '{print $1}')"
test "$actual_payload" = "$expected_payload"

docker cp /tmp/frontend-perma-payload.tgz bdb-web:/tmp/frontend-perma-payload.tgz
docker exec bdb-web sh -lc '
set -eu
root=/usr/src/app
backup=$root/.rollback/perma-tipiring-20260907
stage=/tmp/perma-frontend-stage
mkdir -p "$backup"
tar -czf "$backup/frontend-before.tgz" -C "$root" \
  .next/static/chunks/dashboard-repair-d76b08a0fc43.js \
  .next/static/chunks/kinerja-prevmonth-a5c742c0b4ae.js \
  .next/static/chunks/lp-flow-upload-complete-b8b368e8a8b5.js \
  .next/static/chunks/laporan-filter-linked-50f10501998b.js \
  .next/server/app/cms/dashboard/main \
  .next/server/app/cms/report/kinerja-perkara \
  .next/server/app/cms/laporan-polisi

rm -rf "$stage"
mkdir -p "$stage"
tar -xzf /tmp/frontend-perma-payload.tgz -C "$stage"

cp "$stage/.next/static/chunks/dashboard-perma-318125d33290.js" "$root/.next/static/chunks/dashboard-perma-318125d33290.js"
cp "$stage/.next/static/chunks/kinerja-perma-0647765591b2.js" "$root/.next/static/chunks/kinerja-perma-0647765591b2.js"
cp "$stage/.next/static/chunks/lp-flow-perma-56d42847ec32.js" "$root/.next/static/chunks/lp-flow-perma-56d42847ec32.js"
cp "$stage/.next/static/chunks/laporan-filter-perma-a15e28ec2e77.js" "$root/.next/static/chunks/laporan-filter-perma-a15e28ec2e77.js"

# Selaraskan juga nama chunk yang lama untuk tab browser yang sudah terbuka.
cp "$stage/.next/static/chunks/dashboard-perma-318125d33290.js" "$root/.next/static/chunks/dashboard-repair-d76b08a0fc43.js"
cp "$stage/.next/static/chunks/kinerja-perma-0647765591b2.js" "$root/.next/static/chunks/kinerja-prevmonth-a5c742c0b4ae.js"
cp "$stage/.next/static/chunks/lp-flow-perma-56d42847ec32.js" "$root/.next/static/chunks/lp-flow-upload-complete-b8b368e8a8b5.js"
cp "$stage/.next/static/chunks/laporan-filter-perma-a15e28ec2e77.js" "$root/.next/static/chunks/laporan-filter-linked-50f10501998b.js"

replace_ref() {
  old="$1"
  new="$2"
  grep -rl "$old" "$root/.next/server/app" 2>/dev/null | while IFS= read -r file; do
    sed -i "s/$old/$new/g" "$file"
  done
}
replace_ref dashboard-repair-d76b08a0fc43.js dashboard-perma-318125d33290.js
replace_ref kinerja-prevmonth-a5c742c0b4ae.js kinerja-perma-0647765591b2.js
replace_ref lp-flow-upload-complete-b8b368e8a8b5.js lp-flow-perma-56d42847ec32.js
replace_ref laporan-filter-linked-50f10501998b.js laporan-filter-perma-a15e28ec2e77.js

node --check "$root/.next/static/chunks/dashboard-perma-318125d33290.js"
node --check "$root/.next/static/chunks/kinerja-perma-0647765591b2.js"
node --check "$root/.next/static/chunks/lp-flow-perma-56d42847ec32.js"
node --check "$root/.next/static/chunks/laporan-filter-perma-a15e28ec2e77.js"

! grep -R "PUTUSAN_TIPIRING" \
  "$root/.next/static/chunks/dashboard-perma-318125d33290.js" \
  "$root/.next/static/chunks/kinerja-perma-0647765591b2.js" \
  "$root/.next/static/chunks/lp-flow-perma-56d42847ec32.js" \
  "$root/.next/static/chunks/laporan-filter-perma-a15e28ec2e77.js"

! grep -R "dashboard-repair-d76b08a0fc43.js\|kinerja-prevmonth-a5c742c0b4ae.js\|lp-flow-upload-complete-b8b368e8a8b5.js\|laporan-filter-linked-50f10501998b.js" "$root/.next/server/app"
'

docker restart bdb-web >/dev/null
docker commit bdb-web bdb-web:perma-20260907 >/dev/null
docker ps --filter name=bdb-web --format '{{.Names}} {{.Status}}'

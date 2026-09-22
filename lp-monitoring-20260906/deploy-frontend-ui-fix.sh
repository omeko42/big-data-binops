#!/bin/sh
set -eu

APP=/usr/src/app
PAYLOAD=/tmp/lp-monitoring-frontend-ui-fix-payload-20260906
ROLLBACK=$APP/.rollback/lp-monitoring-20260906
BACKUP=$ROLLBACK/frontend-ui-fix.tgz
OLD_CHUNK=lp-monitoring-list-454ad68dd2b5.js
NEW_CHUNK=lp-monitoring-list-b209dbb3498a.js
SUCCESS=0

FILES="
.next/server/app/cms/laporan-polisi/page_client-reference-manifest.js
.next/server/app/cms/laporan-polisi.rsc
.next/server/app/cms/laporan-polisi.segments/cms/laporan-polisi/__PAGE__.segment.rsc
.next/server/app/cms/laporan-polisi.segments/_full.segment.rsc
.next/server/app/cms/laporan-polisi.html
"

rollback() {
    if [ -f "$BACKUP" ]; then tar xzf "$BACKUP" -C "$APP"; fi
    rm -f "$APP/.next/static/chunks/$NEW_CHUNK"
}

test ! -e "$BACKUP"
test -f "$PAYLOAD/.next/static/chunks/$NEW_CHUNK"
for file in $FILES; do
    test -f "$PAYLOAD/$file"
    grep -q "$OLD_CHUNK" "$APP/$file"
done
tar czf "$BACKUP" -C "$APP" $FILES
trap 'if [ "$SUCCESS" -ne 1 ]; then rollback; fi' EXIT

cp "$PAYLOAD/.next/static/chunks/$NEW_CHUNK" "$APP/.next/static/chunks/$NEW_CHUNK"
node --check "$APP/.next/static/chunks/$NEW_CHUNK"
for file in $FILES; do
    cp "$PAYLOAD/$file" "$APP/$file"
    grep -q "$NEW_CHUNK" "$APP/$file"
done

SUCCESS=1
echo frontend-ui-fix-installed

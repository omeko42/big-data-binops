#!/bin/sh
set -eu

APP=/usr/src/app
PAYLOAD=/tmp/lp-monitoring-frontend-prerender-payload-20260906
ROLLBACK=$APP/.rollback/lp-monitoring-20260906
BACKUP=$ROLLBACK/frontend-prerender.tgz
NEW_CHUNK=lp-monitoring-list-454ad68dd2b5.js
SUCCESS=0

FILES="
.next/server/app/cms/laporan-polisi.rsc
.next/server/app/cms/laporan-polisi.segments/cms/laporan-polisi/__PAGE__.segment.rsc
.next/server/app/cms/laporan-polisi.segments/_full.segment.rsc
.next/server/app/cms/laporan-polisi.html
"

rollback() {
    if [ -f "$BACKUP" ]; then
        tar xzf "$BACKUP" -C "$APP"
    fi
}

test ! -e "$BACKUP"
for file in $FILES; do
    test -f "$PAYLOAD/$file"
done
tar czf "$BACKUP" -C "$APP" $FILES
trap 'if [ "$SUCCESS" -ne 1 ]; then rollback; fi' EXIT

for file in $FILES; do
    cp "$PAYLOAD/$file" "$APP/$file"
    grep -q "$NEW_CHUNK" "$APP/$file"
done

SUCCESS=1
echo frontend-prerender-installed

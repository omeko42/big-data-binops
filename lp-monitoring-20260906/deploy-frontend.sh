#!/bin/sh
set -eu

APP=/usr/src/app
PAYLOAD=/tmp/lp-monitoring-frontend-payload-20260906
ROLLBACK=$APP/.rollback/lp-monitoring-20260906
LIST_NEW=lp-monitoring-list-454ad68dd2b5.js
DETAIL_NEW=lp-monitoring-detail-74f1e79b6e63.js
LIST_MANIFEST=.next/server/app/cms/laporan-polisi/page_client-reference-manifest.js
DETAIL_MANIFEST=.next/server/app/cms/laporan-polisi/[id]/page_client-reference-manifest.js
SUCCESS=0

rollback() {
    if [ -f "$ROLLBACK/frontend.tgz" ]; then
        tar xzf "$ROLLBACK/frontend.tgz" -C "$APP"
    fi
    rm -f "$APP/.next/static/chunks/$LIST_NEW" "$APP/.next/static/chunks/$DETAIL_NEW"
}

if [ "${1:-install}" = rollback ]; then
    rollback
    echo frontend-rollback-restored
    exit 0
fi

test -f "$PAYLOAD/.next/static/chunks/$LIST_NEW"
test -f "$PAYLOAD/.next/static/chunks/$DETAIL_NEW"
test -f "$PAYLOAD/$LIST_MANIFEST"
test -f "$PAYLOAD/$DETAIL_MANIFEST"
test ! -e "$ROLLBACK/frontend.tgz"
mkdir -p "$ROLLBACK"
tar czf "$ROLLBACK/frontend.tgz" -C "$APP" "$LIST_MANIFEST" "$DETAIL_MANIFEST"

trap 'if [ "$SUCCESS" -ne 1 ]; then rollback; fi' EXIT

cp "$PAYLOAD/.next/static/chunks/$LIST_NEW" "$APP/.next/static/chunks/$LIST_NEW"
cp "$PAYLOAD/.next/static/chunks/$DETAIL_NEW" "$APP/.next/static/chunks/$DETAIL_NEW"
cp "$PAYLOAD/$LIST_MANIFEST" "$APP/$LIST_MANIFEST"
cp "$PAYLOAD/$DETAIL_MANIFEST" "$APP/$DETAIL_MANIFEST"

node --check "$APP/.next/static/chunks/$LIST_NEW"
node --check "$APP/.next/static/chunks/$DETAIL_NEW"
grep -q "$LIST_NEW" "$APP/$LIST_MANIFEST"
grep -q "$DETAIL_NEW" "$APP/$DETAIL_MANIFEST"

SUCCESS=1
echo frontend-files-installed

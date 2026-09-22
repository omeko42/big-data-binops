#!/bin/sh
set -eu

APP=/usr/src/app
BUILD=/tmp/lp-monitoring-build2-20260906
ROLLBACK=$APP/.rollback/lp-monitoring-20260906
BACKUP=$ROLLBACK/backend-concurrency-fix.tgz
SRC=src/bdb/laporan-polisi/laporan-polisi.service.ts
DIST=dist/bdb/laporan-polisi/laporan-polisi.service.js
SUCCESS=0

rollback() {
    if [ -f "$BACKUP" ]; then tar xzf "$BACKUP" -C "$APP"; fi
}

test -f "$BUILD/$SRC"
test -f "$BUILD/$DIST"
test ! -e "$BACKUP"
tar czf "$BACKUP" -C "$APP" "$SRC" "$DIST"
trap 'if [ "$SUCCESS" -ne 1 ]; then rollback; fi' EXIT
cp "$BUILD/$SRC" "$APP/$SRC"
cp "$BUILD/$DIST" "$APP/$DIST"
node --check "$APP/$DIST"
SUCCESS=1
echo backend-concurrency-fix-installed

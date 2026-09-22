#!/bin/sh
set -eu

APP=/usr/src/app
BUILD=/tmp/lp-monitoring-build2-20260906
ROLLBACK=$APP/.rollback/lp-monitoring-20260906
SUCCESS=0

OLD_SRC="
src/bdb/bdb.module.ts
src/bdb/laporan-polisi/laporan-polisi.controller.ts
src/bdb/laporan-polisi/laporan-polisi.service.ts
src/bdb/lp-pelimpahan/lp-pelimpahan.controller.ts
src/bdb/lp-pelimpahan/lp-pelimpahan.service.ts
src/bdb/workflow/workflow.controller.ts
src/bdb/workflow/workflow.service.ts
src/bdb/audit/audit.service.ts
src/bdb/pihak-terlibat/pihak-terlibat.service.ts
src/bdb/barang-bukti/barang-bukti.controller.ts
src/bdb/barang-bukti/barang-bukti.service.ts
"
OLD_DIST="
dist/bdb/bdb.module.js
dist/bdb/laporan-polisi/laporan-polisi.controller.js
dist/bdb/laporan-polisi/laporan-polisi.service.js
dist/bdb/lp-pelimpahan/lp-pelimpahan.controller.js
dist/bdb/lp-pelimpahan/lp-pelimpahan.service.js
dist/bdb/workflow/workflow.controller.js
dist/bdb/workflow/workflow.service.js
dist/bdb/audit/audit.service.js
dist/bdb/pihak-terlibat/pihak-terlibat.service.js
dist/bdb/barang-bukti/barang-bukti.controller.js
dist/bdb/barang-bukti/barang-bukti.service.js
"

rollback() {
    if [ -f "$ROLLBACK/backend.tgz" ]; then
        tar xzf "$ROLLBACK/backend.tgz" -C "$APP"
    fi
    rm -f "$APP/src/bdb/common/lp-monitoring-access.service.ts" "$APP/dist/bdb/common/lp-monitoring-access.service.js"
}

if [ "${1:-install}" = rollback ]; then
    rollback
    echo rollback-restored
    exit 0
fi

test -d "$BUILD/src/bdb"
test -d "$BUILD/dist/bdb"
test ! -e "$ROLLBACK/backend.tgz"
mkdir -p "$ROLLBACK"
tar czf "$ROLLBACK/backend.tgz" -C "$APP" $OLD_SRC $OLD_DIST

trap 'if [ "$SUCCESS" -ne 1 ]; then rollback; fi' EXIT

for file in $OLD_SRC src/bdb/common/lp-monitoring-access.service.ts; do
    test -f "$BUILD/$file"
    cp "$BUILD/$file" "$APP/$file"
done
for file in $OLD_DIST dist/bdb/common/lp-monitoring-access.service.js; do
    test -f "$BUILD/$file"
    cp "$BUILD/$file" "$APP/$file"
    node --check "$APP/$file"
done

SUCCESS=1
echo backend-files-installed

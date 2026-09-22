#!/bin/sh
set -eu

APP=/usr/src/app
DETAIL_OLD="$APP/.next/static/chunks/lp-external-rollback-20260904.js"
DETAIL_NEW="$APP/.next/static/chunks/lp-external-history-20260904.js"
DETAIL_MANIFEST="$APP/.next/server/app/cms/laporan-polisi/[id]/page_client-reference-manifest.js"
K1="$APP/.next/server/app/cms/report/kinerja-perkara.segments/cms/report/kinerja-perkara/__PAGE__.segment.rsc"
K2="$APP/.next/server/app/cms/report/kinerja-perkara.segments/_full.segment.rsc"
K3="$APP/.next/server/app/cms/report/kinerja-perkara.html"
K4="$APP/.next/server/app/cms/report/kinerja-perkara.rsc"

node /tmp/patch-lp-history-ui.js "$DETAIL_OLD" "$DETAIL_NEW"
node --check "$DETAIL_NEW"

node - "$DETAIL_MANIFEST" "$DETAIL_MANIFEST.next" <<'NODE'
const fs = require('fs');
const [input, output] = process.argv.slice(2);
let source = fs.readFileSync(input, 'utf8');
const oldName = '/_next/static/chunks/lp-external-rollback-20260904.js';
const newName = '/_next/static/chunks/lp-external-history-20260904.js';
const count = source.split(oldName).length - 1;
if (count < 1 || source.includes(newName)) throw new Error(`Unexpected detail manifest state: old=${count}`);
fs.writeFileSync(output, source.split(oldName).join(newName));
console.log(JSON.stringify({ detailManifestPatched: true, references: count }));
NODE

node /tmp/patch-prerender-kinerja.js "$K1" "$K2" "$K3" "$K4"

mv "$DETAIL_MANIFEST.next" "$DETAIL_MANIFEST"
mv "$K1.next" "$K1"
mv "$K2.next" "$K2"
mv "$K3.next" "$K3"
mv "$K4.next" "$K4"

grep -q 'RIWAYAT — SUDAH DIKEMBALIKAN' "$DETAIL_NEW"
grep -q '/_next/static/chunks/lp-external-history-20260904.js' "$DETAIL_MANIFEST"
grep -q 'kinerja-external-20260904.js' "$K3"
if grep -q 'kinerja-v6-20260830.js' "$K3"; then exit 1; fi
echo UI_RESIDUALS_STAGED=1

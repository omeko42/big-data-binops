#!/bin/sh
set -eu

APP=/usr/src/app
OLD_CHUNK="$APP/.next/static/chunks/lp-flow-upload-complete-b8b368e8a8b5.js"
NEW_CHUNK="$APP/.next/static/chunks/lp-external-rollback-20260904.js"
MANIFEST="$APP/.next/server/app/cms/laporan-polisi/[id]/page_client-reference-manifest.js"
BACKUP=/tmp/external-rollback-ui-20260904

test -f "$OLD_CHUNK"
test -f "$MANIFEST"
mkdir -p "$BACKUP"
cp "$OLD_CHUNK" "$BACKUP/"
cp "$MANIFEST" "$BACKUP/"

if ! grep -q 'Kembalikan ke Satker Polri' "$NEW_CHUNK" 2>/dev/null; then
  node /tmp/patch-external-rollback-ui.js "$OLD_CHUNK" "$NEW_CHUNK"
fi
node --check "$NEW_CHUNK"

node - "$MANIFEST" "$MANIFEST.next" <<'NODE'
const fs = require('fs');
const [input, output] = process.argv.slice(2);
let source = fs.readFileSync(input, 'utf8');
const oldName = '/_next/static/chunks/lp-flow-upload-complete-b8b368e8a8b5.js';
const newName = '/_next/static/chunks/lp-external-rollback-20260904.js';
const count = source.split(oldName).length - 1;
if (count < 1 || source.includes(newName)) throw new Error(`Unexpected manifest state: old=${count}`);
source = source.split(oldName).join(newName);
fs.writeFileSync(output, source);
console.log(JSON.stringify({ manifestPatched: true, references: count }));
NODE

mv "$MANIFEST.next" "$MANIFEST"
node /tmp/test-external-rollback-ui.js "$NEW_CHUNK" "$MANIFEST"
echo EXTERNAL_ROLLBACK_UI_STAGED=1

#!/bin/sh
set -eu

container="bdb-web"
app="/usr/src/app"
old="dashboard-default-month-20260905.js"
new="dashboard-default-previous-month-20260905.js"
stamp="$(date +%Y%m%d-%H%M%S)"
backup="/home/clouduser/codex-backups/bdb-web/dashboard-previous-month-$stamp"

mkdir -p "$backup"
docker cp "$container:$app/.next/static/chunks/$old" "$backup/$old"
for rel in main.html main.rsc main.segments/cms/dashboard/main/__PAGE__.segment.rsc main.segments/_full.segment.rsc main/page_client-reference-manifest.js; do
  docker cp "$container:$app/.next/server/app/cms/dashboard/$rel" "$backup/$(printf '%s' "$rel" | tr '/' '_')"
done

docker cp "/tmp/$new" "$container:$app/.next/static/chunks/$new"
docker exec "$container" node --check "$app/.next/static/chunks/$new"
docker exec -e DASH_OLD="$old" -e DASH_NEW="$new" "$container" node -e '
const fs = require("fs");
const base = "/usr/src/app/.next/server/app/cms/dashboard";
const files = [`${base}/main.html`, `${base}/main.rsc`, `${base}/main.segments/cms/dashboard/main/__PAGE__.segment.rsc`, `${base}/main.segments/_full.segment.rsc`, `${base}/main/page_client-reference-manifest.js`];
for (const file of files) {
  const before = fs.readFileSync(file, "utf8");
  if (!before.includes(process.env.DASH_OLD)) throw new Error(`Old chunk missing in ${file}`);
  fs.writeFileSync(file, before.split(process.env.DASH_OLD).join(process.env.DASH_NEW));
}
console.log(JSON.stringify({ changed: files.length }));
'

docker exec "$container" node -e '
const fs = require("fs");
const source = fs.readFileSync("/usr/src/app/.next/static/chunks/dashboard-default-previous-month-20260905.js", "utf8");
const checks = {
  defaultCustom: source.includes("[Y,X]=(0,a.useState)(\"custom\")"),
  previousMonthBoundaries: source.includes("e.getMonth()-1,1") && source.includes("e.getMonth(),0"),
  noNewPreset: !source.includes("label:\"Bulan Lalu\""),
  existingChoicesPreserved: source.includes("{label:\"Bulan Ini\",value:\"bulan\"}") && source.includes("{label:\"Tahun Ini\",value:\"tahun\"}"),
  kinerjaMetricsPreserved: source.includes("z((i?.cc_aktual??0)+(i?.cc_tunggakan??0))")
};
for (const [name, ok] of Object.entries(checks)) if (!ok) throw new Error(`Failed: ${name}`);
console.log(JSON.stringify(checks));
'

if docker exec "$container" sh -lc "grep -Rq '$old' '$app/.next/server/app/cms/dashboard'"; then
  echo "Old Dashboard reference remains"
  exit 1
fi
count="$(docker exec "$container" sh -lc "grep -Rl '$new' '$app/.next/server/app/cms/dashboard'" | wc -l | tr -d ' ')"
[ "$count" -eq 5 ] || { echo "Expected 5 new references, got $count"; exit 1; }

echo "BACKUP=$backup"
echo "NEW_CHUNK=$new"

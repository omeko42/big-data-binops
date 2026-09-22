#!/bin/sh
set -eu

container="bdb-web"
app="/usr/src/app"
old="dashboard-data-responsive-20260904.js"
new="dashboard-kinerja-metrics-20260905.js"
stamp="$(date +%Y%m%d-%H%M%S)"
backup="/home/clouduser/codex-backups/bdb-web/dashboard-kinerja-metrics-$stamp"

mkdir -p "$backup"
docker cp "$container:$app/.next/static/chunks/$old" "$backup/$old"
for rel in \
  main.html \
  main.rsc \
  main.segments/cms/dashboard/main/__PAGE__.segment.rsc \
  main.segments/_full.segment.rsc \
  main/page_client-reference-manifest.js
do
  safe_name="$(printf '%s' "$rel" | tr '/' '_')"
  docker cp "$container:$app/.next/server/app/cms/dashboard/$rel" "$backup/$safe_name"
done

docker cp "/tmp/$new" "$container:$app/.next/static/chunks/$new"
docker exec "$container" node --check "$app/.next/static/chunks/$new"

docker exec -e DASH_OLD="$old" -e DASH_NEW="$new" "$container" node -e '
const fs = require("fs");
const base = "/usr/src/app/.next/server/app/cms/dashboard";
const files = [
  `${base}/main.html`,
  `${base}/main.rsc`,
  `${base}/main.segments/cms/dashboard/main/__PAGE__.segment.rsc`,
  `${base}/main.segments/_full.segment.rsc`,
  `${base}/main/page_client-reference-manifest.js`
];
for (const file of files) {
  const before = fs.readFileSync(file, "utf8");
  if (!before.includes(process.env.DASH_OLD)) throw new Error(`Old chunk missing in ${file}`);
  fs.writeFileSync(file, before.split(process.env.DASH_OLD).join(process.env.DASH_NEW));
}
console.log(JSON.stringify({ changed: files.length, files }));
'

docker exec "$container" node -e '
const fs = require("fs");
const file = "/usr/src/app/.next/static/chunks/dashboard-kinerja-metrics-20260905.js";
const source = fs.readFileSync(file, "utf8");
const checks = {
  ctUsesKinerja: source.includes("label:\"CT — Crime Total\",value:J?\"…\":z(i?.ct??0)"),
  ccUsesKinerja: source.includes("z((i?.cc_aktual??0)+(i?.cc_tunggakan??0))"),
  crUsesNewKinerjaFormula: source.includes("`${(i?.cr??0).toFixed(2)}%`"),
  noLegacyHeroMetrics: !source.includes("label:\"CT — Crime Total\",value:J?\"…\":z(l?.ct??0)") && !source.includes("label:\"CC — Crime Clearance\",value:J?\"…\":z(l?.cc??0)"),
  responsiveSorotanPreserved: !source.includes("gridTemplateColumns:\"repeat(3,minmax(0,1fr))\"")
};
for (const [name, ok] of Object.entries(checks)) if (!ok) throw new Error(`Failed: ${name}`);
console.log(JSON.stringify(checks));
'

old_refs="$(docker exec "$container" sh -lc "grep -Rl '$old' '$app/.next/server/app/cms/dashboard' 2>/dev/null || true")"
if [ -n "$old_refs" ]; then
  echo "Old Dashboard references remain: $old_refs"
  exit 1
fi

new_ref_count="$(docker exec "$container" sh -lc "grep -Rl '$new' '$app/.next/server/app/cms/dashboard' 2>/dev/null || true" | sed '/^$/d' | wc -l | tr -d ' ')"
if [ "$new_ref_count" -ne 5 ]; then
  echo "Expected 5 new references, got $new_ref_count"
  exit 1
fi

echo "BACKUP=$backup"
echo "NEW_CHUNK=$new"

#!/bin/sh
set -eu

container="bdb-web"
app="/usr/src/app"
old="dashboard-sorotan-max5-824e2575b681.js"
new="dashboard-data-responsive-20260904.js"
stamp="$(date +%Y%m%d-%H%M%S)"
backup="/home/clouduser/codex-backups/bdb-web/dashboard-data-responsive-$stamp"

mkdir -p "$backup"
docker cp "$container:$app/.next/static/chunks/$old" "$backup/$old"
docker cp "$container:$app/.next/server/app/cms/dashboard/main.html" "$backup/main.html"
docker cp "$container:$app/.next/server/app/cms/dashboard/main.rsc" "$backup/main.rsc"
docker cp "$container:$app/.next/server/app/cms/dashboard/main.segments/cms/dashboard/main/__PAGE__.segment.rsc" "$backup/__PAGE__.segment.rsc"
docker cp "$container:$app/.next/server/app/cms/dashboard/main.segments/_full.segment.rsc" "$backup/_full.segment.rsc"
docker cp "$container:$app/.next/server/app/cms/dashboard/main/page_client-reference-manifest.js" "$backup/page_client-reference-manifest.js"

docker cp "/tmp/$new" "$container:$app/.next/static/chunks/$new"
docker exec "$container" node --check "$app/.next/static/chunks/$new"

docker exec \
  -e DASH_OLD="$old" \
  -e DASH_NEW="$new" \
  "$container" node -e '
const fs = require("fs");
const base = "/usr/src/app/.next/server/app/cms/dashboard";
const files = [
  `${base}/main.html`,
  `${base}/main.rsc`,
  `${base}/main.segments/cms/dashboard/main/__PAGE__.segment.rsc`,
  `${base}/main.segments/_full.segment.rsc`,
  `${base}/main/page_client-reference-manifest.js`
];
let changed = 0;
for (const file of files) {
  const before = fs.readFileSync(file, "utf8");
  if (!before.includes(process.env.DASH_OLD)) throw new Error(`Old chunk missing in ${file}`);
  const after = before.split(process.env.DASH_OLD).join(process.env.DASH_NEW);
  fs.writeFileSync(file, after);
  changed += 1;
}
console.log(JSON.stringify({ changed, files }));
'

old_refs="$(docker exec "$container" sh -lc "grep -Rl '$old' '$app/.next/server/app/cms/dashboard' 2>/dev/null || true")"
if [ -n "$old_refs" ]; then
  echo "Old Dashboard references remain:"
  echo "$old_refs"
  exit 1
fi

new_refs="$(docker exec "$container" sh -lc "grep -Rl '$new' '$app/.next/server/app/cms/dashboard' 2>/dev/null || true")"
new_ref_count="$(printf '%s\n' "$new_refs" | sed '/^$/d' | wc -l | tr -d ' ')"
if [ "$new_ref_count" -ne 5 ]; then
  echo "Expected 5 new Dashboard references, got $new_ref_count"
  echo "$new_refs"
  exit 1
fi

docker exec "$container" node -e '
const fs = require("fs");
const file = "/usr/src/app/.next/static/chunks/dashboard-data-responsive-20260904.js";
const source = fs.readFileSync(file, "utf8");
const marker = "e.isSuperadmin||e.isAdminBinops?\"national\":\"scoped\"";
const calls = source.split(marker).length - 1;
if (calls !== 3) throw new Error(`Expected 3 role-scoped calls, got ${calls}`);
if (source.includes("gridTemplateColumns:\"repeat(3,minmax(0,1fr))\"")) throw new Error("Forced Sorotan grid remains");
if (!source.includes(".slice(0,5)")) throw new Error("Sorotan max-five cap missing");
console.log(JSON.stringify({ roleScopedCalls: calls, responsiveSorotan: true, maxFivePreserved: true }));
'

echo "BACKUP=$backup"
echo "NEW_CHUNK=$new"

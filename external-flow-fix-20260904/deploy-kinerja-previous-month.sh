#!/bin/sh
set -eu

container="bdb-web"
app="/usr/src/app"
old="kinerja-external-20260904.js"
new="kinerja-default-previous-month-20260906.js"
stamp="$(date +%Y%m%d-%H%M%S)"
backup="/home/clouduser/codex-backups/bdb-web/kinerja-previous-month-$stamp"

mkdir -p "$backup"
docker cp "$container:$app/.next/static/chunks/$old" "$backup/$old"
for rel in kinerja-perkara.html kinerja-perkara.rsc kinerja-perkara.segments/cms/report/kinerja-perkara/__PAGE__.segment.rsc kinerja-perkara.segments/_full.segment.rsc kinerja-perkara/page_client-reference-manifest.js; do
  docker cp "$container:$app/.next/server/app/cms/report/$rel" "$backup/$(printf '%s' "$rel" | tr '/' '_')"
done

docker cp "/tmp/$new" "$container:$app/.next/static/chunks/$new"
docker exec "$container" node --check "$app/.next/static/chunks/$new"
docker exec -e KINERJA_OLD="$old" -e KINERJA_NEW="$new" "$container" node -e '
const fs = require("fs");
const base = "/usr/src/app/.next/server/app/cms/report";
const files = [
  `${base}/kinerja-perkara.html`,
  `${base}/kinerja-perkara.rsc`,
  `${base}/kinerja-perkara.segments/cms/report/kinerja-perkara/__PAGE__.segment.rsc`,
  `${base}/kinerja-perkara.segments/_full.segment.rsc`,
  `${base}/kinerja-perkara/page_client-reference-manifest.js`
];
for (const file of files) {
  const before = fs.readFileSync(file, "utf8");
  if (before.includes(process.env.KINERJA_OLD)) {
    fs.writeFileSync(file, before.split(process.env.KINERJA_OLD).join(process.env.KINERJA_NEW));
  } else if (!before.includes(process.env.KINERJA_NEW)) {
    throw new Error(`Neither old nor new chunk found in ${file}`);
  }
}
console.log(JSON.stringify({ changed: files.length }));
'

docker exec "$container" node -e '
const fs = require("fs");
const source = fs.readFileSync("/usr/src/app/.next/static/chunks/kinerja-default-previous-month-20260906.js", "utf8");
const checks = {
  previousMonthStart: source.includes("e.getMonth()-1,1"),
  previousMonthEnd: source.includes("e.getMonth(),0"),
  noYearToDateDefault: !source.includes("new Date((e=new Date).getFullYear(),0,1)"),
  appliedRangeUsesState: source.includes("from:el,to:eo"),
  externalColumnPreserved: source.includes("limpah_eksternal"),
  nationalScopePreserved: source.includes("kCanRefresh?\"national\":\"scoped\""),
  newCrFormulaPreserved: source.includes("CR Baru = (CC Aktual + CC Tunggakan) / (CT + CC Tunggakan) × 100%")
};
for (const [name, ok] of Object.entries(checks)) if (!ok) throw new Error(`Failed: ${name}`);
console.log(JSON.stringify(checks));
'

if docker exec "$container" sh -lc "grep -Rq '$old' '$app/.next/server/app/cms/report/kinerja-perkara'*"; then
  echo "Old Kinerja reference remains"
  exit 1
fi
count="$(docker exec "$container" sh -lc "grep -Rl '$new' '$app/.next/server/app/cms/report/kinerja-perkara'*" | wc -l | tr -d ' ')"
[ "$count" -eq 5 ] || { echo "Expected 5 new references, got $count"; exit 1; }

echo "BACKUP=$backup"
echo "NEW_CHUNK=$new"

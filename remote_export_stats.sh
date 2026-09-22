#!/usr/bin/env bash
set -euo pipefail

dump=/home/clouduser/full_dump.sql
tables=(tm_org tm_org_level cm_polda cm_polres cm_polsek cm_unit)

for table in "${tables[@]}"; do
  pattern="^INSERT INTO \`${table}\`"
  statements=$(grep -ac "$pattern" "$dump" || true)
  bytes=$(grep -a "$pattern" "$dump" | wc -c)
  printf '%s\t%s\t%s\n' "$table" "$statements" "$bytes"
done

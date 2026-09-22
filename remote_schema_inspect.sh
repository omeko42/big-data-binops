#!/usr/bin/env bash
set -euo pipefail

dump=/home/clouduser/full_dump.sql
tables=(tm_org tm_org_level cm_polda cm_polres cm_polsek cm_unit)

for table in "${tables[@]}"; do
  echo "=== ${table} ==="
  awk -v target="CREATE TABLE \`${table}\`" '
    index($0, target) == 1 { printing = 1 }
    printing { print }
    printing && /^\) ENGINE=/ { exit }
  ' "$dump"
done

#!/usr/bin/env bash
set -euo pipefail

dump=/home/clouduser/full_dump.sql

awk '
  /^USE `bareskrim`;/ { selected_db = 1; next }
  /^USE `/ { selected_db = 0; copying = 0; next }
  selected_db && (/^INSERT INTO `tm_org` / || /^INSERT INTO `tm_org_level` /) { copying = 1 }
  copying { print }
  copying && /;[[:space:]]*$/ { copying = 0 }
' "$dump"

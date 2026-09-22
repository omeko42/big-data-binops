#!/usr/bin/env bash
set -euo pipefail

dump=/home/clouduser/full_dump.sql

awk '
  /^USE `bareskrim`;/ { selected_db = 1; next }
  /^USE `/ { selected_db = 0; table = ""; next }
  selected_db && /^INSERT INTO `/ {
    line = $0
    sub(/^INSERT INTO `/, "", line)
    sub(/`.*/, "", line)
    table = line
  }
  selected_db && index($0, "\04706-0") > 0 { counts[table]++ }
  END {
    for (name in counts) {
      printf "%s\t%d\n", name, counts[name]
    }
  }
' "$dump" | sort

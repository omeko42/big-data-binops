#!/usr/bin/env bash
set -euo pipefail

sudo mariadb --batch --raw --skip-column-names <<'SQL'
START TRANSACTION READ ONLY;
SELECT 'TABLE', table_schema, table_name, COALESCE(table_rows,0)
FROM information_schema.tables
WHERE table_schema IN ('bareskrim','bareskrim_backup')
  AND (table_name REGEXP 'satker|org|puskarda|dors')
ORDER BY table_schema, table_name;
SELECT 'COLUMN', table_schema, table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema IN ('bareskrim','bareskrim_backup')
  AND (
    table_name REGEXP 'satker|org|puskarda|dors'
    OR column_name REGEXP 'puskarda|dors|keanggotaan|fungsi|alamat|provinsi|kabupaten|kecamatan|desa|kode_pos|longitude|latitude|penduduk|parent|induk|urutan|rekap'
  )
ORDER BY table_schema, table_name, ordinal_position;
COMMIT;
SQL

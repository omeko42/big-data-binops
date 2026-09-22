#!/usr/bin/env bash
set -euo pipefail

sudo -v

echo '=== MARIADB SCHEMAS ==='
sudo -n mariadb --batch --raw --skip-column-names <<'SQL'
START TRANSACTION READ ONLY;
SELECT table_schema, COUNT(*), COALESCE(SUM(table_rows),0)
FROM information_schema.tables
WHERE table_schema NOT IN ('information_schema','mysql','performance_schema','sys')
GROUP BY table_schema
ORDER BY table_schema;
SELECT 'TABLE', table_schema, table_name, COALESCE(table_rows,0)
FROM information_schema.tables
WHERE table_schema NOT IN ('information_schema','mysql','performance_schema','sys')
  AND (table_rows BETWEEN 12000 AND 16000 OR table_name REGEXP 'satker|struktur|puskarda|dors|master')
ORDER BY table_schema, table_name;
SELECT 'COLUMN', table_schema, table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema NOT IN ('information_schema','mysql','performance_schema','sys')
  AND column_name REGEXP 'puskarda|dors|satker|membership|member|keanggotaan|fungsi|function|polri|reserse|internal|external|alamat|address|provinsi|province|kabupaten|kota|kecamatan|desa|kelurahan|kode_pos|postal|longitude|latitude|penduduk|population|parent|induk|urutan|display|rekap|active'
ORDER BY table_schema, table_name, ordinal_position;
COMMIT;
SQL

echo '=== POSTGRES DATABASES ==='
mapfile -t databases < <(sudo -n -u postgres psql -X -Atqc "SELECT datname FROM pg_database WHERE datallowconn AND NOT datistemplate ORDER BY datname")
printf '%s\n' "${databases[@]}"

for database in "${databases[@]}"; do
  echo "=== POSTGRES DB: ${database} ==="
  sudo -n -u postgres psql -X -AtF $'\t' -d "$database" <<'SQL'
SET default_transaction_read_only = on;
SELECT 'TABLE', table_schema, table_name,
       COALESCE((xpath('/row/c/text()', query_to_xml(format('SELECT count(*) AS c FROM %I.%I', table_schema, table_name), false, true, '')))[1]::text::bigint,0)
FROM information_schema.tables
WHERE table_type='BASE TABLE'
  AND table_schema NOT IN ('pg_catalog','information_schema')
  AND table_name ~* 'satker|struktur|puskarda|dors|master'
ORDER BY table_schema, table_name;
SELECT 'COLUMN', table_schema, table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema NOT IN ('pg_catalog','information_schema')
  AND column_name ~* 'puskarda|dors|satker|membership|member|keanggotaan|fungsi|function|polri|reserse|internal|external|alamat|address|provinsi|province|kabupaten|kota|kecamatan|desa|kelurahan|kode_pos|postal|longitude|latitude|penduduk|population|parent|induk|urutan|display|rekap|active'
ORDER BY table_schema, table_name, ordinal_position;
SQL
done

#!/usr/bin/env bash
set -euo pipefail

sudo -v

echo '__BDB_SATKER_CSV_BEGIN__'
sudo -n -u postgres psql -X -q -v ON_ERROR_STOP=1 -d big_data_binops <<'SQL'
SET default_transaction_read_only = on;
\pset footer off
\copy (SELECT * FROM public.bdb_satker) TO STDOUT WITH (FORMAT CSV, HEADER TRUE)
SQL
echo '__BDB_SATKER_CSV_END__'

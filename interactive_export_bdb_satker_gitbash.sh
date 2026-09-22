#!/usr/bin/env bash
set -uo pipefail

workspace='/d/Prototype CAS/EDIT MASTER MASAL'
raw_output="$workspace/bdb_satker_export_raw.log"
done_file="$workspace/bdb_satker_export.done"
plink='/d/Putty/plink.exe'
host_target='clouduser@10.200.210.236'

: > "$raw_output"

printf '\nMasukkan password sudo pada prompt server. Input tidak akan terlihat saat diketik.\n'
printf 'Ekspor ini hanya menjalankan SELECT * dari big_data_binops.public.bdb_satker.\n'
printf 'Seluruh output disalin ke file lokal; data server tidak diubah.\n\n'

"$plink" -t -share -ssh "$host_target" -m "$workspace/remote_export_bdb_satker_sudo.sh" | tee "$raw_output"
exit_code=${PIPESTATUS[0]}

printf 'EXIT_CODE=%s\n' "$exit_code" > "$done_file"
printf '\nSelesai dengan exit code %s.\n' "$exit_code"

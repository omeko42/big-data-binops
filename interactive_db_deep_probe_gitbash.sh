#!/usr/bin/env bash
set -uo pipefail

workspace='/d/Prototype CAS/EDIT MASTER MASAL'
output="$workspace/puskarda_db_deep_probe.tsv"
done_file="$workspace/puskarda_db_deep_probe.done"
plink='/d/Putty/plink.exe'
host_target='clouduser@10.200.210.236'

: > "$output"

printf '\nMasukkan password sudo pada prompt server. Input tidak akan terlihat saat diketik.\n'
printf 'Probe ini hanya membaca katalog MariaDB/PostgreSQL dan menghitung tabel kandidat.\n\n'

"$plink" -t -share -ssh "$host_target" -m "$workspace/remote_db_deep_probe_sudo.sh" | tee "$output"
exit_code=${PIPESTATUS[0]}

printf 'EXIT_CODE=%s\n' "$exit_code" > "$done_file"
printf '\nSelesai dengan exit code %s.\n' "$exit_code"

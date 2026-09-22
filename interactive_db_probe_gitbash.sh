#!/usr/bin/env bash
set -uo pipefail

workspace='/d/Prototype CAS/EDIT MASTER MASAL'
output="$workspace/puskarda_db_probe_git.tsv"
done_file="$workspace/puskarda_db_probe_git.done"
plink='/d/Putty/plink.exe'
host_target='clouduser@10.200.210.236'

: > "$output"
: > "$done_file.running"

printf '\nMasukkan password sudo pada prompt server. Input tidak akan terlihat saat diketik.\n'
printf 'Kueri ini hanya membaca metadata database (SELECT).\n\n'

"$plink" -t -share -ssh "$host_target" -m "$workspace/remote_db_probe_sudo.sh" | tee "$output"
exit_code=${PIPESTATUS[0]}

printf 'EXIT_CODE=%s\n' "$exit_code" > "$done_file"
printf '\nSelesai dengan exit code %s. Jendela boleh ditutup.\n' "$exit_code"
read -r -p 'Tekan Enter untuk menutup'

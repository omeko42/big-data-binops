$ErrorActionPreference = 'Stop'

$workspace = 'D:\Prototype CAS\EDIT MASTER MASAL'
$output = Join-Path $workspace 'puskarda_db_probe.tsv'
$done = Join-Path $workspace 'puskarda_db_probe.done'
$plink = 'D:\Putty\plink.exe'
$hostTarget = 'clouduser@10.200.210.236'
$remoteScript = Join-Path $workspace 'remote_db_probe_sudo.sh'

Remove-Item -LiteralPath $output -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath $done -Force -ErrorAction SilentlyContinue

Write-Host ''
Write-Host 'Masukkan password sudo pada prompt server. Input tidak akan terlihat saat diketik.' -ForegroundColor Yellow
Write-Host 'Kueri ini hanya membaca metadata database (SELECT).' -ForegroundColor Cyan
Write-Host ''

& $plink -t -share -ssh $hostTarget -m $remoteScript | Tee-Object -FilePath $output
$exitCode = $LASTEXITCODE

"EXIT_CODE=$exitCode" | Set-Content -LiteralPath $done -Encoding ascii
Write-Host ''
Write-Host "Selesai dengan exit code $exitCode. Jendela boleh ditutup." -ForegroundColor Green
Read-Host 'Tekan Enter untuk menutup'

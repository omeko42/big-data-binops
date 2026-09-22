$ErrorActionPreference = 'Stop'

$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$plinkPath = 'D:\Putty\plink.exe'
$outputFile = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\inspect_dors_jobs.output.txt'
$errorFile = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\inspect_dors_jobs.error.log'

$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
  if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
    $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
  }
}

$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_DB_HOST']
$remoteScript = @'
echo '=== HOST/TIME ==='
hostname
date -Is
echo '=== MATCHING PROCESSES ==='
ps -eo user:18,pid,ppid,lstart,etime,args --sort=lstart | grep -Ei 'dors|sync|worker|queue|bull|agenda|laporan|cas|node|python' | grep -Ev 'grep -E|inspect_dors_jobs' || true
echo '=== MATCHING RUNNING SERVICES ==='
systemctl list-units --type=service --state=running --no-pager --no-legend | grep -Ei 'dors|sync|worker|queue|laporan|cas|node|python' || true
echo '=== MATCHING TIMERS ==='
systemctl list-timers --all --no-pager --no-legend | grep -Ei 'dors|sync|worker|queue|laporan|cas' || true
echo '=== ROOT CRONTAB ==='
crontab -l 2>/dev/null || true
echo '=== CRON FILE MATCHES ==='
grep -RniE 'dors|sync|worker|laporan|cas' /etc/cron.d /etc/crontab 2>/dev/null || true
echo '=== DOCKER CONTAINERS ==='
if command -v docker >/dev/null 2>&1; then docker ps --no-trunc --format '{{.ID}}|{{.Names}}|{{.Image}}|{{.Status}}|{{.Command}}'; fi
echo '=== PODMAN CONTAINERS ==='
if command -v podman >/dev/null 2>&1; then podman ps --no-trunc --format '{{.ID}}|{{.Names}}|{{.Image}}|{{.Status}}|{{.Command}}'; fi
'@
$remoteScriptBase64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($remoteScript))
$remoteCommand = 'sudo -S -p "" bash -lc "echo ' + $remoteScriptBase64 + ' | base64 -d | bash"'

$psi = [System.Diagnostics.ProcessStartInfo]::new()
$psi.FileName = $plinkPath
$psi.UseShellExecute = $false
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.ArgumentList.Add('-batch')
$psi.ArgumentList.Add('-ssh')
$psi.ArgumentList.Add('-pw')
$psi.ArgumentList.Add($config['CAS_SSH_PASSWORD'])
$psi.ArgumentList.Add($target)
$psi.ArgumentList.Add($remoteCommand)

$process = [System.Diagnostics.Process]::new()
$process.StartInfo = $psi
$null = $process.Start()
$process.StandardInput.WriteLine($config['CAS_SUDO_PASSWORD'])
$process.StandardInput.Close()
$stdout = $process.StandardOutput.ReadToEnd()
$stderr = $process.StandardError.ReadToEnd()
$process.WaitForExit()

[System.IO.File]::WriteAllText($outputFile,$stdout,[System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllText($errorFile,$stderr,[System.Text.UTF8Encoding]::new($false))
if ($process.ExitCode -ne 0) { throw "Audit remote gagal (exit $($process.ExitCode)). Periksa $errorFile" }
Write-Output $stdout

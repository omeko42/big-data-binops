$ErrorActionPreference = 'Stop'

$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$plinkPath = 'D:\Putty\plink.exe'
$outputPath = 'D:\Prototype CAS\EDIT MASTER MASAL\regional-jajaran-hotfix-20260908\03_fe_register_satker_inspect.output.txt'
$errorPath = 'D:\Prototype CAS\EDIT MASTER MASAL\regional-jajaran-hotfix-20260908\03_fe_register_satker_inspect.error.log'

$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
  if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
    $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
  }
}

$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_FE_HOST']
$remoteScript = @'
set -eu
container=bdb-web
workdir=/usr/src/app
manifest=.next/server/app/cms/laporan/rekap-pihak-terlibat/page_client-reference-manifest.js
chunk=.next/static/chunks/register-pihak-v5-6478da3b8c2c.js
sudo -S -p "" docker exec "$container" sh -lc "cd '$workdir' && printf '%s\n' '=== STARTED AT ===' && cat /proc/1/stat >/dev/null && printf '%s\n' '=== MANIFEST SHA ===' && sha256sum '$manifest' && printf '%s\n' '=== ACTIVE CHUNK REFERENCE COUNT ===' && grep -Foc 'register-pihak-v5-6478da3b8c2c.js' '$manifest' && printf '%s\n' '=== CHUNK SHA ===' && sha256sum '$chunk' && printf '%s\n' '=== EXACT RENDERER MATCH COUNT ===' && grep -Foc '[e.unit_nama,e.satker_nama]' '$chunk' && printf '%s\n' '=== EXACT RENDERER SNIPPET ===' && node -e \"const fs=require('fs'),p='$chunk',s=fs.readFileSync(p,'utf8'),m='[e.unit_nama,e.satker_nama]',i=s.indexOf(m); console.log(s.slice(Math.max(0,i-300),i+500));\""
'@

$psi = [Diagnostics.ProcessStartInfo]::new()
$psi.FileName = $plinkPath
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
foreach ($arg in @('-batch','-ssh','-pw',$config['CAS_SSH_PASSWORD'],$target,$remoteScript)) {
  $psi.ArgumentList.Add($arg)
}

$process = [Diagnostics.Process]::new()
$process.StartInfo = $psi
$null = $process.Start()
$process.StandardInput.WriteLine($config['CAS_SUDO_PASSWORD'])
$process.StandardInput.Close()
$stdoutTask = $process.StandardOutput.ReadToEndAsync()
$stderrTask = $process.StandardError.ReadToEndAsync()
$process.WaitForExit()
$stdout = $stdoutTask.GetAwaiter().GetResult()
$stderr = $stderrTask.GetAwaiter().GetResult()
[IO.File]::WriteAllText($outputPath,$stdout,[Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText($errorPath,$stderr,[Text.UTF8Encoding]::new($false))
if ($process.ExitCode -ne 0) { throw "FE inspect failed ($($process.ExitCode)): $stderr" }
Write-Output $stdout

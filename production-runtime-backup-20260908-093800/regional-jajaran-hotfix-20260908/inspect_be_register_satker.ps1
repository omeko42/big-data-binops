$ErrorActionPreference = 'Stop'

$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$plinkPath = 'D:\Putty\plink.exe'
$hostKey = 'ssh-ed25519 255 SHA256:zAYHmppgblxgqRQp+jYN9Gs3sNIt2LQ91UJO5I1J2WI'
$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
  if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
    $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
  }
}

$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_BE_HOST']
$remote = 'IFS= read -r cas_sudo; printf "%s\n" "$cas_sudo" | sudo -S -p "" docker exec bdb-api sh -lc ''cd /usr/src/app && printf "%s\n" "=== SERVICE SHA ===" && sha256sum dist/bdb/pihak-terlibat/pihak-terlibat.service.js && printf "%s\n" "=== FIELD MATCH COUNT ===" && grep -Foc unit_satker_nama dist/bdb/pihak-terlibat/pihak-terlibat.service.js && printf "%s\n" "=== FIELD MATCHES ===" && grep -Fn unit_satker_nama dist/bdb/pihak-terlibat/pihak-terlibat.service.js | head -20'''

$psi = [Diagnostics.ProcessStartInfo]::new()
$psi.FileName = $plinkPath
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
foreach ($arg in @('-batch','-ssh','-hostkey',$hostKey,'-pw',$config['CAS_SSH_PASSWORD'],$target,$remote)) {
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
[IO.File]::WriteAllText('D:\Prototype CAS\EDIT MASTER MASAL\regional-jajaran-hotfix-20260908\04_be_register_satker_inspect.output.txt',$stdout,[Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText('D:\Prototype CAS\EDIT MASTER MASAL\regional-jajaran-hotfix-20260908\04_be_register_satker_inspect.error.log',$stderr,[Text.UTF8Encoding]::new($false))
if ($process.ExitCode -ne 0) { throw "BE inspect failed ($($process.ExitCode)): $stderr" }
Write-Output $stdout

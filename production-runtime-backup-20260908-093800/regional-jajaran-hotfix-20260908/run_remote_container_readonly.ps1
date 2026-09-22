param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('FE','BE')]
  [string]$HostRole,
  [Parameter(Mandatory = $true)]
  [string]$Command,
  [Parameter(Mandatory = $true)]
  [string]$OutputFile
)

$ErrorActionPreference = 'Stop'
$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$plinkPath = 'D:\Putty\plink.exe'
$hostKeys = @{
  FE = 'ssh-ed25519 255 SHA256:EhFJ6wZFiZJkJ7xKC3+WjqIC8T82VfFrmW8JlOhn/og'
  BE = 'ssh-ed25519 255 SHA256:zAYHmppgblxgqRQp+jYN9Gs3sNIt2LQ91UJO5I1J2WI'
}
$containers = @{ FE = 'bdb-web'; BE = 'bdb-api' }
$hostConfigKeys = @{ FE = 'CAS_FE_HOST'; BE = 'CAS_BE_HOST' }

$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
  if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
    $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
  }
}

$target = $config['CAS_SSH_USER'] + '@' + $config[$hostConfigKeys[$HostRole]]
$payload = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($Command))
$remote = 'IFS= read -r cas_sudo; IFS= read -r cas_payload; printf "%s\n" "$cas_sudo" | sudo -S -p "" docker exec ' + $containers[$HostRole] + ' sh -lc "$(printf "%s" "$cas_payload" | base64 -d)"'

$psi = [Diagnostics.ProcessStartInfo]::new()
$psi.FileName = $plinkPath
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
foreach ($arg in @('-batch','-ssh','-hostkey',$hostKeys[$HostRole],'-pw',$config['CAS_SSH_PASSWORD'],$target,$remote)) {
  $psi.ArgumentList.Add($arg)
}

$process = [Diagnostics.Process]::new()
$process.StartInfo = $psi
$null = $process.Start()
$process.StandardInput.WriteLine($config['CAS_SUDO_PASSWORD'])
$process.StandardInput.WriteLine($payload)
$process.StandardInput.Close()
$stdoutTask = $process.StandardOutput.ReadToEndAsync()
$stderrTask = $process.StandardError.ReadToEndAsync()
$process.WaitForExit()
$stdout = $stdoutTask.GetAwaiter().GetResult()
$stderr = $stderrTask.GetAwaiter().GetResult()
[IO.File]::WriteAllText($OutputFile,$stdout,[Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText(($OutputFile + '.error.log'),$stderr,[Text.UTF8Encoding]::new($false))
if ($process.ExitCode -ne 0) { throw "Remote inspect failed ($($process.ExitCode)): $stderr" }
Write-Output $stdout

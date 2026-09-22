param(
  [Parameter(Mandatory=$true)]
  [string]$SqlFile,
  [ValidateSet('ReadOnly','Write')]
  [string]$Mode = 'ReadOnly',
  [string]$OutputFile = ''
)

$ErrorActionPreference = 'Stop'
$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$plinkPath = 'D:\Putty\plink.exe'

if (-not (Test-Path -LiteralPath $SqlFile)) { throw "SQL file tidak ditemukan: $SqlFile" }
if ([string]::IsNullOrWhiteSpace($OutputFile)) {
  $OutputFile = [System.IO.Path]::ChangeExtension($SqlFile,'.output.txt')
}
$errorFile = [System.IO.Path]::ChangeExtension($OutputFile,'.error.log')

$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
  if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
    $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
  }
}

$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_DB_HOST']
$sql = Get-Content -LiteralPath $SqlFile -Raw
$pgOptions = if ($Mode -eq 'ReadOnly') {
  '-c default_transaction_read_only=on -c statement_timeout=180000'
} else {
  '-c statement_timeout=180000'
}
$remoteCommand = 'sudo -S -p "" -u postgres env PGOPTIONS="' + $pgOptions + '" psql -X -v ON_ERROR_STOP=1 -P pager=off -d big_data_binops'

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
$process.StandardInput.WriteLine($sql)
$process.StandardInput.Close()
$stdout = $process.StandardOutput.ReadToEnd()
$stderr = $process.StandardError.ReadToEnd()
$process.WaitForExit()

[System.IO.File]::WriteAllText($OutputFile,$stdout,[System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllText($errorFile,$stderr,[System.Text.UTF8Encoding]::new($false))
if ($process.ExitCode -ne 0) {
  throw "SQL gagal (mode $Mode, exit $($process.ExitCode)). Periksa $errorFile"
}

Write-Output $stdout

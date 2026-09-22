param(
    [Parameter(Mandatory = $true)]
    [string]$SqlFile,
    [switch]$ReadOnly
)

$ErrorActionPreference = 'Stop'
$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$plinkPath = 'D:\Putty\plink.exe'
$config = @{}

Get-Content -LiteralPath $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
        $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
    }
}

foreach ($key in @('CAS_SSH_USER','CAS_DB_HOST','CAS_SSH_PASSWORD','CAS_SUDO_PASSWORD')) {
    if (-not $config.ContainsKey($key) -or [string]::IsNullOrWhiteSpace($config[$key])) {
        throw "Konfigurasi $key tidak ditemukan."
    }
}

$sql = Get-Content -LiteralPath (Resolve-Path -LiteralPath $SqlFile).Path -Raw
$sqlBase64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($sql))
$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_DB_HOST']
$pgOptions = if ($ReadOnly) {
    "-c default_transaction_read_only=on -c statement_timeout=120000"
} else {
    "-c statement_timeout=300000"
}
$remoteCommand = "sudo -S -p '' -u postgres bash -c `"echo '$sqlBase64' | base64 -d | env PGOPTIONS='$pgOptions' psql -X -v ON_ERROR_STOP=1 -d big_data_binops`""

$psi = [System.Diagnostics.ProcessStartInfo]::new()
$psi.FileName = $plinkPath
$psi.UseShellExecute = $false
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
@('-batch','-ssh','-pw',$config['CAS_SSH_PASSWORD'],$target,$remoteCommand) |
    ForEach-Object { $psi.ArgumentList.Add($_) }

$process = [System.Diagnostics.Process]::new()
$process.StartInfo = $psi
$null = $process.Start()
$process.StandardInput.WriteLine($config['CAS_SUDO_PASSWORD'])
$process.StandardInput.Close()
$stdout = $process.StandardOutput.ReadToEnd()
$stderr = $process.StandardError.ReadToEnd()
$process.WaitForExit()

if ($stdout) { Write-Output $stdout }
if ($process.ExitCode -ne 0) {
    throw "Eksekusi database gagal (exit $($process.ExitCode)): $stderr"
}
if ($stderr) { Write-Warning $stderr }


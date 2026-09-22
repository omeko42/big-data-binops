param(
    [Parameter(Mandatory=$true)]
    [ValidateSet('DryRun','Apply','Postflight')]
    [string]$Mode
)

$ErrorActionPreference = 'Stop'

$base = 'D:\Prototype CAS\EDIT MASTER MASAL\urc-3c-tagging-20260829'
$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$plinkPath = 'D:\Putty\plink.exe'
$sqlName = switch ($Mode) {
    'DryRun' { '02_dry_run.sql' }
    'Apply' { '03_apply.sql' }
    'Postflight' { '04_postflight.sql' }
}
$sqlPath = Join-Path $base $sqlName
$outputPath = Join-Path $base ($Mode.ToLowerInvariant() + '_output.txt')
$errorPath = Join-Path $base ($Mode.ToLowerInvariant() + '_error.log')

$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
        $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
    }
}

$sql = Get-Content -LiteralPath $sqlPath -Raw
if ($Mode -in @('DryRun','Apply')) {
    $include = Get-Content -LiteralPath (Join-Path $base '00_candidates.inc.sql') -Raw
    $sql = $sql.Replace('\ir 00_candidates.inc.sql', $include)
}
$sql = ($sql -split "`r?`n" | Where-Object { $_ -notmatch '^\s*\\(set|pset|timing|echo)\b' }) -join "`n"
$escapedSql = $sql.Replace('"', '\"').Replace('$', '\$').Replace("`r", ' ').Replace("`n", ' ')

$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_DB_HOST']
$pgOptions = if ($Mode -eq 'Postflight') {
    '-c default_transaction_read_only=on -c statement_timeout=180000'
} else {
    '-c statement_timeout=180000'
}
$remoteCommand = 'sudo -S -p "" -u postgres env PGOPTIONS="' + $pgOptions + '" psql -X -v ON_ERROR_STOP=1 -P pager=off -d big_data_binops -c "' + $escapedSql + '"'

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

[System.IO.File]::WriteAllText($outputPath, $stdout, [System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllText($errorPath, $stderr, [System.Text.UTF8Encoding]::new($false))

if ($process.ExitCode -ne 0) {
    throw "$Mode gagal dengan exit code $($process.ExitCode). Periksa: $errorPath"
}

Write-Output $stdout

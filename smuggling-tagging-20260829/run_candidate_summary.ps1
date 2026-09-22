$ErrorActionPreference = 'Stop'

$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$sqlPath = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\02_candidate_summary_readonly.sql'
$outputPath = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\candidate_summary_output.txt'
$errorPath = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\candidate_summary_error.log'
$plinkPath = 'D:\Putty\plink.exe'

$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
        $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
    }
}

$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_DB_HOST']
$sql = Get-Content -LiteralPath $sqlPath -Raw
$escapedSql = $sql.Replace('\', '\\').Replace('"', '\"').Replace('$', '\$').Replace("`r", ' ').Replace("`n", ' ')
$remoteCommand = 'sudo -S -p "" -u postgres env PGOPTIONS="-c default_transaction_read_only=on -c statement_timeout=180000" psql -X -v ON_ERROR_STOP=1 -P pager=off -d big_data_binops -c "' + $escapedSql + '"'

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

[System.IO.Directory]::CreateDirectory((Split-Path -Parent $outputPath)) | Out-Null
[System.IO.File]::WriteAllText($outputPath, $stdout, [System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllText($errorPath, $stderr, [System.Text.UTF8Encoding]::new($false))

if ($process.ExitCode -ne 0) {
    throw "Candidate audit gagal dengan exit code $($process.ExitCode). Periksa: $errorPath"
}

Write-Output $stdout

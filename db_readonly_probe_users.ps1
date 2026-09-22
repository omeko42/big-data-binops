$ErrorActionPreference = 'Stop'

$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$plinkPath = 'D:\Putty\plink.exe'
$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
        $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
    }
}
$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_DB_HOST']

$sql = @"
SELECT table_schema, table_name,
       string_agg(column_name, ', ' ORDER BY ordinal_position) AS columns
FROM information_schema.columns
WHERE table_schema='public'
  AND (table_name ILIKE '%user%' OR table_name ILIKE '%pengguna%' OR table_name ILIKE '%account%')
GROUP BY table_schema, table_name
ORDER BY table_name;
"@

$remoteCommand = 'sudo -S -p "" -u postgres env PGOPTIONS="-c default_transaction_read_only=on -c statement_timeout=30000" psql -q -X -A -F "`t" -d big_data_binops -c "' + ($sql -replace '"', '\"' -replace "`r?`n", ' ') + '"'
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
if ($process.ExitCode -ne 0) { throw "DB probe gagal: $stderr" }
Write-Output $stdout

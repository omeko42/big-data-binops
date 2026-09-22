param([Parameter(Mandatory=$true)][string]$ScriptFile,[Parameter(Mandatory=$true)][string]$OutputFile)
$ErrorActionPreference = 'Stop'
$cfg = @{}
Get-Content -LiteralPath 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env' | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') { $cfg[$matches[1]] = $matches[2].Trim('"').Trim("'") }
}
$payload = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path -LiteralPath $ScriptFile)))
$remote = 'IFS= read -r cas_sudo; IFS= read -r cas_payload; printf "%s\n" "$cas_sudo" | sudo -S -p "" -u postgres psql -q -X -v ON_ERROR_STOP=1 -A -t -d big_data_binops -c "$(printf "%s" "$cas_payload" | base64 -d)"'
$psi = [Diagnostics.ProcessStartInfo]::new()
$psi.FileName = 'D:\Putty\plink.exe'
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
foreach ($a in @('-batch','-ssh','-pw',$cfg['CAS_SSH_PASSWORD'],($cfg['CAS_SSH_USER']+'@'+$cfg['CAS_DB_HOST']),$remote)) { $psi.ArgumentList.Add($a) }
$proc = [Diagnostics.Process]::new()
$proc.StartInfo = $psi
$null = $proc.Start()
$proc.StandardInput.WriteLine($cfg['CAS_SUDO_PASSWORD'])
$proc.StandardInput.WriteLine($payload)
$proc.StandardInput.Close()
$outTask=$proc.StandardOutput.ReadToEndAsync()
$errTask=$proc.StandardError.ReadToEndAsync()
$proc.WaitForExit()
$stdout=$outTask.GetAwaiter().GetResult()
$stderr=$errTask.GetAwaiter().GetResult()
[IO.File]::WriteAllText($OutputFile,$stdout,[Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText(($OutputFile+'.log'),$stderr,[Text.UTF8Encoding]::new($false))
if ($proc.ExitCode -ne 0) { throw "Remote command failed ($($proc.ExitCode)): $stderr" }
Write-Output "Saved $OutputFile ($($stdout.Length) characters)"



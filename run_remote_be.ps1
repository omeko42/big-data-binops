param(
    [Parameter(Mandatory = $true)]
    [string]$Command
)

$ErrorActionPreference = 'Stop'
$envPath = 'd:\Prototype CAS\EDIT MASTER MASAL\CAS_SSH_LOCAL.env'
$plinkPath = 'D:\Putty\plink.exe'
$hostKey = 'SHA256:zAYHmppgblxgqRQp+jYN9Gs3sNIt2LQ91UJO5I1J2WI'
$config = @{}

Get-Content -LiteralPath $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
        $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
    }
}

$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_BE_HOST']
$b64Cmd = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($Command))
$remoteCommand = "echo '$b64Cmd' | base64 -d | bash"
$psi = [System.Diagnostics.ProcessStartInfo]::new()
$psi.FileName = $plinkPath
$psi.UseShellExecute = $false
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.Arguments = "-batch -ssh -hostkey $hostKey -pw $($config['CAS_SSH_PASSWORD']) $target `"$remoteCommand`""

$process = [System.Diagnostics.Process]::new()
$process.StartInfo = $psi
$null = $process.Start()
$process.StandardInput.Close()
$stdout = $process.StandardOutput.ReadToEnd()
$stderr = $process.StandardError.ReadToEnd()
$process.WaitForExit()

if ($stdout) { Write-Output $stdout }
if ($process.ExitCode -ne 0) { throw "BE command failed ($($process.ExitCode)): $stderr" }

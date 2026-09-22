param(
    [Parameter(Mandatory = $true)]
    [string]$ScriptPath
)

$ErrorActionPreference = 'Stop'
$envPath = 'd:\Prototype CAS\EDIT MASTER MASAL\CAS_SSH_LOCAL.env'
$pscpPath = 'D:\Putty\pscp.exe'
$hostKey = 'SHA256:zAYHmppgblxgqRQp+jYN9Gs3sNIt2LQ91UJO5I1J2WI'
$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
        $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
    }
}
$resolved = (Resolve-Path $ScriptPath).Path
$scriptContent = [System.IO.File]::ReadAllText($resolved, [System.Text.Encoding]::UTF8)
$b64Content = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($scriptContent))

$remoteBash = "echo '$b64Content' | base64 -d > /tmp/temp_be_run.js && docker cp /tmp/temp_be_run.js bdb-api:/usr/src/app/temp_be_run.js && docker exec bdb-api node /usr/src/app/temp_be_run.js"
& "d:\Prototype CAS\EDIT MASTER MASAL\run_remote_be.ps1" -Command $remoteBash


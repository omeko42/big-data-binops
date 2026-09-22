param(
    [Parameter(Mandatory = $true)]
    [string]$ScriptPath
)

$ErrorActionPreference = 'Stop'
$resolved = (Resolve-Path $ScriptPath).Path
$content = [System.IO.File]::ReadAllText($resolved, [System.Text.Encoding]::UTF8)
$b64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($content))

$remoteBash = "echo '$b64' | base64 -d > /tmp/temp_fe_run.js && docker cp /tmp/temp_fe_run.js bdb-web:/usr/src/app/temp_fe_run.js && docker exec bdb-web node /usr/src/app/temp_fe_run.js"

& "d:\Prototype CAS\EDIT MASTER MASAL\run_remote_fe.ps1" -Command $remoteBash

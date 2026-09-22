param(
    [ValidateSet('BE','FE','DB')][string]$Server = 'BE',
    [string]$Command,
    [string]$Download,
    [string]$Destination,
    [string]$Upload
)
$ErrorActionPreference='Stop'
$casConfig=@{}
Get-Content -LiteralPath 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env' | ForEach-Object {
    if($_ -match '^([^=]+)=(.*)$') { $casConfig[$matches[1]]=$matches[2] }
}
$env:SSH_ASKPASS=Join-Path (Split-Path $PSScriptRoot -Parent) 'cas_env_askpass.cmd'
$env:SSH_ASKPASS_REQUIRE='force'
$casTarget=$casConfig['CAS_SSH_USER']+'@'+$casConfig['CAS_'+$Server+'_HOST']
try {
    if($Download) { & scp -q -o StrictHostKeyChecking=yes ($casTarget+':'+$Download) $Destination }
    elseif($Upload) { & scp -q -o StrictHostKeyChecking=yes $Upload ($casTarget+':'+$Destination) }
    elseif($Command) { $casConfig['CAS_SUDO_PASSWORD'] | & ssh -o StrictHostKeyChecking=yes $casTarget ('sudo -S -p '+[char]34+[char]34+' '+$Command) }
    else { throw 'Command, Download, or Upload required.' }
    if($LASTEXITCODE -ne 0) { throw "Remote operation failed ($LASTEXITCODE)." }
} finally { $casConfig.Clear() }

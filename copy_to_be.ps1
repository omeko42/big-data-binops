param(
    [Parameter(Mandatory = $true)]
    [string]$LocalPath,
    [Parameter(Mandatory = $true)]
    [string]$RemoteContainerPath
)

$ErrorActionPreference = 'Stop'
$pscpPath = 'D:\Putty\pscp.exe'
$hostKey = 'ssh-ed25519 255 SHA256:zAYHmppgblxgqRQp+jYN9Gs3sNIt2LQ91UJO5I1J2WI'
$envPath = 'd:\Prototype CAS\EDIT MASTER MASAL\CAS_SSH_LOCAL.env'
$config = @{}

Get-Content -LiteralPath $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
        $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
    }
}

$target = "$($config['CAS_SSH_USER'])@$($config['CAS_BE_HOST'])"
$remoteTmp = "/tmp/" + [System.IO.Path]::GetFileName($LocalPath)

# 1. pscp to host /tmp
& $pscpPath -batch -hostkey "$hostKey" -pw $config['CAS_SSH_PASSWORD'] $LocalPath "$target`:$remoteTmp"

# 2. docker cp into bdb-api
& 'd:\Prototype CAS\EDIT MASTER MASAL\run_remote_be.ps1' -Command "docker cp $remoteTmp bdb-api:$RemoteContainerPath && rm -f $remoteTmp"

param(
    [Parameter(Mandatory = $true)]
    [string]$Command
)

$ErrorActionPreference = 'Stop'
$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$plinkPath = 'D:\Putty\plink.exe'
$hostKey = 'ssh-ed25519 255 SHA256:zAYHmppgblxgqRQp+jYN9Gs3sNIt2LQ91UJO5I1J2WI'
$config = @{}

Get-Content -LiteralPath $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
        $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
    }
}

foreach ($key in @('CAS_SSH_USER','CAS_BE_HOST','CAS_SSH_PASSWORD')) {
    if (-not $config.ContainsKey($key) -or [string]::IsNullOrWhiteSpace($config[$key])) {
        throw "Konfigurasi $key tidak ditemukan."
    }
}

$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_BE_HOST']
& $plinkPath -batch -ssh -hostkey $hostKey -pw $config['CAS_SSH_PASSWORD'] $target $Command
if ($LASTEXITCODE -ne 0) {
    throw "Perintah backend gagal (exit $LASTEXITCODE)."
}

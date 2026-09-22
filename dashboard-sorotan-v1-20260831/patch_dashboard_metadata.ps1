param(
    [string]$Root = $PSScriptRoot,
    [string]$OldChunk = 'dashboard-ct-total-79de4cddc9e6.js',
    [string]$NewChunk = 'dashboard-sorotan-07b62e8958e3.js',
    [string]$SourceName = 'metadata-baseline',
    [string]$DestinationName = 'metadata-candidate'
)

$ErrorActionPreference = 'Stop'
$source = Join-Path $Root $SourceName
$destination = Join-Path $Root $DestinationName

if (-not (Test-Path -LiteralPath $source)) {
    throw 'Metadata baseline tidak ditemukan.'
}
if (Test-Path -LiteralPath $destination) {
    throw 'Metadata kandidat sudah ada; hapus hanya jika memang ingin membangun ulang dari baseline.'
}

Copy-Item -LiteralPath $source -Destination $destination -Recurse

$changed = @()
$totalReplacements = 0
Get-ChildItem -LiteralPath $destination -Recurse -File | ForEach-Object {
    $text = [IO.File]::ReadAllText($_.FullName)
    $count = ([regex]::Matches($text, [regex]::Escape($OldChunk))).Count
    if ($count -gt 0) {
        $patched = $text.Replace($OldChunk, $NewChunk)
        [IO.File]::WriteAllText($_.FullName, $patched, [Text.UTF8Encoding]::new($false))
        $totalReplacements += $count
        $changed += [pscustomobject]@{ File = $_.FullName.Substring($destination.Length + 1); Replacements = $count }
    }
}

if ($changed.Count -ne 5 -or $totalReplacements -ne 12) {
    throw "Referensi metadata tidak sesuai baseline: files=$($changed.Count), replacements=$totalReplacements."
}

$remainingOld = 0
$newCount = 0
Get-ChildItem -LiteralPath $destination -Recurse -File | ForEach-Object {
    $text = [IO.File]::ReadAllText($_.FullName)
    $remainingOld += ([regex]::Matches($text, [regex]::Escape($OldChunk))).Count
    $newCount += ([regex]::Matches($text, [regex]::Escape($NewChunk))).Count
}
if ($remainingOld -ne 0 -or $newCount -ne 12) {
    throw "Validasi metadata gagal: old=$remainingOld, new=$newCount."
}

$changed | Format-Table -AutoSize
Write-Output "Metadata cache-buster siap: $NewChunk ($totalReplacements referensi)."

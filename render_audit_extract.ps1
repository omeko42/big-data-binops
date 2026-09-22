$src = 'C:\Users\KOKO98\.codex\attachments\f1e854aa-ceaa-414e-a09e-4b85a34dc81b\pasted-text.txt'
$outDir = 'D:\Prototype CAS\EDIT MASTER MASAL\audit_extract_pages'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$lines = Get-Content -LiteralPath $src
$pattern = '===|AUDIT|ROLLBACK|RESIDU|SISA|RINGKAS|KEPUTUSAN|SAFE|HOLD|POLSEK|kamar|pelimpah|jumlah|TOTAL|target|master|ambigu|kosong|terisi|ERROR|STOP|candidate|kandidat'
$picked = New-Object 'System.Collections.Generic.HashSet[int]'
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match $pattern) {
        $start = [Math]::Max(0, $i - 1)
        $end = [Math]::Min($lines.Count - 1, $i + 7)
        for ($j = $start; $j -le $end; $j++) { [void]$picked.Add($j) }
    }
}
$indices = @($picked | Sort-Object)
$filtered = foreach ($idx in $indices) { ('{0,5}: {1}' -f ($idx + 1), $lines[$idx]) }
Set-Content -LiteralPath (Join-Path $outDir 'filtered.txt') -Value $filtered -Encoding utf8

Add-Type -AssemblyName System.Drawing
$font = New-Object System.Drawing.Font('Consolas', 12)
$brush = [System.Drawing.Brushes]::White
$bg = [System.Drawing.Color]::FromArgb(18,18,18)
$pageSize = 54
$pageCount = [Math]::Ceiling($filtered.Count / $pageSize)
for ($p = 0; $p -lt $pageCount; $p++) {
    $bmp = New-Object System.Drawing.Bitmap(2400, 1500)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear($bg)
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
    $chunk = $filtered | Select-Object -Skip ($p * $pageSize) -First $pageSize
    $y = 18
    foreach ($line in $chunk) {
        $g.DrawString($line, $font, $brush, 18, $y)
        $y += 26
    }
    $path = Join-Path $outDir ('page_{0:D2}.png' -f ($p + 1))
    $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $bmp.Dispose()
}
$font.Dispose()
Write-Output ("pages=" + $pageCount + "; lines=" + $filtered.Count)

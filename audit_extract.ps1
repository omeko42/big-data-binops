$sourcePath = 'C:\Users\KOKO98\.codex\attachments\f1e854aa-ceaa-414e-a09e-4b85a34dc81b\pasted-text.txt'
$outputPath = 'D:\Prototype CAS\EDIT MASTER MASAL\audit_residual_extract.png'

$allLines = Get-Content -LiteralPath $sourcePath
$pattern = '===|AUDIT|ROLLBACK|RESIDU|SISA|RINGKAS|KEPUTUSAN|SAFE|HOLD|POLSEK|kamar|pelimpah|jumlah|TOTAL|target|master|ambigu|kosong|terisi'
$matches = @($allLines | Where-Object { $_ -match $pattern })

if ($matches.Count -gt 180) {
    $displayLines = @($matches | Select-Object -First 90) + '... [bagian tengah dipotong] ...' + @($matches | Select-Object -Last 90)
} else {
    $displayLines = $matches
}

Add-Type -AssemblyName System.Drawing
$font = New-Object System.Drawing.Font('Consolas', 13)
$lineHeight = 22
$width = 2200
$height = [Math]::Max(300, 70 + (($displayLines.Count + 2) * $lineHeight))
$bitmap = New-Object System.Drawing.Bitmap($width, $height)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.Clear([System.Drawing.Color]::White)
$brush = [System.Drawing.Brushes]::Black
$titleFont = New-Object System.Drawing.Font('Consolas', 16, [System.Drawing.FontStyle]::Bold)
$graphics.DrawString("HASIL FILTER AUDIT RESIDUAL ($($matches.Count) baris relevan)", $titleFont, $brush, 10, 10)

$y = 45
foreach ($line in $displayLines) {
    $text = if ($line.Length -gt 230) { $line.Substring(0, 230) } else { $line }
    $graphics.DrawString($text, $font, $brush, 10, $y)
    $y += $lineHeight
}

$bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose()
$bitmap.Dispose()
$font.Dispose()
$titleFont.Dispose()

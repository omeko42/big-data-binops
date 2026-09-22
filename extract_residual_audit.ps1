param(
  [Parameter(Mandatory=$true)][string]$InputPath,
  [Parameter(Mandatory=$true)][string]$OutputPath
)

$all = [System.IO.File]::ReadAllLines($InputPath)
$picked = New-Object System.Collections.Generic.List[string]

for ($i = 0; $i -lt $all.Length; $i++) {
  if ($all[$i] -match '^===') {
    $end = [Math]::Min($all.Length - 1, $i + 18)
    for ($j = $i; $j -le $end; $j++) { $picked.Add($all[$j]) }
    $picked.Add('')
  }
}

if ($picked.Count -eq 0) {
  $limit = [Math]::Min($all.Length, 220)
  for ($i = 0; $i -lt $limit; $i++) { $picked.Add($all[$i]) }
}

Add-Type -AssemblyName System.Drawing
$font = New-Object System.Drawing.Font('Consolas', 13)
$lineHeight = 21
$width = 2600
$height = [Math]::Max(900, [Math]::Min(10000, ($picked.Count + 3) * $lineHeight))
$bitmap = New-Object System.Drawing.Bitmap($width, $height)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.Clear([System.Drawing.Color]::Black)
$brush = [System.Drawing.Brushes]::White
$y = 12
foreach ($line in $picked) {
  if ($y -gt ($height - $lineHeight)) { break }
  $graphics.DrawString($line, $font, $brush, 12, $y)
  $y += $lineHeight
}
$bitmap.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose()
$bitmap.Dispose()
$font.Dispose()

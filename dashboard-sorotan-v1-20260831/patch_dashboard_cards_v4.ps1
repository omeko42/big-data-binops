$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$pairs = @(
    @{
        Source = 'dashboard-client.cards-v3.js'
        Target = 'dashboard-client.cards-v4.js'
        Ops = 'B'
    },
    @{
        Source = 'dashboard-ssr.cards-v3.js'
        Target = 'dashboard-ssr.cards-v4.js'
        Ops = 'O'
    }
)

foreach ($pair in $pairs) {
    $sourcePath = Join-Path $root $pair.Source
    $targetPath = Join-Path $root $pair.Target
    $text = [IO.File]::ReadAllText($sourcePath)

    $rowSix = 'params:{row:6,page:1}'
    if (([regex]::Matches($text, [regex]::Escape($rowSix))).Count -ne 2) {
        throw "Request Atensi/Menonjol row=6 tidak berjumlah dua: $($pair.Source)"
    }
    $text = $text.Replace($rowSix, 'params:{row:5,page:1}')

    if (([regex]::Matches($text, [regex]::Escape('.slice(0,6)'))).Count -ne 1) {
        throw "Limit gabungan Atensi/Menonjol tidak unik: $($pair.Source)"
    }
    $text = $text.Replace('.slice(0,6)', '.slice(0,5)')

    $oldOps = 'items:' + $pair.Ops + '.map('
    $newOps = 'items:' + $pair.Ops + '.slice(0,5).map('
    if (([regex]::Matches($text, [regex]::Escape($oldOps))).Count -ne 1) {
        throw "Render Operasi tidak unik: $($pair.Source)"
    }
    $text = $text.Replace($oldOps, $newOps)

    if (([regex]::Matches($text, [regex]::Escape('items:dpoRows.map('))).Count -ne 1) {
        throw "Render DPO tidak unik: $($pair.Source)"
    }
    $text = $text.Replace('items:dpoRows.map(', 'items:dpoRows.slice(0,5).map(')

    if (([regex]::Matches($text, [regex]::Escape('.slice(0,5)'))).Count -ne 3) {
        throw "Limit render maksimal lima tidak lengkap: $($pair.Source)"
    }
    if (([regex]::Matches($text, 'row:5')).Count -lt 4) {
        throw "Request maksimal lima tidak lengkap: $($pair.Source)"
    }

    [IO.File]::WriteAllText($targetPath, $text, [Text.UTF8Encoding]::new($false))
    Write-Output "created=$targetPath"
}

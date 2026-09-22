$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$pairs = @(
    @{
        Source = 'dashboard-client.cards-v2.js'
        Target = 'dashboard-client.cards-v3.js'
        Runtime = 't'
        Atensi = '(0,t.jsx)(M,{title:"Kasus Atensi / Menonjol (Susjol)"'
    },
    @{
        Source = 'dashboard-ssr.cards-v2.js'
        Target = 'dashboard-ssr.cards-v3.js'
        Runtime = 'b'
        Atensi = '(0,b.jsx)(M,{title:"Kasus Atensi / Menonjol (Susjol)"'
    }
)

foreach ($pair in $pairs) {
    $sourcePath = Join-Path $root $pair.Source
    $targetPath = Join-Path $root $pair.Target
    $text = [IO.File]::ReadAllText($sourcePath)

    $oldGrid = 'gridTemplateColumns:"repeat(auto-fit,minmax(20rem,1fr))"'
    if (([regex]::Matches($text, [regex]::Escape($oldGrid))).Count -ne 1) {
        throw "Grid lama tidak unik: $($pair.Source)"
    }
    $text = $text.Replace($oldGrid, 'gridTemplateColumns:"repeat(3,minmax(0,1fr))"')

    $router = if ($pair.Runtime -eq 't') { 'e' } else { 'a' }
    $oldAll = 'onLihatSemua:()=>' + $router + '.push("/cms/master/operasi-satgas")'
    $newAll = 'onLihatSemua:()=>window.location.assign("/cms/master/operasi-satgas")'
    $oldItem = 'onOpenItem:t=>' + $router + '.push(`/cms/master/operasi-satgas?open=${t}`)'
    $newItem = 'onOpenItem:t=>window.location.assign(`/cms/master/operasi-satgas?open=${t}`)'
    foreach ($navigation in @(@($oldAll, $newAll), @($oldItem, $newItem))) {
        if (([regex]::Matches($text, [regex]::Escape($navigation[0]))).Count -ne 1) {
            throw "Navigasi Operasi tidak unik: $($pair.Source)"
        }
        $text = $text.Replace($navigation[0], $navigation[1])
    }

    $wrapperStart = '(0,' + $pair.Runtime + '.jsx)("div",{style:{gridColumn:"1 / -1"},children:'
    $start = $text.IndexOf($wrapperStart, [StringComparison]::Ordinal)
    if ($start -lt 0) { throw "Wrapper Atensi tidak ditemukan: $($pair.Source)" }
    $atensiStart = $start + $wrapperStart.Length
    if (-not $text.Substring($atensiStart).StartsWith($pair.Atensi, [StringComparison]::Ordinal)) {
        throw "Isi wrapper bukan card Atensi: $($pair.Source)"
    }

    $nextCardMarker = '}),(0,' + $pair.Runtime + '.jsx)(M,{title:"Operasi & Satgas"'
    $wrapperEnd = $text.IndexOf($nextCardMarker, $atensiStart, [StringComparison]::Ordinal)
    if ($wrapperEnd -lt 0) { throw "Akhir wrapper Atensi tidak ditemukan: $($pair.Source)" }
    $atensi = $text.Substring($atensiStart, $wrapperEnd - $atensiStart)
    $text = $text.Substring(0, $start) + $atensi + $text.Substring($wrapperEnd + 2)

    if (([regex]::Matches($text, 'gridColumn:"1 / -1"')).Count -ne 0) {
        throw "Grid span Atensi masih tersisa: $($pair.Source)"
    }
    if (([regex]::Matches($text, 'gridTemplateColumns:"repeat\(3,minmax\(0,1fr\)\)"')).Count -ne 1) {
        throw "Grid tiga kolom tidak valid: $($pair.Source)"
    }
    if (([regex]::Matches($text, 'window\.location\.assign\(')).Count -ne 2) {
        throw "Hard navigation Operasi tidak valid: $($pair.Source)"
    }
    foreach ($title in @('Kasus Atensi / Menonjol', 'title:"Operasi & Satgas"', 'title:"DPO"')) {
        if (([regex]::Matches($text, [regex]::Escape($title))).Count -ne 1) {
            throw "Card tidak valid ($title): $($pair.Source)"
        }
    }

    [IO.File]::WriteAllText($targetPath, $text, [Text.UTF8Encoding]::new($false))
    Write-Output "created=$targetPath"
}

param(
    [Parameter(Mandatory = $true)]
    [string]$NextRoot
)

$ErrorActionPreference = 'Stop'
$nextPath = (Resolve-Path -LiteralPath $NextRoot).Path
$chunkPath = Join-Path $nextPath 'static\chunks'
if (-not (Test-Path -LiteralPath $chunkPath)) {
    throw "Folder chunk Next.js tidak ditemukan: $chunkPath"
}

$utf8 = [System.Text.UTF8Encoding]::new($false)
$jsTargets = Get-ChildItem -LiteralPath $chunkPath -File -Filter '*.js' | Where-Object {
    $content = [System.IO.File]::ReadAllText($_.FullName)
    $content.Contains('kp-tt') -and $content.Contains('PR (Processed Rate)')
}
if ($jsTargets.Count -ne 1) {
    throw "Harus menemukan tepat 1 client chunk Kinerja Perkara, ditemukan $($jsTargets.Count)."
}

$jsPath = $jsTargets[0].FullName
$js = [System.IO.File]::ReadAllText($jsPath)
$beforeJs = $js

# Palet utama: navy/blue yang mengikuti tema aplikasi.
$js = $js.Replace('background:"#e8935c",color:"#1e293b"', 'background:"#16324f",color:"#f8fafc"')
$js = $js.Replace('background:"#ed965a",color:"#1e293b"', 'background:"#16324f",color:"#f8fafc"')
$js = $js.Replace('background:"#fdf1e7",color:"#7c2d12"', 'background:"#eaf2fb",color:"#16324f"')
$js = $js.Replace('background:"#fdf0e7",color:"#7c2d12"', 'background:"#eaf2fb",color:"#16324f"')

# Warna detail tetap berbeda. Ini hanya mengganti warna; kondisi toggle dan susunan kolom tidak disentuh.
$js = $js.Replace('background:"#f6c453",color:"#7c2d12"', 'background:"#dbeafe",color:"#1e40af"')
$js = $js.Replace('minWidth:"3.6rem",background:"#fffbeb"', 'minWidth:"3.6rem",background:"#eff6ff"')

# PR Rumus Lama dan Rumus Baru adalah satu pasangan rate: header keduanya harus memakai
# warna subheader utama yang sama. Rumus Lama tetap mengikuti toggle detail; hanya warnanya
# yang tidak lagi mewarisi grup rincian CP di sebelah kiri.
$js = $js.Replace('header:"(Rumus Lama)",style:N},"pr-lama"', 'header:"(Rumus Lama)",style:D},"pr-lama"')

# Persentase rate memakai 4 desimal agar selisih denominator kecil tidak tertutup pembulatan UI.
$ratePattern = '(\.data\.(?:pr|pr_lama|cr|cr_lama)\?\?0\)\.toFixed\()2(\))'
$js = [regex]::Replace($js, $ratePattern, '${1}4${2}')

# Teks bantuan mengikuti rumus yang diminta. Tidak mengubah data atau struktur tabel.
$js = $js.Replace('CR Lama = CC / (CT + CC) × 100%', 'CR Lama = CC Total / CT × 100%')
$js = $js.Replace('CR Lama = CC / (CT + CC) x 100%', 'CR Lama = CC Total / CT × 100%')

if ($js -eq $beforeJs) {
    $alreadyPatched = $js.Contains('background:"#16324f",color:"#f8fafc"') -and
        $js.Contains('background:"#dbeafe",color:"#1e40af"') -and
        $js.Contains('header:"(Rumus Lama)",style:D},"pr-lama"') -and
        $js.Contains('CR Lama = CC Total / CT × 100%')
    if (-not $alreadyPatched) {
        throw 'Tidak ada signature frontend yang berubah; build kemungkinan berbeda dari target patch.'
    }
} else {
    $backupJs = "$jsPath.before-kinerja-ui-20260830"
    if (-not (Test-Path -LiteralPath $backupJs)) {
        [System.IO.File]::WriteAllText($backupJs, $beforeJs, $utf8)
    }
    [System.IO.File]::WriteAllText($jsPath, $js, $utf8)
}

$cssTargets = Get-ChildItem -LiteralPath $chunkPath -File -Filter '*.css' | Where-Object {
    [System.IO.File]::ReadAllText($_.FullName).Contains('.kp-tt')
}
if ($cssTargets.Count -ne 1) {
    throw "Harus menemukan tepat 1 stylesheet kp-tt, ditemukan $($cssTargets.Count)."
}

$cssPath = $cssTargets[0].FullName
$css = [System.IO.File]::ReadAllText($cssPath)
$marker = '/* kinerja-ui-blue-20260830 */'
if (-not $css.Contains($marker)) {
    $backupCss = "$cssPath.before-kinerja-ui-20260830"
    if (-not (Test-Path -LiteralPath $backupCss)) {
        [System.IO.File]::WriteAllText($backupCss, $css, $utf8)
    }
    $overlay = @'

/* kinerja-ui-blue-20260830 */
.kp-tt .p-treetable-thead>tr>th{border-color:#cbd5e1}
.kp-tt .p-treetable-tbody>tr>td{border-color:#dbe3ee;color:#1e293b}
.kp-tt .p-treetable-tbody>tr:nth-child(even)>td{box-shadow:inset 0 0 0 9999px rgba(15,50,79,.018)}
.kp-tt .p-treetable-tbody>tr:hover>td{box-shadow:inset 0 0 0 9999px rgba(37,99,235,.065)}
.kp-tt .p-treetable-toggler{color:#315b7d}
:root[data-theme=dark] .kp-tt .p-treetable-thead>tr>th{border-color:#334155}
:root[data-theme=dark] .kp-tt .p-treetable-tbody>tr>td{border-color:#26384d;color:#e2e8f0}
:root[data-theme=dark] .kp-tt .p-treetable-tbody>tr:hover>td{box-shadow:inset 0 0 0 9999px rgba(96,165,250,.10)}
'@
    [System.IO.File]::WriteAllText($cssPath, $css + $overlay, $utf8)
}

Write-Output "Patched client chunk: $jsPath"
Write-Output "Patched stylesheet: $cssPath"
Write-Output 'Toggle detail dan struktur kolom tidak diubah.'

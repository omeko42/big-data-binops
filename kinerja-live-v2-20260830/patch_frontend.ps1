param([Parameter(Mandatory=$true)][string]$InputFile)

$ErrorActionPreference = 'Stop'
$path = (Resolve-Path -LiteralPath $InputFile).Path
$expectedBaseline = 'a9c2b282031d8137ae3287f5fdc42b6045bcf2111b7e2f564e938e06a0bf8faa'
$actual = (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant()
if ($actual -ne $expectedBaseline) { throw "Baseline frontend tidak cocok: $actual" }

$utf8 = [Text.UTF8Encoding]::new($false)
$js = [IO.File]::ReadAllText($path)
$before = $js

function Replace-ExactlyOnce([string]$from,[string]$to,[string]$label) {
    $count = ([regex]::Matches($script:js,[regex]::Escape($from))).Count
    if ($count -ne 1) { throw "$label harus muncul tepat 1 kali, ditemukan $count" }
    $script:js = $script:js.Replace($from,$to)
}

# Superadmin/admin all-access tetap Nasional; operator fungsi/wilayah meminta scope regional.
Replace-ExactlyOnce 'eS=(0,t.useMemo)(()=>({visibility:"national",' 'eS=(0,t.useMemo)(()=>({visibility:kRole.isSuperadmin||kRole.isAdminBinops?"national":"scoped",' 'visibility role-aware'

# Palet mengikuti tema navy/blue aplikasi. Hanya warna; susunan dan kondisi detail tidak berubah.
Replace-ExactlyOnce 'z={background:"#e8935c",color:"#1e293b"' 'z={background:"#16324f",color:"#f8fafc"' 'warna header utama'
Replace-ExactlyOnce 'D={background:"#fdf1e7",color:"#7c2d12"' 'D={background:"#eaf2fb",color:"#16324f"' 'warna subheader utama'
Replace-ExactlyOnce 'N={background:"#f6c453",color:"#7c2d12"' 'N={background:"#dbeafe",color:"#1e40af"' 'warna subheader detail'
Replace-ExactlyOnce 'A={minWidth:"3.6rem",background:"#fffbeb"}' 'A={minWidth:"3.6rem",background:"#eff6ff"}' 'warna sel detail'

# PR Rumus Lama adalah pasangan PR Rumus Baru (V2=W2 pada mockup), bukan kelanjutan grup U2.
Replace-ExactlyOnce 'header:"RMS LAMA",style:N},"pr-lama"' 'header:"RMS LAMA",style:D},"pr-lama"' 'warna PR Lama'

# Empat desimal diperlukan agar denominator lama/baru yang selisihnya kecil tetap terlihat.
$ratePattern = '(\.data\.(?:pr|pr_lama|cr|cr_lama)\?\?0\)\.toFixed\()2(\))'
$tableMatches = ([regex]::Matches($js,$ratePattern)).Count
if ($tableMatches -ne 4) { throw "Format rate tabel harus ditemukan 4 kali, ditemukan $tableMatches" }
$js = [regex]::Replace($js,$ratePattern,'${1}4${2}')
$cardPattern = '(x\?\.(?:pr|cr_lama|cr)\?\?0\)\.toFixed\()2(\))'
$cardMatches = ([regex]::Matches($js,$cardPattern)).Count
if ($cardMatches -ne 3) { throw "Format rate kartu harus ditemukan 3 kali, ditemukan $cardMatches" }
$js = [regex]::Replace($js,$cardPattern,'${1}4${2}')

if ($js -eq $before) { throw 'Tidak ada perubahan frontend.' }
[IO.File]::WriteAllText($path,$js,$utf8)

$verify = [IO.File]::ReadAllText($path)
foreach ($signature in @(
    'visibility:kRole.isSuperadmin||kRole.isAdminBinops?"national":"scoped"',
    'z={background:"#16324f",color:"#f8fafc"',
    'header:"RMS LAMA",style:D},"pr-lama"',
    '.data.pr_lama??0).toFixed(4)',
    '.data.cr_lama??0).toFixed(4)'
)) {
    if (-not $verify.Contains($signature)) { throw "Signature hasil hilang: $signature" }
}

Write-Output "Frontend candidate patched: $path"
Write-Output "SHA256=$((Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant())"

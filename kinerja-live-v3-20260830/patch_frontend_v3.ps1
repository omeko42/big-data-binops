param([Parameter(Mandatory=$true)][string]$InputFile)

$ErrorActionPreference = 'Stop'
$path = (Resolve-Path -LiteralPath $InputFile).Path
$expectedBaseline = 'd10c864ed8a5a651daaed15be2b345648135674f6ad08951899917efc3fc376b'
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

# State dan parameter API: role all-access default Nasional, akun satker default Regional.
Replace-ExactlyOnce '[eKG,eSetKG]=(0,t.useState)([]),[eFD,eSetFD]' '[eKG,eSetKG]=(0,t.useState)([]),[eScope,eSetScope]=(0,t.useState)(kCanRefresh?"national":"scoped"),[eFD,eSetFD]' 'state kelompok data'
Replace-ExactlyOnce 'kelompok:[],functionDomain:"INTERNAL_RESERSE"' 'kelompok:[],scope:kCanRefresh?"national":"scoped",functionDomain:"INTERNAL_RESERSE"' 'default applied scope'
Replace-ExactlyOnce 'visibility:kRole.isSuperadmin||kRole.isAdminBinops?"national":"scoped"' 'visibility:eAP.scope' 'scope parameter API'
Replace-ExactlyOnce 'kelompok:[...eKG],functionDomain:eFD' 'kelompok:[...eKG],scope:eScope,functionDomain:eFD' 'apply scope'

$acuan = '(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.6rem",flexWrap:"nowrap"},children:[(0,a.jsx)("span",{style:{fontWeight:700,color:"#64748b",fontSize:"0.82rem",whiteSpace:"nowrap"},children:"Acuan:"}),(0,a.jsx)(j.Dropdown,{value:ec,options:B,onChange:e=>eu(e.value),style:{minWidth:"17rem",fontSize:"0.82rem"}})]})'
$scopeFilter = '(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.6rem",flexWrap:"nowrap"},children:[(0,a.jsx)("span",{style:{fontWeight:700,color:"#64748b",fontSize:"0.82rem",whiteSpace:"nowrap"},children:"Kelompok Data:"}),(0,a.jsx)(j.Dropdown,{value:eScope,options:kCanRefresh?[{label:"Kelompok Nasional",value:"national"}]:[{label:"Kelompok Regional",value:"scoped"}],onChange:e=>eSetScope(e.value),style:{minWidth:"15rem",fontSize:"0.82rem"}})]})'
Replace-ExactlyOnce $acuan "$acuan,$scopeFilter" 'filter Kelompok Nasional/Regional'

# Kosong berarti backend otomatis mengambil kelompok fungsi akun regional.
Replace-ExactlyOnce 'placeholder:"Semua Kelompok",display:"chip"' 'placeholder:kCanRefresh?"Semua Kelompok":"Otomatis Sesuai Akun",display:"chip"' 'placeholder kelompok fungsi'

# Label formula mengikuti kontrak yang diberikan pengguna.
Replace-ExactlyOnce 'title:"PR Lama = (CP Aktual + CP Tunggakan) / CT × 100%"' 'title:"PR Lama = CP / (CT + CP) × 100%"' 'judul kartu PR lama'
Replace-ExactlyOnce 'title:"Rumus lama: (CC Aktual + CC Tunggakan) / CT"' 'title:"CR Lama = CC / (CT + CC) × 100%"' 'judul kartu CR lama'
Replace-ExactlyOnce 'children:"PR = (CP Berjalan + CP Tunggakan) / (CT + CP Tunggakan) × 100%"' 'children:"PR Baru = (CP Aktual + CP Tunggakan) / (CT + CP Tunggakan) × 100%"' 'formula PR baru dialog'

$prBox = '(0,a.jsx)("div",{style:{background:"#f0fdff",border:"1px solid #a5f3fc",borderRadius:6,padding:"0.4rem 0.7rem",margin:"0.3rem 0",fontFamily:"monospace"},children:"PR Baru = (CP Aktual + CP Tunggakan) / (CT + CP Tunggakan) × 100%"})'
$prOldBox = '(0,a.jsx)("div",{style:{background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:6,padding:"0.4rem 0.7rem",margin:"0.3rem 0",fontFamily:"monospace"},children:"PR Lama = CP / (CT + CP) × 100%"})'
Replace-ExactlyOnce $prBox "$prOldBox,$prBox" 'formula PR lama dialog'

# Seluruh rate PR/CR ditampilkan dua angka di belakang koma; struktur/warna tabel tidak diubah.
$fourDecimals = ([regex]::Matches($js,[regex]::Escape('.toFixed(4)'))).Count
if ($fourDecimals -ne 7) { throw "Rate 4 desimal harus ditemukan 7 kali, ditemukan $fourDecimals" }
$js = $js.Replace('.toFixed(4)','.toFixed(2)')

if ($js -eq $before) { throw 'Tidak ada perubahan frontend.' }
[IO.File]::WriteAllText($path,$js,$utf8)

$verify = [IO.File]::ReadAllText($path)
foreach ($signature in @(
    '[eScope,eSetScope]=(0,t.useState)(kCanRefresh?"national":"scoped")',
    'visibility:eAP.scope',
    'children:"Kelompok Data:"',
    'label:"Kelompok Nasional"',
    'label:"Kelompok Regional"',
    'placeholder:kCanRefresh?"Semua Kelompok":"Otomatis Sesuai Akun"',
    'PR Lama = CP / (CT + CP) × 100%',
    'CR Lama = CC / (CT + CC) × 100%',
    '.data.pr_lama??0).toFixed(2)',
    '.data.cr_lama??0).toFixed(2)'
)) {
    if (-not $verify.Contains($signature)) { throw "Signature hasil hilang: $signature" }
}
if ($verify.Contains('.toFixed(4)')) { throw 'Masih ada rate 4 desimal.' }

Write-Output "Frontend V3 candidate patched: $path"
Write-Output "SHA256=$((Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant())"

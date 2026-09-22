param([Parameter(Mandatory=$true)][string]$InputFile)

$ErrorActionPreference = 'Stop'
$path = (Resolve-Path -LiteralPath $InputFile).Path
$expectedBaseline = 'e7862f51d22347ad7d542444eb506e6555a26b9e0abec38c7f6f211a98fae314'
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

# Scope dan target wilayah menjadi bagian dari state filter, tanpa mengambil alih filter existing.
Replace-ExactlyOnce '[eKG,eSetKG]=(0,t.useState)([]),[eScope,eSetScope]=(0,t.useState)(kCanRefresh?"national":"scoped"),[eFD,eSetFD]' '[eKG,eSetKG]=(0,t.useState)([]),[eScope,eSetScope]=(0,t.useState)(kCanRefresh?"national":"scoped"),[eRegion,eSetRegion]=(0,t.useState)(null),[eRegionOptions,eSetRegionOptions]=(0,t.useState)([]),[eFD,eSetFD]' 'state regional'
Replace-ExactlyOnce 'kelompok:[],scope:kCanRefresh?"national":"scoped",functionDomain:' 'kelompok:[],scope:kCanRefresh?"national":"scoped",region:null,functionDomain:' 'default applied regional'
Replace-ExactlyOnce 'visibility:kCanRefresh?eAP.scope:void 0,' 'visibility:eAP.scope,scope_satker_id:"scoped"===eAP.scope?eAP.region||void 0:void 0,' 'parameter API scope'
Replace-ExactlyOnce 'kelompok_hitung:kCanRefresh&&eAP.kelompok.length?eAP.kelompok.join(","):void 0,' 'kelompok_hitung:eAP.kelompok.length?eAP.kelompok.join(","):void 0,' 'parameter kelompok fungsi'

# Opsi wilayah berasal dari backend dan sudah dibatasi sesuai hierarki akun.
$metaAnchor = '(0,t.useEffect)(()=>{R.apiAuth.get("/bdb/kinerja-perkara/meta/jenis-kejahatan")'
$metaWithScope = '(0,t.useEffect)(()=>{R.apiAuth.get("/bdb/kinerja-perkara/meta/scope-options").then(e=>{let a=e.data?.data||{};eSetRegionOptions(a.options||[]),a.defaultRegionId&&eSetRegion(e=>e??Number(a.defaultRegionId))}).catch(()=>{}),R.apiAuth.get("/bdb/kinerja-perkara/meta/jenis-kejahatan")'
Replace-ExactlyOnce $metaAnchor $metaWithScope 'loader opsi regional'

$scopeFilter = '(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.6rem",flexWrap:"nowrap"},children:[(0,a.jsx)("span",{style:{fontWeight:700,color:"#64748b",fontSize:"0.82rem",whiteSpace:"nowrap"},children:"Kelompok Data:"}),(0,a.jsx)(j.Dropdown,{value:eScope,options:kCanRefresh?[{label:"Kelompok Nasional",value:"national"}]:[{label:"Kelompok Regional",value:"scoped"}],onChange:e=>eSetScope(e.value),style:{minWidth:"15rem",fontSize:"0.82rem"}})]})'
$scopeAndRegion = '(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.6rem",flexWrap:"nowrap"},children:[(0,a.jsx)("span",{style:{fontWeight:700,color:"#64748b",fontSize:"0.82rem",whiteSpace:"nowrap"},children:"Kelompok Data:"}),(0,a.jsx)(j.Dropdown,{value:eScope,options:[{label:"Kelompok Nasional",value:"national"},{label:"Kelompok Regional",value:"scoped"}],onChange:e=>{eSetScope(e.value),"national"===e.value&&eSetRegion(null)},style:{minWidth:"15rem",fontSize:"0.82rem"}})]}),("scoped"===eScope)&&(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.6rem",flexWrap:"nowrap"},children:[(0,a.jsx)("span",{style:{fontWeight:700,color:"#64748b",fontSize:"0.82rem",whiteSpace:"nowrap"},children:"Wilayah Regional:"}),(0,a.jsx)(j.Dropdown,{value:eRegion,options:eRegionOptions,onChange:e=>eSetRegion(e.value),optionLabel:"label",optionValue:"value",filter:!0,filterBy:"label,tipe",showClear:!0,placeholder:kCanRefresh?"Cari Polda...":"Cari wilayah sendiri...",emptyFilterMessage:"Wilayah tidak ditemukan",virtualScrollerOptions:{itemSize:38},style:{minWidth:"18rem",fontSize:"0.82rem"},itemTemplate:e=>(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.75rem"},children:[(0,a.jsx)("span",{children:e.label}),(0,a.jsx)("small",{style:{color:"#94a3b8"},children:e.tipe})]})})]})'
Replace-ExactlyOnce $scopeFilter $scopeAndRegion 'UI scope dan pencarian wilayah'

# Kelompok Fungsi tetap aktif untuk seluruh level akun dan dikirim sebagai irisan filter.
Replace-ExactlyOnce 'placeholder:kCanRefresh?"Semua Kelompok":"Otomatis Sesuai Akun",disabled:!kCanRefresh,' 'placeholder:"Semua Kelompok",' 'aktifkan kelompok fungsi'

$applyOld = 'onClick:()=>eSetAP({from:el,to:eo,mode:ec,jenis:[...em],golongan:[...ey],iccs:[...ek],kelompok:kCanRefresh?[...eKG]:[],scope:eScope,functionDomain:eFD,modelLp:eModel,closureReason:eClosure,bucketMode:eBucket})'
$applyNew = 'onClick:()=>{"scoped"===eScope&&!eRegion?l.current?.show({severity:"warn",summary:"Pilih Wilayah",detail:"Cari dan pilih wilayah Regional terlebih dahulu."}):eSetAP({from:el,to:eo,mode:ec,jenis:[...em],golongan:[...ey],iccs:[...ek],kelompok:[...eKG],scope:eScope,region:eRegion,functionDomain:eFD,modelLp:eModel,closureReason:eClosure,bucketMode:eBucket})}'
Replace-ExactlyOnce $applyOld $applyNew 'apply semua filter'

if ($js -eq $before) { throw 'Tidak ada perubahan frontend.' }
[IO.File]::WriteAllText($path,$js,$utf8)

$verify = [IO.File]::ReadAllText($path)
foreach ($signature in @(
    '[eRegion,eSetRegion]=(0,t.useState)(null)',
    'scope_satker_id:"scoped"===eAP.scope?eAP.region||void 0:void 0',
    'meta/scope-options',
    'children:"Wilayah Regional:"',
    'filterBy:"label,tipe"',
    'options:[{label:"Kelompok Nasional",value:"national"},{label:"Kelompok Regional",value:"scoped"}]',
    'kelompok:[...eKG]',
    'placeholder:"Semua Kelompok"'
)) {
    if (-not $verify.Contains($signature)) { throw "Signature hasil hilang: $signature" }
}
if ($verify.Contains('disabled:!kCanRefresh')) { throw 'Kelompok Fungsi masih nonaktif untuk akun wilayah.' }
if ($verify.Contains('visibility:kCanRefresh?eAP.scope:void 0')) { throw 'Visibility masih dibatasi role di frontend.' }

Write-Output "Frontend V5 candidate patched: $path"
Write-Output "SHA256=$((Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant())"

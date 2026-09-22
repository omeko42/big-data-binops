param(
    [string]$Root = $PSScriptRoot
)

$ErrorActionPreference = 'Stop'

function Patch-Bundle {
    param(
        [Parameter(Mandatory = $true)][string]$Source,
        [Parameter(Mandatory = $true)][string]$Destination,
        [Parameter(Mandatory = $true)][ValidateSet('client','ssr')][string]$Kind
    )

    $text = [IO.File]::ReadAllText($Source)
    $beforeHash = (Get-FileHash -LiteralPath $Source -Algorithm SHA256).Hash

    if ($Kind -eq 'client') {
        $jsx = 't'
        $sectionHeader = 'O'
        $alert = 'b'
        $tag = 'u'
        $calendar = 'x'
        $fileSearch = 'k'
        $router = 'e'
        $items = 'u'
        $integrasi = 'l'
        $exporter = 'e'
        $helper = @'
function M({title:e,icon:a,items:r,emptyText:n,onLihatSemua:l,onOpenItem:s}){return(0,t.jsxs)("div",{className:"cms-card",style:{minWidth:0,overflow:"hidden",border:"1px solid #e2e8f0",borderRadius:12,boxShadow:"0 8px 24px rgba(15,23,42,0.05)"},children:[(0,t.jsxs)("div",{className:"dash-panel-head",style:{marginBottom:"0.85rem"},children:[(0,t.jsx)("div",{className:"dash-panel-head-left",style:{minWidth:0},children:(0,t.jsxs)("span",{className:"dash-panel-title",style:{display:"flex",alignItems:"center",gap:"0.5rem",minWidth:0},children:[a," ",e]})}),(0,t.jsx)("button",{type:"button",onClick:l,className:"dash-panel-action",children:"Lihat Semua →"})]}),0===r.length?(0,t.jsx)("span",{style:{color:"#94a3b8",fontSize:"0.85rem"},children:n}):(0,t.jsx)("div",{style:{display:"grid",gap:"0.55rem",minWidth:0},children:r.map(e=>(0,t.jsxs)("div",{onClick:()=>s(e.id),onKeyDown:a=>{"Enter"!==a.key&&" "!==a.key||(a.preventDefault(),s(e.id))},role:"button",tabIndex:0,className:"dash-kasus-item",style:{cursor:"pointer",border:"1px solid #e2e8f0",borderRadius:10,padding:"0.65rem 0.8rem",minWidth:0,overflow:"hidden",background:"#fff"},children:[(0,t.jsxs)("div",{style:{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:"0.65rem",minWidth:0,flexWrap:"wrap"},children:[(0,t.jsx)("span",{style:{flex:"1 1 24rem",minWidth:0,fontWeight:800,fontSize:"0.87rem",lineHeight:1.35,color:"#0f172a",textTransform:"uppercase"},children:e.judul||"-"}),(0,t.jsxs)("span",{style:{display:"flex",gap:"0.35rem",flex:"0 0 auto",flexWrap:"wrap",justifyContent:"flex-end"},children:[e.viral&&(0,t.jsx)(u.Tag,{value:e.viral,severity:e.viralSeverity,rounded:!0}),e.tag&&(0,t.jsx)(u.Tag,{value:e.tag,severity:e.tagSeverity,rounded:!0})]})]}),(0,t.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.85rem",flexWrap:"wrap",marginTop:"0.35rem",fontSize:"0.75rem",color:"#64748b",minWidth:0},children:[(0,t.jsx)(u.Tag,{value:e.status,severity:e.statusSeverity,rounded:!0}),(0,t.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:"0.25rem"},children:[(0,t.jsx)(x.CalendarDays,{size:12})," ",e.tanggal]}),(0,t.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:"0.25rem",minWidth:0,flex:"1 1 20rem"},children:[(0,t.jsx)(k.FileSearch,{size:12,style:{flex:"0 0 auto"}})," ",(0,t.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},title:e.lpInfo,children:e.lpInfo})]})]})]},e.id))})]})}
'@
    } else {
        $jsx = 'b'
        $sectionHeader = 'H'
        $alert = 't'
        $tag = 'k'
        $calendar = 'v'
        $fileSearch = 'w'
        $router = 'a'
        $items = 'k'
        $integrasi = 'f'
        $exporter = 'a'
        $helper = @'
function M({title:a,icon:c,items:d,emptyText:e,onLihatSemua:f,onOpenItem:g}){return(0,b.jsxs)("div",{className:"cms-card",style:{minWidth:0,overflow:"hidden",border:"1px solid #e2e8f0",borderRadius:12,boxShadow:"0 8px 24px rgba(15,23,42,0.05)"},children:[(0,b.jsxs)("div",{className:"dash-panel-head",style:{marginBottom:"0.85rem"},children:[(0,b.jsx)("div",{className:"dash-panel-head-left",style:{minWidth:0},children:(0,b.jsxs)("span",{className:"dash-panel-title",style:{display:"flex",alignItems:"center",gap:"0.5rem",minWidth:0},children:[c," ",a]})}),(0,b.jsx)("button",{type:"button",onClick:f,className:"dash-panel-action",children:"Lihat Semua →"})]}),0===d.length?(0,b.jsx)("span",{style:{color:"#94a3b8",fontSize:"0.85rem"},children:e}):(0,b.jsx)("div",{style:{display:"grid",gap:"0.55rem",minWidth:0},children:d.map(a=>(0,b.jsxs)("div",{onClick:()=>g(a.id),onKeyDown:c=>{"Enter"!==c.key&&" "!==c.key||(c.preventDefault(),g(a.id))},role:"button",tabIndex:0,className:"dash-kasus-item",style:{cursor:"pointer",border:"1px solid #e2e8f0",borderRadius:10,padding:"0.65rem 0.8rem",minWidth:0,overflow:"hidden",background:"#fff"},children:[(0,b.jsxs)("div",{style:{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:"0.65rem",minWidth:0,flexWrap:"wrap"},children:[(0,b.jsx)("span",{style:{flex:"1 1 24rem",minWidth:0,fontWeight:800,fontSize:"0.87rem",lineHeight:1.35,color:"#0f172a",textTransform:"uppercase"},children:a.judul||"-"}),(0,b.jsxs)("span",{style:{display:"flex",gap:"0.35rem",flex:"0 0 auto",flexWrap:"wrap",justifyContent:"flex-end"},children:[a.viral&&(0,b.jsx)(k.Tag,{value:a.viral,severity:a.viralSeverity,rounded:!0}),a.tag&&(0,b.jsx)(k.Tag,{value:a.tag,severity:a.tagSeverity,rounded:!0})]})]}),(0,b.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.85rem",flexWrap:"wrap",marginTop:"0.35rem",fontSize:"0.75rem",color:"#64748b",minWidth:0},children:[(0,b.jsx)(k.Tag,{value:a.status,severity:a.statusSeverity,rounded:!0}),(0,b.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:"0.25rem"},children:[(0,b.jsx)(v.CalendarDays,{size:12})," ",a.tanggal]}),(0,b.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:"0.25rem",minWidth:0,flex:"1 1 20rem"},children:[(0,b.jsx)(w.FileSearch,{size:12,style:{flex:"0 0 auto"}})," ",(0,b.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},title:a.lpInfo,children:a.lpInfo})]})]})]},a.id))})]})}
'@
    }

    $helperStart = $text.IndexOf('function M(')
    $helperEnd = $text.IndexOf("$exporter.s([`"default`"", $helperStart)
    if ($helperStart -lt 0 -or $helperEnd -lt 0) { throw "Helper M tidak ditemukan pada $Kind." }
    $text = $text.Substring(0, $helperStart) + $helper.Trim() + $text.Substring($helperEnd)

    foreach ($endpoint in @('kasus-menonjol','kasus-atensi')) {
        $apiOld = "/bdb/$endpoint`",{params:{row:5,page:1}}"
        $apiNew = "/bdb/$endpoint`",{params:{row:6,page:1}}"
        if (($text.Split($apiOld).Count - 1) -ne 1) { throw "Request $endpoint baseline tidak persis satu pada $Kind." }
        $text = $text.Replace($apiOld, $apiNew)
    }

    $sorotanTitle = 'title:"Sorotan"'
    $titleIndex = $text.IndexOf($sorotanTitle)
    $sectionAnchor = 'className:"dash-section",children:['
    $anchorIndex = $text.LastIndexOf($sectionAnchor, $titleIndex)
    $sectionPrefix = "(0,${jsx}.jsxs)"
    $sectionStart = if ($anchorIndex -ge 0) { $text.LastIndexOf($sectionPrefix, $anchorIndex) } else { -1 }
    $endMarker = ",${integrasi}?.integrasi&&"
    $sectionEnd = $text.IndexOf($endMarker, $titleIndex)
    if ($titleIndex -lt 0 -or $anchorIndex -lt 0 -or $sectionStart -lt 0 -or $sectionEnd -lt 0) { throw "Blok Sorotan tidak ditemukan pada $Kind." }

    if ($Kind -eq 'client') {
        $section = @'
(0,t.jsxs)("div",{className:"dash-section",children:[(0,t.jsx)(O,{icon:(0,t.jsx)(b.AlertTriangle,{size:15}),title:"Sorotan",iconBg:"#fffbeb",iconColor:"#d97706"}),(0,t.jsx)(M,{title:"Kasus Atensi / Menonjol (Susjol)",icon:(0,t.jsx)(b.AlertTriangle,{size:15,style:{color:"#d97706"}}),emptyText:"Belum ada kasus atensi/menonjol.",onLihatSemua:()=>e.push("/cms/laporan/kasus-menonjol/lihat"),items:[...u.map(e=>({id:`menonjol:${e.id}`,judul:e.judul,viral:"tidak viral"===e.skala_viral?"Tidak Viral":"Viral",viralSeverity:"tidak viral"===e.skala_viral?"secondary":"danger",tag:"nasional"===e.skala_viral?"Nasional":"regional"===e.skala_viral?"Regional":void 0,tagSeverity:"nasional"===e.skala_viral?"danger":"regional"===e.skala_viral?"warning":void 0,status:e.rilis?"Sudah Rilis":"Tidak Rilis",statusSeverity:e.rilis?"success":"danger",tanggal:e.rilis?I(e.tanggal_rilis):"—",lpInfo:R(e.jumlah_lp,e.first_no_laporan)})),...k.map(e=>({id:`atensi:${e.id}`,judul:e.judul,tag:e.level_atensi?e.level_atensi.charAt(0).toUpperCase()+e.level_atensi.slice(1):"Atensi",tagSeverity:"tinggi"===e.level_atensi?"danger":"sedang"===e.level_atensi?"warning":void 0,status:"selesai"===e.status_atensi?"Selesai":"Aktif",statusSeverity:"selesai"===e.status_atensi?"secondary":"success",tanggal:I(e.tanggal_atensi),lpInfo:R(e.jumlah_lp,e.first_no_laporan)}))].sort((e,t)=>{let a="Nasional"===e.tag?0:"Regional"===e.tag?1:2,r="Nasional"===t.tag?0:"Regional"===t.tag?1:2;return a-r}).slice(0,6),onOpenItem:t=>{let[a,r]=String(t).split(":");e.push("atensi"===a?`/cms/laporan/kasus-atensi/lihat?open=${r}`:`/cms/laporan/kasus-menonjol/lihat?open=${r}`)}})]})
'@
    } else {
        $section = @'
(0,b.jsxs)("div",{className:"dash-section",children:[(0,b.jsx)(H,{icon:(0,b.jsx)(t.AlertTriangle,{size:15}),title:"Sorotan",iconBg:"#fffbeb",iconColor:"#d97706"}),(0,b.jsx)(M,{title:"Kasus Atensi / Menonjol (Susjol)",icon:(0,b.jsx)(t.AlertTriangle,{size:15,style:{color:"#d97706"}}),emptyText:"Belum ada kasus atensi/menonjol.",onLihatSemua:()=>a.push("/cms/laporan/kasus-menonjol/lihat"),items:[...k.map(a=>({id:`menonjol:${a.id}`,judul:a.judul,viral:"tidak viral"===a.skala_viral?"Tidak Viral":"Viral",viralSeverity:"tidak viral"===a.skala_viral?"secondary":"danger",tag:"nasional"===a.skala_viral?"Nasional":"regional"===a.skala_viral?"Regional":void 0,tagSeverity:"nasional"===a.skala_viral?"danger":"regional"===a.skala_viral?"warning":void 0,status:a.rilis?"Sudah Rilis":"Tidak Rilis",statusSeverity:a.rilis?"success":"danger",tanggal:a.rilis?E(a.tanggal_rilis):"—",lpInfo:F(a.jumlah_lp,a.first_no_laporan)})),...w.map(a=>({id:`atensi:${a.id}`,judul:a.judul,tag:a.level_atensi?a.level_atensi.charAt(0).toUpperCase()+a.level_atensi.slice(1):"Atensi",tagSeverity:"tinggi"===a.level_atensi?"danger":"sedang"===a.level_atensi?"warning":void 0,status:"selesai"===a.status_atensi?"Selesai":"Aktif",statusSeverity:"selesai"===a.status_atensi?"secondary":"success",tanggal:E(a.tanggal_atensi),lpInfo:F(a.jumlah_lp,a.first_no_laporan)}))].sort((a,b)=>{let c="Nasional"===a.tag?0:"Regional"===a.tag?1:2,d="Nasional"===b.tag?0:"Regional"===b.tag?1:2;return c-d}).slice(0,6),onOpenItem:b=>{let[c,d]=String(b).split(":");a.push("atensi"===c?`/cms/laporan/kasus-atensi/lihat?open=${d}`:`/cms/laporan/kasus-menonjol/lihat?open=${d}`)}})]})
'@
    }

    $text = $text.Substring(0, $sectionStart) + $section.Trim() + $text.Substring($sectionEnd)

    $required = @(
        'Kasus Atensi / Menonjol (Susjol)',
        'viral:"tidak viral"',
        '"Tidak Rilis"',
        '/bdb/kasus-menonjol",{params:{row:6,page:1}}',
        '/bdb/kasus-atensi",{params:{row:6,page:1}}',
        'role:"button"',
        'tabIndex:0'
    )
    foreach ($needle in $required) {
        if (-not $text.Contains($needle)) { throw "Marker hasil '$needle' tidak ditemukan pada $Kind." }
    }
    if ($text.Contains('title:"Kasus Atensi (Susatensi)"') -or $text.Contains('title:"Operasi & Satgas"')) {
        throw "Kartu Sorotan lama masih tersisa pada $Kind."
    }

    [IO.File]::WriteAllText($Destination, $text, [Text.UTF8Encoding]::new($false))
    $afterHash = (Get-FileHash -LiteralPath $Destination -Algorithm SHA256).Hash
    [pscustomobject]@{
        Kind = $Kind
        SourceHash = $beforeHash
        CandidateHash = $afterHash
        SourceBytes = (Get-Item -LiteralPath $Source).Length
        CandidateBytes = (Get-Item -LiteralPath $Destination).Length
    }
}

$result = @(
    Patch-Bundle -Source (Join-Path $Root 'dashboard-client.active-baseline.js') -Destination (Join-Path $Root 'dashboard-client.candidate.js') -Kind client
    Patch-Bundle -Source (Join-Path $Root 'dashboard-ssr.baseline.js') -Destination (Join-Path $Root 'dashboard-ssr.candidate.js') -Kind ssr
)

$result | Format-Table -AutoSize

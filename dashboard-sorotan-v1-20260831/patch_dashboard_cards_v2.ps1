$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$clientPath = Join-Path $root 'dashboard-client.candidate.js'
$ssrPath = Join-Path $root 'dashboard-ssr.candidate.js'
$clientOut = Join-Path $root 'dashboard-client.cards-v2.js'
$ssrOut = Join-Path $root 'dashboard-ssr.cards-v2.js'

function Replace-Once {
    param(
        [string]$Text,
        [string]$Old,
        [string]$New,
        [string]$Label
    )
    $first = $Text.IndexOf($Old, [StringComparison]::Ordinal)
    if ($first -lt 0) { throw "Marker tidak ditemukan: $Label" }
    $second = $Text.IndexOf($Old, $first + $Old.Length, [StringComparison]::Ordinal)
    if ($second -ge 0) { throw "Marker lebih dari satu: $Label" }
    return $Text.Substring(0, $first) + $New + $Text.Substring($first + $Old.Length)
}

function Replace-SorotanChildren {
    param(
        [string]$Text,
        [string]$StartMarker,
        [string]$EndMarker,
        [string]$Runtime,
        [string]$Router,
        [string]$OpsRows,
        [string]$DateFormatter,
        [string]$FlagModule
    )
    $start = $Text.IndexOf($StartMarker, [StringComparison]::Ordinal)
    if ($start -lt 0) { throw "Awal card Atensi tidak ditemukan ($Runtime)" }
    $end = $Text.IndexOf($EndMarker, $start, [StringComparison]::Ordinal)
    if ($end -lt 0) { throw "Akhir grid Sorotan tidak ditemukan ($Runtime)" }
    $atensi = $Text.Substring($start, $end - $start)

    $ops = @'
(0,__RUNTIME__.jsx)(M,{title:"Operasi & Satgas",icon:(0,__RUNTIME__.jsx)(__FLAG__.Flag,{size:15,style:{color:"#2563eb"}}),emptyText:"Belum ada operasi/satgas.",onLihatSemua:()=>__ROUTER__.push("/cms/master/operasi-satgas"),items:__OPS__.map(e=>({id:e.id,judul:e.nama,tag:"SATGAS"===e.jenis?"Satgas":"Operasi",tagSeverity:"SATGAS"===e.jenis?"info":void 0,status:"SELESAI"===e.status_tampil?"Selesai":"NONAKTIF"===e.status_tampil?"Nonaktif":"Aktif",statusSeverity:"SELESAI"===e.status_tampil?"secondary":"NONAKTIF"===e.status_tampil?"warning":"success",tanggal:__DATE__(e.tanggal_mulai),lpInfo:`${e.jumlah_lp||0} LP`})),onOpenItem:t=>__ROUTER__.push(`/cms/master/operasi-satgas?open=${t}`)})
'@
    $ops = $ops.Trim().Replace('__RUNTIME__', $Runtime).Replace('__FLAG__', $FlagModule).Replace('__ROUTER__', $Router).Replace('__OPS__', $OpsRows).Replace('__DATE__', $DateFormatter)
    $dpo = @'
(0,__RUNTIME__.jsx)(M,{title:"DPO",icon:(0,__RUNTIME__.jsx)("i",{className:"pi pi-user-minus",style:{color:"#dc2626"}}),emptyText:"Belum ada DPO.",onLihatSemua:()=>__ROUTER__.push("/cms/laporan/rekap-pihak-terlibat"),items:dpoRows.map(e=>({id:e.nama||e.nik||String(e.row_id||e.id||""),judul:e.nama||"Tanpa Nama",tag:"DPO",tagSeverity:"danger",status:"DORS"===e.sumber?"DORS":"DOKUMEN"===e.sumber?"Dokumen":"Manual",statusSeverity:"DORS"===e.sumber?"info":"DOKUMEN"===e.sumber?"warning":"success",tanggal:__DATE__(e.tanggal_laporan||e.tanggal_dokumen||e.created_at),lpInfo:e.no_laporan||e.kejahatan||"Belum terhubung LP"})),onOpenItem:t=>__ROUTER__.push(`/cms/laporan/rekap-pihak-terlibat?search=${encodeURIComponent(String(t))}`)})
'@
    $dpo = $dpo.Trim().Replace('__RUNTIME__', $Runtime).Replace('__ROUTER__', $Router).Replace('__DATE__', $DateFormatter)
    $replacement = '(0,' + $Runtime + '.jsxs)("div",{className:"dash-grid",style:{marginTop:0,gridTemplateColumns:"repeat(auto-fit,minmax(20rem,1fr))"},children:[(0,' + $Runtime + '.jsx)("div",{style:{gridColumn:"1 / -1"},children:' + $atensi + '}),' + $ops + ',' + $dpo + ']})'
    return $Text.Substring(0, $start) + $replacement + $Text.Substring($end)
}

$client = [IO.File]::ReadAllText($clientPath)
$client = Replace-Once $client '[B,H]=(0,a.useState)([]),[$,U]=(0,a.useState)([])' '[B,H]=(0,a.useState)([]),[dpoRows,setDpoRows]=(0,a.useState)([]),[$,U]=(0,a.useState)([])' 'client state DPO'
$client = Replace-Once $client 'let[t,a,r,n,l,i]=await Promise.all([' 'let[t,a,r,n,l,dpoResponse,i]=await Promise.all([' 'client tuple DPO'
$client = Replace-Once $client 'p.apiAuth.get("/bdb/operasi-satgas",{params:{row:5,page:1,status:"AKTIF"}}).catch(()=>null),el(ee,et)' 'p.apiAuth.get("/bdb/operasi-satgas",{params:{row:5,page:1,status:"AKTIF"}}).catch(()=>null),p.apiAuth.get("/bdb/pihak-terlibat",{params:{page:1,row:5,keterlibatan:"DPO"}}).catch(()=>null),el(ee,et)' 'client fetch DPO'
$client = Replace-Once $client 'l&&H(l.data?.data??[]),U(i)' 'l&&H(l.data?.data??[]),dpoResponse&&setDpoRows(dpoResponse.data?.data??[]),U(i)' 'client setter DPO'
$client = Replace-SorotanChildren $client '(0,t.jsx)(M,{title:"Kasus Atensi / Menonjol (Susjol)"' ']}),l?.integrasi' 't' 'e' 'B' 'I' 'w'

$ssr = [IO.File]::ReadAllText($ssrPath)
$ssr = Replace-Once $ssr '[O,P]=(0,c.useState)([]),[Q,R]=(0,c.useState)([])' '[O,P]=(0,c.useState)([]),[dpoRows,setDpoRows]=(0,c.useState)([]),[Q,R]=(0,c.useState)([])' 'SSR state DPO'
$ssr = Replace-Once $ssr 'let[b,c,d,e,f,h]=await Promise.all([' 'let[b,c,d,e,f,dpoResponse,h]=await Promise.all([' 'SSR tuple DPO'
$ssr = Replace-Once $ssr 'n.apiAuth.get("/bdb/operasi-satgas",{params:{row:5,page:1}}).catch(()=>null),af(aa,ab)' 'n.apiAuth.get("/bdb/operasi-satgas",{params:{row:5,page:1}}).catch(()=>null),n.apiAuth.get("/bdb/pihak-terlibat",{params:{page:1,row:5,keterlibatan:"DPO"}}).catch(()=>null),af(aa,ab)' 'SSR fetch DPO'
$ssr = Replace-Once $ssr 'f&&P(f.data?.data??[]),R(h)' 'f&&P(f.data?.data??[]),dpoResponse&&setDpoRows(dpoResponse.data?.data??[]),R(h)' 'SSR setter DPO'
$ssr = Replace-SorotanChildren $ssr '(0,b.jsx)(M,{title:"Kasus Atensi / Menonjol (Susjol)"' ']}),f?.integrasi' 'b' 'a' 'O' 'E' 'x'

[IO.File]::WriteAllText($clientOut, $client, [Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText($ssrOut, $ssr, [Text.UTF8Encoding]::new($false))

Write-Output "client=$clientOut"
Write-Output "ssr=$ssrOut"

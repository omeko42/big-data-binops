$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$clientOldName = '00l7wgk9jmf2_.js'
$clientNewName = '00l7wgk9jmf2_-user-satker-fix-20260812.js'
$clientOldPath = Join-Path $root ".next\static\chunks\$clientOldName"
$clientNewPath = Join-Path $root ".next\static\chunks\$clientNewName"
$ssrPath = Join-Path $root '.next\server\chunks\ssr\_1_t8gg6._.js'

function Replace-ExactlyOnce {
    param(
        [string]$Path,
        [string]$Old,
        [string]$New,
        [string]$Label
    )

    $content = [System.IO.File]::ReadAllText($Path)
    $count = ([regex]::Matches($content, [regex]::Escape($Old))).Count
    if ($count -ne 1) {
        throw "${Label}: expected exactly 1 match in $Path, found $count"
    }

    [System.IO.File]::WriteAllText($Path, $content.Replace($Old, $New), [System.Text.UTF8Encoding]::new($false))
}

$clientHandlerOld = 'async function h(e,t){let n=f.slice(0,e),r=p.slice(0,e+1);t&&(n[e]=t,t.has_children&&(r[e+1]=await b(t.id))),m(n),d(r)}'
$clientHandlerNew = 'async function h(e,t){let n=f.slice(0,e),r=p.slice(0,e+1);t&&(n[e]=t,t.has_children&&(r[e+1]=await b(t.id))),m(n),d(r),y.current(n.length?n[n.length-1]:null)}'
$clientEffectOld = '(0,n.useEffect)(()=>{y.current(f.length?f[f.length-1]:null)},[f]),'

$ssrHandlerOld = 'async function r(a,b){let c=n.slice(0,a),d=l.slice(0,a+1);b&&(c[a]=b,b.has_children&&(d[a+1]=await q(b.id))),o(c),m(d)}'
$ssrHandlerNew = 'async function r(a,b){let c=n.slice(0,a),d=l.slice(0,a+1);b&&(c[a]=b,b.has_children&&(d[a+1]=await q(b.id))),o(c),m(d),p.current(c.length?c[c.length-1]:null)}'
$ssrEffectOld = '(0,c.useEffect)(()=>{p.current(n.length?n[n.length-1]:null)},[n]),'

Replace-ExactlyOnce -Path $clientOldPath -Old $clientHandlerOld -New $clientHandlerNew -Label 'client change handler'
Replace-ExactlyOnce -Path $clientOldPath -Old $clientEffectOld -New '' -Label 'client hydration effect'
Replace-ExactlyOnce -Path $ssrPath -Old $ssrHandlerOld -New $ssrHandlerNew -Label 'SSR change handler'
Replace-ExactlyOnce -Path $ssrPath -Old $ssrEffectOld -New '' -Label 'SSR hydration effect'

Copy-Item -LiteralPath $clientOldPath -Destination $clientNewPath

$referenceFiles = Get-ChildItem -LiteralPath (Join-Path $root '.next') -Recurse -File | Where-Object {
    $_.Extension -in '.js', '.json', '.html', '.txt'
}

$rewrittenFiles = 0
$rewrittenReferences = 0
foreach ($file in $referenceFiles) {
    if ($file.FullName -eq $clientOldPath -or $file.FullName -eq $clientNewPath) {
        continue
    }

    $content = [System.IO.File]::ReadAllText($file.FullName)
    $count = ([regex]::Matches($content, [regex]::Escape($clientOldName))).Count
    if ($count -gt 0) {
        [System.IO.File]::WriteAllText(
            $file.FullName,
            $content.Replace($clientOldName, $clientNewName),
            [System.Text.UTF8Encoding]::new($false)
        )
        $rewrittenFiles++
        $rewrittenReferences += $count
    }
}

if ($rewrittenReferences -lt 1) {
    throw "No Next.js manifest references to $clientOldName were rewritten"
}

Write-Output "Patched client chunk: $clientNewName"
Write-Output "Patched SSR chunk: $ssrPath"
Write-Output "Rewritten manifest/reference files: $rewrittenFiles"
Write-Output "Rewritten references: $rewrittenReferences"

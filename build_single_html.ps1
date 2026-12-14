param(
    [string]$OutHtml = ""
)
$ErrorActionPreference = 'Stop'
$baseDir = $PSScriptRoot
if (-not $OutHtml) {
    $parentDir = Split-Path -Path $baseDir -Parent
    $OutHtml = Join-Path $parentDir "zuqiudage-v47-single.html"
}
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$html = [System.IO.File]::ReadAllText((Join-Path $baseDir "index.html"), [System.Text.Encoding]::UTF8)
$css  = [System.IO.File]::ReadAllText((Join-Path $baseDir "css\style.css"), [System.Text.Encoding]::UTF8)

$html = $html.Replace('<link rel="stylesheet" href="./css/style.css" />', "<style>`n$css`n</style>")
$scripts = @("data.js", "live_profiles.js", "engine.js", "buy_tags.js", "today.js", "verify.js", "handbook.js", "radar.js")
foreach ($s in $scripts) {
    $jsContent = [System.IO.File]::ReadAllText((Join-Path $baseDir "js\$s"), [System.Text.Encoding]::UTF8)
    $tag = "<script src=`"./js/$s`"></script>"
    $html = $html.Replace($tag, "<script>`n$jsContent`n</script>")
}
[System.IO.File]::WriteAllText($OutHtml, $html, $utf8NoBom)
Write-Host ("Built single HTML: {0} ({1:N1} KB)" -f $OutHtml, ((Get-Item -LiteralPath $OutHtml).Length / 1KB))

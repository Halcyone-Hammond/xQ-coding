param([switch]$Verify, [switch]$Restore, [switch]$StageOnly)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing
$root = (Get-Location).Path
$cache = Join-Path $root '.local'
$sdk = Join-Path $cache 'webview\sdk'
$version = '1.0.2903.40'
$node = (Get-Command node.exe).Source
$llama = Split-Path (& $node -p "require('./local.cjs').findRuntime()")
if ($Restore) {
    [IO.Directory]::CreateDirectory((Split-Path $sdk)) | Out-Null
    if (-not (Test-Path -LiteralPath $sdk)) {
        $package = Join-Path $cache 'webview\sdk.zip'
        Invoke-WebRequest -UseBasicParsing -Uri "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile $package
        if ((Get-FileHash -LiteralPath $package).Hash -ne 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74') { throw "SDK hash mismatch" }
        [IO.Compression.ZipFile]::ExtractToDirectory($package,$sdk)
    }
    $nodeVersion = & $node -v
    Invoke-WebRequest -UseBasicParsing -Uri "https://raw.githubusercontent.com/nodejs/node/$nodeVersion/LICENSE" -OutFile "$cache\LICENSE-node.txt"
    Invoke-WebRequest -UseBasicParsing -Uri "https://raw.githubusercontent.com/ggml-org/llama.cpp/b11671/LICENSE" -OutFile "$cache\LICENSE-llama.txt"
}
& $node build.cjs
if ($LASTEXITCODE) { throw 'Page build failed' }
$temp = Join-Path $cache ('desktop\' + [guid]::NewGuid().ToString('N'))
$stage = Join-Path $temp 'payload'
foreach ($dir in @('src','runtime','licenses')) { [IO.Directory]::CreateDirectory((Join-Path $stage $dir)) | Out-Null }
$lib = Join-Path $sdk 'lib\net462'
$core = Join-Path $lib 'Microsoft.Web.WebView2.Core.dll'
$forms = Join-Path $lib 'Microsoft.Web.WebView2.WinForms.dll'
Copy-Item -LiteralPath $core,$forms,"$sdk\runtimes\win-x64\native\WebView2Loader.dll" -Destination $stage
Copy-Item -LiteralPath "$sdk\NOTICE.txt","$sdk\LICENSE.txt","$cache\LICENSE-llama.txt","$cache\LICENSE-node.txt" -Destination "$stage\licenses"
Copy-Item -LiteralPath 'index.html','JUICERS.json','server.cjs','local.cjs','model-packs.cjs','local-model.json','vault.cjs','desktop\host.cjs' -Destination $stage
Copy-Item -Path 'src\*.js','src\*.json' -Destination "$stage\src"
Copy-Item -LiteralPath $node -Destination $stage
Copy-Item -LiteralPath "$llama\llama-server.exe","$llama\llama-server-impl.dll","$llama\llama.dll","$llama\llama-common.dll","$llama\mtmd.dll","$llama\libomp.dll","$llama\LICENSE-LLVM-OpenMP" -Destination "$stage\runtime"
Copy-Item -Path "$llama\ggml*.dll" -Destination "$stage\runtime"
$binaryDir = Split-Path $node
Copy-Item -Path "$binaryDir\msvcp140*.dll","$binaryDir\vcruntime140*.dll","$binaryDir\concrt140.dll" -Destination $stage
# Both node.exe and the model runtime can find the bundled C++ runtime.
$zip = Join-Path $temp 'app.zip'
[IO.Compression.ZipFile]::CreateFromDirectory($stage,$zip,[IO.Compression.CompressionLevel]::Fastest,$false)
$icon = Join-Path $temp 'crt.ico'
$bmp = [Drawing.Bitmap]::new(64,64)
$gfx = [Drawing.Graphics]::FromImage($bmp)
$gfx.SmoothingMode = 'AntiAlias'
$gold = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#edaa42'))
$black = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#301d0d'))
$green = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#283a0f'))
$pen = [Drawing.Pen]::new([Drawing.ColorTranslator]::FromHtml('#dfff74'),5)
$pen.StartCap = $pen.EndCap = 'Round'
$gfx.FillRectangle($black,4,7,56,50)
$gfx.FillRectangle($gold,1,10,62,44)
$gfx.FillRectangle($black,4,13,46,38)
$gfx.FillEllipse($green,5,14,44,36)
$gfx.DrawLines($pen,[Drawing.Point[]]@([Drawing.Point]::new(17,25),[Drawing.Point]::new(25,32),[Drawing.Point]::new(17,39)))
$gfx.DrawLine($pen,30,39,38,39)
$gfx.FillEllipse($black,52,17,8,8)
$gfx.FillEllipse($black,52,29,8,8)
$stream = [IO.File]::Create($icon)
[Drawing.Icon]::FromHandle($bmp.GetHicon()).Save($stream)
$stream.Dispose()
$gfx.Dispose()
$bmp.Dispose()
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$name = 'MAX COOKING.exe'
$options = @()
if ($Verify) { $options = @('/define:VERIFY','desktop\Verify.cs'); $name = 'MAX COOKING.verify.exe' }
& $csc /nologo /codepage:65001 /target:winexe /platform:x64 /optimize+ /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll "/r:$core" "/r:$forms" "/win32icon:$icon" "/resource:$zip,Cooking.App" "/out:$temp\$name" desktop\Main.cs @options
if ($LASTEXITCODE) { throw 'Compilation failed' }
if ($StageOnly) {
    Get-Item -LiteralPath "$temp\$name" | Select-Object -ExpandProperty FullName
    return
}
Copy-Item -LiteralPath "$temp\$name" -Destination $root
Get-Item -LiteralPath $name | Select-Object FullName,Length

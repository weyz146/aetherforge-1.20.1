# Builds Aetherforge Version Checker (Forge 1.20.1 - 47.4.32) using Prism JDK 17 + SRG libraries
$ErrorActionPreference = "Stop"

$ModRoot = $PSScriptRoot
$RepoRoot = Split-Path -Parent (Split-Path -Parent $ModRoot)
$GammaBin = "C:\Users\weyz\AppData\Roaming\PrismLauncher\java\java-runtime-gamma\bin"
$Javac = Join-Path $GammaBin "javac.exe"
$JarExe = Join-Path $GammaBin "jar.exe"
$PrismLibs = "C:\Users\weyz\AppData\Roaming\PrismLauncher\libraries"

$BuildDir = Join-Path $ModRoot "build"
$ClassesDir = Join-Path $BuildDir "classes"
$OutJar = Join-Path $BuildDir "aetherforge_checker-1.1.1.jar"

if (Test-Path $BuildDir) { Remove-Item $BuildDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path $ClassesDir | Out-Null

# Collect Forge 47.4.32 + Minecraft 1.20.1 SRG + all runtime jars from Prism libraries
$cpJars = @(
    "$PrismLibs\net\minecraftforge\forge\1.20.1-47.4.32\forge-1.20.1-47.4.32-universal.jar",
    "$PrismLibs\net\minecraftforge\forge\1.20.1-47.4.32\forge-1.20.1-47.4.32-client.jar",
    "$PrismLibs\net\minecraft\client\1.20.1-20230612.114412\client-1.20.1-20230612.114412-srg.jar"
)
$extraJars = Get-ChildItem -Path $PrismLibs -Recurse -Filter "*.jar" | Where-Object {
    $_.FullName -notmatch "client-1\.20\.1-.*-(slim|extra)\.jar|minecraft-1\.20\.1-client\.jar|forge-1\.20\.1-47\.4\.32-installer\.jar|natives-windows"
} | Select-Object -ExpandProperty FullName
$cp = (($cpJars + $extraJars) | Select-Object -Unique) -join ";"

$javaFiles = @(Get-ChildItem -Path (Join-Path $ModRoot "src") -Recurse -Filter "*.java" | Select-Object -ExpandProperty FullName)
Write-Host "Compiling $($javaFiles.Count) Java sources with JDK 17..." -ForegroundColor Cyan

$cpPosix = $cp.Replace("\", "/")
$clsPosix = $ClassesDir.Replace("\", "/")
$argFile = Join-Path $BuildDir "javac_args.txt"
$argsLines = @(
    "-encoding", "UTF-8",
    "--release", "17",
    "-cp", "`"$cpPosix`"",
    "-d", "`"$clsPosix`""
) + ($javaFiles | ForEach-Object { "`"$($_.Replace('\', '/'))`"" })
[System.IO.File]::WriteAllLines($argFile, $argsLines, (New-Object System.Text.UTF8Encoding($false)))

& $Javac "@$argFile"
if ($LASTEXITCODE -ne 0) { throw "javac compilation failed!" }

# Copy resources (mods.toml, pack.mcmeta, logo)
Copy-Item -Path (Join-Path $ModRoot "resources\*") -Destination $ClassesDir -Recurse -Force
$logoSrc = Join-Path $RepoRoot "overrides\kubejs\assets\kubejs\textures\item\aetherphone.png"
if (Test-Path $logoSrc) {
    Copy-Item -Path $logoSrc -Destination (Join-Path $ClassesDir "aetherforge_checker_logo.png") -Force
}

# Create clean MANIFEST.MF with FML metadata
$mfPath = Join-Path $BuildDir "MANIFEST.MF"
$mfContent = @"
Manifest-Version: 1.0
Specification-Title: aetherforge_checker
Specification-Vendor: Aetherforge Team
Specification-Version: 1
Implementation-Title: Aetherforge Core & Cinematics
Implementation-Version: 1.1.1
Implementation-Vendor: Aetherforge Team

"@
[System.IO.File]::WriteAllText($mfPath, $mfContent, (New-Object System.Text.UTF8Encoding($false)))

& $JarExe cfm $OutJar $mfPath -C $ClassesDir .
if ($LASTEXITCODE -ne 0) { throw "jar packaging failed!" }

$fi = Get-Item $OutJar
$sha1 = (Get-FileHash $OutJar -Algorithm SHA1).Hash.ToLower()
$sha512 = (Get-FileHash $OutJar -Algorithm SHA512).Hash.ToLower()
Write-Host ("SUCCESS! Built {0} ({1:N1} KB)" -f $fi.Name, ($fi.Length / 1KB)) -ForegroundColor Green
Write-Host "  SHA1:   $sha1" -ForegroundColor DarkGray
Write-Host "  SHA512: $sha512" -ForegroundColor DarkGray

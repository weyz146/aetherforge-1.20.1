# AETHERFORGE: RIFT LEGACY - Publish Modpack Manifest, Relay Scripts & Mods to Google Drive (Owner Tool)
# Синхронизирует все моды, overrides_patch.zip, файлы самого Aetherforge-Relay и pack_manifest.json
# в AetherforgeWorld/modpack/ на Google Диске, чтобы все друзья обновлялись в 1 клик через Aetherforge-Update.bat!
param(
    [string]$Version = "3.3.0",
    [string]$ModsSourceDir = "",
    [string]$PatchZipPath = ""
)

$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "lib\relay_common.ps1")

$RepoRoot = Split-Path -Parent $script:RelayRoot
$Scratch  = "C:\Users\weyz\.gemini\antigravity\brain\c15a2ba4-cedf-4f5b-a384-d3d9edff2472\scratch"

if (-not $ModsSourceDir) {
    $cand1 = Join-Path $Scratch "jars"
    $cand2 = (Get-LocalConfig).game_dir + "\mods"
    $ModsSourceDir = if (Test-Path $cand1) { $cand1 } else { $cand2 }
}
if (-not $PatchZipPath) {
    $candP = Join-Path $Scratch "release_v$Version\Aetherforge-Rift-Legacy-1.20.1-v$Version-patch.zip"
    if (Test-Path $candP) { $PatchZipPath = $candP }
}
if (-not $PatchZipPath -or -not (Test-Path -LiteralPath $PatchZipPath)) {
    # Build fresh overrides_patch.zip straight from repo overrides/
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $PatchZipPath = Join-Path $script:LogsDir "overrides_patch.zip"
    if (Test-Path -LiteralPath $PatchZipPath) { Remove-Item -LiteralPath $PatchZipPath -Force }
    $ovRoot = Join-Path $RepoRoot "overrides"
    $fs = [System.IO.File]::Open($PatchZipPath, [System.IO.FileMode]::Create)
    $za = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create)
    Get-ChildItem -LiteralPath $ovRoot -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Substring($ovRoot.Length + 1).Replace("\", "/")
        $en = $za.CreateEntry($rel, [System.IO.Compression.CompressionLevel]::Optimal)
        $zs = $en.Open(); $inF = [System.IO.File]::OpenRead($_.FullName); $inF.CopyTo($zs); $inF.Close(); $zs.Close()
    }
    $za.Dispose(); $fs.Dispose()
}

Write-Host "=== PUBLISHING AETHERFORGE v$Version TO GOOGLE DRIVE ===" -ForegroundColor Cyan

# 1. Build mods list from resolved_mods.json (or ModsSourceDir)
$resPath = Join-Path $Scratch "resolve\resolved_mods.json"
$manifestMods = @()
if (Test-Path -LiteralPath $resPath) {
    $resolved = Get-Content $resPath -Raw -Encoding UTF8 | ConvertFrom-Json
    foreach ($m in ($resolved | Sort-Object filename)) {
        $manifestMods += [ordered]@{
            filename = $m.filename
            slug     = $m.slug
            version  = $m.version_number
            sha1     = $m.sha1.ToLower()
            size     = [int64]$m.size
            url      = $m.url
            server   = $m.server
        }
    }
} else {
    foreach ($jf in (Get-ChildItem -LiteralPath $ModsSourceDir -Filter "*.jar" | Sort-Object Name)) {
        $manifestMods += [ordered]@{
            filename = $jf.Name
            slug     = $jf.BaseName
            version  = ""
            sha1     = (Get-FileHash -LiteralPath $jf.FullName -Algorithm SHA1).Hash.ToLower()
            size     = [int64]$jf.Length
            url      = ""
            server   = "required"
        }
    }
}

# 2. Build public relay_files list for automatic self-updating of Aetherforge-Relay!
#    (NEVER includes secrets/, local_config.json, bin/, logs/, backups/, or *.zip!)
$publicRelayPaths = @(
    "Aetherforge-Host.bat",
    "Aetherforge-Update.bat",
    "Setup-Relay.bat",
    "relay_host.ps1",
    "update_modpack.ps1",
    "setup_relay.ps1",
    "relay_shared.json",
    "README.md",
    "ПРОЧИТАЙ_МЕНЯ.txt",
    "lib/NbtSwap.cs",
    "lib/relay_common.ps1"
)

$relayStage = Join-Path $script:LogsDir "relay_publish_stage"
if (Test-Path -LiteralPath $relayStage) { Remove-Item -LiteralPath $relayStage -Recurse -Force }
New-Item -ItemType Directory -Force -Path $relayStage | Out-Null

$manifestRelayFiles = @()
$sha1Alg = [System.Security.Cryptography.SHA1]::Create()
foreach ($relPath in $publicRelayPaths) {
    $srcFile = Join-Path $script:RelayRoot ($relPath.Replace("/", "\"))
    if (-not (Test-Path -LiteralPath $srcFile)) {
        Write-Warning "Skipping missing relay file: $relPath"
        continue
    }
    $fi = Get-Item -LiteralPath $srcFile
    $rawBytes = [System.IO.File]::ReadAllBytes($srcFile)
    $sha1 = ([System.BitConverter]::ToString($sha1Alg.ComputeHash($rawBytes)) -replace "-", "").ToLower()
    # Также считаем SHA-1 после нормализации CRLF -> LF (GitHub Raw отдаёт LF, а Google Диск — CRLF!)
    $lfList = New-Object System.Collections.Generic.List[byte] ($rawBytes.Length)
    for ($bi = 0; $bi -lt $rawBytes.Length; $bi++) {
        if ($rawBytes[$bi] -eq 13 -and ($bi + 1) -lt $rawBytes.Length -and $rawBytes[$bi + 1] -eq 10) { continue }
        $lfList.Add($rawBytes[$bi])
    }
    $sha1Lf = ([System.BitConverter]::ToString($sha1Alg.ComputeHash($lfList.ToArray())) -replace "-", "").ToLower()
    $encodedRel = (($relPath -split "/") | ForEach-Object { [System.Uri]::EscapeDataString($_) }) -join "/"
    $manifestRelayFiles += [ordered]@{
        path    = $relPath
        sha1    = $sha1
        sha1_lf = $sha1Lf
        size    = [int64]$fi.Length
        url     = "https://raw.githubusercontent.com/weyz146/aetherforge-1.20.1/main/relay/$encodedRel"
    }
    $dstStage = Join-Path $relayStage ($relPath.Replace("/", "\"))
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dstStage) | Out-Null
    Copy-Item -LiteralPath $srcFile -Destination $dstStage -Force
}
$sha1Alg.Dispose()

$sharedCfg = Get-SharedConfig
$relayVersion = if ($sharedCfg.relay_version) { [string]$sharedCfg.relay_version } else { "2.2.2" }
$patchSha1 = (Get-FileHash -LiteralPath $PatchZipPath -Algorithm SHA1).Hash.ToLower()
$manifestObj = [ordered]@{
    version             = $Version
    relay_version       = $relayVersion
    published_utc       = (Get-Date).ToUniversalTime().ToString("o")
    overrides_sha1      = $patchSha1
    overrides_patch_url = "https://github.com/weyz146/aetherforge-1.20.1/releases/download/v$Version/Aetherforge-Rift-Legacy-1.20.1-v$Version-patch.zip"
    cleanup_files       = @(
        "kubejs/startup_scripts/01_ashfall_items.js",
        "kubejs/client_scripts/01_tooltips.js",
        "kubejs/server_scripts/00_ashfall_config.js",
        "kubejs/server_scripts/01_recipes_balance.js",
        "kubejs/server_scripts/02_loot_overhaul.js",
        "kubejs/server_scripts/03_hardcore_events.js",
        "config/paxi/datapacks/ashfall_protocol",
        "config/paxi/datapacks/aetherforge_chronicles/data/aetherforge/puffish_skills/categories/resonance",
        "kubejs/assets/minecraft/font/aetherforge_pixel.ttf",
        "kubejs/assets/minecraft/font/default.json",
        "kubejs/assets/modernui/font/Philosopher-Regular.ttf",
        "kubejs/assets/modernui/font/Philosopher-Bold.ttf",
        "kubejs/assets/modernui/font/Philosopher-Italic.ttf",
        "kubejs/assets/modernui/font/Philosopher-BoldItalic.ttf"
    )
    relay_files         = $manifestRelayFiles
    mods                = $manifestMods
}

$manifestPath = Join-Path $script:RelayRoot "pack_manifest.json"
[System.IO.File]::WriteAllText($manifestPath, ($manifestObj | ConvertTo-Json -Depth 6), $script:Utf8NoBom)
Write-Host "  Wrote $manifestPath ($($manifestMods.Count) mods, $($manifestRelayFiles.Count) relay files, patch sha1=$($patchSha1.Substring(0,12)))" -ForegroundColor Green

# 3. Sync mods/ + relay/ + overrides_patch.zip + pack_manifest.json to Google Drive AetherforgeWorld/modpack/
Write-Host "  [1/4] Syncing mods/*.jar to Google Drive (only new/changed files)..." -ForegroundColor Yellow
$rc1 = Invoke-Rclone -Arguments @(
    "sync", $ModsSourceDir, "$($script:RemoteName):modpack/mods",
    "--include", "*.jar",
    "--drive-skip-gdocs", "--fast-list", "--transfers", "8", "--checkers", "16",
    "--stats", "5s", "--stats-one-line", "-v"
)
if ($rc1 -ne 0) { throw "rclone sync mods failed ($rc1)" }

Write-Host "  [2/4] Syncing public Aetherforge-Relay files to Google Drive (modpack/relay/)..." -ForegroundColor Yellow
$rcRelay = Invoke-Rclone -Arguments @(
    "sync", $relayStage, "$($script:RemoteName):modpack/relay",
    "--drive-skip-gdocs", "--fast-list", "--transfers", "8", "--checkers", "16",
    "--stats", "5s", "--stats-one-line", "-v"
)
if ($rcRelay -ne 0) { throw "rclone sync relay files failed ($rcRelay)" }
Remove-Item -LiteralPath $relayStage -Recurse -Force -ErrorAction SilentlyContinue

Write-Host "  [3/4] Uploading overrides_patch.zip to Google Drive..." -ForegroundColor Yellow
$rc2 = Invoke-Rclone -Arguments @("copyto", $PatchZipPath, "$($script:RemoteName):modpack/overrides_patch.zip", "--drive-skip-gdocs", "--retries", "3")
if ($rc2 -ne 0) { throw "rclone copyto overrides_patch.zip failed ($rc2)" }

Write-Host "  [4/4] Uploading pack_manifest.json to Google Drive..." -ForegroundColor Yellow
$rc3 = Invoke-Rclone -Arguments @("copyto", $manifestPath, "$($script:RemoteName):modpack/pack_manifest.json", "--drive-skip-gdocs", "--retries", "3")
if ($rc3 -ne 0) { throw "rclone copyto pack_manifest.json failed ($rc3)" }

Write-Host "OK: Aetherforge v$Version (mods + overrides + relay_files) published to Google Drive!" -ForegroundColor Green

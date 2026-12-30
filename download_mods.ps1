<#
.SYNOPSIS
  Aetherforge: Rift Legacy - Windows PowerShell Mod Downloader (no Python required!)
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\download_mods.ps1
  powershell -ExecutionPolicy Bypass -File .\download_mods.ps1 -Server
#>
param(
  [switch]$Server,
  [int]$Workers = 8
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression.FileSystem

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Mrpack = Join-Path $Root "Aetherforge-Rift-Legacy-1.20.1-v2.3.1.mrpack"
if (-not (Test-Path $Mrpack)) {
  Write-Error "File not found: $Mrpack"
  exit 1
}

$TargetRoot = Join-Path $Root ($(if ($Server) { "server" } else { "client" }))
New-Item -ItemType Directory -Force -Path $TargetRoot | Out-Null

$zip = [System.IO.Compression.ZipFile]::OpenRead($Mrpack)
$indexEntry = $zip.GetEntry("modrinth.index.json")
$sr = New-Object System.IO.StreamReader($indexEntry.Open())
$index = $sr.ReadToEnd() | ConvertFrom-Json
$sr.Close()

# Extract overrides (config/ and kubejs/)
foreach ($e in $zip.Entries) {
  if ($e.FullName.StartsWith("overrides/") -and -not $e.FullName.EndsWith("/")) {
    $rel = $e.FullName.Substring("overrides/".Length).Replace("/", "\")
    $outPath = Join-Path $TargetRoot $rel
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $outPath) | Out-Null
    [System.IO.Compression.ZipFileExtensions]::ExtractToFile($e, $outPath, $true)
  }
}
$zip.Dispose()

$entries = @($index.files)
if ($Server) {
  $entries = @($entries | Where-Object { $_.env.server -ne "unsupported" })
}

$mode = if ($Server) { "SERVER" } else { "CLIENT" }
Write-Host "=== AETHERFORGE: RIFT LEGACY ($mode) ==="
Write-Host "Target folder: $TargetRoot"
Write-Host "Downloading $($entries.Count) mods with SHA-512 verification..."

$pool = [runspacefactory]::CreateRunspacePool(1, $Workers)
$pool.Open()
$jobs = @()

$workerBlock = {
  param($urls, $dest, $expectedSha512)
  $parent = Split-Path -Parent $dest
  if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
  if (Test-Path -LiteralPath $dest) {
    $h = (Get-FileHash -LiteralPath $dest -Algorithm SHA512).Hash.ToLower()
    if ($h -eq $expectedSha512) { return "CACHED" }
  }
  foreach ($url in $urls) {
    for ($try = 0; $try -lt 3; $try++) {
      & curl.exe -sSL --retry 2 --connect-timeout 15 --speed-limit 20000 --speed-time 20 --max-time 300 -A "AetherforgeInstaller/1.0" $url -o "$dest.part"
      if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath "$dest.part")) {
        $h = (Get-FileHash -LiteralPath "$dest.part" -Algorithm SHA512).Hash.ToLower()
        if ($h -eq $expectedSha512) {
          Move-Item -LiteralPath "$dest.part" -Destination $dest -Force
          return "OK"
        }
        Remove-Item -LiteralPath "$dest.part" -Force -ErrorAction SilentlyContinue
      }
    }
  }
  return "FAIL"
}

foreach ($e in $entries) {
  $dest = Join-Path $TargetRoot ($e.path.Replace("/", "\"))
  $ps = [powershell]::Create().AddScript($workerBlock).AddArgument($e.downloads).AddArgument($dest).AddArgument($e.hashes.sha512)
  $ps.RunspacePool = $pool
  $jobs += [pscustomobject]@{ Pipe = $ps; Handle = $ps.BeginInvoke(); Path = $e.path }
}

$done = 0
$failed = @()
foreach ($j in $jobs) {
  $res = $j.Pipe.EndInvoke($j.Handle)
  $j.Pipe.Dispose()
  if ($res -eq "FAIL") {
    $failed += $j.Path
    Write-Host "  FAIL $($j.Path)" -ForegroundColor Red
  } else {
    $done++
    if ($done % 20 -eq 0 -or $done -eq $entries.Count) {
      Write-Host "  [$done/$($entries.Count)] OK"
    }
  }
}
$pool.Close()
$pool.Dispose()

if ($failed.Count -gt 0) {
  Write-Host "`nFinished with $($failed.Count) errors. Re-run script to retry." -ForegroundColor Red
  exit 1
}
Write-Host "`nAll $done mods verified (SHA-512) and ready in: $TargetRoot" -ForegroundColor Green

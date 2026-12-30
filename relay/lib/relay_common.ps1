# AETHERFORGE: RIFT LEGACY v2.0 - Cloud Relay Common Library (PowerShell 5.1)
$ErrorActionPreference = "Stop"

try {
    [Console]::InputEncoding  = New-Object System.Text.UTF8Encoding($false)
    [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
    $OutputEncoding           = New-Object System.Text.UTF8Encoding($false)
} catch {}

$script:RelayRoot       = Split-Path -Parent $PSScriptRoot
$script:BinDir          = Join-Path $script:RelayRoot "bin"
$script:SecretsDir      = Join-Path $script:RelayRoot "secrets"
$script:LogsDir         = Join-Path $script:RelayRoot "logs"
$script:BackupsDir      = Join-Path $script:LogsDir   "backups"
$script:SharedCfgPath   = Join-Path $script:RelayRoot "relay_shared.json"
$script:LocalCfgPath    = Join-Path $script:RelayRoot "local_config.json"
$script:RcloneConfPath  = Join-Path $script:SecretsDir "rclone.conf"
$script:PlayitTomlPath  = Join-Path $script:SecretsDir "playit.toml"
$script:RcloneExe       = Join-Path $script:BinDir "rclone.exe"
$script:PlayitdExe      = Join-Path $script:BinDir "playitd.exe"
$script:RemoteName      = "aetherforge_gdrive"
$script:Utf8NoBom       = New-Object System.Text.UTF8Encoding($false)

function Initialize-RelayDirs {
    foreach ($d in @($script:BinDir, $script:SecretsDir, $script:LogsDir, $script:BackupsDir)) {
        if (-not (Test-Path -LiteralPath $d)) {
            New-Item -ItemType Directory -Force -Path $d | Out-Null
        }
    }
}

function Get-SharedConfig {
    if (-not (Test-Path -LiteralPath $script:SharedCfgPath)) {
        throw "Не найден файл конфигурации: $($script:SharedCfgPath)"
    }
    return ([System.IO.File]::ReadAllText($script:SharedCfgPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json)
}

function Get-LocalConfig {
    if (-not (Test-Path -LiteralPath $script:LocalCfgPath)) {
        return $null
    }
    return ([System.IO.File]::ReadAllText($script:LocalCfgPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json)
}

function Save-LocalConfig($cfgObj) {
    $json = $cfgObj | ConvertTo-Json -Depth 5
    [System.IO.File]::WriteAllText($script:LocalCfgPath, $json, $script:Utf8NoBom)
}

function Ensure-RelayBinaries($sharedCfg) {
    Initialize-RelayDirs
    Add-Type -AssemblyName System.IO.Compression.FileSystem

    if (-not (Test-Path -LiteralPath $script:RcloneExe)) {
        Write-Host "[1/2] Скачивание портативного rclone.exe..." -ForegroundColor Cyan
        $tmpZip = Join-Path $script:LogsDir "rclone_dl.zip"
        $prevEap = $ErrorActionPreference; $ErrorActionPreference = "Continue"
        & curl.exe -fSL --retry 3 $sharedCfg.rclone_url -o $tmpZip
        $dlCode = $LASTEXITCODE
        $ErrorActionPreference = $prevEap
        if ($dlCode -ne 0 -or -not (Test-Path -LiteralPath $tmpZip)) {
            throw "Не удалось скачать rclone с $($sharedCfg.rclone_url)"
        }
        $zip = [System.IO.Compression.ZipFile]::OpenRead($tmpZip)
        $entry = $zip.Entries | Where-Object { $_.Name -eq "rclone.exe" } | Select-Object -First 1
        if (-not $entry) {
            $zip.Dispose()
            throw "В архиве rclone не найден rclone.exe"
        }
        [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $script:RcloneExe, $true)
        $zip.Dispose()
        Remove-Item -LiteralPath $tmpZip -Force -ErrorAction SilentlyContinue
        Write-Host "  OK: rclone.exe установлен в relay\bin\" -ForegroundColor Green
    }

    if (-not (Test-Path -LiteralPath $script:PlayitdExe)) {
        Write-Host "[2/2] Скачивание портативного playitd.exe..." -ForegroundColor Cyan
        $prevEap = $ErrorActionPreference; $ErrorActionPreference = "Continue"
        & curl.exe -fSL --retry 3 $sharedCfg.playitd_url -o $script:PlayitdExe
        $dlCode = $LASTEXITCODE
        $ErrorActionPreference = $prevEap
        if ($dlCode -ne 0 -or -not (Test-Path -LiteralPath $script:PlayitdExe)) {
            throw "Не удалось скачать playitd с $($sharedCfg.playitd_url)"
        }
        Write-Host "  OK: playitd.exe установлен в relay\bin\" -ForegroundColor Green
    }
}

function Load-NbtSwap {
    if (-not ("AetherforgeRelay.NbtSwap" -as [type])) {
        $csPath = Join-Path $PSScriptRoot "NbtSwap.cs"
        Add-Type -Path $csPath
    }
}

function Test-PlayitSystemServiceRunning {
    $svc = Get-Service -Name "playitd" -ErrorAction SilentlyContinue
    return ($null -ne $svc -and $svc.Status -eq "Running")
}

function Invoke-Rclone {
    param(
        [string[]]$Arguments,
        [switch]$Quiet
    )
    $allArgs = @("--config", $script:RcloneConfPath) + $Arguments
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
        if ($Quiet) {
            & $script:RcloneExe @allArgs *> $null
        } else {
            & $script:RcloneExe @allArgs | Out-Host
        }
        return [int]$LASTEXITCODE
    } finally {
        $ErrorActionPreference = $prevEap
    }
}

function Get-RemoteLock {
    $tmp = Join-Path $script:LogsDir "host.lock.read"
    if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
    $rc = Invoke-Rclone -Arguments @("copyto", "$($script:RemoteName):host.lock", $tmp, "--drive-skip-gdocs", "--retries", "2") -Quiet
    if ($rc -ne 0 -or -not (Test-Path -LiteralPath $tmp)) {
        return $null
    }
    try {
        $raw = [System.IO.File]::ReadAllText($tmp, [System.Text.Encoding]::UTF8)
        if ([string]::IsNullOrWhiteSpace($raw)) { return $null }
        return ($raw | ConvertFrom-Json)
    } catch {
        return $null
    }
}

function Set-RemoteLock($lockObj) {
    $tmp = Join-Path $script:LogsDir "host.lock.write"
    $json = $lockObj | ConvertTo-Json -Depth 4
    [System.IO.File]::WriteAllText($tmp, $json, $script:Utf8NoBom)
    $rc = Invoke-Rclone -Arguments @("copyto", $tmp, "$($script:RemoteName):host.lock", "--drive-skip-gdocs", "--retries", "3") -Quiet
    return ($rc -eq 0)
}

function Compare-SemVer {
    param([string]$A, [string]$B)
    $cleanA = if ($A) { ($A.Trim() -replace '^[vV]', '') } else { "0.0.0" }
    $cleanB = if ($B) { ($B.Trim() -replace '^[vV]', '') } else { "0.0.0" }
    $pa = @($cleanA -split '[^\d]+' | Where-Object { $_ -ne '' } | ForEach-Object { [int]$_ })
    $pb = @($cleanB -split '[^\d]+' | Where-Object { $_ -ne '' } | ForEach-Object { [int]$_ })
    $maxLen = [Math]::Max($pa.Count, $pb.Count)
    for ($i = 0; $i -lt $maxLen; $i++) {
        $va = if ($i -lt $pa.Count) { $pa[$i] } else { 0 }
        $vb = if ($i -lt $pb.Count) { $pb[$i] } else { 0 }
        if ($va -lt $vb) { return -1 }
        if ($va -gt $vb) { return 1 }
    }
    return 0
}

function Get-InstalledPackVersion([string]$GameDir) {
    if (-not $GameDir -or -not (Test-Path -LiteralPath $GameDir)) { return "" }
    $candidates = @(
        (Join-Path $GameDir "aetherforge_version.json"),
        (Join-Path $GameDir "config\aetherforge_version.json")
    )
    $best = ""
    foreach ($vf in $candidates) {
        if (Test-Path -LiteralPath $vf) {
            try {
                $obj = [System.IO.File]::ReadAllText($vf, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
                if ($obj.version) {
                    $v = [string]$obj.version
                    if (-not $best -or (Compare-SemVer $v $best) -gt 0) { $best = $v }
                }
            } catch {}
        }
    }
    return $best
}

function Get-RemoteWorldMeta {
    $tmp = Join-Path $script:LogsDir "world_meta.read.json"
    if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
    $rc = Invoke-Rclone -Arguments @("copyto", "$($script:RemoteName):world_meta.json", $tmp, "--drive-skip-gdocs", "--retries", "2") -Quiet
    if ($rc -ne 0 -or -not (Test-Path -LiteralPath $tmp)) { return $null }
    try {
        $raw = [System.IO.File]::ReadAllText($tmp, [System.Text.Encoding]::UTF8)
        if ([string]::IsNullOrWhiteSpace($raw)) { return $null }
        return ($raw | ConvertFrom-Json)
    } catch { return $null }
}

function Set-RemoteWorldMeta($metaObj) {
    $tmp = Join-Path $script:LogsDir "world_meta.write.json"
    $json = $metaObj | ConvertTo-Json -Depth 4
    [System.IO.File]::WriteAllText($tmp, $json, $script:Utf8NoBom)
    $rc = Invoke-Rclone -Arguments @("copyto", $tmp, "$($script:RemoteName):world_meta.json", "--drive-skip-gdocs", "--retries", "3") -Quiet
    return ($rc -eq 0)
}

function Send-DiscordWebhook {
    param(
        [string]$WebhookUrl,
        [string]$Title,
        [string]$Description,
        [int]$Color = 10980346
    )
    if ([string]::IsNullOrWhiteSpace($WebhookUrl)) { return }
    try {
        $payload = @{
            username = "Aetherforge Relay"
            embeds   = @(
                @{
                    title       = $Title
                    description = $Description
                    color       = $Color
                    timestamp   = (Get-Date).ToUniversalTime().ToString("o")
                }
            )
        } | ConvertTo-Json -Depth 5
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
        Invoke-RestMethod -Method Post -Uri $WebhookUrl -Body $bytes -ContentType "application/json; charset=utf-8" -TimeoutSec 10 | Out-Null
    } catch {
        Write-Host "  [Discord] Не удалось отправить уведомление (не критично): $($_.Exception.Message)" -ForegroundColor DarkGray
    }
}

function Ensure-VoiceChatProperties {
    param(
        [string]$GameDir,
        [int]$VoicePort,
        [string]$VoiceHost
    )
    $vcDir = Join-Path $GameDir "config\voicechat"
    if (-not (Test-Path -LiteralPath $vcDir)) {
        New-Item -ItemType Directory -Force -Path $vcDir | Out-Null
    }
    $vcFile = Join-Path $vcDir "voicechat-server.properties"
    if (Test-Path -LiteralPath $vcFile) {
        $lines = [System.Collections.ArrayList]@([System.IO.File]::ReadAllLines($vcFile, [System.Text.Encoding]::UTF8))
        $foundPort = $false
        $foundHost = $false
        for ($i = 0; $i -lt $lines.Count; $i++) {
            if ($lines[$i] -match '^\s*port\s*=') {
                $lines[$i] = "port=$VoicePort"
                $foundPort = $true
            } elseif ($lines[$i] -match '^\s*voice_host\s*=') {
                $lines[$i] = "voice_host=$VoiceHost"
                $foundHost = $true
            }
        }
        if (-not $foundPort) { [void]$lines.Add("port=$VoicePort") }
        if (-not $foundHost) { [void]$lines.Add("voice_host=$VoiceHost") }
        [System.IO.File]::WriteAllLines($vcFile, [string[]]$lines.ToArray([string]), $script:Utf8NoBom)
    } else {
        $defaultText = @(
            "# Simple Voice Chat server config (configured by Aetherforge Cloud Relay)",
            "port=$VoicePort",
            "bind_address=",
            "max_voice_distance=48.0",
            "whisper_distance=24.0",
            "codec=VOIP",
            "mtu_size=1275",
            "keep_alive=1000",
            "enable_groups=true",
            "voice_host=$VoiceHost",
            "allow_recording=true",
            "force_voice_chat=false",
            "allow_pings=true",
            "use_natives=true"
        )
        [System.IO.File]::WriteAllLines($vcFile, $defaultText, $script:Utf8NoBom)
    }
}

function Ensure-McWifiPnPJson {
    param(
        [string]$WorldDir,
        [int]$LanPort,
        [string]$PackName
    )
    if (-not (Test-Path -LiteralPath $WorldDir)) { return }
    $cfgFile = Join-Path $WorldDir "mcwifipnp.json"
    $obj = [ordered]@{
        port                = $LanPort
        maxPlayers          = 10
        GameMode            = "survival"
        motd                = $PackName
        AllPlayersCheats    = $false
        Whitelist           = $false
        UseUPnP             = $false
        AllowCommands       = $true
        OnlineMode          = $false
        EnableUUIDFixer     = $false
        ForceOfflinePlayers = @()
        PvP                 = $false
        CopyToClipboard     = $false
    }
    [System.IO.File]::WriteAllText($cfgFile, ($obj | ConvertTo-Json -Depth 4), $script:Utf8NoBom)
}

function Test-WorldLockedByMinecraft {
    param([string]$WorldDir)
    $lockFile = Join-Path $WorldDir "session.lock"
    if (-not (Test-Path -LiteralPath $lockFile)) { return $false }
    try {
        $fs = [System.IO.File]::Open($lockFile, [System.IO.FileMode]::Open, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
        $fs.Close()
        return $false
    } catch {
        return $true
    }
}

function New-ProgressBackup {
    param(
        [string]$WorldDir,
        [string]$HostNick,
        [int]$MaxLocal = 5
    )
    if (-not (Test-Path -LiteralPath (Join-Path $WorldDir "level.dat"))) { return $null }
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem

    $stamp = (Get-Date).ToString("yyyyMMdd_HHmmss")
    $safeNick = ($HostNick -replace '[^a-zA-Z0-9_\-]', '_')
    $zipName = "backup_${stamp}_${safeNick}.zip"
    $zipPath = Join-Path $script:BackupsDir $zipName

    $fs = [System.IO.File]::Open($zipPath, [System.IO.FileMode]::Create)
    $za = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create)

    $singleFiles = @("level.dat", "level.dat_old", "mcwifipnp.json", "kubejs_persistent_data.nbt", "data\kubejs_persistent_data.nbt")
    foreach ($rel in $singleFiles) {
        $fp = Join-Path $WorldDir $rel
        if (Test-Path -LiteralPath $fp) {
            $entry = $za.CreateEntry($rel.Replace("\", "/"), [System.IO.Compression.CompressionLevel]::Optimal)
            $zs = $entry.Open()
            $inFs = [System.IO.File]::OpenRead($fp)
            $inFs.CopyTo($zs)
            $inFs.Close()
            $zs.Close()
        }
    }

    $subDirs = @("playerdata", "advancements", "stats", "heracles_data", "serverconfig")
    foreach ($sd in $subDirs) {
        $dp = Join-Path $WorldDir $sd
        if (Test-Path -LiteralPath $dp) {
            Get-ChildItem -LiteralPath $dp -Recurse -File | ForEach-Object {
                $rel = $_.FullName.Substring($WorldDir.Length + 1).Replace("\", "/")
                $entry = $za.CreateEntry($rel, [System.IO.Compression.CompressionLevel]::Optimal)
                $zs = $entry.Open()
                $inFs = [System.IO.File]::OpenRead($_.FullName)
                $inFs.CopyTo($zs)
                $inFs.Close()
                $zs.Close()
            }
        }
    }

    $za.Dispose()
    $fs.Dispose()

    # Rotate local backups
    $old = Get-ChildItem -LiteralPath $script:BackupsDir -Filter "backup_*.zip" | Sort-Object LastWriteTime -Descending | Select-Object -Skip $MaxLocal
    foreach ($f in $old) { Remove-Item -LiteralPath $f.FullName -Force -ErrorAction SilentlyContinue }

    # Upload backup to Google Drive backups/
    [void](Invoke-Rclone -Arguments @("copy", $zipPath, "$($script:RemoteName):backups", "--drive-skip-gdocs", "--retries", "3") -Quiet)
    return $zipName
}

function Find-DefaultMinecraftDir {
    $candidates = @(
        "$env:APPDATA\PrismLauncher\instances\Aetherforge-1.20.1\minecraft",
        "$env:APPDATA\PrismLauncher\instances\Aetherforge-Rift-Legacy-1.20.1-v2.0\minecraft"
    )
    $prismRoot = "$env:APPDATA\PrismLauncher\instances"
    if (Test-Path -LiteralPath $prismRoot) {
        Get-ChildItem -LiteralPath $prismRoot -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'Aetherforge' } | ForEach-Object {
            $mc = Join-Path $_.FullName "minecraft"
            if (Test-Path -LiteralPath $mc) { $candidates = @($mc) + $candidates }
        }
    }
    $candidates += "$env:APPDATA\.minecraft"
    foreach ($c in ($candidates | Select-Object -Unique)) {
        if (Test-Path -LiteralPath $c) { return $c }
    }
    return "$env:APPDATA\.minecraft"
}

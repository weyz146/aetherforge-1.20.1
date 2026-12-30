# AETHERFORGE: RIFT LEGACY - Self-Updating Relay & Modpack Updater (Google Drive + GitHub Fallback)
# 1) Самопроверяет и обновляет скрипты самого Aetherforge-Relay (не трогая secrets/ и local_config.json!)
# 2) Проверяет SHA-1 каждого мода в mods/, докачивает ТОЛЬКО новые/обновлённые моды
# 3) Переносит лишние моды в бэкап, чистит устаревшие файлы и обновляет config/kubejs/patchouli_books
#    НЕ ТРОГАЯ saves/, xaero/, options.txt и настройки войсчата!
param(
    [switch]$Auto,
    [switch]$ForceOverrides,
    [switch]$SkipSelfUpdate,
    [string]$TargetDir = ""
)

$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "lib\relay_common.ps1")

if (-not $Auto -and -not $SkipSelfUpdate) { Clear-Host }
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  AETHERFORGE: RIFT LEGACY — Авто-Обновление Сборки и Эстафеты" -ForegroundColor White
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host ""

$shared = Get-SharedConfig
$local  = Get-LocalConfig
Initialize-RelayDirs

$useGDrive = (Test-Path -LiteralPath $script:RcloneConfPath) -and (Test-Path -LiteralPath $script:RcloneExe)
if (-not $useGDrive -and (Test-Path -LiteralPath $script:RcloneConfPath)) {
    Ensure-RelayBinaries $shared
    $useGDrive = (Test-Path -LiteralPath $script:RcloneExe)
}

# 1. Загрузка pack_manifest.json (сначала Google Диск, если настроен rclone; иначе GitHub!)
Write-Host "[1/5] Проверка актуальной версии сборки и эстафеты..." -ForegroundColor Yellow
$manifestTmp = Join-Path $script:LogsDir "pack_manifest.latest.json"
if (Test-Path -LiteralPath $manifestTmp) { Remove-Item -LiteralPath $manifestTmp -Force }

$manifestSource = ""
if ($useGDrive) {
    $rc = Invoke-Rclone -Arguments @("copyto", "$($script:RemoteName):modpack/pack_manifest.json", $manifestTmp, "--drive-skip-gdocs", "--retries", "2") -Quiet
    if ($rc -eq 0 -and (Test-Path -LiteralPath $manifestTmp)) {
        $manifestSource = "Google Диск (AetherforgeWorld/modpack)"
    }
}

if (-not $manifestSource) {
    $ghUrl = "https://raw.githubusercontent.com/weyz146/aetherforge-1.20.1/main/relay/pack_manifest.json"
    $prevEap = $ErrorActionPreference; $ErrorActionPreference = "Continue"
    & curl.exe -fSL --retry 3 $ghUrl -o $manifestTmp 2>$null
    $dlCode = $LASTEXITCODE
    $ErrorActionPreference = $prevEap
    if ($dlCode -eq 0 -and (Test-Path -LiteralPath $manifestTmp)) {
        $manifestSource = "GitHub (Modrinth CDN)"
    } else {
        throw "Не удалось скачать pack_manifest.json ни с Google Диска, ни с GitHub! Проверь интернет."
    }
}

$manifest = [System.IO.File]::ReadAllText($manifestTmp, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
Write-Host "  Источник: $manifestSource" -ForegroundColor DarkGray
Write-Host "  Актуальная версия сборки: v$($manifest.version) ($($manifest.mods.Count) модов)" -ForegroundColor Green

# 2. Самообновление файлов самого Aetherforge-Relay (не трогаем secrets/ и local_config.json!)
$relayUpdatedCount = 0
$selfUpdated = $false
if (-not $SkipSelfUpdate -and $manifest.relay_files -and $manifest.relay_files.Count -gt 0) {
    Write-Host ""
    Write-Host "[2/5] Проверка файлов самого Aetherforge-Relay (скрипты и гайд)..." -ForegroundColor Yellow
    $relayOutdated = @()
    foreach ($rf in $manifest.relay_files) {
        $rp = [string]$rf.path
        if ([string]::IsNullOrWhiteSpace($rp)) { continue }
        # Жёсткий барьер безопасности: никогда не перезаписываем секреты/конфиги и пути с '..'
        if ($rp -match "(^|[\\/])\.\.([\\/]|$)" -or $rp -match "^secrets[\\/]" -or $rp -ieq "local_config.json") {
            continue
        }
        $localPath = Join-Path $script:RelayRoot ($rp.Replace("/", "\"))
        $needRf = $true
        if (Test-Path -LiteralPath $localPath) {
            $curRfSha = (Get-FileHash -LiteralPath $localPath -Algorithm SHA1).Hash.ToLower()
            if ($curRfSha -eq $rf.sha1.ToLower()) {
                $needRf = $false
            }
        }
        if ($needRf) { $relayOutdated += $rf }
    }

    if ($relayOutdated.Count -gt 0) {
        Write-Host "  Найдено обновлений файлов Aetherforge-Relay: $($relayOutdated.Count) шт. — обновляю..." -ForegroundColor Cyan
        foreach ($rf in $relayOutdated) {
            $rp = [string]$rf.path
            $localPath = Join-Path $script:RelayRoot ($rp.Replace("/", "\"))
            $tmpRf = Join-Path $script:LogsDir ("relay_upd_" + [guid]::NewGuid().ToString("N").Substring(0, 8) + ".tmp")
            $gotRf = $false

            if ($useGDrive -and $manifestSource -like "Google*") {
                $rcRf = Invoke-Rclone -Arguments @("copyto", "$($script:RemoteName):modpack/relay/$rp", $tmpRf, "--drive-skip-gdocs", "--retries", "2") -Quiet
                if ($rcRf -eq 0 -and (Test-Path -LiteralPath $tmpRf)) {
                    $hRf = (Get-FileHash -LiteralPath $tmpRf -Algorithm SHA1).Hash.ToLower()
                    if ($hRf -eq $rf.sha1.ToLower()) { $gotRf = $true }
                }
            }
            if (-not $gotRf -and $rf.url) {
                $prevEap = $ErrorActionPreference; $ErrorActionPreference = "Continue"
                & curl.exe -fSL --retry 2 -A "AetherforgeUpdater/2.2" $rf.url -o $tmpRf 2>$null
                $cRf = $LASTEXITCODE
                $ErrorActionPreference = $prevEap
                if ($cRf -eq 0 -and (Test-Path -LiteralPath $tmpRf)) {
                    $hRf = (Get-FileHash -LiteralPath $tmpRf -Algorithm SHA1).Hash.ToLower()
                    if ($hRf -eq $rf.sha1.ToLower()) { $gotRf = $true }
                }
            }

            if ($gotRf) {
                $parentDir = Split-Path -Parent $localPath
                if (-not (Test-Path -LiteralPath $parentDir)) {
                    New-Item -ItemType Directory -Force -Path $parentDir | Out-Null
                }
                Move-Item -LiteralPath $tmpRf -Destination $localPath -Force
                $relayUpdatedCount++
                Write-Host "    [OK] Обновлён файл эстафеты: $rp" -ForegroundColor Green
                if ($rp -ieq "update_modpack.ps1" -or $rp -ieq "lib/relay_common.ps1") {
                    $selfUpdated = $true
                }
            } else {
                if (Test-Path -LiteralPath $tmpRf) { Remove-Item -LiteralPath $tmpRf -Force -ErrorAction SilentlyContinue }
                Write-Host "    [WARN] Не удалось обновить файл эстафеты: $rp (пропускаем)" -ForegroundColor Yellow
            }
        }
        if ($selfUpdated) {
            Write-Host ""
            Write-Host "  [ОБНОВЛЕНИЕ] Скрипт авто-обновления обновился! Перезапускаю новую версию..." -ForegroundColor Cyan
            $reArgs = @("-ExecutionPolicy", "Bypass", "-File", $PSCommandPath, "-SkipSelfUpdate")
            if ($Auto) { $reArgs += "-Auto" }
            if ($ForceOverrides) { $reArgs += "-ForceOverrides" }
            if (-not [string]::IsNullOrWhiteSpace($TargetDir)) { $reArgs += @("-TargetDir", $TargetDir) }
            & powershell.exe @reArgs
            exit $LASTEXITCODE
        }
    } else {
        Write-Host "  [OK] Все файлы Aetherforge-Relay актуальны!" -ForegroundColor Green
    }
} else {
    Write-Host "[2/5] Файлы Aetherforge-Relay уже проверены и актуальны." -ForegroundColor Green
}

# 3. Определение папки игры (поддерживает Prism, TLauncher, Legacy и любой лаунчер!)
$gameDir = $TargetDir
if ([string]::IsNullOrWhiteSpace($gameDir)) {
    if ($local -and $local.mode -eq "lan" -and $local.game_dir -and (Test-Path -LiteralPath $local.game_dir)) {
        $gameDir = $local.game_dir
    } else {
        $detected = Find-DefaultMinecraftDir
        if ($Auto) {
            $gameDir = $detected
        } else {
            Write-Host ""
            Write-Host "Укажи папку Minecraft (где лежат папки mods/, config/, saves/):" -ForegroundColor White
            $inDir = Read-Host "  Путь [$detected]"
            $gameDir = if ([string]::IsNullOrWhiteSpace($inDir)) { $detected } else { $inDir.Trim('"').Trim() }
        }
    }
}
if (-not (Test-Path -LiteralPath $gameDir)) {
    New-Item -ItemType Directory -Force -Path $gameDir | Out-Null
}
$modsDir = Join-Path $gameDir "mods"
if (-not (Test-Path -LiteralPath $modsDir)) {
    New-Item -ItemType Directory -Force -Path $modsDir | Out-Null
}

# Предупреждение, если игра сейчас запущена
$javaRunning = Get-Process -Name "javaw" -ErrorAction SilentlyContinue
if ($javaRunning) {
    Write-Host "  [ВНИМАНИЕ] Обнаружен запущенный Minecraft (javaw.exe)!" -ForegroundColor Yellow
    Write-Host "  Обязательно ЗАКРОЙ игру перед обновлением модов, иначе файлы будут заняты." -ForegroundColor Yellow
    if (-not $Auto) { Read-Host "  Закрой Minecraft и нажми Enter для продолжения" }
}

Write-Host "  Папка игры: $gameDir" -ForegroundColor DarkGray

$verFile = Join-Path $gameDir "aetherforge_version.json"
$installedVer = "неизвестно (чистая установка / <=2.0.0)"
$installedOvSha = ""
if (Test-Path -LiteralPath $verFile) {
    try {
        $vObj = [System.IO.File]::ReadAllText($verFile, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
        $installedVer = "v$($vObj.version)"
        $installedOvSha = $vObj.overrides_sha1
    } catch {}
}
Write-Host "  Установлено на этом ПК:   $installedVer" -ForegroundColor Cyan

# 4. Сверка всех модов в mods/ по SHA-1!
Write-Host ""
Write-Host "[3/5] Сверка файлов в mods/ по SHA-1 хешам..." -ForegroundColor Yellow

$expectedByName = @{}
foreach ($m in $manifest.mods) {
    $expectedByName[$m.filename.ToLower()] = $m
}

$localJars = @(Get-ChildItem -LiteralPath $modsDir -Filter "*.jar" -File -ErrorAction SilentlyContinue)
$localByName = @{}
foreach ($jf in $localJars) {
    $localByName[$jf.Name.ToLower()] = $jf
}

$upToDate = @()
$toDownload = @()
$toRemove = @()

foreach ($m in $manifest.mods) {
    $key = $m.filename.ToLower()
    if ($localByName.ContainsKey($key)) {
        $lf = $localByName[$key]
        $curSha = (Get-FileHash -LiteralPath $lf.FullName -Algorithm SHA1).Hash.ToLower()
        if ($curSha -eq $m.sha1.ToLower()) {
            $upToDate += $m
        } else {
            $toDownload += $m
        }
    } else {
        $toDownload += $m
    }
}

foreach ($jf in $localJars) {
    if (-not $expectedByName.ContainsKey($jf.Name.ToLower())) {
        $toRemove += $jf
    }
}

$needOverrides = $ForceOverrides -or ($installedOvSha -ne $manifest.overrides_sha1) -or (-not (Test-Path -LiteralPath (Join-Path $gameDir "kubejs\startup_scripts\01_aetherforge_items.js")))
$dlSizeMB = [math]::Round((($toDownload | Measure-Object -Property size -Sum).Sum) / 1MB, 2)

Write-Host "  [OK]  Уже актуальных модов:           $($upToDate.Count)" -ForegroundColor Green
Write-Host "  [+]   Скачать / обновить модов:       $($toDownload.Count) ($dlSizeMB МБ)" -ForegroundColor Yellow
Write-Host "  [-]   Лишних / устаревших (в бэкап):  $($toRemove.Count)" -ForegroundColor Magenta
Write-Host "  [*]   Обновить конфиги/UI/перевод/квесты: $(if ($needOverrides) { 'ДА (~15 МБ)' } else { 'Уже актуальны' })" -ForegroundColor Cyan

if ($toDownload.Count -eq 0 -and $toRemove.Count -eq 0 -and -not $needOverrides) {
    Write-Host ""
    Write-Host "==================================================================" -ForegroundColor Green
    Write-Host "  СБОРКА И ЭСТАФЕТА ПОЛНОСТЬЮ АКТУАЛЬНЫ (v$($manifest.version))!" -ForegroundColor White
    Write-Host "==================================================================" -ForegroundColor Green
    if (-not $Auto) { Read-Host "`nНажми Enter, чтобы закрыть окно" }
    exit 0
}

if ($toRemove.Count -gt 0) {
    Write-Host "`n  Устаревшие/лишние моды (будут перенесены в папку _old_mods_backup):" -ForegroundColor DarkGray
    $toRemove | Select-Object -First 15 | ForEach-Object { Write-Host "    - $($_.Name)" -ForegroundColor DarkGray }
    if ($toRemove.Count -gt 15) { Write-Host "    ... и ещё $($toRemove.Count - 15) шт." -ForegroundColor DarkGray }
}

if (-not $Auto) {
    Write-Host ""
    $go = Read-Host "Применить обновление сейчас? [Y/n]"
    if ($go -match '^[nNнН]') { exit 0 }
}

# 5. Перенос лишних/устаревших .jar в резервную папку
if ($toRemove.Count -gt 0) {
    $bkDir = Join-Path $gameDir ("_old_mods_backup_" + (Get-Date).ToString("yyyyMMdd_HHmmss"))
    New-Item -ItemType Directory -Force -Path $bkDir | Out-Null
    foreach ($jf in $toRemove) {
        Move-Item -LiteralPath $jf.FullName -Destination (Join-Path $bkDir $jf.Name) -Force
    }
    Write-Host "  OK: Перенесено $($toRemove.Count) устаревших модов в $(Split-Path -Leaf $bkDir)" -ForegroundColor Green
}

# 6. Скачивание ТОЛЬКО недостающих / обновлённых .jar
if ($toDownload.Count -gt 0) {
    Write-Host ""
    Write-Host "[4/5] Загрузка $($toDownload.Count) модов ($dlSizeMB МБ)..." -ForegroundColor Yellow

    if ($useGDrive -and $manifestSource -like "Google*") {
        $filesFrom = Join-Path $script:LogsDir "updater_files_from.txt"
        $names = @($toDownload | ForEach-Object { $_.filename })
        [System.IO.File]::WriteAllLines($filesFrom, $names, $script:Utf8NoBom)
        Write-Host "  Скачивание с вашего Google Диска (rclone)..." -ForegroundColor Cyan
        $null = Invoke-Rclone -Arguments @(
            "copy", "$($script:RemoteName):modpack/mods", $modsDir,
            "--files-from", $filesFrom,
            "--drive-skip-gdocs", "--transfers", "8", "--checkers", "16",
            "--stats", "5s", "--stats-one-line", "-v"
        )
    }

    # Докачиваем всё, что не доехало (или если друг без Google Диска -> прямо с Modrinth/ModMaven!)
    $stillMissing = @()
    foreach ($m in $toDownload) {
        $dst = Join-Path $modsDir $m.filename
        if (-not (Test-Path -LiteralPath $dst) -or ((Get-FileHash -LiteralPath $dst -Algorithm SHA1).Hash.ToLower() -ne $m.sha1.ToLower())) {
            $stillMissing += $m
        }
    }

    if ($stillMissing.Count -gt 0) {
        Write-Host "  Докачка $($stillMissing.Count) модов напрямую с Modrinth / ModMaven..." -ForegroundColor Cyan
        $done = 0
        foreach ($m in $stillMissing) {
            $dst = Join-Path $modsDir $m.filename
            $part = "$dst.part"
            $ok = $false
            for ($try = 1; $try -le 3; $try++) {
                $prevEap = $ErrorActionPreference; $ErrorActionPreference = "Continue"
                & curl.exe -fSL --retry 2 -A "AetherforgeUpdater/2.2" $m.url -o $part 2>$null
                $c = $LASTEXITCODE
                $ErrorActionPreference = $prevEap
                if ($c -eq 0 -and (Test-Path -LiteralPath $part)) {
                    $h = (Get-FileHash -LiteralPath $part -Algorithm SHA1).Hash.ToLower()
                    if ($h -eq $m.sha1.ToLower()) {
                        Move-Item -LiteralPath $part -Destination $dst -Force
                        $ok = $true
                        break
                    }
                    Remove-Item -LiteralPath $part -Force -ErrorAction SilentlyContinue
                }
            }
            if (-not $ok) { throw "Не удалось скачать или проверить SHA-1 для мода: $($m.filename)" }
            $done++
            Write-Host ("    [{0}/{1}] OK: {2}" -f $done, $stillMissing.Count, $m.filename) -ForegroundColor DarkGray
        }
    }
    Write-Host "  OK: Все моды проверены по SHA-1 и готовы!" -ForegroundColor Green
} else {
    Write-Host "[4/5] Все моды уже совпадают по SHA-1!" -ForegroundColor Green
}

# 7. Обновление config/, kubejs/, patchouli_books/ + очистка старого мусора
Write-Host ""
Write-Host "[5/5] Обновление конфигов, UI, русской локализации, квестов и 5 Сфер Развития..." -ForegroundColor Yellow

if ($manifest.cleanup_files) {
    foreach ($relClean in $manifest.cleanup_files) {
        $cp = Join-Path $gameDir ($relClean.Replace("/", "\"))
        if (Test-Path -LiteralPath $cp) {
            Remove-Item -LiteralPath $cp -Recurse -Force -ErrorAction SilentlyContinue
            Write-Host "  Очищен устаревший файл/папка: $relClean" -ForegroundColor DarkGray
        }
    }
}

if ($needOverrides) {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $patchTmp = Join-Path $script:LogsDir "overrides_patch.zip"
    if (Test-Path -LiteralPath $patchTmp) { Remove-Item -LiteralPath $patchTmp -Force }

    $patchOk = $false
    if ($useGDrive -and $manifestSource -like "Google*") {
        $rc = Invoke-Rclone -Arguments @("copyto", "$($script:RemoteName):modpack/overrides_patch.zip", $patchTmp, "--drive-skip-gdocs", "--retries", "3") -Quiet
        if ($rc -eq 0 -and (Test-Path -LiteralPath $patchTmp)) { $patchOk = $true }
    }
    if (-not $patchOk -and $manifest.overrides_patch_url) {
        $prevEap = $ErrorActionPreference; $ErrorActionPreference = "Continue"
        & curl.exe -fSL --retry 3 -A "AetherforgeUpdater/2.2" $manifest.overrides_patch_url -o $patchTmp 2>$null
        $c = $LASTEXITCODE
        $ErrorActionPreference = $prevEap
        if ($c -eq 0 -and (Test-Path -LiteralPath $patchTmp)) { $patchOk = $true }
    }
    if (-not $patchOk) {
        throw "Не удалось скачать overrides_patch.zip!"
    }

    # Распаковываем аккуратно — НИКОГДА не перезаписываем личные настройки игрока!
    $preserveRel = @(
        "options.txt",
        "config/voicechat/voicechat-client.properties",
        "config/voicechat/voicechat-server.properties"
    )
    $z = [System.IO.Compression.ZipFile]::OpenRead($patchTmp)
    $extractedCount = 0
    foreach ($entry in $z.Entries) {
        if ([string]::IsNullOrEmpty($entry.Name) -or $entry.FullName.EndsWith("/")) { continue }
        $norm = $entry.FullName.Replace("\", "/")
        if ($preserveRel -contains $norm) {
            $dstCheck = Join-Path $gameDir ($norm.Replace("/", "\"))
            if (Test-Path -LiteralPath $dstCheck) { continue }
        }
        $dstPath = Join-Path $gameDir ($norm.Replace("/", "\"))
        $dstParent = Split-Path -Parent $dstPath
        if (-not (Test-Path -LiteralPath $dstParent)) {
            New-Item -ItemType Directory -Force -Path $dstParent | Out-Null
        }
        [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $dstPath, $true)
        $extractedCount++
    }
    $z.Dispose()
    Write-Host "  OK: Обновлено $extractedCount файлов (UI, шрифт, локализация, 5 Сфер, квесты, KubeJS)!" -ForegroundColor Green
}

# Гарантируем актуальный адрес Simple Voice Chat для нашей эстафеты
Ensure-VoiceChatProperties -GameDir $gameDir -VoicePort $shared.voice_port -VoiceHost $shared.voice_host

# Записываем метку установленной версии
$newVerObj = [ordered]@{
    version        = $manifest.version
    overrides_sha1 = $manifest.overrides_sha1
    mod_count      = $manifest.mods.Count
    updated_utc    = (Get-Date).ToUniversalTime().ToString("o")
}
[System.IO.File]::WriteAllText($verFile, ($newVerObj | ConvertTo-Json -Depth 4), $script:Utf8NoBom)

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Green
Write-Host "  ГОТОВО! Сборка обновлена до v$($manifest.version) ($($manifest.mods.Count) модов)!" -ForegroundColor White
Write-Host "  Все ваши миры (saves), метки карты (Xaero) и графика сохранены." -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Green
if (-not $Auto) { Read-Host "`nНажми Enter, чтобы закрыть окно" }

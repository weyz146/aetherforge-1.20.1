# AETHERFORGE: RIFT LEGACY v2.2 - Cloud Host Relay (1-Click Launcher)
$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "lib\relay_common.ps1")

Clear-Host
Write-Host "==================================================================" -ForegroundColor Magenta
Write-Host "  AETHERFORGE: RIFT LEGACY v2.2 — Облачная Эстафета Хоста" -ForegroundColor White
Write-Host "==================================================================" -ForegroundColor Magenta

$shared = Get-SharedConfig
$local  = Get-LocalConfig
$relayVer = if ($shared.relay_version) { [string]$shared.relay_version } else { "2.2.2" }
if (-not $local -or -not (Test-Path -LiteralPath $script:RcloneConfPath) -or -not (Test-Path -LiteralPath $script:PlayitTomlPath)) {
    Write-Host ""
    Write-Host "Сначала пройди 1-минутную первичную настройку через Setup-Relay.bat!" -ForegroundColor Yellow
    Read-Host "Нажми Enter для выхода"
    exit 1
}

Ensure-RelayBinaries $shared
Load-NbtSwap

$nick      = $local.nickname
$mode      = $local.mode
$gameDir   = $local.game_dir
$webhook   = $local.discord_webhook
$worldDir  = if ($mode -eq "lan") { Join-Path $gameDir "saves\$($shared.world_name)" } else { Join-Path $gameDir "world" }
$localPackVer = Get-InstalledPackVersion $gameDir

Write-Host "  Хост:   $nick ($mode)   |   Relay: v$relayVer   |   Сборка: $(if ($localPackVer) { "v$localPackVer" } else { 'неизвестно' })" -ForegroundColor Cyan
Write-Host "  Адрес:  $($shared.game_address)" -ForegroundColor Cyan
Write-Host "  Мир:    $worldDir" -ForegroundColor DarkGray
Write-Host ""

# ----------------------------------------------------------------------------
# 0. Автопроверка версии сборки, файлов Aetherforge-Relay и защита мира от даунгрейда!
# ----------------------------------------------------------------------------
$manCheckTmp = Join-Path $script:LogsDir "pack_manifest.check.json"
if (Test-Path -LiteralPath $manCheckTmp) { Remove-Item -LiteralPath $manCheckTmp -Force }
$rcMan = Invoke-Rclone -Arguments @("copyto", "$($script:RemoteName):modpack/pack_manifest.json", $manCheckTmp, "--drive-skip-gdocs", "--retries", "1") -Quiet
if ($rcMan -eq 0 -and (Test-Path -LiteralPath $manCheckTmp)) {
    try {
        $rm = [System.IO.File]::ReadAllText($manCheckTmp, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
        $packNeedsUpd = $false
        if ($mode -eq "lan" -and $rm.version -and $localPackVer -ne $rm.version) {
            $packNeedsUpd = $true
        }
        $relayNeedsUpd = $false
        $remoteRelayVer = if ($rm.PSObject.Properties["relay_version"] -and $rm.relay_version) { [string]$rm.relay_version } else { $relayVer }
        if ($rm.relay_files) {
            foreach ($rf in $rm.relay_files) {
                $rp = [string]$rf.path
                if (-not $rp -or $rp -match "^secrets[\\/]" -or $rp -ieq "local_config.json") { continue }
                $lp = Join-Path $script:RelayRoot ($rp.Replace("/", "\"))
                if (-not (Test-Path -LiteralPath $lp)) {
                    $relayNeedsUpd = $true; break
                }
                $lSha = (Get-FileHash -LiteralPath $lp -Algorithm SHA1).Hash.ToLower()
                $okSha = ($lSha -eq $rf.sha1.ToLower()) -or ($rf.PSObject.Properties["sha1_lf"] -and $rf.sha1_lf -and $lSha -eq $rf.sha1_lf.ToLower())
                if (-not $okSha) {
                    $relayNeedsUpd = $true; break
                }
            }
        }
        if ($packNeedsUpd -or $relayNeedsUpd) {
            $curDisp = if ($localPackVer) { "v$localPackVer" } else { "устаревшая" }
            if ($packNeedsUpd) {
                Write-Host "  [ОБНОВЛЕНИЕ!] Вышла новая версия сборки: v$($rm.version) (у вас $curDisp)!" -ForegroundColor Yellow
            }
            if ($relayNeedsUpd) {
                Write-Host "  [ОБНОВЛЕНИЕ!] Доступен новый Aetherforge-Relay: v$remoteRelayVer (у вас v$relayVer)!" -ForegroundColor Yellow
            }
            $updAns = Read-Host "  Обновить автоматически перед запуском? [Y/n]"
            if ($updAns -eq "" -or $updAns -match '^[yYдД]') {
                $hostShaBefore = (Get-FileHash -LiteralPath $PSCommandPath -Algorithm SHA1).Hash.ToLower()
                $updMode = if ($packNeedsUpd -and $relayNeedsUpd) { "All" } elseif ($relayNeedsUpd) { "RelayOnly" } else { "ModpackOnly" }
                & (Join-Path $PSScriptRoot "update_modpack.ps1") -Auto -Mode $updMode -TargetDir $gameDir
                $localPackVer = Get-InstalledPackVersion $gameDir
                $hostShaAfter = (Get-FileHash -LiteralPath $PSCommandPath -Algorithm SHA1).Hash.ToLower()
                if ($hostShaBefore -ne $hostShaAfter) {
                    Write-Host "  [ИНФО] Скрипт эстафеты обновился — запускаю обновлённую версию..." -ForegroundColor Cyan
                    & powershell.exe -ExecutionPolicy Bypass -File $PSCommandPath
                    exit $LASTEXITCODE
                }
            }
            Write-Host ""
        }
    } catch {}
}

# Анти-даунгрейд защита общего мира (не даём старому клиенту случайно открыть мир новой версии!)
$worldMeta = Get-RemoteWorldMeta
if ($worldMeta -and $worldMeta.pack_version) {
    $worldVer = [string]$worldMeta.pack_version
    $cmp = Compare-SemVer $localPackVer $worldVer
    if ($cmp -lt 0) {
        $locDisp = if ($localPackVer) { "v$localPackVer" } else { "не определена" }
        Write-Host "==================================================================" -ForegroundColor Red
        Write-Host "  [СТОП! ЗАЩИТА МИРА ОТ ПОРЧИ (ANTI-DOWNGRADE)]" -ForegroundColor Red
        Write-Host "  Мир в облаке последний раз сохранялся на версии: v$worldVer" -ForegroundColor Yellow
        Write-Host "  (хост: $($worldMeta.saved_by)), а на этом ПК установлена: $locDisp!" -ForegroundColor Yellow
        Write-Host "  Запуск более старой сборки может удалить новые предметы и блоки." -ForegroundColor White
        Write-Host "==================================================================" -ForegroundColor Red
        $fixAns = Read-Host "  Обновить сборку сейчас и продолжить безопасно? [Y/n]"
        if ($fixAns -eq "" -or $fixAns -match '^[yYдД]') {
            & (Join-Path $PSScriptRoot "update_modpack.ps1") -Auto -Mode All -TargetDir $gameDir
            $localPackVer = Get-InstalledPackVersion $gameDir
            if ((Compare-SemVer $localPackVer $worldVer) -lt 0) {
                Write-Host "  ОШИБКА: Версия всё ещё ниже v$worldVer. Выход ради сохранности мира." -ForegroundColor Red
                Read-Host "Нажми Enter для выхода"
                exit 1
            }
        } else {
            Write-Host "  Запуск отменён ради сохранности общего мира." -ForegroundColor Yellow
            Read-Host "Нажми Enter для выхода"
            exit 0
        }
    }
}

# ----------------------------------------------------------------------------
# 1. Проверка замка host.lock в Google Drive
# ----------------------------------------------------------------------------
Write-Host "[1/5] Проверка статуса эстафеты на Google Диске..." -ForegroundColor Yellow
$curLock = Get-RemoteLock
$nowUtc = (Get-Date).ToUniversalTime()

if ($curLock -and $curLock.status -eq "busy") {
    $hbAgeMin = 999.0
    try {
        $hbTime = [DateTime]::Parse($curLock.heartbeat_utc).ToUniversalTime()
        $hbAgeMin = ($nowUtc - $hbTime).TotalMinutes
    } catch {}

    if ($hbAgeMin -lt [double]$shared.stale_lock_minutes) {
        Write-Host ""
        Write-Host "==================================================================" -ForegroundColor Green
        Write-Host "  СЕРВЕР УЖЕ ЗАПУЩЕН!" -ForegroundColor White
        Write-Host "  Сейчас хостит: $($curLock.host) (режим: $($curLock.mode))" -ForegroundColor Cyan
        Write-Host "  Последний сигнал: $([math]::Round($hbAgeMin * 60)) сек. назад" -ForegroundColor DarkGray
        Write-Host ""
        Write-Host "  Просто заходи в Minecraft -> Сетевая игра по адресу:" -ForegroundColor White
        Write-Host "    $($shared.game_address)" -ForegroundColor Yellow
        Write-Host "==================================================================" -ForegroundColor Green
        try { Set-Clipboard -Value $shared.game_address; Write-Host "  (Адрес скопирован в буфер обмена!)" -ForegroundColor DarkGray } catch {}
        Write-Host ""
        Read-Host "Нажми Enter для выхода"
        exit 0
    } else {
        Write-Host ""
        Write-Host "  [ВНИМАНИЕ] Прошлый хост '$($curLock.host)' не обновлял сигнал $([math]::Round($hbAgeMin, 1)) мин." -ForegroundColor Yellow
        Write-Host "  Вероятно, у него пропал свет или интернет без штатного закрытия." -ForegroundColor Yellow
        $take = Read-Host "  Перехватить хост и загрузить последнее облачное сохранение? [y/N]"
        if ($take -notmatch '^[yYдД]') { exit 0 }
        Send-DiscordWebhook -WebhookUrl $webhook -Title "⚠️ Аварийный перехват хоста" -Description "Прошлый хост **$($curLock.host)** не выходил на связь $([math]::Round($hbAgeMin, 1)) мин. Эстафету перехватывает **$nick**." -Color 15105570
    }
}

# ----------------------------------------------------------------------------
# 2. Захват замка + защита от одновременного запуска (race check)
# ----------------------------------------------------------------------------
$sessionId = [guid]::NewGuid().ToString("N").Substring(0, 12)
$myLock = [ordered]@{
    status        = "busy"
    host          = $nick
    mode          = $mode
    session_id    = $sessionId
    address       = $shared.game_address
    started_utc   = $nowUtc.ToString("o")
    heartbeat_utc = $nowUtc.ToString("o")
}

Write-Host "[2/5] Бронирование слота хоста (host.lock)..." -ForegroundColor Yellow
if (-not (Set-RemoteLock $myLock)) {
    throw "Не удалось записать host.lock на Google Диск! Проверь права Редактора на папку AetherforgeWorld."
}
Start-Sleep -Seconds 2
$verifyLock = Get-RemoteLock
if (-not $verifyLock -or $verifyLock.session_id -ne $sessionId) {
    Write-Host "  Другой игрок ($($verifyLock.host)) запустил сервер в ту же секунду! Заходи на $($shared.game_address)." -ForegroundColor Yellow
    Read-Host "Нажми Enter для выхода"
    exit 0
}
Write-Host "  OK: Замок получен (сессия $sessionId)!" -ForegroundColor Green

$hbJob = $null
$playitProc = $null
$pulledOk = $false
$sessionStarted = $false
$lockHeld = $true

try {
    # Фоновый heartbeat каждые N секунд
    $hbJob = Start-Job -ScriptBlock {
        param($rcloneExe, $rcloneConf, $remoteName, $tmpFile, $lockTemplate, $intervalSec)
        $ErrorActionPreference = "Continue"
        $utf8 = New-Object System.Text.UTF8Encoding($false)
        while ($true) {
            Start-Sleep -Seconds $intervalSec
            try {
                $lockTemplate.heartbeat_utc = (Get-Date).ToUniversalTime().ToString("o")
                $json = $lockTemplate | ConvertTo-Json -Depth 4
                [System.IO.File]::WriteAllText($tmpFile, $json, $utf8)
                & $rcloneExe --config $rcloneConf copyto $tmpFile "${remoteName}:host.lock" --drive-skip-gdocs --retries 2 *> $null
            } catch {}
        }
    } -ArgumentList $script:RcloneExe, $script:RcloneConfPath, $script:RemoteName, (Join-Path $script:LogsDir "host.lock.hb"), $myLock, ([int]$shared.heartbeat_seconds)

    # ------------------------------------------------------------------------
    # 3. Скачивание свежих чанков мира с Google Диска
    # ------------------------------------------------------------------------
    Write-Host "[3/5] Синхронизация мира с Google Диска (качаются только изменения)..." -ForegroundColor Yellow

    $prevEap = $ErrorActionPreference; $ErrorActionPreference = "Continue"
    $remoteWorldCheck = & $script:RcloneExe --config $script:RcloneConfPath lsf "$($script:RemoteName):world" --max-depth 1 --drive-skip-gdocs 2>$null
    $lsfCode = $LASTEXITCODE
    $ErrorActionPreference = $prevEap
    if ($lsfCode -eq 0 -and $remoteWorldCheck -and ($remoteWorldCheck | Measure-Object).Count -gt 0) {
        if (-not (Test-Path -LiteralPath $worldDir)) {
            New-Item -ItemType Directory -Force -Path $worldDir | Out-Null
        }
        $pullRc = Invoke-Rclone @(
            "copy", "$($script:RemoteName):world", $worldDir,
            "--drive-skip-gdocs", "--fast-list", "--transfers", "8", "--checkers", "16",
            "--exclude", "session.lock", "--exclude", "*.tmp",
            "--stats", "5s", "--stats-one-line", "-v"
        )
        if ($pullRc -ne 0) {
            throw "Ошибка скачивания мира с Google Диска (код $pullRc)."
        }
        Write-Host "  OK: Актуальный мир синхронизирован!" -ForegroundColor Green
    } else {
        # Не создаём пустую папку заранее, иначе Minecraft при создании мира назовёт её 'Aetherforge_Shared (1)'!
        if ((Test-Path -LiteralPath $worldDir) -and -not (Test-Path -LiteralPath (Join-Path $worldDir "level.dat"))) {
            $items = @(Get-ChildItem -LiteralPath $worldDir -Force -ErrorAction SilentlyContinue)
            if ($items.Count -eq 0) { Remove-Item -LiteralPath $worldDir -Force -ErrorAction SilentlyContinue }
        }
        Write-Host "  Облачная папка world/ пока пустая — стартуем новый чистый мир '$($shared.world_name)'!" -ForegroundColor Cyan
    }
    $pulledOk = $true

    # Настройка Simple Voice Chat (UDP туннель Playit)
    Ensure-VoiceChatProperties -GameDir $gameDir -VoicePort $shared.voice_port -VoiceHost $shared.voice_host

    # ------------------------------------------------------------------------
    # 4. Запуск Playit.gg (TCP 25565 + UDP 24454)
    # ------------------------------------------------------------------------
    Write-Host "[4/5] Запуск туннеля Playit.gg ($($shared.game_address))..." -ForegroundColor Yellow
    if (Test-PlayitSystemServiceRunning) {
        Write-Host "  [ИНФО] Используется уже запущенная на этом ПК Windows-служба playitd." -ForegroundColor DarkYellow
        Write-Host "  (Не забудь отключить её после игры, чтобы друзья тоже могли хостить!)" -ForegroundColor DarkYellow
    } else {
        $playitLog = Join-Path $script:LogsDir "playitd.log"
        $playitErr = Join-Path $script:LogsDir "playitd_stderr.log"
        # Обязательно явные кавычки: PowerShell 5.1 Start-Process не экранирует пробелы в массиве ArgumentList!
        $playitArgStr = "--secret-path `"$($script:PlayitTomlPath)`" --log-path `"$playitLog`""
        $playitProc = Start-Process -FilePath $script:PlayitdExe `
            -ArgumentList $playitArgStr `
            -RedirectStandardError $playitErr `
            -WindowStyle Hidden -PassThru
        Start-Sleep -Seconds 2
        if ($playitProc.HasExited) {
            $errDetails = ""
            if (Test-Path -LiteralPath $playitErr) { $errDetails = [System.IO.File]::ReadAllText($playitErr, [System.Text.Encoding]::UTF8).Trim() }
            if (-not $errDetails -and (Test-Path -LiteralPath $playitLog)) { $errDetails = [System.IO.File]::ReadAllText($playitLog, [System.Text.Encoding]::UTF8).Trim() }
            throw "playitd.exe завершился сразу после запуска (код $($playitProc.ExitCode))! Детали: $errDetails"
        }
        Write-Host "  OK: Туннель Playit.gg активен (PID $($playitProc.Id))!" -ForegroundColor Green
    }

    $sessionStarted = $true

    Send-DiscordWebhook -WebhookUrl $webhook `
        -Title "🟢 AETHERFORGE: RIFT LEGACY — СЕРВЕР ОНЛАЙН!" `
        -Description "**Хост:** ``$nick`` ($mode)`n**Адрес подключения:** ``$($shared.game_address)```n**Голосовой чат:** Simple Voice Chat активен (UDP)" `
        -Color 3066993

    try { Set-Clipboard -Value $shared.game_address } catch {}

    # ------------------------------------------------------------------------
    # 5. Запуск мира (LAN 8-12 ГБ или Dedicated 16+ ГБ)
    # ------------------------------------------------------------------------
    if ($mode -eq "lan") {
        $hasLevel = Test-Path -LiteralPath (Join-Path $worldDir "level.dat")
        if ($hasLevel) {
            $prepRes = [AetherforgeRelay.NbtSwap]::PrepareLanWorld($worldDir, $nick)
            Write-Host "  [NBT] Подготовка персонажа хоста: $prepRes" -ForegroundColor DarkGray
            Ensure-McWifiPnPJson -WorldDir $worldDir -LanPort $shared.lan_port -PackName $shared.pack_name
        }

        Write-Host ""
        Write-Host "==================================================================" -ForegroundColor Green
        Write-Host "  ТУННЕЛЬ ГОТОВ! ИНСТРУКЦИЯ ДЛЯ LAN-ХОСТА:" -ForegroundColor White
        Write-Host "==================================================================" -ForegroundColor Green
        if ($hasLevel) {
            Write-Host "  1. Открой Minecraft (Prism) -> Одиночная игра -> мир '$($shared.world_name)'." -ForegroundColor White
        } else {
            Write-Host "  1. Открой Minecraft (Prism) -> Одиночная игра -> СОЗДАТЬ НОВЫЙ МИР:" -ForegroundColor Yellow
            Write-Host "     Точное название мира: $($shared.world_name)" -ForegroundColor Cyan
            Write-Host "     Сложность: Обычная (Normal), Использование читов: ВКЛ (для /chunky)." -ForegroundColor White
        }
        Write-Host "  2. Внутри мира нажми Esc -> Открыть для сети (LAN World Plug-n-Play):" -ForegroundColor White
        Write-Host "     • Порт: $($shared.lan_port)   • Проверка лицензии: Отключить (OFF)   • Полёты: Вкл" -ForegroundColor Cyan
        Write-Host "  3. Друзья подключаются по адресу (уже в буфере обмена):" -ForegroundColor White
        Write-Host "     $($shared.game_address)" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "  [НЕ ЗАКРЫВАЙ ЭТО ОКНО ПОКА ИГРАЕШЬ!]" -ForegroundColor Magenta
        Write-Host "  Когда закончишь — сначала выйди из мира в Главное меню Minecraft," -ForegroundColor White
        Write-Host "  а потом вернись сюда и нажми ENTER для загрузки мира в облако." -ForegroundColor White
        Write-Host "==================================================================" -ForegroundColor Green
        Write-Host ""

        while ($true) {
            Read-Host "Нажми ENTER после того, как выйдешь из мира в главное меню"
            if (Test-WorldLockedByMinecraft -WorldDir $worldDir) {
                Write-Host "  [СТОП] Мир всё ещё открыт в Minecraft (занят session.lock)!" -ForegroundColor Yellow
                Write-Host "  Выйди из мира в главное меню, подожди 2 секунды и снова нажми ENTER." -ForegroundColor Yellow
                continue
            }
            break
        }

        if (Test-Path -LiteralPath (Join-Path $worldDir "level.dat")) {
            Ensure-McWifiPnPJson -WorldDir $worldDir -LanPort $shared.lan_port -PackName $shared.pack_name
            $extRes = [AetherforgeRelay.NbtSwap]::ExtractLanHost($worldDir, $nick)
            Write-Host "  [NBT] Персонаж хоста перенесён в playerdata: $extRes" -ForegroundColor Green
        } else {
            Write-Host "  [ИНФО] Файл level.dat не найден в '$worldDir' (возможно, мир создан под другим именем?)." -ForegroundColor Yellow
        }
    } else {
        # Dedicated server mode (16+ GB RAM)
        $eulaPath = Join-Path $gameDir "eula.txt"
        [System.IO.File]::WriteAllText($eulaPath, "eula=true`r`n", $script:Utf8NoBom)

        $srvBat = $null
        foreach ($cand in @("start.bat", "run.bat", "start_server.bat")) {
            $p = Join-Path $gameDir $cand
            if (Test-Path -LiteralPath $p) { $srvBat = $p; break }
        }
        if (-not $srvBat) {
            throw "В папке сервера '$gameDir' не найден start.bat или run.bat! Распакуй туда server.zip."
        }

        Write-Host ""
        Write-Host "==================================================================" -ForegroundColor Green
        Write-Host "  ЗАПУСК ВЫДЕЛЕННОГО СЕРВЕРА! Адрес: $($shared.game_address)" -ForegroundColor Yellow
        Write-Host "  Для корректного завершения и сохранения мира введи в консоль: stop" -ForegroundColor White
        Write-Host "==================================================================" -ForegroundColor Green
        Write-Host ""

        Push-Location $gameDir
        try {
            & cmd.exe /c "`"$srvBat`""
        } finally {
            Pop-Location
        }
    }
} finally {
    Write-Host ""
    Write-Host "[5/5] Завершение сессии, бэкап и выгрузка мира на Google Диск..." -ForegroundColor Yellow

    if ($hbJob) {
        Stop-Job $hbJob -ErrorAction SilentlyContinue | Out-Null
        Remove-Job $hbJob -Force -ErrorAction SilentlyContinue | Out-Null
    }
    if ($playitProc -and -not $playitProc.HasExited) {
        Stop-Process -Id $playitProc.Id -Force -ErrorAction SilentlyContinue
        Write-Host "  OK: Туннель Playit.gg остановлен." -ForegroundColor DarkGray
    }

    if ($pulledOk -and $sessionStarted -and (Test-Path -LiteralPath (Join-Path $worldDir "level.dat"))) {
        Send-DiscordWebhook -WebhookUrl $webhook `
            -Title "🔄 Сохранение мира в Google Диск..." `
            -Description "Хост **$nick** завершил сессию. Идёт резервное копирование и выгрузка изменённых чанков..." `
            -Color 3447003

        try {
            Write-Host "  Создание резервной копии прогресса (игроки, квесты, Кодекс)..." -ForegroundColor Cyan
            $bkName = New-ProgressBackup -WorldDir $worldDir -HostNick $nick -MaxLocal ([int]$shared.max_local_backups)
            if ($bkName) { Write-Host "  OK: Бэкап сохранён: $bkName" -ForegroundColor Green }
        } catch {
            Write-Host "  [WARN] Ошибка создания бэкапа (продолжаем выгрузку мира): $($_.Exception.Message)" -ForegroundColor Yellow
        }

        $uploaded = $false
        for ($try = 1; $try -le 3; $try++) {
            Write-Host "  Выгрузка изменённых чанков на Google Диск (попытка $try/3)..." -ForegroundColor Cyan
            $pushRc = Invoke-Rclone @(
                "copy", $worldDir, "$($script:RemoteName):world",
                "--drive-skip-gdocs", "--fast-list", "--transfers", "8", "--checkers", "16",
                "--exclude", "session.lock", "--exclude", "*.tmp",
                "--stats", "5s", "--stats-one-line", "-v"
            )
            if ($pushRc -eq 0) {
                $uploaded = $true
                break
            }
            Start-Sleep -Seconds 3
        }

        if ($uploaded) {
            Write-Host "  OK: Мир успешно выгружен на Google Диск!" -ForegroundColor Green
            $savedVer = Get-InstalledPackVersion $gameDir
            if ($savedVer) {
                $metaObj = [ordered]@{
                    pack_version  = $savedVer
                    relay_version = $relayVer
                    saved_by      = $nick
                    saved_mode    = $mode
                    saved_utc     = (Get-Date).ToUniversalTime().ToString("o")
                }
                [void](Set-RemoteWorldMeta $metaObj)
            }
        } else {
            Write-Host "  [ОШИБКА!] Не удалось выгрузить мир на Google Диск! Локальная копия цела в: $worldDir" -ForegroundColor Red
        }
    }

    if ($lockHeld) {
        $freeLock = [ordered]@{
            status        = "free"
            last_host     = $nick
            last_mode     = $mode
            freed_utc     = (Get-Date).ToUniversalTime().ToString("o")
            address       = $shared.game_address
        }
        if (Set-RemoteLock $freeLock) {
            Write-Host "  OK: Замок host.lock снят — любой друг может запускать сервер!" -ForegroundColor Green
        } else {
            Write-Host "  [WARN] Не удалось обновить host.lock (протухнет автоматически через $($shared.stale_lock_minutes) мин)." -ForegroundColor Yellow
        }

        Send-DiscordWebhook -WebhookUrl $webhook `
            -Title "⚪ Сервер ОФФЛАЙН — мир сохранён" `
            -Description "Последний хост: **$nick**. Свежие чанки и бэкап в Google Диске — любой может запустить ``Aetherforge-Host.bat`` и продолжить!" `
            -Color 9807270
    }
}

Write-Host ""
Read-Host "Готово! Нажми Enter, чтобы закрыть окно"

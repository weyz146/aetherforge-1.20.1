# AETHERFORGE: RIFT LEGACY v2.0 - Cloud Relay First-Time Setup Wizard
$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "lib\relay_common.ps1")

$shared = Get-SharedConfig
$rVer = if ($shared.relay_version) { [string]$shared.relay_version } else { "2.2.2" }
Clear-Host
Write-Host "==================================================================" -ForegroundColor Magenta
Write-Host "  AETHERFORGE: RIFT LEGACY — Настройка Эстафеты (Relay v$rVer)" -ForegroundColor White
Write-Host "==================================================================" -ForegroundColor Magenta
Write-Host ""

Ensure-RelayBinaries $shared
Load-NbtSwap

# ----------------------------------------------------------------------------
# ШАГ 1: Ключ туннеля Playit.gg (playit.toml)
# ----------------------------------------------------------------------------
Write-Host "[Шаг 1/4] Ключ общего туннеля Playit.gg" -ForegroundColor Yellow
if (-not (Test-Path -LiteralPath $script:PlayitTomlPath)) {
    $sysToml = "C:\ProgramData\playit_gg\playit.toml"
    $dropToml = Join-Path $script:RelayRoot "playit.toml"

    if (Test-Path -LiteralPath $dropToml) {
        Move-Item -LiteralPath $dropToml -Destination $script:PlayitTomlPath -Force
        Write-Host "  OK: playit.toml перемещён в relay\secrets\playit.toml" -ForegroundColor Green
    } elseif (Test-Path -LiteralPath $sysToml) {
        Write-Host "  Найден установленный системный ключ Playit: $sysToml" -ForegroundColor Cyan
        $ans = Read-Host "  Скопировать его в relay\secrets\playit.toml? [Y/n]"
        if ($ans -eq "" -or $ans -match '^[yYдД]') {
            Copy-Item -LiteralPath $sysToml -Destination $script:PlayitTomlPath -Force
            Write-Host "  OK: playit.toml скопирован!" -ForegroundColor Green
        }
    }

    while (-not (Test-Path -LiteralPath $script:PlayitTomlPath)) {
        Write-Host ""
        Write-Host "  Положи файл playit.toml (из вашего закрытого чата с друзьями) в папку:" -ForegroundColor White
        Write-Host "    $($script:SecretsDir)" -ForegroundColor Cyan
        Write-Host ""
        Read-Host "  Как положишь файл — нажми Enter для проверки"
    }
} else {
    Write-Host "  OK: relay\secrets\playit.toml уже на месте." -ForegroundColor Green
}

if (Test-PlayitSystemServiceRunning) {
    Write-Host ""
    Write-Host "  [ВАЖНО!] На этом ПК запущена фоновая Windows-служба 'playitd'!" -ForegroundColor Yellow
    Write-Host "  Пока она запущена 24/7, она будет мешать ДРУЗЬЯМ перехватывать туннель Playit." -ForegroundColor Yellow
    Write-Host "  Отключи её один раз в PowerShell (от имени Администратора):" -ForegroundColor White
    Write-Host "    Stop-Service playitd; Set-Service playitd -StartupType Disabled" -ForegroundColor Cyan
    Write-Host ""
}

# ----------------------------------------------------------------------------
# ШАГ 2: Авторизация в Google Drive (свой Google-аккаунт -> только AetherforgeWorld!)
# ----------------------------------------------------------------------------
Write-Host "[Шаг 2/4] Подключение Google Диска (папка AetherforgeWorld)" -ForegroundColor Yellow
$needAuth = $true
if (Test-Path -LiteralPath $script:RcloneConfPath) {
    $rc = Invoke-Rclone -Arguments @("lsd", "$($script:RemoteName):") -Quiet
    if ($rc -eq 0) {
        Write-Host "  OK: Google Диск уже подключён и видит папку AetherforgeWorld!" -ForegroundColor Green
        $reauth = Read-Host "  Переавторизоваться под другим аккаунтом? [y/N]"
        if ($reauth -notmatch '^[yYдД]') { $needAuth = $false }
    }
}

while ($needAuth) {
    Write-Host ""
    Write-Host "  Сейчас откроется браузер. Войди в СВОЙ Google-аккаунт (который добавлен" -ForegroundColor White
    Write-Host "  в Редакторы папки AetherforgeWorld) и нажми Разрешить." -ForegroundColor White
    Write-Host "  Важно: скрипт привяжется ТОЛЬКО к папке AetherforgeWorld (ID: $($shared.gdrive_folder_id))." -ForegroundColor DarkGray
    Write-Host ""
    # Проверяем наличие собственного Google OAuth Client ID (избавляет от Error 403 rate_limit_exceeded)
    $oauthPath = Join-Path $script:SecretsDir "gdrive_oauth.json"
    $clientId = ""
    $clientSecret = ""
    if (Test-Path -LiteralPath $oauthPath) {
        try {
            $oa = [System.IO.File]::ReadAllText($oauthPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
            if ($oa.client_id -and $oa.client_secret) {
                $clientId = $oa.client_id.Trim()
                $clientSecret = $oa.client_secret.Trim()
                Write-Host "  OK: Используется ваш личный Google OAuth Client ID (из relay\secrets\gdrive_oauth.json)" -ForegroundColor Green
            }
        } catch {}
    }

    if (-not $clientId) {
        Write-Host ""
        Write-Host "  [Рекомендуется] Введи свой Google OAuth Client ID и Client Secret" -ForegroundColor Cyan
        Write-Host "  (убирает ошибку 'Error 403: rate_limit_exceeded' и ускоряет Google Диск в 10x)." -ForegroundColor DarkGray
        Write-Host "  Можно нажать Enter, чтобы попробовать общий ключ rclone." -ForegroundColor DarkGray
        $inId = Read-Host "  Google Client ID (или Enter)"
        if (-not [string]::IsNullOrWhiteSpace($inId)) {
            $inSec = Read-Host "  Google Client Secret"
            if (-not [string]::IsNullOrWhiteSpace($inSec)) {
                $clientId = $inId.Trim()
                $clientSecret = $inSec.Trim()
                $oaJson = ([ordered]@{ client_id = $clientId; client_secret = $clientSecret } | ConvertTo-Json)
                [System.IO.File]::WriteAllText($oauthPath, $oaJson, $script:Utf8NoBom)
                Write-Host "  OK: Сохранено в relay\secrets\gdrive_oauth.json" -ForegroundColor Green
            }
        }
    }

    Read-Host "  Нажми Enter, чтобы открыть браузер для входа в Google"

    # Нативная команда rclone config create сама открывает браузер, печатает ссылку и пишет rclone.conf!
    $createArgs = @(
        "config", "create", $script:RemoteName, "drive",
        "scope=drive",
        "root_folder_id=$($shared.gdrive_folder_id)",
        "config_is_local=true"
    )
    if ($clientId -and $clientSecret) {
        $createArgs += "client_id=$clientId"
        $createArgs += "client_secret=$clientSecret"
    }
    $authRc = Invoke-Rclone -Arguments $createArgs
    if ($authRc -ne 0 -or -not (Test-Path -LiteralPath $script:RcloneConfPath)) {
        Write-Host "  ОШИБКА: Авторизация Google не завершилась (код $authRc)." -ForegroundColor Red
        $retry = Read-Host "  Попробовать ещё раз? [Y/n]"
        if ($retry -match '^[nNнН]') { exit 1 }
        continue
    }

    Write-Host "  Проверка доступа к папке AetherforgeWorld..." -ForegroundColor Cyan
    $testRc = Invoke-Rclone -Arguments @("lsd", "$($script:RemoteName):") -Quiet
    if ($testRc -eq 0) {
        Write-Host "  OK: Доступ к папке AetherforgeWorld подтверждён!" -ForegroundColor Green
        $needAuth = $false
    } else {
        Write-Host ""
        Write-Host "  НЕ УДАЛОСЬ открыть папку AetherforgeWorld!" -ForegroundColor Red
        Write-Host "  Проверь 2 вещи:" -ForegroundColor Yellow
        Write-Host "    1) Хозяин диска добавил твой Gmail в Редакторы папки AetherforgeWorld." -ForegroundColor White
        Write-Host "    2) Открой Google Диск -> 'Доступные мне' -> ПКМ по AetherforgeWorld -> 'Упорядочить -> Добавить ярлык на Диск'." -ForegroundColor White
        Write-Host ""
        Read-Host "  Исправь и нажми Enter для повторной проверки"
        $testRc2 = Invoke-Rclone -Arguments @("lsd", "$($script:RemoteName):") -Quiet
        if ($testRc2 -eq 0) {
            Write-Host "  OK: Теперь доступ работает!" -ForegroundColor Green
            $needAuth = $false
        }
    }
}

# ----------------------------------------------------------------------------
# ШАГ 3: Ник, режим хоста (LAN 8 ГБ vs Dedicated 16+ ГБ) и путь к игре
# ----------------------------------------------------------------------------
Write-Host ""
Write-Host "[Шаг 3/4] Параметры этого ПК" -ForegroundColor Yellow
$oldCfg = Get-LocalConfig

$defaultNick = if ($oldCfg -and $oldCfg.nickname) { $oldCfg.nickname } else { "" }
$nickPrompt = if ($defaultNick) { "  Твой ТОЧНЫЙ ник в Minecraft (с учётом регистра) [$defaultNick]" } else { "  Твой ТОЧНЫЙ ник в Minecraft (с учётом регистра, например weyz)" }
$nick = Read-Host $nickPrompt
if ([string]::IsNullOrWhiteSpace($nick)) { $nick = $defaultNick }
while ([string]::IsNullOrWhiteSpace($nick)) {
    $nick = Read-Host "  Ник не может быть пустым! Введи свой ник в Minecraft"
}
$uuid = [AetherforgeRelay.NbtSwap]::GetOfflineUuid($nick)
Write-Host "  Offline UUID для '$nick': $uuid" -ForegroundColor DarkGray

Write-Host ""
Write-Host "  Выбери режим хоста для этого ПК:" -ForegroundColor White
Write-Host "    [1] LAN-хост       — для ПК с 8-12 ГБ ОЗУ (открываешь мир в одиночке + Открыть для сети)" -ForegroundColor Cyan
Write-Host "    [2] Dedicated      — для ПК с 16-32 ГБ ОЗУ (отдельное окно выделенного сервера server.zip)" -ForegroundColor Cyan
$defModeNum = if ($oldCfg -and $oldCfg.mode -eq "dedicated") { "2" } else { "1" }
$modeChoice = Read-Host "  Выбор [1/2] (по умолчанию $defModeNum)"
if ([string]::IsNullOrWhiteSpace($modeChoice)) { $modeChoice = $defModeNum }
$mode = if ($modeChoice -eq "2") { "dedicated" } else { "lan" }

if ($mode -eq "lan") {
    $defGameDir = if ($oldCfg -and $oldCfg.game_dir -and (Test-Path -LiteralPath $oldCfg.game_dir)) { $oldCfg.game_dir } else { Find-DefaultMinecraftDir }
    Write-Host ""
    Write-Host "  Папка Minecraft (где лежат папки mods/, config/, saves/):" -ForegroundColor White
    $gameDir = Read-Host "  Путь [$defGameDir]"
    if ([string]::IsNullOrWhiteSpace($gameDir)) { $gameDir = $defGameDir }
} else {
    $repoServer = Join-Path (Split-Path -Parent $script:RelayRoot) "server"
    $defGameDir = if ($oldCfg -and $oldCfg.game_dir -and (Test-Path -LiteralPath $oldCfg.game_dir)) { $oldCfg.game_dir } else { $repoServer }
    Write-Host ""
    Write-Host "  Папка выделенного сервера (куда распакован server.zip):" -ForegroundColor White
    $gameDir = Read-Host "  Путь [$defGameDir]"
    if ([string]::IsNullOrWhiteSpace($gameDir)) { $gameDir = $defGameDir }
}
$gameDir = $gameDir.Trim('"').Trim()

# Discord Webhook (optional)
$webhookFile = Join-Path $script:SecretsDir "discord_webhook.txt"
$defWebhook = ""
if ($oldCfg -and $oldCfg.discord_webhook) { $defWebhook = $oldCfg.discord_webhook }
elseif (Test-Path -LiteralPath $webhookFile) { $defWebhook = ([System.IO.File]::ReadAllText($webhookFile, [System.Text.Encoding]::UTF8)).Trim() }

Write-Host ""
Write-Host "  Discord Webhook URL для уведомлений в чат (необязательно — можно просто нажать Enter):" -ForegroundColor White
$whPrompt = if ($defWebhook) { "  Webhook [уже задан — нажми Enter, чтобы оставить]" } else { "  Webhook URL (Enter чтобы пропустить)" }
$whInput = Read-Host $whPrompt
$webhook = if ([string]::IsNullOrWhiteSpace($whInput)) { $defWebhook } else { $whInput.Trim() }

$localCfg = [ordered]@{
    nickname        = $nick
    offline_uuid    = $uuid
    mode            = $mode
    game_dir        = $gameDir
    discord_webhook = $webhook
}
Save-LocalConfig $localCfg

# ----------------------------------------------------------------------------
# ШАГ 4: Настройка Simple Voice Chat + опциональный пакет ключей для друзей
# ----------------------------------------------------------------------------
Write-Host ""
Write-Host "[Шаг 4/4] Настройка Simple Voice Chat (UDP -> $($shared.voice_host))" -ForegroundColor Yellow
if (Test-Path -LiteralPath $gameDir) {
    Ensure-VoiceChatProperties -GameDir $gameDir -VoicePort $shared.voice_port -VoiceHost $shared.voice_host
    Write-Host "  OK: voicechat-server.properties настроен!" -ForegroundColor Green
} else {
    Write-Host "  Внимание: папка '$gameDir' пока не существует — Voice Chat настроится при первом запуске хоста." -ForegroundColor DarkYellow
}

Write-Host ""
Write-Host "[Проверка версий] Сверяю сборку с актуальным манифестом на Google Диске..." -ForegroundColor Cyan
$setupManTmp = Join-Path $script:LogsDir "setup_manifest.json"
$rcSm = Invoke-Rclone -Arguments @("copyto", "$($script:RemoteName):modpack/pack_manifest.json", $setupManTmp, "--drive-skip-gdocs", "--retries", "1") -Quiet
if ($rcSm -eq 0 -and (Test-Path -LiteralPath $setupManTmp)) {
    try {
        $sm = [System.IO.File]::ReadAllText($setupManTmp, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
        $curLocV = Get-InstalledPackVersion $gameDir
        if ($mode -eq "lan" -and $sm.version -and $curLocV -ne $sm.version) {
            $cDisp = if ($curLocV) { "v$curLocV" } else { "не установлена" }
            Write-Host "  Актуальная версия сборки: v$($sm.version) (в вашей папке: $cDisp)." -ForegroundColor Yellow
            $syncNow = Read-Host "  Обновить/установить сборку прямо сейчас через Центр Обновления? [Y/n]"
            if ($syncNow -eq "" -or $syncNow -match '^[yYдД]') {
                & (Join-Path $PSScriptRoot "update_modpack.ps1") -Auto -Mode All -TargetDir $gameDir
            }
        } else {
            Write-Host "  OK: Ваша сборка уже актуальна (v$($sm.version))!" -ForegroundColor Green
        }
    } catch {}
}

Write-Host ""
$packAns = Read-Host "  Собрать готовый все-в-одном архив relay-secrets-for-friends.zip для друзей (скрипты + гайд + playit.toml + OAuth, БЕЗ твоего Google)? [y/N]"
if ($packAns -match '^[yYдД]') {
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $fZip = Join-Path $script:RelayRoot "relay-secrets-for-friends.zip"
    if (Test-Path -LiteralPath $fZip) { Remove-Item -LiteralPath $fZip -Force }
    $fs = [System.IO.File]::Open($fZip, [System.IO.FileMode]::Create)
    $za = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create, $false, [System.Text.Encoding]::UTF8)

    foreach ($relFile in @(
        "ПРОЧИТАЙ_МЕНЯ.txt",
        "Aetherforge-Host.bat",
        "Aetherforge-Update.bat",
        "Setup-Relay.bat",
        "relay_host.ps1",
        "update_modpack.ps1",
        "setup_relay.ps1",
        "relay_shared.json",
        "README.md",
        "lib\NbtSwap.cs",
        "lib\relay_common.ps1"
    )) {
        $srcF = Join-Path $script:RelayRoot $relFile
        if (Test-Path -LiteralPath $srcF) {
            $eF = $za.CreateEntry("Aetherforge-Relay/" + $relFile.Replace("\", "/"), [System.IO.Compression.CompressionLevel]::Optimal)
            $sF = $eF.Open(); $inF = [System.IO.File]::OpenRead($srcF); $inF.CopyTo($sF); $inF.Close(); $sF.Close()
        }
    }

    $e1 = $za.CreateEntry("Aetherforge-Relay/secrets/playit.toml")
    $s1 = $e1.Open(); $f1 = [System.IO.File]::OpenRead($script:PlayitTomlPath); $f1.CopyTo($s1); $f1.Close(); $s1.Close()

    $oauthPathPack = Join-Path $script:SecretsDir "gdrive_oauth.json"
    if (Test-Path -LiteralPath $oauthPathPack) {
        $eOa = $za.CreateEntry("Aetherforge-Relay/secrets/gdrive_oauth.json")
        $sOa = $eOa.Open(); $fOa = [System.IO.File]::OpenRead($oauthPathPack); $fOa.CopyTo($sOa); $fOa.Close(); $sOa.Close()
    }

    if (-not [string]::IsNullOrWhiteSpace($webhook)) {
        $e2 = $za.CreateEntry("Aetherforge-Relay/secrets/discord_webhook.txt")
        $sw = New-Object System.IO.StreamWriter($e2.Open(), $script:Utf8NoBom)
        $sw.Write($webhook)
        $sw.Close()
    }
    $za.Dispose(); $fs.Dispose()
    Write-Host "  OK: Создан готовый архив $fZip" -ForegroundColor Green
    Write-Host "  Скинь его друзьям-хостам в закрытый чат — внутри уже есть скрипты, ключи и подробный гайд ПРОЧИТАЙ_МЕНЯ.txt!" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Green
Write-Host "  ГОТОВО! Теперь запускай сервер в 1 клик через Aetherforge-Host.bat" -ForegroundColor White
Write-Host "  Постоянный адрес игры:   $($shared.game_address)" -ForegroundColor Cyan
Write-Host "  Адрес Simple Voice Chat: $($shared.voice_host)" -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Green
Write-Host ""
Read-Host "Нажми Enter, чтобы закрыть окно"

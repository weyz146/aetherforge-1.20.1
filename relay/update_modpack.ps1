# AETHERFORGE: RIFT LEGACY - Interactive Modpack & Relay Updater (Google Drive + GitHub Fallback)
# Поддерживает выбор режима обновления:
#   [1] All         - Весь Aetherforge-Relay + Сборка (моды по SHA-1, UI, перевод, 5 Сфер, квесты)
#   [2] ModpackOnly - Только сборка (не трогает файлы Aetherforge-Relay)
#   [3] RelayOnly   - Только файлы Aetherforge-Relay (не трогает папку Minecraft)
# НИКОГДА не трогает saves/, xaero/, options.txt, voicechat-client, secrets/ и local_config.json!
param(
    [ValidateSet("", "All", "ModpackOnly", "RelayOnly")]
    [string]$Mode = "",
    [switch]$Auto,
    [switch]$ForceOverrides,
    [switch]$SkipSelfUpdate,
    [string]$TargetDir = ""
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
try { [Console]::Title = "AETHERFORGE: RIFT LEGACY — Центр Обновления" } catch {}

. (Join-Path $PSScriptRoot "lib\relay_common.ps1")

# ----------------------------------------------------------------------------
# Визуальные хелперы в стиле «Мистическая Аркана» (ровные рамки в Windows Console)
# ----------------------------------------------------------------------------
$script:BoxW = 70

function Fit-Text([string]$text, [int]$maxLen) {
    if ($null -eq $text) { return "" }
    if ($text.Length -le $maxLen) { return $text }
    if ($maxLen -le 3) { return $text.Substring(0, $maxLen) }
    return "..." + $text.Substring($text.Length - ($maxLen - 3))
}

function Write-BoxTop([string]$borderColor = "DarkMagenta") {
    Write-Host ("╔" + ("═" * $script:BoxW) + "╗") -ForegroundColor $borderColor
}
function Write-BoxSep([string]$borderColor = "DarkMagenta") {
    Write-Host ("╠" + ("═" * $script:BoxW) + "╣") -ForegroundColor $borderColor
}
function Write-BoxThinSep([string]$borderColor = "DarkMagenta") {
    Write-Host ("╟" + ("─" * $script:BoxW) + "╢") -ForegroundColor $borderColor
}
function Write-BoxBottom([string]$borderColor = "DarkMagenta") {
    Write-Host ("╚" + ("═" * $script:BoxW) + "╝") -ForegroundColor $borderColor
}

function Write-BoxCenter([string]$text, [string]$textColor = "White", [string]$borderColor = "DarkMagenta") {
    $inner = $script:BoxW
    if ($text.Length -gt $inner) { $text = $text.Substring(0, $inner) }
    $leftPad = [int][Math]::Floor(($inner - $text.Length) / 2)
    $rightPad = $inner - $text.Length - $leftPad
    Write-Host "║" -NoNewline -ForegroundColor $borderColor
    Write-Host ((" " * $leftPad) + $text + (" " * $rightPad)) -NoNewline -ForegroundColor $textColor
    Write-Host "║" -ForegroundColor $borderColor
}

function Write-BoxKV([string]$label, [string]$value, [string]$valColor = "White", [string]$borderColor = "DarkMagenta") {
    $inner = $script:BoxW
    $prefix = "  " + $label.PadRight(20)
    $maxVal = $inner - $prefix.Length - 2
    $valFit = Fit-Text $value $maxVal
    $pad = $inner - $prefix.Length - $valFit.Length
    if ($pad -lt 0) { $pad = 0 }
    Write-Host "║" -NoNewline -ForegroundColor $borderColor
    Write-Host $prefix -NoNewline -ForegroundColor Gray
    Write-Host $valFit -NoNewline -ForegroundColor $valColor
    Write-Host (" " * $pad) -NoNewline
    Write-Host "║" -ForegroundColor $borderColor
}

function Write-StepBanner([string]$stepNum, [string]$title) {
    Write-Host ""
    Write-Host ("  ── [" + $stepNum + "] ") -NoNewline -ForegroundColor Magenta
    Write-Host $title -NoNewline -ForegroundColor Cyan
    $rem = [Math]::Max(2, 62 - $stepNum.Length - $title.Length)
    Write-Host (" " + ("─" * $rem)) -ForegroundColor DarkGray
}

function Test-RelayHashMatch([string]$filePath, $rfObj) {
    if (-not (Test-Path -LiteralPath $filePath)) { return $false }
    $curSha = (Get-FileHash -LiteralPath $filePath -Algorithm SHA1).Hash.ToLower()
    if ($rfObj.sha1 -and $curSha -eq $rfObj.sha1.ToLower()) { return $true }
    if ($rfObj.PSObject.Properties["sha1_lf"] -and $rfObj.sha1_lf -and $curSha -eq $rfObj.sha1_lf.ToLower()) { return $true }
    return $false
}

function Get-OutdatedRelayFiles($manifestObj) {
    $out = @()
    if (-not $manifestObj.relay_files) { return $out }
    foreach ($rf in $manifestObj.relay_files) {
        $rp = [string]$rf.path
        if ([string]::IsNullOrWhiteSpace($rp)) { continue }
        # Жёсткий барьер безопасности: никогда не трогаем secrets/, local_config.json или '..'
        if ($rp -match "(^|[\\/])\.\.([\\/]|$)" -or $rp -match "^secrets[\\/]" -or $rp -ieq "local_config.json") {
            continue
        }
        $localPath = Join-Path $script:RelayRoot ($rp.Replace("/", "\"))
        if (-not (Test-RelayHashMatch $localPath $rf)) {
            $out += $rf
        }
    }
    return $out
}

function Get-InstalledPackInfo([string]$gDir) {
    $info = [PSCustomObject]@{
        Version      = "не установлена (или <= 2.0)"
        RawVersion   = ""
        OverridesSha = ""
        ModsCount    = 0
    }
    if (-not $gDir -or -not (Test-Path -LiteralPath $gDir)) { return $info }
    $mDir = Join-Path $gDir "mods"
    if (Test-Path -LiteralPath $mDir) {
        $info.ModsCount = @(Get-ChildItem -LiteralPath $mDir -Filter "*.jar" -File -ErrorAction SilentlyContinue).Count
    }
    $vFile = Join-Path $gDir "aetherforge_version.json"
    if (-not (Test-Path -LiteralPath $vFile)) {
        $vFile = Join-Path $gDir "config\aetherforge_version.json"
    }
    if (Test-Path -LiteralPath $vFile) {
        try {
            $vObj = [System.IO.File]::ReadAllText($vFile, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
            if ($vObj.version) {
                $info.Version = "v$($vObj.version)"
                $info.RawVersion = [string]$vObj.version
            }
            if ($vObj.overrides_sha1) {
                $info.OverridesSha = [string]$vObj.overrides_sha1
            }
        } catch {}
    }
    return $info
}

# ----------------------------------------------------------------------------
# 1. Инициализация и загрузка актуального pack_manifest.json
# ----------------------------------------------------------------------------
$shared = Get-SharedConfig
$local  = Get-LocalConfig
if (-not (Test-Path -LiteralPath $script:LogsDir)) {
    New-Item -ItemType Directory -Force -Path $script:LogsDir | Out-Null
}

$useGDrive = (Test-Path -LiteralPath $script:RcloneConfPath) -and (Test-Path -LiteralPath $script:RcloneExe)
if (-not $useGDrive -and (Test-Path -LiteralPath $script:RcloneConfPath)) {
    Initialize-RelayDirs
    Ensure-RelayBinaries $shared
    $useGDrive = (Test-Path -LiteralPath $script:RcloneExe)
}

if (-not $Auto -and -not $SkipSelfUpdate) { Clear-Host }
Write-Host ""
Write-Host "  ✦ Подключение к серверу обновлений Aetherforge..." -ForegroundColor Cyan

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
        $manifestSource = "GitHub + Modrinth CDN"
    } else {
        throw "Не удалось скачать pack_manifest.json ни с Google Диска, ни с GitHub! Проверь интернет."
    }
}

$manifest = [System.IO.File]::ReadAllText($manifestTmp, [System.Text.Encoding]::UTF8) | ConvertFrom-Json

# Автоопределение папки Minecraft
$gameDir = $TargetDir
if ([string]::IsNullOrWhiteSpace($gameDir)) {
    if ($local -and $local.mode -eq "lan" -and $local.game_dir -and (Test-Path -LiteralPath $local.game_dir)) {
        $gameDir = $local.game_dir
    } else {
        $gameDir = Find-DefaultMinecraftDir
    }
}

# ----------------------------------------------------------------------------
# 2. Красивое интерактивное меню выбора режима (если не передан -Auto / -Mode)
# ----------------------------------------------------------------------------
$selectedMode = $Mode
if ($Auto -and [string]::IsNullOrWhiteSpace($selectedMode)) {
    $selectedMode = "All"
}

while ([string]::IsNullOrWhiteSpace($selectedMode)) {
    $relayOutdatedPreview = @(Get-OutdatedRelayFiles $manifest)
    $relayTotalCount = if ($manifest.relay_files) { $manifest.relay_files.Count } else { 0 }
    $packInfo = Get-InstalledPackInfo $gameDir
    $packIsCurrent = ($packInfo.RawVersion -eq $manifest.version) -and ($packInfo.OverridesSha -eq $manifest.overrides_sha1) -and ($packInfo.ModsCount -eq $manifest.mods.Count)
    $javaRunning = @(Get-Process -Name "javaw" -ErrorAction SilentlyContinue).Count -gt 0

    Clear-Host
    Write-Host ""
    Write-BoxTop "DarkMagenta"
    Write-BoxCenter "✦  AETHERFORGE: RIFT LEGACY — ЦЕНТР ОБНОВЛЕНИЯ  ✦" "White" "DarkMagenta"
    Write-BoxCenter "Автоматическая SHA-1 синхронизация сборки и Aetherforge-Relay" "DarkGray" "DarkMagenta"
    Write-BoxSep "DarkMagenta"
    Write-BoxKV "Источник:" $manifestSource "Cyan" "DarkMagenta"

    if ($packIsCurrent) {
        Write-BoxKV "Сборка Minecraft:" ("v$($manifest.version) ($($manifest.mods.Count) модов) — Актуальна [OK]") "Green" "DarkMagenta"
    } else {
        Write-BoxKV "Сборка Minecraft:" ("$($packInfo.Version)  ->  v$($manifest.version) ($($manifest.mods.Count) модов)") "Yellow" "DarkMagenta"
    }

    $localRelayVer = if ($shared.relay_version) { [string]$shared.relay_version } else { "2.2.2" }
    $remoteRelayVer = if ($manifest.PSObject.Properties["relay_version"] -and $manifest.relay_version) { [string]$manifest.relay_version } else { $localRelayVer }
    if ($relayTotalCount -eq 0) {
        Write-BoxKV "Aetherforge-Relay:" "Не указан в манифесте" "DarkGray" "DarkMagenta"
    } elseif ($relayOutdatedPreview.Count -eq 0) {
        Write-BoxKV "Aetherforge-Relay:" ("v$localRelayVer ($relayTotalCount/$relayTotalCount файлов) — Актуален [OK]") "Green" "DarkMagenta"
    } else {
        Write-BoxKV "Aetherforge-Relay:" ("v$localRelayVer -> v$remoteRelayVer ($($relayOutdatedPreview.Count) из $relayTotalCount файлов)") "Yellow" "DarkMagenta"
    }

    Write-BoxThinSep "DarkMagenta"
    Write-BoxKV "Папка Minecraft:" $gameDir "White" "DarkMagenta"
    if ($javaRunning) {
        Write-BoxKV "ВНИМАНИЕ:" "Обнаружен запущенный Minecraft (javaw.exe) — закрой его!" "Red" "DarkMagenta"
    }
    Write-BoxBottom "DarkMagenta"

    Write-Host ""
    Write-Host "  Выбери, что нужно обновить:" -ForegroundColor White
    Write-Host ""
    Write-Host "    [1] " -NoNewline -ForegroundColor Magenta
    Write-Host "Весь Aetherforge-Relay + Сборка" -NoNewline -ForegroundColor White
    Write-Host "  (Рекомендуется · Enter)" -ForegroundColor Green
    Write-Host "        Обновит скрипты эстафеты, моды (SHA-1), UI, перевод и квесты." -ForegroundColor DarkGray
    Write-Host ""
    Write-Host "    [2] " -NoNewline -ForegroundColor Cyan
    Write-Host "ТОЛЬКО сборка Minecraft" -ForegroundColor White
    Write-Host "        Обновит моды, конфиги, UI и перевод — папку Relay не трогает." -ForegroundColor DarkGray
    Write-Host ""
    Write-Host "    [3] " -NoNewline -ForegroundColor Yellow
    Write-Host "ТОЛЬКО файлы Aetherforge-Relay" -ForegroundColor White
    Write-Host "        Быстро обновит скрипты эстафеты и гайд — Minecraft не трогает." -ForegroundColor DarkGray
    Write-Host ""
    Write-Host "    [4] " -NoNewline -ForegroundColor DarkCyan
    Write-Host "Сменить папку Minecraft" -NoNewline -ForegroundColor Gray
    Write-Host "    [0] " -NoNewline -ForegroundColor DarkGray
    Write-Host "Выход" -ForegroundColor DarkGray
    Write-Host ""
    Write-Host "  ► Безопасно: миры (saves/), карта (Xaero), графика, secrets/ и local_config.json не затрагиваются." -ForegroundColor DarkCyan
    Write-Host ""

    $choice = (Read-Host "  Ваш выбор [1]").Trim()
    if ([string]::IsNullOrWhiteSpace($choice) -or $choice -eq "1") {
        $selectedMode = "All"
    } elseif ($choice -eq "2") {
        $selectedMode = "ModpackOnly"
    } elseif ($choice -eq "3") {
        $selectedMode = "RelayOnly"
    } elseif ($choice -eq "4") {
        Write-Host ""
        Write-Host "  Вставь путь к папке Minecraft (где лежат папки mods/, config/, saves/):" -ForegroundColor Cyan
        $inDir = Read-Host "  Путь [$gameDir]"
        if (-not [string]::IsNullOrWhiteSpace($inDir)) {
            $gameDir = $inDir.Trim('"').Trim()
        }
    } elseif ($choice -eq "0" -or $choice -match '^[qQxX]') {
        Write-Host "  Выход без изменений." -ForegroundColor DarkGray
        exit 0
    }
}

$doRelay   = ($selectedMode -eq "All" -or $selectedMode -eq "RelayOnly")
$doModpack = ($selectedMode -eq "All" -or $selectedMode -eq "ModpackOnly")

$modeTitle = switch ($selectedMode) {
    "All"         { "Весь Aetherforge-Relay + Сборка Minecraft" }
    "ModpackOnly" { "Только сборка Minecraft (без обновления Relay)" }
    "RelayOnly"   { "Только файлы Aetherforge-Relay" }
}

if (-not $Auto -and -not $SkipSelfUpdate) { Clear-Host }
Write-Host ""
Write-BoxTop "Cyan"
Write-BoxCenter "✦  AETHERFORGE: RIFT LEGACY — ВЫПОЛНЕНИЕ ОБНОВЛЕНИЯ  ✦" "White" "Cyan"
Write-BoxSep "Cyan"
Write-BoxKV "Режим:" $modeTitle "Yellow" "Cyan"
Write-BoxKV "Источник:" $manifestSource "Cyan" "Cyan"
Write-BoxKV "Целевая версия:" ("v$($manifest.version) ($($manifest.mods.Count) модов)") "Green" "Cyan"
if ($doModpack) {
    Write-BoxKV "Папка игры:" $gameDir "White" "Cyan"
}
Write-BoxBottom "Cyan"

# ----------------------------------------------------------------------------
# 3. БЛОК А: Обновление файлов самого Aetherforge-Relay (если выбран All / RelayOnly)
# ----------------------------------------------------------------------------
$relayUpdatedFiles = @()
if ($doRelay) {
    Write-StepBanner "RELAY" "Проверка и обновление файлов Aetherforge-Relay"
    if ($SkipSelfUpdate) {
        Write-Host "  [OK] Скрипты Aetherforge-Relay уже обновлены в этом запуске." -ForegroundColor Green
    } else {
        $relayOutdated = @(Get-OutdatedRelayFiles $manifest)
        if ($relayOutdated.Count -eq 0) {
            Write-Host "  [OK] Все файлы Aetherforge-Relay актуальны! (secrets/ и local_config.json не затронуты)" -ForegroundColor Green
        } else {
            Write-Host "  Найдено обновлений файлов эстафеты: $($relayOutdated.Count) шт. — загружаю..." -ForegroundColor Yellow
            $selfUpdated = $false
            foreach ($rf in $relayOutdated) {
                $rp = [string]$rf.path
                $localPath = Join-Path $script:RelayRoot ($rp.Replace("/", "\"))
                $tmpRf = Join-Path $script:LogsDir ("relay_upd_" + [guid]::NewGuid().ToString("N").Substring(0, 8) + ".tmp")
                $gotRf = $false

                if ($useGDrive -and $manifestSource -like "Google*") {
                    $rcRf = Invoke-Rclone -Arguments @("copyto", "$($script:RemoteName):modpack/relay/$rp", $tmpRf, "--drive-skip-gdocs", "--retries", "2") -Quiet
                    if ($rcRf -eq 0 -and (Test-RelayHashMatch $tmpRf $rf)) {
                        $gotRf = $true
                    }
                }
                if (-not $gotRf -and $rf.url) {
                    $prevEap = $ErrorActionPreference; $ErrorActionPreference = "Continue"
                    & curl.exe -fSL --retry 2 -A "AetherforgeUpdater/2.2" $rf.url -o $tmpRf 2>$null
                    $cRf = $LASTEXITCODE
                    $ErrorActionPreference = $prevEap
                    if ($cRf -eq 0 -and (Test-RelayHashMatch $tmpRf $rf)) {
                        $gotRf = $true
                    }
                }

                if ($gotRf) {
                    $parentDir = Split-Path -Parent $localPath
                    if (-not (Test-Path -LiteralPath $parentDir)) {
                        New-Item -ItemType Directory -Force -Path $parentDir | Out-Null
                    }
                    Move-Item -LiteralPath $tmpRf -Destination $localPath -Force
                    $relayUpdatedFiles += $rp
                    Write-Host "    [+] Обновлён: $rp" -ForegroundColor Green
                    if ($rp -ieq "update_modpack.ps1" -or $rp -ieq "lib/relay_common.ps1") {
                        $selfUpdated = $true
                    }
                } else {
                    if (Test-Path -LiteralPath $tmpRf) { Remove-Item -LiteralPath $tmpRf -Force -ErrorAction SilentlyContinue }
                    Write-Host "    [!] Не удалось загрузить: $rp (пропускаю)" -ForegroundColor Yellow
                }
            }

            if ($selfUpdated -and $doModpack) {
                Write-Host ""
                Write-Host "  ✦ Апдейтер обновился! Бесшовно запускаю новую версию для обновления сборки..." -ForegroundColor Magenta
                $reArgs = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", $PSCommandPath, "-SkipSelfUpdate", "-Mode", $selectedMode)
                if ($Auto) { $reArgs += "-Auto" }
                if ($ForceOverrides) { $reArgs += "-ForceOverrides" }
                if (-not [string]::IsNullOrWhiteSpace($gameDir)) { $reArgs += @("-TargetDir", $gameDir) }
                & powershell.exe @reArgs
                exit $LASTEXITCODE
            }
        }
    }

    if (-not $doModpack) {
        Write-Host ""
        Write-BoxTop "Green"
        Write-BoxCenter "✓  ОБНОВЛЕНИЕ AETHERFORGE-RELAY ЗАВЕРШЕНО!  ✓" "White" "Green"
        Write-BoxSep "Green"
        $rSummary = if ($relayUpdatedFiles.Count -gt 0) { "Обновлено файлов: $($relayUpdatedFiles.Count)" } else { "Изменений не требовалось — всё уже актуально" }
        Write-BoxKV "Результат:" $rSummary "Green" "Green"
        Write-BoxKV "Сохранность:" "secrets/ и local_config.json не затронуты" "Cyan" "Green"
        if (-not (Test-Path -LiteralPath $script:PlayitTomlPath)) {
            Write-BoxKV "Для хостинга:" "Нужен secrets/ из чата (для игры не нужен)" "Yellow" "Green"
        }
        Write-BoxBottom "Green"
        if (-not $Auto) { Read-Host "`n  Нажми Enter, чтобы закрыть окно" }
        exit 0
    }
}

# ----------------------------------------------------------------------------
# 4. БЛОК Б: Обновление сборки Minecraft (SHA-1 модов + overrides_patch.zip)
# ----------------------------------------------------------------------------
if (-not (Test-Path -LiteralPath $gameDir)) {
    New-Item -ItemType Directory -Force -Path $gameDir | Out-Null
}
$modsDir = Join-Path $gameDir "mods"
if (-not (Test-Path -LiteralPath $modsDir)) {
    New-Item -ItemType Directory -Force -Path $modsDir | Out-Null
}

$javaRunningNow = Get-Process -Name "javaw" -ErrorAction SilentlyContinue
if ($javaRunningNow) {
    Write-Host ""
    Write-Host "  [!] ВНИМАНИЕ: Minecraft сейчас запущен (javaw.exe)!" -ForegroundColor Red
    Write-Host "      Закрой игру перед обновлением модов и конфигов, чтобы файлы не были заблокированы." -ForegroundColor Yellow
    if (-not $Auto) { Read-Host "      Закрой Minecraft и нажми Enter для продолжения" }
}

$packBefore = Get-InstalledPackInfo $gameDir

Write-StepBanner "1/3" "Сверка всех модов в mods/ по SHA-1 хешам"

$expectedByName = @{}
foreach ($m in $manifest.mods) {
    $expectedByName[$m.filename.ToLower()] = $m
}

$localJars = @(Get-ChildItem -LiteralPath $modsDir -Filter "*.jar" -File -ErrorAction SilentlyContinue)
$localByName = @{}
foreach ($jf in $localJars) {
    $localByName[$jf.Name.ToLower()] = $jf
}

$upToDate   = @()
$toDownload = @()
$toRemove   = @()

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

$needOverrides = $ForceOverrides -or ($packBefore.OverridesSha -ne $manifest.overrides_sha1) -or (-not (Test-Path -LiteralPath (Join-Path $gameDir "kubejs\startup_scripts\01_aetherforge_items.js")))
$dlSizeMB = [math]::Round((($toDownload | Measure-Object -Property size -Sum).Sum) / 1MB, 2)

Write-Host ""
Write-Host ("  [OK]  Уже актуальных модов:              {0}" -f $upToDate.Count) -ForegroundColor Green
Write-Host ("  [+]   Скачать / обновить модов:          {0} ({1} МБ)" -f $toDownload.Count, $dlSizeMB) -ForegroundColor $(if ($toDownload.Count -gt 0) { "Yellow" } else { "DarkGray" })
Write-Host ("  [-]   Лишних / устаревших (в бэкап):     {0}" -f $toRemove.Count) -ForegroundColor $(if ($toRemove.Count -gt 0) { "Magenta" } else { "DarkGray" })
Write-Host ("  [*]   Конфиги, UI, шрифт, перевод, 5 Сфер: {0}" -f $(if ($needOverrides) { "Обновить (~10 МБ)" } else { "Уже актуальны" })) -ForegroundColor $(if ($needOverrides) { "Cyan" } else { "Green" })

if ($toDownload.Count -eq 0 -and $toRemove.Count -eq 0 -and -not $needOverrides) {
    Write-Host ""
    Write-BoxTop "Green"
    Write-BoxCenter ("✓  СБОРКА УЖЕ ПОЛНОСТЬЮ АКТУАЛЬНА (v$($manifest.version))!  ✓") "White" "Green"
    Write-BoxSep "Green"
    Write-BoxKV "Моды:" ("$($manifest.mods.Count)/$($manifest.mods.Count) совпадают по SHA-1") "Green" "Green"
    if ($doRelay) {
        $rMsg = if ($relayUpdatedFiles.Count -gt 0) { "Обновлено $($relayUpdatedFiles.Count) файлов" } else { "Все файлы актуальны" }
        Write-BoxKV "Aetherforge-Relay:" $rMsg "Cyan" "Green"
    }
    Write-BoxBottom "Green"
    if (-not $Auto) { Read-Host "`n  Нажми Enter, чтобы закрыть окно" }
    exit 0
}

if ($toRemove.Count -gt 0) {
    Write-Host ""
    Write-Host "  Устаревшие/лишние моды (перенесутся в _old_mods_backup):" -ForegroundColor DarkGray
    $toRemove | Select-Object -First 12 | ForEach-Object { Write-Host "    - $($_.Name)" -ForegroundColor DarkGray }
    if ($toRemove.Count -gt 12) { Write-Host "    ... и ещё $($toRemove.Count - 12) шт." -ForegroundColor DarkGray }
}

if (-not $Auto -and -not $SkipSelfUpdate) {
    Write-Host ""
    $go = Read-Host "  Применить эти изменения к сборке? [Y/n]"
    if ($go -match '^[nNнН]') {
        Write-Host "  Отменено пользователем." -ForegroundColor DarkGray
        exit 0
    }
}

# Перенос устаревших .jar в резервную папку
if ($toRemove.Count -gt 0) {
    $bkDir = Join-Path $gameDir ("_old_mods_backup_" + (Get-Date).ToString("yyyyMMdd_HHmmss"))
    New-Item -ItemType Directory -Force -Path $bkDir | Out-Null
    foreach ($jf in $toRemove) {
        Move-Item -LiteralPath $jf.FullName -Destination (Join-Path $bkDir $jf.Name) -Force
    }
    Write-Host "  [OK] Перенесено $($toRemove.Count) лишних модов в $(Split-Path -Leaf $bkDir)" -ForegroundColor Green
}

# Скачивание недостающих / обновлённых .jar
Write-StepBanner "2/3" "Загрузка модов и проверка SHA-1"
if ($toDownload.Count -gt 0) {
    if ($useGDrive -and $manifestSource -like "Google*") {
        $filesFrom = Join-Path $script:LogsDir "updater_files_from.txt"
        $names = @($toDownload | ForEach-Object { $_.filename })
        [System.IO.File]::WriteAllLines($filesFrom, $names, $script:Utf8NoBom)
        Write-Host "  Загрузка $($toDownload.Count) модов ($dlSizeMB МБ) с Google Диска..." -ForegroundColor Cyan
        $null = Invoke-Rclone -Arguments @(
            "copy", "$($script:RemoteName):modpack/mods", $modsDir,
            "--files-from", $filesFrom,
            "--drive-skip-gdocs", "--transfers", "8", "--checkers", "16",
            "--stats", "5s", "--stats-one-line", "-v"
        )
    }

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
                    if ((Get-FileHash -LiteralPath $part -Algorithm SHA1).Hash.ToLower() -eq $m.sha1.ToLower()) {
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
    Write-Host "  [OK] Все моды проверены по SHA-1!" -ForegroundColor Green
} else {
    Write-Host "  [OK] Все $($manifest.mods.Count) модов уже совпадают по SHA-1 — скачивание не требуется!" -ForegroundColor Green
}

# Обновление config/, kubejs/, patchouli_books/ + очистка старого мусора
Write-StepBanner "3/3" "Установка конфигов, UI, шрифта, перевода и 5 Сфер Развития"

if ($manifest.cleanup_files) {
    foreach ($relClean in $manifest.cleanup_files) {
        $cp = Join-Path $gameDir ($relClean.Replace("/", "\"))
        if (Test-Path -LiteralPath $cp) {
            Remove-Item -LiteralPath $cp -Recurse -Force -ErrorAction SilentlyContinue
            Write-Host "  [-] Очищен устаревший путь: $relClean" -ForegroundColor DarkGray
        }
    }
}

$extractedCount = 0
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

    $preserveRel = @(
        "options.txt",
        "config/voicechat/voicechat-client.properties",
        "config/voicechat/voicechat-server.properties"
    )
    $z = [System.IO.Compression.ZipFile]::OpenRead($patchTmp)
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
    Write-Host "  [OK] Распаковано $extractedCount файлов (UI, шрифт, перевод, 5 Сфер, квесты, KubeJS)!" -ForegroundColor Green
} else {
    Write-Host "  [OK] Конфиги, UI и скрипты уже актуальны." -ForegroundColor Green
}

Ensure-VoiceChatProperties -GameDir $gameDir -VoicePort $shared.voice_port -VoiceHost $shared.voice_host

$verFile = Join-Path $gameDir "aetherforge_version.json"
$newVerObj = [ordered]@{
    version        = $manifest.version
    overrides_sha1 = $manifest.overrides_sha1
    mod_count      = $manifest.mods.Count
    updated_utc    = (Get-Date).ToUniversalTime().ToString("o")
}
[System.IO.File]::WriteAllText($verFile, ($newVerObj | ConvertTo-Json -Depth 4), $script:Utf8NoBom)

Write-Host ""
Write-BoxTop "Green"
Write-BoxCenter ("✓  ГОТОВО! AETHERFORGE v$($manifest.version) УСПЕШНО УСТАНОВЛЕНА  ✓") "White" "Green"
Write-BoxSep "Green"
Write-BoxKV "Моды (SHA-1):" ("$($manifest.mods.Count) шт. (скачано: $($toDownload.Count), в бэкап: $($toRemove.Count))") "Green" "Green"
Write-BoxKV "Конфиги / UI / RU:" ($(if ($extractedCount -gt 0) { "Обновлено $extractedCount файлов" } else { "Без изменений" })) "Cyan" "Green"
if ($doRelay) {
    $rMsg = if ($relayUpdatedFiles.Count -gt 0) { "Обновлено $($relayUpdatedFiles.Count) файлов" } else { "Актуален" }
    Write-BoxKV "Aetherforge-Relay:" $rMsg "Magenta" "Green"
    if (-not (Test-Path -LiteralPath $script:PlayitTomlPath)) {
        Write-BoxKV "Для хостинга:" "Нужен secrets/ из чата (для игры не нужен)" "Yellow" "Green"
    }
}
Write-BoxKV "Сохранено:" "Миры (saves/), карта (Xaero), графика и secrets/" "White" "Green"
Write-BoxBottom "Green"

if (-not $Auto) { Read-Host "`n  Нажми Enter, чтобы закрыть окно" }

@echo off
setlocal EnableExtensions
chcp 65001 >nul
title AETHERFORGE: RIFT LEGACY - Центр Обновления

set "BASE=%~dp0"
set "GH_RAW=https://raw.githubusercontent.com/weyz146/aetherforge-1.20.1/main/relay"

set "NEED_BOOT=0"
if not exist "%BASE%update_modpack.ps1" set "NEED_BOOT=1"
if not exist "%BASE%lib\relay_common.ps1" set "NEED_BOOT=1"
if not exist "%BASE%relay_shared.json" set "NEED_BOOT=1"

if "%NEED_BOOT%"=="0" goto :RunUpdater

echo.
echo ======================================================================
echo   AETHERFORGE: RIFT LEGACY - Первичный запуск Центра Обновления
echo ======================================================================
echo   Загружаю модули апдейтера с GitHub (~25 КБ)...
echo.
if not exist "%BASE%lib" mkdir "%BASE%lib" >nul 2>&1

call :FetchFile "%GH_RAW%/update_modpack.ps1" "%BASE%update_modpack.ps1"
if errorlevel 1 goto :BootFail
call :FetchFile "%GH_RAW%/lib/relay_common.ps1" "%BASE%lib\relay_common.ps1"
if errorlevel 1 goto :BootFail
call :FetchFile "%GH_RAW%/relay_shared.json" "%BASE%relay_shared.json"
if errorlevel 1 goto :BootFail

echo   [OK] Модули загружены! Запускаю Центр Обновления...
echo.

:RunUpdater
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%BASE%update_modpack.ps1" %*
if not errorlevel 1 exit /b 0
echo.
echo [ОШИБКА] Обновление завершилось с ошибкой. Смотри сообщение выше.
pause
exit /b 1

:FetchFile
set "URL=%~1"
set "DST=%~2"
where curl.exe >nul 2>&1
if errorlevel 1 goto :FetchPS
curl.exe -fSL --retry 3 -A "AetherforgeBootstrap/2.2" "%URL%" -o "%DST%" >nul 2>&1
if not errorlevel 1 if exist "%DST%" exit /b 0

:FetchPS
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -UseBasicParsing -Uri $env:URL -OutFile $env:DST; exit 0 } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 if exist "%DST%" exit /b 0
exit /b 1

:BootFail
echo.
echo [ОШИБКА] Не удалось загрузить модули апдейтера с GitHub!
echo Проверь подключение к интернету и попробуй ещё раз.
pause
exit /b 1

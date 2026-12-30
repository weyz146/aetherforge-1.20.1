@echo off
chcp 65001 >nul
title AETHERFORGE: RIFT LEGACY - Центр Обновления
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0update_modpack.ps1"
if errorlevel 1 (
    echo.
    echo [ОШИБКА] Обновление завершилось с ошибкой. Смотри сообщение выше.
    pause
)

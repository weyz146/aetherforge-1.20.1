@echo off
chcp 65001 >nul
title Aetherforge: Rift Legacy - Auto Updater
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0update_modpack.ps1"
if errorlevel 1 (
    echo.
    echo [ERROR] Update exited with an error. Check the message above.
    pause
)

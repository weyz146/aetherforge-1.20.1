@echo off
chcp 65001 >nul
title Aetherforge Cloud Relay - Host Launcher
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0relay_host.ps1"
if errorlevel 1 (
    echo.
    echo [ERROR] Relay exited with an error. Check the message above.
    pause
)

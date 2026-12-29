@echo off
chcp 65001 >nul
title Aetherforge Cloud Relay - Setup
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup_relay.ps1"
if errorlevel 1 (
    echo.
    echo [ERROR] Setup exited with an error. Check the message above.
    pause
)

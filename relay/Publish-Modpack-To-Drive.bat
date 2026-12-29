@echo off
chcp 65001 >nul
title Aetherforge - Publish Modpack to Google Drive
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0publish_modpack.ps1"
pause

@echo off
title AETHERFORGE: RIFT LEGACY Server (Forge 1.20.1-47.4.32)
set ARGS_FILE=libraries\net\minecraftforge\forge\1.20.1-47.4.32\win_args.txt
if not exist "%ARGS_FILE%" (
  echo Forge server is not installed yet!
  echo Download forge-1.20.1-47.4.32-installer.jar and run:
  echo   java -jar forge-1.20.1-47.4.32-installer.jar --installServer
  pause
  exit /b 1
)
java @user_jvm_args.txt @"%ARGS_FILE%" %* nogui
pause

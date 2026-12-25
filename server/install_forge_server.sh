#!/usr/bin/env bash
set -euo pipefail

MC_VER="1.20.1"
FORGE_VER="47.4.32"
INSTALLER="forge-${MC_VER}-${FORGE_VER}-installer.jar"
URL="https://maven.minecraftforge.net/net/minecraftforge/forge/${MC_VER}-${FORGE_VER}/${INSTALLER}"

echo "=== Проверка Java 17+ ==="
java -version

echo "=== Скачивание Forge ${MC_VER}-${FORGE_VER} Server Installer ==="
curl -fL "$URL" -o "$INSTALLER"

echo "=== Установка выделенного сервера Forge ==="
java -jar "$INSTALLER" --installServer
rm -f "$INSTALLER" "${INSTALLER}.log"

if [ ! -f eula.txt ]; then
  echo "eula=true" > eula.txt
  echo "Создан eula.txt (вы подтверждаете согласие с Minecraft EULA: https://aka.ms/MinecraftEULA)."
fi

echo ""
echo "Готово! Запустите сервер командой: ./start.sh"

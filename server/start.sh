#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

ARGS_FILE="libraries/net/minecraftforge/forge/1.20.1-47.4.32/unix_args.txt"
if [ ! -f "$ARGS_FILE" ]; then
  echo "Forge сервер ещё не установлен. Сначала запустите: ./install_forge_server.sh"
  exit 1
fi

exec java @user_jvm_args.txt @"$ARGS_FILE" "$@" nogui

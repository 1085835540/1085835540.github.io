#!/bin/bash
# 璨璨学习工作台 · 本地版启动脚本（只在本机运行，不联网、不连任何连接器）
APP_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(dirname "$APP_DIR")"
cd "$ROOT_DIR" || exit 1
PORT=8766
URL="http://127.0.0.1:$PORT/%E7%92%A8%E7%92%A8%E5%AD%A6%E4%B9%A0%E5%B7%A5%E4%BD%9C%E5%8F%B0/index.html"
if curl -s "$URL" | grep -q "璨璨学习工作台"; then
  open "$URL"
  exit 0
fi
PY=/usr/bin/python3
[ -x "$PY" ] || PY="$(command -v python3)"
if [ -z "$PY" ]; then
  open "$APP_DIR/index.html"
  exit 0
fi
nohup "$PY" -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
sleep 1
if curl -s -o /dev/null "$URL"; then
  open "$URL"
else
  open "$APP_DIR/index.html"
fi

#!/bin/bash
# 璨璨学习工作台 · 本地版启动脚本（只在本机运行，不联网、不连任何连接器）
cd "$(dirname "$0")" || exit 1
PORT=8765
if curl -s "http://127.0.0.1:$PORT/index.html" | grep -q "璨璨学习工作台"; then
  open "http://127.0.0.1:$PORT/index.html"
  exit 0
fi
PY=/usr/bin/python3
[ -x "$PY" ] || PY="$(command -v python3)"
if [ -z "$PY" ]; then
  open "./index.html"
  exit 0
fi
nohup "$PY" -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
sleep 1
if curl -s -o /dev/null "http://127.0.0.1:$PORT/index.html"; then
  open "http://127.0.0.1:$PORT/index.html"
else
  open "./index.html"
fi

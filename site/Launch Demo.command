#!/usr/bin/env bash
# Launch Demo.command — double-click this file to serve the site on localhost.
#
# EDIT the two lines below per project, then: chmod +x "Launch Demo.command"
# (On macOS a .command file opens in Terminal on double-click. On Linux run it
#  from a shell: ./"Launch Demo.command")
PORT=8130
SITE_NAME="Jungle Cave"

cd "$(dirname "$0")" || exit 1

# Reuse the server if it is already up, otherwise start one.
if curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/index.html" 2>/dev/null | grep -q '^200$'; then
  echo "▸ $SITE_NAME already running on port $PORT"
else
  echo "▸ starting $SITE_NAME on http://localhost:$PORT ..."
  python3 -m http.server "$PORT" >/tmp/scroll-cinematic-$PORT.log 2>&1 &
  SERVER_PID=$!
  echo "$SERVER_PID" > "/tmp/scroll-cinematic-$PORT.pid"

  # Wait for the port to answer before opening the browser.
  for _ in $(seq 1 40); do
    code="$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/index.html" 2>/dev/null)"
    [ "$code" = "200" ] && break
    sleep 0.25
  done
fi

URL="http://localhost:$PORT/index.html"
echo "▸ $URL"

if command -v open >/dev/null 2>&1; then
  open "$URL"
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL"
fi

echo
echo "Leave this window open while recording. Ctrl-C to stop the server."
wait

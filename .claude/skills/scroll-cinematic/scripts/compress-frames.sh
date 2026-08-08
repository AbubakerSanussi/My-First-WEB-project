#!/usr/bin/env bash
# compress-frames.sh <frames-dir> [width=1600] [quality=88]
#
# Downscales + recompresses an extracted frame sequence in place so a whole
# section stays under ~15MB and preloads fast.
#
#   scripts/compress-frames.sh frames/spin 1600 88
#
# quality is 1-100 (higher = better); mapped onto ffmpeg's mjpeg -q:v 2-31 scale.
set -euo pipefail

DIR="${1:-}"
WIDTH="${2:-1600}"
QUALITY="${3:-88}"

if [ -z "$DIR" ]; then
  echo "usage: compress-frames.sh <frames-dir> [width=1600] [quality=88]" >&2
  exit 2
fi
[ -d "$DIR" ] || { echo "no such directory: $DIR" >&2; exit 1; }

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

FFMPEG=""
if command -v ffmpeg >/dev/null 2>&1; then
  FFMPEG="$(command -v ffmpeg)"
elif [ -x /tmp/ffmpeg-bin/ffmpeg ]; then
  FFMPEG=/tmp/ffmpeg-bin/ffmpeg
elif [ -x "$HERE/ensure-ffmpeg.sh" ]; then
  echo "[compress] ffmpeg missing, running ensure-ffmpeg.sh..." >&2
  FFMPEG="$(bash "$HERE/ensure-ffmpeg.sh")"
fi
[ -n "$FFMPEG" ] || { echo "ffmpeg unavailable; run scripts/ensure-ffmpeg.sh" >&2; exit 1; }

# 100 -> q2 (best), 1 -> q31 (worst)
QV="$(awk -v q="$QUALITY" 'BEGIN {
  if (q > 100) q = 100; if (q < 1) q = 1;
  v = 31 - ((q - 1) * (31 - 2) / 99);
  printf "%d", (v < 2 ? 2 : (v > 31 ? 31 : v + 0.5));
}')"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

BEFORE="$(du -sk "$DIR" | awk '{print $1}')"
N=0

echo "[compress] $DIR -> width=${WIDTH}px q=${QUALITY} (ffmpeg -q:v ${QV})" >&2
for f in "$DIR"/frame_*.jpg; do
  [ -e "$f" ] || continue
  base="$(basename "$f")"
  "$FFMPEG" -hide_banner -loglevel error -y \
    -i "$f" \
    -vf "scale='min(${WIDTH},iw)':-2:flags=lanczos" \
    -q:v "$QV" \
    "$TMP/$base"
  N=$((N + 1))
done

[ "$N" -gt 0 ] || { echo "[compress] no frame_*.jpg found in $DIR" >&2; exit 1; }

mv "$TMP"/frame_*.jpg "$DIR"/
AFTER="$(du -sk "$DIR" | awk '{print $1}')"

awk -v n="$N" -v a="$BEFORE" -v b="$AFTER" \
  'BEGIN { printf "[compress] %d frames: %.1fMB -> %.1fMB\n", n, a/1024, b/1024 }' >&2

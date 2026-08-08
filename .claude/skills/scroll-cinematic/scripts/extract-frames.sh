#!/usr/bin/env bash
# extract-frames.sh <clip.mp4> <out-dir> [target-frames=180]
#
# Slices a clip into evenly-spaced numbered JPGs for canvas scroll-scrubbing.
# Frames are named frame_0001.jpg ... frame_NNNN.jpg (4-digit pad) to match the
# framePath() helpers in templates/index.html.
#
#   scripts/extract-frames.sh hero.mp4 frames/spin 180
#
# Uses system ffmpeg when present, otherwise the static build fetched by
# ensure-ffmpeg.sh into /tmp/ffmpeg-bin/.
set -euo pipefail

CLIP="${1:-}"
OUT="${2:-}"
TARGET="${3:-180}"

if [ -z "$CLIP" ] || [ -z "$OUT" ]; then
  echo "usage: extract-frames.sh <clip.mp4> <out-dir> [target-frames=180]" >&2
  exit 2
fi
[ -f "$CLIP" ] || { echo "no such clip: $CLIP" >&2; exit 1; }

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

resolve_bin() {
  # resolve_bin <name> -> prints path or empty
  if command -v "$1" >/dev/null 2>&1; then command -v "$1"; return; fi
  [ -x "/tmp/ffmpeg-bin/$1" ] && { echo "/tmp/ffmpeg-bin/$1"; return; }
  echo ""
}

FFMPEG="$(resolve_bin ffmpeg)"
if [ -z "$FFMPEG" ] && [ -x "$HERE/ensure-ffmpeg.sh" ]; then
  echo "[extract] ffmpeg missing, running ensure-ffmpeg.sh..." >&2
  FFMPEG="$(bash "$HERE/ensure-ffmpeg.sh")"
fi
[ -n "$FFMPEG" ] || { echo "ffmpeg unavailable; run scripts/ensure-ffmpeg.sh" >&2; exit 1; }
FFPROBE="$(resolve_bin ffprobe)"

# --- duration -> fps so we land close to TARGET frames across the whole clip ---
DUR=""
if [ -n "$FFPROBE" ]; then
  DUR="$("$FFPROBE" -v error -show_entries format=duration -of csv=p=0 "$CLIP" 2>/dev/null | tr -d '[:space:]')"
fi
if [ -z "$DUR" ] || [ "$DUR" = "N/A" ]; then
  # parse "Duration: 00:00:06.00" out of ffmpeg's banner
  DUR="$("$FFMPEG" -i "$CLIP" 2>&1 | sed -n 's/.*Duration: \([0-9:.]*\).*/\1/p' | head -n1 \
        | awk -F: '{ printf "%f", ($1*3600)+($2*60)+$3 }')"
fi
case "$DUR" in
  ''|*[!0-9.]*) DUR="6" ;;
esac

FPS="$(awk -v t="$TARGET" -v d="$DUR" 'BEGIN { if (d <= 0) d = 6; printf "%.6f", t / d }')"

rm -rf "$OUT"
mkdir -p "$OUT"

echo "[extract] $CLIP  duration=${DUR}s  target=${TARGET}  fps=${FPS}" >&2
"$FFMPEG" -hide_banner -loglevel error -y \
  -i "$CLIP" \
  -vf "fps=${FPS}" \
  -q:v 2 \
  -start_number 1 \
  "$OUT/frame_%04d.jpg"

COUNT="$(find "$OUT" -maxdepth 1 -name 'frame_*.jpg' | wc -l | tr -d '[:space:]')"
echo "[extract] wrote $COUNT frames -> $OUT" >&2
echo "$COUNT"

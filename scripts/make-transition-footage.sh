#!/usr/bin/env bash
# ============================================================================
# make-transition-footage.sh — turn real clips into scroll-scrubbed transitions
# ============================================================================
#
# The procedural transitions (droplet, leaf, juice…) are drawn in canvas. This
# builds the other kind: a real piece of footage that plays across the seam
# between two chapters, scrubbed by scroll like everything else.
#
#   bash scripts/make-transition-footage.sh <clip.mp4> <name> <start> <dur>
#
# Source clips are usually vertical phone video, so each frame is centre-cropped
# to 16:9 before scaling — the action band survives, the letterboxing doesn't.
#
# Output: site/assets/frames/tr-<name>/frame_0001.jpg …
# Wire it up in site/js/experience-chapters.js:
#   transition: { type: "footage", dir: "assets/frames/tr-<name>", count: N, band: 0.18 }
# ============================================================================
set -euo pipefail

CLIP="${1:-}"; NAME="${2:-}"; START="${3:-0}"; DUR="${4:-4}"
FRAMES="${5:-48}"

if [ -z "$CLIP" ] || [ -z "$NAME" ]; then
  echo "usage: make-transition-footage.sh <clip.mp4> <name> [start=0] [dur=4] [frames=48]" >&2
  exit 2
fi
[ -f "$CLIP" ] || { echo "no such clip: $CLIP" >&2; exit 1; }

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/site/assets/frames/tr-$NAME"
FFMPEG="$(bash "$ROOT/.claude/skills/scroll-cinematic/scripts/ensure-ffmpeg.sh")"

rm -rf "$OUT"; mkdir -p "$OUT"

FPS="$(awk -v f="$FRAMES" -v d="$DUR" 'BEGIN{printf "%.5f", f/d}')"

"$FFMPEG" -hide_banner -loglevel error -y \
  -ss "$START" -t "$DUR" -i "$CLIP" \
  -vf "crop=in_w:in_w*9/16,scale=960:540:flags=lanczos,fps=${FPS}" \
  -frames:v "$FRAMES" -q:v 5 -start_number 1 \
  "$OUT/frame_%04d.jpg"

N="$(find "$OUT" -name 'frame_*.jpg' | wc -l | tr -d ' ')"
printf '  tr-%-18s %s frames  (%ss from %ss)\n' "$NAME" "$N" "$DUR" "$START"
echo "$N"

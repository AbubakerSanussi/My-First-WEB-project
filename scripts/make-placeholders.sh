#!/usr/bin/env bash
# ============================================================================
# make-placeholders.sh — stand-in art so the site runs before real assets land
# ============================================================================
#
# The committed placeholders are deliberately ugly and labelled PLACEHOLDER so
# nobody mistakes them for the real thing. They exist so that:
#   - the site runs immediately after clone, with nothing missing
#   - the scroll engine can be tested end to end (every frame is distinct, so
#     frame progression is actually verifiable)
#
# scripts/fetch-assets.sh overwrites every file this produces.
#
#   bash scripts/make-placeholders.sh
# ============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IMG="$ROOT/site/assets/images"
FRM="$ROOT/site/assets/frames"
SKILL="$ROOT/.claude/skills/scroll-cinematic/scripts"

FFMPEG="$(bash "$SKILL/ensure-ffmpeg.sh")"
FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
[ -f "$FONT" ] || FONT="$(fc-list : file | head -1 | cut -d: -f1)"

mkdir -p "$IMG" "$FRM"

# chapter | hue A | hue B | label
CHAPTERS="
01-rainforest-dawn|0x0a1f10|0x1d4d24|I  ENTER THE AMAZON
02-deep-jungle|0x08190e|0x2E7D32|II  DEEPER
03-acai-palm|0x160726|0x6D28D9|III  ACAI
04-waterfall|0x061318|0x2b6f86|IV  WATER
05-cave-mouth|0x090909|0x3a3a3a|V  THE HIDDEN CAVE
06-cave-interior|0x140c06|0xF0A85C|VI  DISCOVER JUNGLE CAVE
07-store-machines|0x17141A|0xb08a5a|VII  THE STORE
08-products|0x140726|0xE879F9|VIII  PRODUCTS
09-seating|0x0d1409|0x4b7a3a|IX  THE EXPERIENCE
10-cave-opening|0x1a1206|0xf5c069|X  FINAL REVEAL
"

echo "==> chapter stills"
printf '%s\n' "$CHAPTERS" | while IFS='|' read -r name a b label; do
  [ -n "${name:-}" ] || continue
  "$FFMPEG" -hide_banner -loglevel error -y \
    -f lavfi -i "gradients=s=1920x1080:c0=$a:c1=$b:x0=200:y0=120:x1=1720:y1=960:d=1" \
    -frames:v 1 \
    -vf "drawtext=fontfile=$FONT:text='$label':fontcolor=white@0.82:fontsize=64:x=(w-tw)/2:y=(h-th)/2-40,
         drawtext=fontfile=$FONT:text='PLACEHOLDER — run scripts/fetch-assets.sh':fontcolor=white@0.45:fontsize=26:x=(w-tw)/2:y=(h-th)/2+60" \
    "$IMG/$name.png"
  printf '  %s\n' "$name.png"
done

# Frame sequences for the three scrubbed chapters. Continuous motion, and every
# frame carries its own number so scrub position is visually verifiable.
echo
echo "==> frame sequences (180 each)"
make_seq() { # make_seq <dir> <hueA> <hueB> <label>
  local dir="$FRM/$1" a="$2" b="$3" label="$4"
  rm -rf "$dir"; mkdir -p "$dir"
  "$FFMPEG" -hide_banner -loglevel error -y \
    -f lavfi -i "gradients=s=1280x720:c0=$a:c1=$b:speed=0.06:d=6:r=30" \
    -vf "drawtext=fontfile=$FONT:text='$label':fontcolor=white@0.8:fontsize=48:x=(w-tw)/2:y=h/2-90,
         drawtext=fontfile=$FONT:text='frame %{eif\\:n+1\\:d\\:3} / 180':fontcolor=white@0.92:fontsize=72:x=(w-tw)/2:y=h/2,
         drawtext=fontfile=$FONT:text='PLACEHOLDER':fontcolor=white@0.4:fontsize=24:x=(w-tw)/2:y=h/2+110" \
    -frames:v 180 -q:v 4 -start_number 1 "$dir/frame_%04d.jpg"
  printf '  %-24s %s frames\n' "$1" "$(find "$dir" -name 'frame_*.jpg' | wc -l | tr -d ' ')"
}

make_seq "ch03-acai-burst"     "0x160726" "0x6D28D9" "III  ACAI BURST"
make_seq "ch04-waterfall-cave" "0x061318" "0x74a9bd" "IV  THROUGH THE WATERFALL"
make_seq "ch06-store-reveal"   "0x140c06" "0xF0A85C" "VI  STORE REVEAL"

echo
echo "Done. Real assets: bash scripts/fetch-assets.sh"

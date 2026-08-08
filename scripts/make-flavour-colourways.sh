#!/usr/bin/env bash
# ============================================================================
# make-flavour-colourways.sh — one turntable becomes every flavour
# ============================================================================
#
# The flavour switcher recolours the cup turntable live, in the browser, using
# a canvas hue-rotate. That is free and instant, but it shifts EVERYTHING in
# frame — the cave wall behind the cup drifts colour too.
#
# When you want it exact, bake real per-flavour frame sequences instead:
#
#   bash scripts/make-flavour-colourways.sh
#
# It hue-shifts site/assets/frames/ch09-cup-turntable into one directory per
# flavour. Then, in site/js/experience-chapters.js, drop `tintable: true` and give each
# flavour its own `dir` — the switcher will swap sequences rather than filter.
#
# Baking is also the honest path once you have a REAL turntable per flavour
# shot in-store: same directory names, same counts, no code change.
# ============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$ROOT/site/assets/frames/ch09-cup-turntable"
FRM="$ROOT/site/assets/frames"
FFMPEG="$(bash "$ROOT/.claude/skills/scroll-cinematic/scripts/ensure-ffmpeg.sh")"

[ -d "$SRC" ] || { echo "no base turntable at $SRC — run fetch-assets.sh first" >&2; exit 1; }

# flavour | hue degrees | saturation | brightness
# These mirror the flavourSwitcher values in site/js/experience-chapters.js. Keep them in
# sync, or the live filter and the baked frames will disagree.
FLAVOURS="
strawberry|62|0.78|1.24
mango|128|1.05|1.32
chocolate|108|0.55|0.94
vanilla|96|0.34|1.34
banana|112|0.46|1.30
"

printf '%s\n' "$FLAVOURS" | while IFS='|' read -r name hue sat bri; do
  [ -n "${name:-}" ] || continue
  out="$FRM/ch09-cup-$name"
  rm -rf "$out"; mkdir -p "$out"

  # ffmpeg's hue filter takes degrees for h and a multiplier for s;
  # brightness rides on the eq filter.
  for f in "$SRC"/frame_*.jpg; do
    "$FFMPEG" -hide_banner -loglevel error -y -i "$f" \
      -vf "hue=h=${hue}:s=${sat},eq=brightness=$(awk -v b="$bri" 'BEGIN{printf "%.3f", (b-1)*0.5}')" \
      -q:v 6 "$out/$(basename "$f")"
  done

  printf '  %-24s %s frames\n' "$name" "$(find "$out" -name 'frame_*.jpg' | wc -l | tr -d ' ')"
done

echo
echo "Done. Point each flavour at its dir in site/js/experience-chapters.js and remove tintable."

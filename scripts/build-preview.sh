#!/usr/bin/env bash
# ============================================================================
# build-preview.sh — bundle the whole site into ONE self-contained HTML file
# ============================================================================
#
# Produces a single .html with the CSS, JS, Lenis, fonts and every image
# inlined as data: URIs — no external requests at all. Useful for sending a
# scrollable preview to someone who cannot reach your dev server.
#
#   bash scripts/build-preview.sh [out.html]
#
# Preview assets are generated at reduced resolution and frame count to keep
# the bundle small. This does NOT touch site/assets — the real site is
# unaffected. Run scripts/fetch-assets.sh for the real thing.
# ============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-$ROOT/preview/jungle-cave-preview.html}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

FFMPEG="$(bash "$ROOT/.claude/skills/scroll-cinematic/scripts/ensure-ffmpeg.sh")"
FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
[ -f "$FONT" ] || FONT="$(fc-list : file | head -1 | cut -d: -f1)"

mkdir -p "$WORK/images" "$WORK/frames" "$(dirname "$OUT")"

W=1440; H=810          # preview still size
FW=960; FH=540         # preview frame size
FRAMES=48              # frames per scrubbed chapter (site uses 180)

# Each chapter's actual colour story: ground -> mid -> light
# name|c0|c1|c2|vignette|label
CH="
01-rainforest-dawn|0x02060a|0x0b2a16|0x2f6b33|0.9|I · ENTER THE AMAZON
02-deep-jungle|0x02080b|0x0d2e1a|0x1f7a4d|0.95|II · DEEPER
03-acai-palm|0x080312|0x2d0f52|0x6D28D9|0.85|III · AÇAÍ
04-waterfall|0x02090e|0x123c4e|0x74a9bd|0.85|IV · WATER
05-cave-mouth|0x040405|0x1a1a1d|0x4a4a50|1.05|V · THE HIDDEN CAVE
06-cave-interior|0x0a0603|0x3a2410|0xF0A85C|0.8|VI · DISCOVER JUNGLE CAVE
07-store-machines|0x0d0b09|0x37301f|0xb99a6b|0.85|VII · THE STORE
08-products|0x0a0414|0x4a1470|0xE879F9|0.8|VIII · PRODUCTS
09-seating|0x050a06|0x1d3a1c|0x86a05a|0.9|IX · THE EXPERIENCE
10-cave-opening|0x0d0903|0x4d3308|0xf5c069|0.8|X · FINAL REVEAL
11-acai-cup|0x08040e|0x2d0f52|0x9d4edd|0.8|IX · THE CUP
cup-1-plain|0x0a0410|0x2d0f52|0x5B1E99|0.8|STAGE 1 · PLAIN SWIRL
cup-2-explode|0x0a0410|0x4a1470|0xc77dff|0.8|STAGE 2 · TOPPINGS FLY IN
cup-3-loaded|0x0a0410|0x3d1170|0x9d4edd|0.8|STAGE 3 · LOADED CUP
"

echo "==> preview stills (${W}x${H})"
printf '%s\n' "$CH" | while IFS='|' read -r name c0 c1 c2 vig label; do
  [ -n "${name:-}" ] || continue
  "$FFMPEG" -hide_banner -loglevel error -y \
    -f lavfi -i "gradients=s=${W}x${H}:c0=$c0:c1=$c1:c2=$c2:nb_colors=3:x0=140:y0=760:x1=1300:y1=90:d=1" \
    -frames:v 1 \
    -vf "noise=alls=9:allf=t,vignette=PI/${vig%.*}.${vig#*.},
         drawtext=fontfile=$FONT:text='$label':fontcolor=white@0.30:fontsize=34:x=(w-tw)/2:y=h*0.80,
         drawtext=fontfile=$FONT:text='PLACEHOLDER · awaiting real footage':fontcolor=white@0.20:fontsize=17:x=(w-tw)/2:y=h*0.80+52" \
    -q:v 6 "$WORK/images/$name.jpg"
  printf '  %s\n' "$name.jpg"
done

echo
echo "==> preview frame sequences (${FW}x${FH}, $FRAMES each)"

# Prefer REAL frames when site/assets/frames/<chapter> is populated: downsample
# an evenly-spaced subset so the bundle stays small but the footage is genuine.
# Falls back to generated stand-ins for chapters whose art hasn't landed yet.
real_seq() { # real_seq <dir> -> 0 if real frames were used
  local name="$1" src="$ROOT/site/assets/frames/$1" d="$WORK/frames/$1"
  # A .placeholder marker means make-placeholders.sh wrote these, not real
  # footage — never label stand-ins as real.
  [ -f "$src/.placeholder" ] && return 1
  local n; n=$(find "$src" -maxdepth 1 -name 'frame_*.jpg' 2>/dev/null | wc -l | tr -d ' ')
  [ "$n" -ge "$FRAMES" ] || return 1
  mkdir -p "$d"
  local i out=1
  for i in $(seq 0 $((FRAMES - 1))); do
    # evenly sample across the real sequence
    local pick=$(( 1 + i * (n - 1) / (FRAMES - 1) ))
    "$FFMPEG" -hide_banner -loglevel error -y \
      -i "$src/frame_$(printf '%04d' "$pick").jpg" \
      -vf "scale=${FW}:-2:flags=lanczos" -q:v 9 \
      "$d/frame_$(printf '%04d' "$out").jpg"
    out=$((out + 1))
  done
  printf '  %-22s %s frames  (REAL footage, sampled from %s)\n' "$name" "$FRAMES" "$n"
  return 0
}

seq_for() { # seq_for <dir> <c0> <c1> <c2> <label>
  real_seq "$1" && return 0
  local d="$WORK/frames/$1"; mkdir -p "$d"
  "$FFMPEG" -hide_banner -loglevel error -y \
    -f lavfi -i "gradients=s=${FW}x${FH}:c0=$2:c1=$3:c2=$4:nb_colors=3:speed=0.09:d=3:r=20" \
    -frames:v $FRAMES \
    -vf "noise=alls=8:allf=t,vignette=PI/4,
         drawtext=fontfile=$FONT:text='$5':fontcolor=white@0.28:fontsize=26:x=(w-tw)/2:y=h*0.82,
         drawtext=fontfile=$FONT:text='PLACEHOLDER':fontcolor=white@0.18:fontsize=14:x=(w-tw)/2:y=h*0.82+36" \
    -q:v 7 -start_number 1 "$d/frame_%04d.jpg"
  printf "  %-22s %s frames  (placeholder)\n" "$1" "$(find "$d" -name '*.jpg' | wc -l | tr -d ' ')"
}
seq_for "ch01-aerial-canopy"  "0x02060a" "0x0b2a16" "0x2f6b33" "I · OVER THE CANOPY"
seq_for "ch02-gorge-flight"   "0x02080b" "0x0d2e1a" "0x1f7a4d" "II · INTO THE GORGE"
seq_for "ch03-acai-burst"     "0x080312" "0x3d1170" "0x9d4edd" "III · THE BERRY BURSTS"
seq_for "ch04-waterfall-cave" "0x02090e" "0x14485e" "0x9fd0e0" "IV · THROUGH THE WATERFALL"
seq_for "ch06-store-reveal"   "0x0a0603" "0x4a2c10" "0xF7C08A" "VI · THE STORE REVEALS"
seq_for "ch09-cup-turntable"  "0x08040e" "0x3d1170" "0x9d4edd" "IX · THE CUP"

echo
echo "==> transition footage (whole sequences, they are short)"
for tr in "$ROOT"/site/assets/frames/tr-*/; do
  [ -d "$tr" ] || continue
  name="$(basename "$tr")"
  d="$WORK/frames/$name"; mkdir -p "$d"
  for f in "$tr"frame_*.jpg; do
    "$FFMPEG" -hide_banner -loglevel error -y -i "$f" \
      -vf "scale=${FW}:-2:flags=lanczos" -q:v 9 "$d/$(basename "$f")"
  done
  printf '  %-22s %s frames\n' "$name" "$(find "$d" -name '*.jpg' | wc -l | tr -d ' ')"
done

echo
echo "==> inlining into a single file"
python3 - "$ROOT" "$WORK" "$OUT" "$FRAMES" <<'PY'
import sys, os, re, base64, json

root, work, out, frames = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
site = os.path.join(root, "site")
read = lambda p: open(p, encoding="utf-8").read()
b64  = lambda p: base64.b64encode(open(p, "rb").read()).decode()

html = read(os.path.join(site, "experience.html"))
css  = read(os.path.join(site, "css/jungle-cave.css"))
js   = read(os.path.join(site, "js/jungle-cave.js"))
chap = read(os.path.join(site, "js/experience-chapters.js"))
lenis= read(os.path.join(site, "js/lenis.min.js"))

# --- fonts: swap the url() refs for data URIs -------------------------------
for f in os.listdir(os.path.join(site, "assets/fonts")):
    uri = f"data:font/woff2;base64,{b64(os.path.join(site,'assets/fonts',f))}"
    css = css.replace(f'url("../assets/fonts/{f}")', f'url("{uri}")')

# --- preview frame count differs from the site manifest ---------------------
# Chapter sequences are resampled to `frames`; transition footage is inlined
# whole (48) and must keep its own count, or its tail would freeze on frames
# that were never inlined. Chapter counts are always >= 100, transitions < 100.
chap = re.sub(r"count:\s*(\d+)",
              lambda m: f"count: {frames}" if int(m.group(1)) >= 100 else m.group(0),
              chap)

# --- asset map: every path the engine can ask for -> data URI ---------------
assets = {}
for f in sorted(os.listdir(os.path.join(work, "images"))):
    assets[f"assets/images/{os.path.splitext(f)[0]}.png"] = \
        "data:image/jpeg;base64," + b64(os.path.join(work, "images", f))
for d in sorted(os.listdir(os.path.join(work, "frames"))):
    for f in sorted(os.listdir(os.path.join(work, "frames", d))):
        assets[f"assets/frames/{d}/{f}"] = \
            "data:image/jpeg;base64," + b64(os.path.join(work, "frames", d, f))

# --- rebuild the document ---------------------------------------------------
# strip external <link>s and the preload for a file we now inline
html = re.sub(r'<link rel="stylesheet"[^>]*>', "<style>__CSS__</style>", html, count=1)
html = re.sub(r'<link rel="preload" as="font"[^>]*>\s*', "", html)
html = re.sub(r'<link rel="preload" as="image"[^>]*>\s*', "", html)
html = html.replace('<script src="js/lenis.min.js"></script>', "<script>__LENIS__</script>")
html = html.replace('<script src="js/experience-chapters.js"></script>',
                    "<script>__ASSETS__</script>\n<script>__CHAPTERS__</script>")
html = html.replace('<script src="js/jungle-cave.js"></script>', "<script>__ENGINE__</script>")

resolver = (
    "window.JC_ASSETS = " + json.dumps(assets, separators=(",", ":")) + ";\n"
    "window.JC_RESOLVE = function (p) { return window.JC_ASSETS[p] || p; };"
)

for token, payload in (("__CSS__", css), ("__LENIS__", lenis), ("__ASSETS__", resolver),
                       ("__CHAPTERS__", chap), ("__ENGINE__", js)):
    html = html.replace(token, payload)

open(out, "w", encoding="utf-8").write(html)
mb = os.path.getsize(out) / 1048576
print(f"  {out}")
print(f"  {len(assets)} assets inlined, {mb:.1f} MB, 0 external requests")
PY

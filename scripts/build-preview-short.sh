#!/usr/bin/env bash
# ============================================================================
# build-preview-short.sh — bundle the SHORT page into one self-contained HTML
# ============================================================================
#
#   bash scripts/build-preview-short.sh [out.html]
#
# CSS, JS, fonts and every reel frame inlined as data: URIs — no external
# requests. Reel frames are resampled down so the bundle stays small; the real
# site keeps its full-resolution sequences.
#
# (build-preview.sh does the same for the long cinematic page.)
# ============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-$ROOT/preview/jungle-cave-short.html}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

FFMPEG="$(bash "$ROOT/.claude/skills/scroll-cinematic/scripts/ensure-ffmpeg.sh")"
mkdir -p "$WORK/frames" "$(dirname "$OUT")"

FW=1000
FRAMES=54          # per reel in the preview; the site uses ~180

echo "==> resampling reel frames ($FRAMES each @ ${FW}px)"
for dir in ch03-acai-burst ch01-aerial-canopy ch04-waterfall-cave; do
  src="$ROOT/site/assets/frames/$dir"
  n=$(find "$src" -maxdepth 1 -name 'frame_*.jpg' 2>/dev/null | wc -l | tr -d ' ')
  [ "$n" -ge "$FRAMES" ] || { echo "  $dir: only $n frames — skipping" >&2; continue; }
  d="$WORK/frames/$dir"; mkdir -p "$d"
  for i in $(seq 0 $((FRAMES - 1))); do
    pick=$(( 1 + i * (n - 1) / (FRAMES - 1) ))
    "$FFMPEG" -hide_banner -loglevel error -y \
      -i "$src/frame_$(printf '%04d' "$pick").jpg" \
      -vf "scale=${FW}:-2:flags=lanczos" -q:v 8 \
      "$d/frame_$(printf '%04d' $((i + 1))).jpg"
  done
  printf '  %-22s %s frames (from %s)\n' "$dir" "$FRAMES" "$n"
done

echo
echo "==> inlining"
python3 - "$ROOT" "$WORK" "$OUT" "$FRAMES" <<'PY'
import sys, os, re, base64, json
root, work, out, frames = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
site = os.path.join(root, "site")
read = lambda p: open(p, encoding="utf-8").read()
b64  = lambda p: base64.b64encode(open(p, "rb").read()).decode()

html = read(os.path.join(site, "index.html"))
css  = read(os.path.join(site, "css/jungle-cave.css"))
for f in os.listdir(os.path.join(site, "assets/fonts")):
    css = css.replace(f'url("../assets/fonts/{f}")',
                      f'url("data:font/woff2;base64,{b64(os.path.join(site,"assets/fonts",f))}")')

sections = read(os.path.join(site, "js/sections.js"))
# reel counts are resampled for the preview
sections = re.sub(r"count:\s*\d+", f"count: {frames}", sections)

assets = {}
for d in sorted(os.listdir(os.path.join(work, "frames"))):
    for f in sorted(os.listdir(os.path.join(work, "frames", d))):
        assets[f"assets/frames/{d}/{f}"] = \
            "data:image/jpeg;base64," + b64(os.path.join(work, "frames", d, f))

# the reel engine builds its own src strings, so give it a resolver
resolver = ("window.JC_ASSETS = " + json.dumps(assets, separators=(",", ":")) + ";")

html = re.sub(r'<link rel="stylesheet"[^>]*>', "<style>__CSS__</style>", html, count=1)
html = re.sub(r'<link rel="preload"[^>]*>\s*', "", html)
for tag, token in (("js/lenis.min.js", "__LENIS__"), ("js/sections.js", "__SECTIONS__"),
                   ("js/carousel.js", "__CAROUSEL__"), ("js/reels.js", "__REELS__")):
    html = html.replace(f'<script src="{tag}"></script>', f"<script>{token}</script>")

reels_js = read(os.path.join(site, "js/reels.js")).replace(
    'img.src = `${this.cfg.media.dir}/frame_${String(frameNo).padStart(4, "0")}.jpg`;',
    'const _p = `${this.cfg.media.dir}/frame_${String(frameNo).padStart(4, "0")}.jpg`;\n'
    '          img.src = (window.JC_ASSETS && window.JC_ASSETS[_p]) || _p;')

for token, payload in (("__CSS__", css),
                       ("__LENIS__", read(os.path.join(site, "js/lenis.min.js"))),
                       ("__SECTIONS__", resolver + "\n" + sections),
                       ("__CAROUSEL__", read(os.path.join(site, "js/carousel.js"))),
                       ("__REELS__", reels_js)):
    html = html.replace(token, payload)

open(out, "w", encoding="utf-8").write(html)
print(f"  {out}")
print(f"  {len(assets)} frames inlined, {os.path.getsize(out)/1048576:.1f} MB, 0 external requests")
PY

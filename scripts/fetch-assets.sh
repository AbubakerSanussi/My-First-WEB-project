#!/usr/bin/env bash
# ============================================================================
# fetch-assets.sh — pull the generated Jungle Cave assets and build the frames
# ============================================================================
#
# WHY THIS EXISTS
#   The assets below were generated on your Higgsfield account and live on
#   Higgsfield's CDN. The environment they were generated from could not
#   download them: d8j0ntlcm91z4.cloudfront.net is blocked by that network's
#   egress policy. Your own machine almost certainly is not blocked, so this
#   script does the download + frame extraction there.
#
# RUN IT FROM THE REPO ROOT:
#   bash scripts/fetch-assets.sh
#
# WHAT IT DOES
#   1. Downloads 10 chapter stills           -> site/assets/images/
#   2. Downloads 3 cinematic clips           -> site/assets/video/
#   3. Extracts + compresses each clip       -> site/assets/frames/<chapter>/
#   4. Prints the frame counts to put in site/js/experience-chapters.js
#
# If a URL has expired, re-run the generation or grab a fresh link from the
# Higgsfield app — the job IDs are listed beside each asset.
# ============================================================================
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IMG="$ROOT/site/assets/images"
VID="$ROOT/site/assets/video"
FRM="$ROOT/site/assets/frames"
SKILL="$ROOT/.claude/skills/scroll-cinematic/scripts"

mkdir -p "$IMG" "$VID" "$FRM"

CDN="https://d8j0ntlcm91z4.cloudfront.net/user_3HXrymvNxisRrg2a88Dyp924xZZ"

fail=0
get() { # get <url> <dest>
  printf '  %-34s ' "$(basename "$2")"
  if curl -fsSL --retry 3 --retry-delay 2 -o "$2" "$1"; then
    printf 'ok  (%s)\n' "$(du -h "$2" | cut -f1)"
  else
    printf 'FAILED\n'; fail=$((fail + 1))
  fi
}

echo "==> chapter stills (nano_banana_pro, 16:9)"
# chapter | job id                               | file
get "$CDN/hf_20260808_074155_6fe6cae4-47df-419e-807f-7aec7b755a7c.png" "$IMG/01-rainforest-dawn.png"
get "$CDN/hf_20260808_074029_9672ca5d-bd4f-45fa-a98d-e6923f58e1d3.png" "$IMG/02-deep-jungle.png"
get "$CDN/hf_20260808_074155_2544a030-aaf4-407e-932a-e755c04066db.png" "$IMG/03-acai-palm.png"
get "$CDN/hf_20260808_074155_ddd9714c-c1e6-408b-85d0-ce4ecf12298d.png" "$IMG/04-waterfall.png"
get "$CDN/hf_20260808_074155_25ff0b42-c1d7-4a47-9c59-af4ce7074ae0.png" "$IMG/05-cave-mouth.png"
get "$CDN/hf_20260808_074030_058af9e0-2696-4ede-a9ef-4d311627868b.png" "$IMG/06-cave-interior.png"
get "$CDN/hf_20260808_074029_f9a77839-fc47-460b-88c1-5fe15a1b158f.png" "$IMG/07-store-machines.png"
get "$CDN/hf_20260808_074030_d36193b3-9f87-4ece-9a0a-4c92415793dd.png" "$IMG/08-products.png"
get "$CDN/hf_20260808_074155_2347a15e-efae-4fbc-a047-a620227c3cea.png" "$IMG/09-seating.png"
get "$CDN/hf_20260808_074029_17d12025-a3eb-4c38-a451-82cead82cf28.png" "$IMG/10-cave-opening.png"
# ch09 cup turntable start frame  job 2d160410-52ea-4cbb-9a03-03fa3178845f
get "$CDN/hf_20260808_092149_2d160410-52ea-4cbb-9a03-03fa3178845f.png" "$IMG/11-acai-cup.png"

echo
echo "==> cinematic clips (seedance_2_0, 720p, 6s)"
# ch03 açaí burst      job 8935c8ed-cfbb-494b-a664-d1e582379c43
get "$CDN/hf_20260808_074402_8935c8ed-cfbb-494b-a664-d1e582379c43.mp4" "$VID/ch03-acai-burst.mp4"
# ch04 waterfall→cave  job d5a28f3c-f160-41a2-b661-c6c7cc1804e8
get "$CDN/hf_20260808_074402_d5a28f3c-f160-41a2-b661-c6c7cc1804e8.mp4" "$VID/ch04-waterfall-cave.mp4"
# ch06 store reveal    job 85dc5f54-7627-4129-8966-74fc88b35b96
get "$CDN/hf_20260808_074402_85dc5f54-7627-4129-8966-74fc88b35b96.mp4" "$VID/ch06-store-reveal.mp4"

if [ "$fail" -gt 0 ]; then
  echo
  echo "!! $fail download(s) failed. Fix those before extracting frames."
  echo "   (Expired CDN links are the usual cause — re-copy them from Higgsfield.)"
  exit 1
fi

rm -f "$IMG/.placeholders"   # these are real now

echo
echo "==> ensuring ffmpeg"
bash "$SKILL/ensure-ffmpeg.sh" >/dev/null

echo
echo "==> extracting + compressing frame sequences"
for pair in \
  "ch03-acai-burst" \
  "ch04-waterfall-cave" \
  "ch06-store-reveal" \
  "ch09-cup-turntable"
do
  echo "--- $pair"
  [ -f "$VID/$pair.mp4" ] || { echo "    (no $pair.mp4 yet — skipping)"; continue; }
  bash "$SKILL/extract-frames.sh" "$VID/$pair.mp4" "$FRM/$pair" 180 >/dev/null
  bash "$SKILL/compress-frames.sh" "$FRM/$pair" 1600 88
  rm -f "$FRM/$pair/.placeholder"   # these are real now
done

echo
echo "==> frame counts — put these in site/js/experience-chapters.js (media.count)"
for d in "$FRM"/*/; do
  n=$(find "$d" -name 'frame_*.jpg' | wc -l | tr -d ' ')
  printf '  %-24s count: %s\n' "$(basename "$d")" "$n"
done

echo
echo "Done. Serve it with:  cd site && python3 -m http.server 8123"

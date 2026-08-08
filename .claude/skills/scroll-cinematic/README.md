# scroll-cinematic

A Claude Code skill that builds "3D scroll" cinematic websites from a single prompt.

It lives here (committed to the repo) so it survives ephemeral environments and is
available as a **project skill** to anyone who clones this repo.

## Install globally

To make it available in every project on a machine:

```bash
mkdir -p ~/.claude/skills
cp -r .claude/skills/scroll-cinematic ~/.claude/skills/
chmod +x ~/.claude/skills/scroll-cinematic/scripts/*.sh \
         ~/.claude/skills/scroll-cinematic/templates/"Launch Demo.command"
```

## Prerequisites

- **Higgsfield MCP** connected, with credits (~$1–2 / site; a 1080p clip is ~54 credits).
  This is the only thing you need to set up.
- **ffmpeg** installs itself — `scripts/ensure-ffmpeg.sh` uses the system binary if present,
  otherwise downloads a static build to `/tmp/ffmpeg-bin/`. No Homebrew, no sudo.

## Layout

```
SKILL.md                      the pipeline Claude follows
scripts/ensure-ffmpeg.sh      guarantees an ffmpeg binary (run first)
scripts/extract-frames.sh     clip.mp4 -> ~180 numbered JPGs
scripts/compress-frames.sh    downscale + recompress a frame folder in place
templates/index.html          multi-section scrub site
templates/styles.css          palette vars + sticky-stage layout
templates/scroll-cinematic.js the canvas scrub engine (Lenis optional)
templates/CinematicReveal.tsx React/Next drop-in (optional)
templates/Launch Demo.command double-click localhost launcher
```

## The ffmpeg pipeline, standalone

The scripts work on any clip, with or without Claude:

```bash
bash scripts/ensure-ffmpeg.sh
bash scripts/extract-frames.sh hero.mp4 frames/spin 180   # prints the frame count
bash scripts/compress-frames.sh frames/spin 1600 88
```

Then set `frameCount` in the `SCRUB_SECTIONS` block at the bottom of `index.html` to the
count `extract-frames.sh` printed, and point `framePath` at the folder.

## How the effect works

Not Three.js. A cinematic clip is exported to numbered JPGs, all preloaded, and the frame
painted to a `<canvas>` is chosen by scroll progress through a tall sticky section —
so scrolling forward and backward plays the clip. The "3D" comes entirely from the
source footage, which Higgsfield generates.

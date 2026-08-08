#!/usr/bin/env bash
# ensure-ffmpeg.sh — guarantee an ffmpeg binary without Homebrew / sudo.
#
# Order of preference:
#   1. ffmpeg already on PATH            -> print its path, exit 0
#   2. previously downloaded static build -> /tmp/ffmpeg-bin/ffmpeg
#   3. download a static build for this platform into /tmp/ffmpeg-bin/
#
# Prints the absolute path of a usable ffmpeg on stdout. All progress noise
# goes to stderr so callers can do:  FFMPEG="$(ensure-ffmpeg.sh)"
set -euo pipefail

BIN_DIR="/tmp/ffmpeg-bin"
FFMPEG="$BIN_DIR/ffmpeg"
FFPROBE="$BIN_DIR/ffprobe"

log() { printf '[ensure-ffmpeg] %s\n' "$*" >&2; }

# 1. system ffmpeg
if command -v ffmpeg >/dev/null 2>&1; then
  log "using system ffmpeg: $(command -v ffmpeg)"
  command -v ffmpeg
  exit 0
fi

# 2. cached static build
if [ -x "$FFMPEG" ]; then
  log "using cached static ffmpeg: $FFMPEG"
  echo "$FFMPEG"
  exit 0
fi

# 3. download
mkdir -p "$BIN_DIR"
OS="$(uname -s)"
ARCH="$(uname -m)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

fetch() {
  # fetch <url> <dest>
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL --retry 3 --retry-delay 2 -o "$2" "$1"
  else
    wget -q -O "$2" "$1"
  fi
}

case "$OS" in
  Darwin)
    # evermeet.cx ships signed static universal builds, one binary per zip.
    log "downloading macOS static ffmpeg (evermeet.cx)..."
    fetch "https://evermeet.cx/ffmpeg/getrelease/ffmpeg/zip" "$TMP/ffmpeg.zip"
    unzip -q -o "$TMP/ffmpeg.zip" -d "$BIN_DIR"
    if fetch "https://evermeet.cx/ffmpeg/getrelease/ffprobe/zip" "$TMP/ffprobe.zip"; then
      unzip -q -o "$TMP/ffprobe.zip" -d "$BIN_DIR" || true
    fi
    ;;
  Linux)
    case "$ARCH" in
      x86_64|amd64) SLUG="linux64" ;;
      aarch64|arm64) SLUG="linuxarm64" ;;
      *) log "unsupported Linux arch: $ARCH"; exit 1 ;;
    esac
    log "downloading Linux static ffmpeg (johnvansickle, $SLUG)..."
    URL="https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-${SLUG/linux64/amd64}-static.tar.xz"
    [ "$SLUG" = "linuxarm64" ] && URL="https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-arm64-static.tar.xz"
    if ! fetch "$URL" "$TMP/ffmpeg.tar.xz"; then
      # BtbN mirror (GitHub releases) as fallback
      log "primary mirror failed, trying BtbN GitHub builds..."
      BT="https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-linux64-gpl.tar.xz"
      [ "$SLUG" = "linuxarm64" ] && BT="https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-linuxarm64-gpl.tar.xz"
      fetch "$BT" "$TMP/ffmpeg.tar.xz"
    fi
    tar -xJf "$TMP/ffmpeg.tar.xz" -C "$TMP"
    found_ff="$(find "$TMP" -type f -name ffmpeg -perm -u+x | head -n1)"
    found_fp="$(find "$TMP" -type f -name ffprobe -perm -u+x | head -n1)"
    [ -n "$found_ff" ] || { log "could not locate ffmpeg in archive"; exit 1; }
    cp "$found_ff" "$FFMPEG"
    [ -n "$found_fp" ] && cp "$found_fp" "$FFPROBE"
    ;;
  *)
    log "unsupported OS: $OS"
    exit 1
    ;;
esac

chmod +x "$FFMPEG" 2>/dev/null || true
chmod +x "$FFPROBE" 2>/dev/null || true

if ! "$FFMPEG" -version >/dev/null 2>&1; then
  log "downloaded ffmpeg is not runnable"
  exit 1
fi

log "installed static ffmpeg: $FFMPEG"
echo "$FFMPEG"

/* ============================================================================
   JUNGLE CAVE — CINEMATIC SCROLL ENGINE
   ----------------------------------------------------------------------------
   Built on the scroll-cinematic technique: a cinematic clip is exported to ~180
   numbered JPGs, preloaded, and the frame painted to a canvas is chosen by
   scroll position. Scrolling forward and backward plays the film.

   Three things make this one WORLD rather than a stack of sections:

   1. ONE fixed full-viewport canvas renders every chapter. The tall .chapter
      elements in the DOM are invisible scroll spacers that drive progress and
      carry the copy — they never render the imagery themselves.

   2. Three interchangeable media backends (frame sequence / still with a
      camera move / real video) all present the same drawAt(ctx,w,h,p)
      interface, so a chapter can be upgraded from generated art to real
      footage without touching the engine. See experience-chapters.js.

   3. Chapters do not cut. In the transition band at the end of a chapter, the
      outgoing and incoming chapters are both rendered and composited through a
      procedural NATURE transition — a droplet running down the lens, a leaf
      sweeping past, açaí juice flooding the frame, water washing down, mist,
      light bloom, rock dissolve, vines. Nature is the navigation.

   Performance: repaint only when the rendered state actually changes, cover-fit
   draw, devicePixelRatio capped at 2, one rAF loop, lerped scroll, frame
   sequences preloaded only as their chapter approaches, mobile frame striding.
   ========================================================================== */

(() => {
  "use strict";

  const CHAPTERS = window.JC_CHAPTERS || [];
  if (!CHAPTERS.length) {
    console.error("[jungle-cave] no chapters — the chapter manifest must load first");
    return;
  }

  /* ---------------------------------------------------------------------- */
  /* Device profile                                                          */
  /* ---------------------------------------------------------------------- */

  const mq = (q) => window.matchMedia && window.matchMedia(q).matches;
  const REDUCED = mq("(prefers-reduced-motion: reduce)");
  const IS_MOBILE = mq("(max-width: 820px)") || mq("(pointer: coarse)");
  const DPR_CAP = IS_MOBILE ? 1.5 : 2;
  const LERP = REDUCED ? 1 : 0.16;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  /* Asset resolver hook. By default a path is used as-is. Set window.JC_RESOLVE
     to remap asset paths — used by the single-file preview build to swap every
     path for an inlined data: URI, and available if assets ever move to a CDN
     or bucket without touching the manifest. */
  const asset = (p) => (typeof window.JC_RESOLVE === "function" ? window.JC_RESOLVE(p) : p);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  /* ---------------------------------------------------------------------- */
  /* Cover-fit helper — every backend draws through this so framing matches   */
  /* ---------------------------------------------------------------------- */

  /* Active flavour tint, set by the flavour switcher. One generated turntable
     is hue-shifted into every colourway rather than generating five clips —
     the same trick the scroll-cinematic skill uses for product variants. */
  window.JC_TINT = null;

  /* The active flavour id, set by the switcher. When a flavour ships its own
     artwork the engine renders that instead of tinting the base — real
     photography of the real product always beats a hue rotation, which shifts
     the whole frame including whatever is behind the cup. */
  window.JC_FLAVOUR = null;

  function tintFilter() {
    const t = window.JC_TINT;
    if (!t) return "none";
    return `hue-rotate(${t.hue || 0}deg) saturate(${t.sat == null ? 1 : t.sat}) brightness(${t.bri == null ? 1 : t.bri})`;
  }

  function coverDraw(ctx, src, sw, sh, w, h, scale, panX, panY) {
    if (!sw || !sh) return;
    const base = Math.max(w / sw, h / sh);
    const s = base * (scale || 1);
    const dw = sw * s;
    const dh = sh * s;
    const dx = (w - dw) / 2 + (panX || 0) * (dw - w) * 0.5;
    const dy = (h - dh) / 2 + (panY || 0) * (dh - h) * 0.5;
    ctx.drawImage(src, dx, dy, dw, dh);
  }

  /* ---------------------------------------------------------------------- */
  /* Backend 1 — FRAMES. The core scroll-cinematic scrub.                    */
  /* ---------------------------------------------------------------------- */

  class FramesBackend {
    constructor(media, bg) {
      this.media = media;
      this.bg = bg;
      // On mobile, use every Nth frame: same motion, a third of the memory.
      this.stride = IS_MOBILE ? media.mobileStride || 2 : 1;
      this.indices = [];
      for (let i = 1; i <= media.count; i += this.stride) this.indices.push(i);
      this.images = new Array(this.indices.length);
      this.loaded = 0;
      this.started = false;
      this.ready = false;
    }

    get total() { return this.indices.length; }

    load(onProgress) {
      if (this.started) return this.promise;
      this.started = true;

      this.promise = new Promise((resolve) => {
        let settled = 0;
        const done = () => {
          settled += 1;
          this.loaded = settled;
          if (settled === 1) this.ready = true; // first frame is enough to paint
          onProgress && onProgress(settled / this.total);
          if (settled === this.total) resolve();
        };

        this.indices.forEach((frameNo, slot) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = done;
          img.onerror = done; // a missing frame must never stall the sequence
          img.src = asset(`${this.media.dir}/frame_${String(frameNo).padStart(4, "0")}.jpg`);
          this.images[slot] = img;
        });
      });

      return this.promise;
    }

    nearest(slot) {
      for (let d = 1; d < this.total; d++) {
        const a = this.images[slot - d];
        const b = this.images[slot + d];
        if (a && a.complete && a.naturalWidth) return a;
        if (b && b.complete && b.naturalWidth) return b;
      }
      return null;
    }

    /* Returns a state token; the engine repaints only when it changes. */
    stateAt(p) {
      return clamp(Math.round(p * (this.total - 1)), 0, this.total - 1);
    }

    drawAt(ctx, w, h, p) {
      const slot = this.stateAt(p);
      let img = this.images[slot];
      if (!img || !img.complete || !img.naturalWidth) img = this.nearest(slot);
      if (!img) return false;
      const tinted = this.media.tintable && window.JC_TINT;
      if (tinted) ctx.filter = tintFilter();
      coverDraw(ctx, img, img.naturalWidth, img.naturalHeight, w, h, 1, 0, 0);
      if (tinted) ctx.filter = "none";
      return true;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Backend 2 — STILL with an engine-driven camera move.                    */
  /* ---------------------------------------------------------------------- */

  const MOVES = {
    "push-in":     (p) => ({ panX: 0, panY: lerp(-0.15, 0.1, p) }),
    "pull-back":   (p) => ({ panX: 0, panY: lerp(0.1, -0.1, p) }),
    "drift-left":  (p) => ({ panX: lerp(0.55, -0.55, p), panY: lerp(-0.1, 0.1, p) }),
    "drift-right": (p) => ({ panX: lerp(-0.55, 0.55, p), panY: lerp(0.1, -0.1, p) }),
    "rise":        (p) => ({ panX: 0, panY: lerp(0.65, -0.5, p) }),
    "orbit":       (p) => ({ panX: Math.sin(p * Math.PI) * 0.5, panY: lerp(0.2, -0.2, p) })
  };

  class StillBackend {
    constructor(media, bg) {
      this.media = media;
      this.bg = bg;
      this.move = MOVES[media.move] || MOVES["push-in"];
      this.scale = media.scale || [1.05, 1.2];
      this.started = false;
      this.ready = false;
      this.img = null;
    }

    load(onProgress) {
      if (this.started) return this.promise;
      this.started = true;
      this.promise = new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        const done = () => {
          this.ready = Boolean(img.naturalWidth);
          this.img = img;
          onProgress && onProgress(1);
          resolve();
        };
        img.onload = done;
        img.onerror = done;
        img.src = asset(this.media.src);
      });
      return this.promise;
    }

    /* Continuous move: quantise so we still skip redundant repaints. */
    stateAt(p) { return Math.round(p * 600); }

    drawAt(ctx, w, h, p) {
      const img = this.img;
      if (!img || !img.naturalWidth) return false;
      const e = easeInOut(clamp(p, 0, 1));
      const { panX, panY } = this.move(e);
      const scale = lerp(this.scale[0], this.scale[1], e);
      const tinted = this.media.tintable && window.JC_TINT;
      if (tinted) ctx.filter = tintFilter();
      coverDraw(ctx, img, img.naturalWidth, img.naturalHeight, w, h, scale, panX, panY);
      if (tinted) ctx.filter = "none";
      return true;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Backend 3 — STAGES. A product built in steps as you scroll.             */
  /* ----------------------------------------------------------------------
     Not a camera move — a state change. Given N plates of the same subject at
     successive stages (bare cup, toppings in mid-air, finished cup), scroll
     holds on each stage, then cross-dissolves to the next. Each stage also
     drifts and settles slightly so a held frame never looks frozen.

     Cheaper and sharper than animating the build: three real photographs beat
     a generated morph, and the dissolve happens on the scroll the visitor is
     already driving.
  ---------------------------------------------------------------------- */

  class StagesBackend {
    constructor(media, bg) {
      this.media = media;
      this.bg = bg;
      this.srcs = media.stages || [];
      this.images = new Array(this.srcs.length);
      this.started = false;
      this.ready = false;
      /* Fraction of each step spent dissolving; the rest is a hold. */
      this.mix = media.mix == null ? 0.42 : media.mix;
    }

    load(onProgress) {
      if (this.started) return this.promise;
      this.started = true;
      this.promise = new Promise((resolve) => {
        let settled = 0;
        const done = () => {
          settled += 1;
          if (settled === 1) this.ready = true;
          onProgress && onProgress(settled / this.srcs.length);
          if (settled === this.srcs.length) resolve();
        };
        this.srcs.forEach((src, i) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = done;
          img.onerror = done;
          img.src = asset(src);
          this.images[i] = img;
        });
      });
      return this.promise;
    }

    /* Quantised so held frames don't repaint every tick. */
    stateAt(p) { return Math.round(clamp(p, 0, 1) * 400); }

    draw1(ctx, w, h, img, alpha, drift) {
      if (!img || !img.naturalWidth) return false;
      ctx.save();
      ctx.globalAlpha = alpha;
      const tinted = this.media.tintable && window.JC_TINT;
      if (tinted) ctx.filter = tintFilter();
      // a slow settle within the stage: never static, never distracting
      coverDraw(ctx, img, img.naturalWidth, img.naturalHeight, w, h,
                1.06 - drift * 0.05, 0, drift * 0.16 - 0.08);
      if (tinted) ctx.filter = "none";
      ctx.restore();
      return true;
    }

    drawAt(ctx, w, h, p) {
      const n = this.images.length;
      if (!n) return false;
      if (n === 1) return this.draw1(ctx, w, h, this.images[0], 1, easeInOut(p));

      const pos = clamp(p, 0, 1) * (n - 1);
      const i = Math.min(Math.floor(pos), n - 2);
      const frac = pos - i;

      // hold, then dissolve across the last `mix` of the step
      const start = 1 - this.mix;
      const cross = frac <= start ? 0 : easeInOut((frac - start) / this.mix);

      let drew = this.draw1(ctx, w, h, this.images[i], 1, frac);
      if (cross > 0) drew = this.draw1(ctx, w, h, this.images[i + 1], cross, frac) || drew;
      return drew;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Backend 4 — VIDEO. Real footage, scrubbed by scroll or autoplaying.      */
  /* ---------------------------------------------------------------------- */

  class VideoBackend {
    constructor(media, bg) {
      this.media = media;
      this.bg = bg;
      this.mode = media.mode === "play" ? "play" : "scrub";
      this.started = false;
      this.ready = false;
      this.seekTarget = -1;
    }

    load(onProgress) {
      if (this.started) return this.promise;
      this.started = true;

      this.promise = new Promise((resolve) => {
        const v = document.createElement("video");
        v.src = asset(this.media.src);
        v.muted = true;
        v.playsInline = true;
        v.preload = "auto";
        v.crossOrigin = "anonymous";
        if (this.mode === "play") { v.loop = true; v.autoplay = true; }

        const done = () => {
          if (this.ready) return;
          this.ready = true;
          onProgress && onProgress(1);
          if (this.mode === "play") v.play().catch(() => {});
          resolve();
        };
        v.addEventListener("loadeddata", done);
        v.addEventListener("canplay", done);
        v.addEventListener("error", () => { onProgress && onProgress(1); resolve(); });

        this.video = v;
      });

      return this.promise;
    }

    stateAt(p) {
      return this.mode === "play" ? Date.now() / 40 | 0 : Math.round(p * 900);
    }

    drawAt(ctx, w, h, p) {
      const v = this.video;
      if (!v || !v.videoWidth) return false;

      if (this.mode === "scrub" && v.duration) {
        // Seek toward the scroll position; skip micro-seeks that cause stutter.
        const t = clamp(p, 0, 0.999) * v.duration;
        if (Math.abs(t - this.seekTarget) > 0.02) {
          this.seekTarget = t;
          if (v.readyState >= 2 && !v.seeking) v.currentTime = t;
        }
      }

      coverDraw(ctx, v, v.videoWidth, v.videoHeight, w, h, 1, 0, 0);
      return true;
    }
  }

  function makeBackend(chapter) {
    const m = chapter.media || {};
    if (m.kind === "frames") return new FramesBackend(m, chapter.bg);
    if (m.kind === "stages") return new StagesBackend(m, chapter.bg);
    if (m.kind === "video") return new VideoBackend(m, chapter.bg);
    return new StillBackend(m, chapter.bg);
  }

  /* ---------------------------------------------------------------------- */
  /* NATURE TRANSITIONS                                                      */
  /* ----------------------------------------------------------------------
     Each receives the composited outgoing frame in `bufOut` and the incoming
     frame already painted to the main canvas. The job is to erase bufOut with
     a physically-believable natural shape and stamp what remains on top, so
     the outgoing world is physically removed BY something from the world.
     t runs 0 → 1 across the transition band.
  ---------------------------------------------------------------------- */

  // Stable pseudo-random cells for the rock dissolve, generated once.
  const NOISE = (() => {
    const cells = [];
    let seed = 1337;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let y = 0; y < 26; y++) for (let x = 0; x < 44; x++) cells.push({ x, y, r: rnd() });
    return cells;
  })();

  const TRANSITIONS = {
    /* A droplet hits the lens, swells, and runs down — revealing what's under. */
    droplet(ctx, buf, w, h, t) {
      const g = buf.getContext("2d");
      g.globalCompositeOperation = "destination-out";
      const drops = [
        { x: 0.50, r: 0.85, delay: 0.00 },
        { x: 0.26, r: 0.55, delay: 0.14 },
        { x: 0.74, r: 0.62, delay: 0.10 },
        { x: 0.12, r: 0.38, delay: 0.28 },
        { x: 0.88, r: 0.42, delay: 0.24 }
      ];
      for (const d of drops) {
        const dt = clamp((t - d.delay) / (1 - d.delay), 0, 1);
        if (dt <= 0) continue;
        const e = easeInOut(dt);
        // swell, then run down the glass
        const cy = lerp(-0.1, 1.25, e * e) * h;
        const rad = d.r * Math.max(w, h) * (0.18 + e * 0.95);
        g.beginPath();
        g.ellipse(d.x * w, cy, rad * 0.86, rad, 0, 0, Math.PI * 2);
        g.fill();
        // the trail it leaves behind
        g.beginPath();
        g.ellipse(d.x * w, cy - rad * 0.9, rad * 0.34, rad * 1.5, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.globalCompositeOperation = "source-over";
      ctx.drawImage(buf, 0, 0);
    },

    /* A giant leaf sweeps across the camera and takes the scene with it. */
    leaf(ctx, buf, w, h, t) {
      const g = buf.getContext("2d");
      const e = easeInOut(t);
      g.globalCompositeOperation = "destination-out";
      // three overlapping leaf blades at different speeds = parallax
      const blades = [
        { off: 0.00, sz: 1.25, rot: -0.35 },
        { off: 0.12, sz: 0.95, rot: 0.22 },
        { off: 0.22, sz: 1.05, rot: -0.12 }
      ];
      for (const b of blades) {
        const bt = clamp((e - b.off) / (1 - b.off), 0, 1);
        if (bt <= 0) continue;
        const cx = lerp(-0.9, 1.9, bt) * w;
        const cy = h * (0.5 + b.rot * 0.3);
        g.save();
        g.translate(cx, cy);
        g.rotate(b.rot);
        g.beginPath();
        // leaf: two mirrored quadratic curves meeting at the tips
        const L = w * 1.15 * b.sz;
        const W = h * 0.85 * b.sz;
        g.moveTo(-L / 2, 0);
        g.quadraticCurveTo(0, -W / 2, L / 2, 0);
        g.quadraticCurveTo(0, W / 2, -L / 2, 0);
        g.fill();
        g.restore();
      }
      g.globalCompositeOperation = "source-over";
      ctx.drawImage(buf, 0, 0);

      // wet-leaf sheen passing over the seam
      const sheen = ctx.createLinearGradient(lerp(-0.4, 1.4, e) * w, 0, lerp(-0.1, 1.7, e) * w, h);
      sheen.addColorStop(0, "rgba(0,0,0,0)");
      sheen.addColorStop(0.5, `rgba(150, 255, 190, ${0.16 * Math.sin(t * Math.PI)})`);
      sheen.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, w, h);
    },

    /* The berry bursts: açaí juice floods the frame, then becomes water. */
    juice(ctx, buf, w, h, t) {
      const g = buf.getContext("2d");
      const e = easeInOut(t);
      g.globalCompositeOperation = "destination-out";
      // wobbly expanding liquid front from centre
      const R = e * Math.hypot(w, h) * 0.78;
      g.beginPath();
      const LOBES = 22;
      for (let i = 0; i <= LOBES; i++) {
        const a = (i / LOBES) * Math.PI * 2;
        const wob = 1 + Math.sin(a * 5 + t * 7) * 0.09 + Math.sin(a * 9 - t * 4) * 0.05;
        const r = R * wob;
        const x = w / 2 + Math.cos(a) * r;
        const y = h / 2 + Math.sin(a) * r;
        i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.closePath();
      g.fill();
      g.globalCompositeOperation = "source-over";
      ctx.drawImage(buf, 0, 0);

      // the purple itself — peaks mid-transition, drains to nothing
      const amt = Math.sin(clamp(t, 0, 1) * Math.PI);
      const grd = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) * 0.7);
      grd.addColorStop(0, `rgba(88, 26, 122, ${0.82 * amt})`);
      grd.addColorStop(0.55, `rgba(58, 16, 88, ${0.6 * amt})`);
      grd.addColorStop(1, `rgba(20, 6, 32, ${0.15 * amt})`);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, w, h);
    },

    /* A sheet of water washes down the frame. */
    water(ctx, buf, w, h, t) {
      const g = buf.getContext("2d");
      const e = easeInOut(t);
      g.globalCompositeOperation = "destination-out";
      const edge = e * h * 1.35;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(w, 0);
      g.lineTo(w, edge);
      // wavy leading edge
      for (let x = w; x >= 0; x -= w / 26) {
        const wob = Math.sin(x / w * 9 + t * 11) * h * 0.055 + Math.sin(x / w * 21 - t * 6) * h * 0.02;
        g.lineTo(x, edge + wob);
      }
      g.closePath();
      g.fill();
      // vertical streaks running ahead of the sheet
      for (let i = 0; i < 26; i++) {
        const x = (i / 26 + 0.012) * w;
        const len = h * (0.1 + ((i * 37) % 11) / 26);
        g.fillRect(x, edge - len * 0.4, w / 150, len * e);
      }
      g.globalCompositeOperation = "source-over";
      ctx.drawImage(buf, 0, 0);

      const amt = Math.sin(clamp(t, 0, 1) * Math.PI);
      ctx.fillStyle = `rgba(190, 225, 235, ${0.16 * amt})`;
      ctx.fillRect(0, 0, w, h);
    },

    /* Dense mist rolls in, hides everything, then clears on the new world. */
    mist(ctx, buf, w, h, t) {
      // crossfade underneath the fog so the swap is invisible
      ctx.save();
      ctx.globalAlpha = clamp(1 - (t - 0.25) / 0.5, 0, 1);
      ctx.drawImage(buf, 0, 0);
      ctx.restore();

      const amt = Math.sin(clamp(t, 0, 1) * Math.PI);
      for (let i = 0; i < 5; i++) {
        const cx = (0.16 + i * 0.18 + Math.sin(t * 2 + i) * 0.06) * w;
        const cy = (0.35 + Math.cos(t * 1.7 + i * 1.3) * 0.22) * h;
        const r = Math.max(w, h) * (0.34 + i * 0.07);
        const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grd.addColorStop(0, `rgba(214, 224, 220, ${0.30 * amt})`);
        grd.addColorStop(1, "rgba(214, 224, 220, 0)");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
      }
    },

    /* A shaft of warm light grows until it becomes the light of the store. */
    light(ctx, buf, w, h, t) {
      ctx.save();
      ctx.globalAlpha = clamp(1 - (t - 0.3) / 0.45, 0, 1);
      ctx.drawImage(buf, 0, 0);
      ctx.restore();

      const amt = Math.sin(clamp(t, 0, 1) * Math.PI);
      const cx = w * 0.5;
      const cy = h * 0.46;
      const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(w, h) * lerp(0.12, 0.85, t));
      grd.addColorStop(0, `rgba(255, 214, 150, ${0.92 * amt})`);
      grd.addColorStop(0.4, `rgba(240, 168, 92, ${0.5 * amt})`);
      grd.addColorStop(1, "rgba(120, 60, 20, 0)");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, w, h);
    },

    /* The rock face itself dissolves grain by grain into the next scene. */
    rock(ctx, buf, w, h, t) {
      const g = buf.getContext("2d");
      const e = clamp(t * 1.12, 0, 1);
      g.globalCompositeOperation = "destination-out";
      const cw = w / 44;
      const chh = h / 26;
      for (const c of NOISE) {
        if (c.r < e) {
          // grains grow slightly as they go, like flaking stone
          const grow = clamp((e - c.r) * 5, 0, 1);
          g.fillRect(c.x * cw - cw * 0.1 * grow, c.y * chh - chh * 0.1 * grow,
                     cw * (1 + 0.2 * grow), chh * (1 + 0.2 * grow));
        }
      }
      g.globalCompositeOperation = "source-over";
      ctx.drawImage(buf, 0, 0);
    },

    /* Vines sweep down across the frame and pull the old world away. */
    vines(ctx, buf, w, h, t) {
      const g = buf.getContext("2d");
      const e = easeInOut(t);
      g.globalCompositeOperation = "destination-out";
      const N = 9;
      for (let i = 0; i < N; i++) {
        const x = ((i + 0.5) / N) * w;
        const delay = ((i * 7) % N) / N * 0.3;
        const vt = clamp((e - delay) / (1 - delay), 0, 1);
        if (vt <= 0) continue;
        const thick = w / N * (0.6 + vt * 1.1);
        g.save();
        g.beginPath();
        // a vine sways as it falls
        const sway = Math.sin(t * 4 + i) * w * 0.02;
        g.moveTo(x + sway - thick / 2, -h * 0.1);
        g.quadraticCurveTo(x + sway * 2, h * 0.5, x + sway - thick / 2, h * 1.1);
        g.lineTo(x + sway + thick / 2, h * 1.1);
        g.quadraticCurveTo(x + sway * 2 + thick, h * 0.5, x + sway + thick / 2, -h * 0.1);
        g.closePath();
        g.fill();
        g.restore();
      }
      g.globalCompositeOperation = "source-over";
      ctx.drawImage(buf, 0, 0);
    }
  };

  /* ---------------------------------------------------------------------- */
  /* The world                                                               */
  /* ---------------------------------------------------------------------- */

  /* A transition can be a piece of real footage rather than a drawn shape:
     the outgoing chapter hands off to the clip, the clip plays across the
     seam under scroll, and the incoming chapter takes over. Same scrub
     technique as a chapter, just short and living between two of them. */
  class TransitionFootage {
    constructor(cfg) {
      this.backend = new FramesBackend(
        { dir: cfg.dir, count: cfg.count, mobileStride: cfg.mobileStride || 2 }, "#000");
    }
    load() { return this.backend.load(); }
    get ready() { return this.backend.ready; }
    stateAt(t) { return this.backend.stateAt(t); }
    drawAt(ctx, w, h, t) { return this.backend.drawAt(ctx, w, h, t); }
  }

  class World {
    constructor() {
      this.canvas = document.getElementById("world");
      this.ctx = this.canvas.getContext("2d", { alpha: false });
      this.buf = document.createElement("canvas");   // outgoing-frame buffer
      this.chapters = CHAPTERS.map((c) => ({
        cfg: c,
        el: document.getElementById(`ch-${c.id}`),
        backend: makeBackend(c),
        footage: c.transition && c.transition.type === "footage"
          ? new TransitionFootage(c.transition) : null,
        /* id -> backend, for flavours that supply their own plates. Built
           lazily: a flavour nobody selects is never downloaded. */
        variants: {},
        copyNodes: null
      }));

      this.scroll = window.scrollY;
      this.rendered = "";
      this.active = 0;

      this.resize = this.resize.bind(this);
      window.addEventListener("resize", this.resize, { passive: true });
      window.addEventListener("orientationchange", this.resize, { passive: true });

      this.cacheCopy();
      this.resize();
    }

    cacheCopy() {
      for (const ch of this.chapters) {
        if (!ch.el) continue;
        ch.copyNodes = Array.from(ch.el.querySelectorAll("[data-in]")).map((node) => ({
          node,
          in: parseFloat(node.dataset.in) || 0,
          out: node.dataset.out !== undefined ? parseFloat(node.dataset.out) : 1,
          last: -1
        }));
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      const w = Math.round(window.innerWidth * dpr);
      const h = Math.round(window.innerHeight * dpr);
      this.canvas.width = this.buf.width = w;
      this.canvas.height = this.buf.height = h;
      this.canvas.style.width = window.innerWidth + "px";
      this.canvas.style.height = window.innerHeight + "px";
      this.rendered = ""; // geometry changed — force a repaint
    }

    /* Which chapter are we in, and how far through it? */
    locate(scroll) {
      const vh = window.innerHeight;
      for (let i = 0; i < this.chapters.length; i++) {
        const el = this.chapters[i].el;
        if (!el) continue;
        const top = el.offsetTop;
        const travel = el.offsetHeight - vh;
        if (travel <= 0) continue;
        if (scroll < top + travel || i === this.chapters.length - 1) {
          return { index: i, p: clamp((scroll - top) / travel, 0, 1) };
        }
      }
      return { index: 0, p: 0 };
    }

    /* The base backend, or the active flavour's own artwork if it has any. */
    backendFor(ch) {
      const id = window.JC_FLAVOUR;
      if (!id || !ch.cfg.flavourSwitcher) return ch.backend;

      const f = ch.cfg.flavourSwitcher.find((x) => x.id === id);
      if (!f || (!f.stages && !f.src)) return ch.backend;   // fall back to tint

      if (!ch.variants[id]) {
        const base = ch.cfg.media;
        ch.variants[id] = makeBackend({
          bg: ch.cfg.bg,
          media: f.stages
            ? { kind: "stages", stages: f.stages, mix: base.mix }
            : { kind: "still", src: f.src, move: base.move, scale: base.scale }
        });
        ch.variants[id].load();
      }
      // until it has decoded, keep showing the tinted base rather than nothing
      return ch.variants[id].ready ? ch.variants[id] : ch.backend;
    }

    /* Load the current chapter and look ahead so nothing pops in late. */
    ensureLoaded(index) {
      for (let i = index; i <= index + 2 && i < this.chapters.length; i++) {
        const ch = this.chapters[i];
        if (!ch.backend.started) ch.backend.load();
        if (ch.footage && !ch.footage.backend.started) ch.footage.load();
      }
    }

    render(scroll) {
      const { index, p } = this.locate(scroll);
      this.active = index;
      this.ensureLoaded(index);

      const ch = this.chapters[index];
      const chBackend = this.backendFor(ch);
      const next = this.chapters[index + 1];
      const trans = ch.cfg.transition;
      const band = trans && next ? trans.band || 0.16 : 0;

      // Are we inside the transition band at the tail of this chapter?
      let t = -1;
      if (band > 0 && p > 1 - band) t = clamp((p - (1 - band)) / band, 0, 1);

      // Repaint only when the visible state actually changes.
      const tintKey = window.JC_FLAVOUR || (window.JC_TINT ? window.JC_TINT.id : "-");
      const footKey = t >= 0 && ch.footage ? `:f${ch.footage.stateAt(t)}` : "";
      const token = t >= 0
        ? `${index}:${chBackend.stateAt(p)}:t${Math.round(t * 240)}${footKey}:${tintKey}`
        : `${index}:${chBackend.stateAt(p)}:${tintKey}`;
      if (token === this.rendered) return;
      this.rendered = token;

      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;

      if (t < 0) {
        ctx.fillStyle = ch.cfg.bg || "#000";
        ctx.fillRect(0, 0, w, h);
        chBackend.drawAt(ctx, w, h, p);
        return;
      }

      // --- transition: incoming underneath, outgoing composited on top -----
      // Incoming chapter has already begun its own camera move.
      const inP = clamp(t * 0.14, 0, 1);
      ctx.fillStyle = next.cfg.bg || "#000";
      ctx.fillRect(0, 0, w, h);
      if (!next.backend.drawAt(ctx, w, h, inP)) {
        ctx.fillStyle = next.cfg.bg || "#000";
        ctx.fillRect(0, 0, w, h);
      }

      // Outgoing chapter into the buffer.
      const g = this.buf.getContext("2d");
      g.globalCompositeOperation = "source-over";
      g.fillStyle = ch.cfg.bg || "#000";
      g.fillRect(0, 0, w, h);
      chBackend.drawAt(g, w, h, p);

      if (trans.type === "footage" && ch.footage && ch.footage.ready) {
        /* Three beats across the band: the outgoing chapter dissolves into the
           clip, the clip runs alone through the middle, the clip dissolves into
           the incoming chapter. The seam lands inside real footage, so there is
           never a hard cut between two worlds. */
        const IN = 0.26, OUT = 0.74;
        const clipAlpha = t < IN ? t / IN : t > OUT ? (1 - t) / (1 - OUT) : 1;

        ctx.save();
        ctx.globalAlpha = clamp(clipAlpha, 0, 1);
        /* Grade the clip into the film. Source footage is graded for its own
           context — the macaw shot is a near-white sky — and dropped in raw it
           blows out the frame and takes the white copy with it. Pulling it
           down keeps every transition inside the same dark, saturated world
           the chapters live in. */
        ctx.filter = (trans.grade || "brightness(0.6) contrast(1.1) saturate(0.95)");
        ch.footage.drawAt(ctx, w, h, t);
        ctx.filter = "none";
        ctx.restore();

        // outgoing chapter fades out under the first beat
        if (t < IN) {
          ctx.save();
          ctx.globalAlpha = clamp(1 - t / IN, 0, 1);
          ctx.drawImage(this.buf, 0, 0);
          ctx.restore();
        }
        return;
      }

      const fn = TRANSITIONS[trans.type] || TRANSITIONS.mist;
      fn(ctx, this.buf, w, h, t);
    }

    updateCopy(scroll) {
      const { index, p } = this.locate(scroll);
      for (let i = 0; i < this.chapters.length; i++) {
        const ch = this.chapters[i];
        if (!ch.copyNodes) continue;
        const near = Math.abs(i - index) <= 1;
        for (const c of ch.copyNodes) {
          let o = 0;
          if (near && i === index) {
            const FADE = 0.07;
            if (p < c.in) o = clamp((p - (c.in - FADE)) / FADE, 0, 1);
            else if (p > c.out) o = clamp(1 - (p - c.out) / FADE, 0, 1);
            else o = 1;
          }
          if (Math.abs(o - c.last) < 0.01) continue;
          c.last = o;
          c.node.style.opacity = String(o);
          c.node.style.transform = `translate3d(0, ${(1 - o) * 26}px, 0)`;
          c.node.style.visibility = o < 0.01 ? "hidden" : "visible";
        }
      }
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Loader — waits for the opening chapters, then lifts like a shutter      */
  /* ---------------------------------------------------------------------- */

  function runLoader(world, onDone) {
    const el = document.getElementById("loader");
    const bar = document.getElementById("loader-bar");
    const pct = document.getElementById("loader-pct");

    // Gate on the first two chapters only; the rest stream in as they approach.
    const gated = world.chapters.slice(0, 2);
    const weights = gated.map(() => 0);

    const tick = () => {
      const avg = weights.reduce((a, b) => a + b, 0) / weights.length;
      const shown = Math.round(clamp(avg, 0, 1) * 100);
      if (bar) bar.style.transform = `scaleX(${clamp(avg, 0, 1)})`;
      if (pct) pct.textContent = String(shown).padStart(2, "0");
    };

    Promise.all(gated.map((ch, i) => ch.backend.load((f) => { weights[i] = f; tick(); })))
      .then(() => {
        weights.fill(1);
        tick();
        setTimeout(() => {
          document.documentElement.classList.add("is-ready");
          el && el.classList.add("is-gone");
          onDone && onDone();
        }, 420);
      });

    // Never let a stalled asset trap the visitor behind the loader.
    setTimeout(() => {
      if (!document.documentElement.classList.contains("is-ready")) {
        weights.fill(1); tick();
        document.documentElement.classList.add("is-ready");
        el && el.classList.add("is-gone");
        onDone && onDone();
      }
    }, 12000);
  }

  /* ---------------------------------------------------------------------- */
  /* Chrome — progress rail, chapter marker, reveals                         */
  /* ---------------------------------------------------------------------- */

  function initReveals() {
    const nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }
    // threshold 0 + a shallow bottom margin on purpose: [data-reveal] starts
    // translated 30px DOWN, so a deep negative margin can push an element that
    // sits near the bottom of a sticky 100vh stage outside the root entirely.
    // It would then never intersect, never gain .is-visible, and stay invisible
    // forever. Any sliver entering counts.
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const d = parseFloat(e.target.dataset.revealDelay || "0");
        setTimeout(() => e.target.classList.add("is-visible"), d * 1000);
        io.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0 });
    nodes.forEach((n) => io.observe(n));
  }

  /* ---------------------------------------------------------------------- */
  /* Boot                                                                    */
  /* ---------------------------------------------------------------------- */

  const world = new World();

  // Lenis smooth scroll, vendored locally (no CDN dependency).
  let lenis = null;
  if (window.Lenis && !REDUCED) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5
    });
    document.documentElement.classList.add("lenis-active");
  }

  initReveals();

  const railFill = document.getElementById("rail-fill");
  const chapterNum = document.getElementById("chapter-num");
  const chapterName = document.getElementById("chapter-name");
  let lastActive = -1;
  let smooth = window.scrollY;

  function frame(time) {
    if (lenis) lenis.raf(time);

    // Light lerp on top of Lenis: keeps the frame scrub buttery under any
    // scroll source (wheel, trackpad, keyboard, scrollbar drag, touch).
    const target = window.scrollY;
    smooth = Math.abs(target - smooth) < 0.4 ? target : lerp(smooth, target, LERP);

    world.render(smooth);
    world.updateCopy(smooth);

    // progress rail
    if (railFill) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      railFill.style.transform = `scaleY(${clamp(target / (max || 1), 0, 1)})`;
    }

    // chapter marker
    if (world.active !== lastActive) {
      lastActive = world.active;
      const cfg = CHAPTERS[world.active];
      if (chapterNum) chapterNum.textContent = cfg.number;
      if (chapterName) chapterName.textContent = cfg.title;
      document.documentElement.style.setProperty(
        "--brand-presence", String(cfg.brandPresence != null ? cfg.brandPresence : 0)
      );
    }

    requestAnimationFrame(frame);
  }

  runLoader(world, () => {
    world.rendered = "";
  });
  requestAnimationFrame(frame);

  // Anchor links routed through Lenis.
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: "smooth" });
  });

  window.JungleCave = { world, lenis, CHAPTERS, TRANSITIONS };
})();

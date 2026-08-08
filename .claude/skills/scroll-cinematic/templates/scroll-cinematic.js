/* ============================================================================
   scroll-cinematic.js — canvas image-sequence scrubbing engine
   ----------------------------------------------------------------------------
   The "3D scroll" effect is NOT Three.js. A short cinematic clip is exported to
   ~180 numbered JPGs, all preloaded, and the frame painted to a <canvas> is
   picked by scroll progress through a tall sticky section. Scrolling forward
   and backward plays the clip.

   Configure by defining window.SCRUB_SECTIONS before this script runs:

     window.SCRUB_SECTIONS = [
       {
         section:    "#hero",            // outer tall section selector
         frameCount: 179,
         bg:         "#0a0a12",
         framePath:  (i) => `frames/spin/frame_${String(i).padStart(4, "0")}.jpg`
       }
     ];

   Each section needs, inside it, a `.stage` (sticky) wrapping a <canvas>.
   Sections whose element is missing are skipped, so one template serves sites
   with one clip or five.

   Overlay copy fades over per-line progress windows via data attributes:
     <h1 data-in="0.05" data-out="0.30">Line</h1>
   ========================================================================== */

(() => {
  "use strict";

  const CONFIG = Array.isArray(window.SCRUB_SECTIONS) ? window.SCRUB_SECTIONS : [];
  const DPR_CAP = 2;
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------- */
  /* Lenis smooth scroll (optional — engine works without it)                */
  /* ---------------------------------------------------------------------- */

  let lenis = null;
  if (window.Lenis && !prefersReducedMotion) {
    lenis = new window.Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6
    });
    document.documentElement.classList.add("lenis-active");
  }

  /* ---------------------------------------------------------------------- */
  /* Scrub section                                                          */
  /* ---------------------------------------------------------------------- */

  class ScrubSection {
    constructor(cfg) {
      this.cfg = cfg;
      this.el = document.querySelector(cfg.section);
      if (!this.el) return; // engine skips missing sections

      this.canvas = this.el.querySelector("canvas");
      if (!this.canvas) return;

      this.ctx = this.canvas.getContext("2d", { alpha: false });
      this.frameCount = Math.max(1, cfg.frameCount | 0);
      this.bg = cfg.bg || "#000";
      this.images = new Array(this.frameCount);
      this.loaded = 0;
      this.currentFrame = -1; // forces the first paint
      this.progress = 0;
      this.ready = false;

      // Overlay lines that fade across [data-in, data-out] progress windows.
      this.overlays = Array.from(this.el.querySelectorAll("[data-in]")).map((node) => ({
        node,
        in: parseFloat(node.dataset.in) || 0,
        out: node.dataset.out !== undefined ? parseFloat(node.dataset.out) : 1,
        fade: node.dataset.fade !== undefined ? parseFloat(node.dataset.fade) : 0.08,
        lastOpacity: -1
      }));

      this.onResize = this.resize.bind(this);
      window.addEventListener("resize", this.onResize, { passive: true });
      window.addEventListener("orientationchange", this.onResize, { passive: true });

      this.resize();
      this.preload();
    }

    get valid() {
      return Boolean(this.el && this.canvas);
    }

    /* -- loading ---------------------------------------------------------- */

    preload() {
      const total = this.frameCount;
      const bar = this.el.querySelector("[data-progress-bar]");
      const label = this.el.querySelector("[data-progress-label]");

      const done = () => {
        this.loaded += 1;
        const pct = Math.round((this.loaded / total) * 100);
        if (bar) bar.style.transform = `scaleX(${this.loaded / total})`;
        if (label) label.textContent = `${pct}%`;

        // Paint frame 0 as soon as it exists so the section is never blank.
        if (!this.ready && this.images[0] && this.images[0].complete) {
          this.ready = true;
          this.el.classList.add("is-ready");
          this.draw(0, true);
        }
        if (this.loaded === total) {
          this.el.classList.add("is-loaded");
          this.update(true);
        }
      };

      for (let i = 0; i < total; i++) {
        const img = new Image();
        img.decoding = "async";
        img.onload = done;
        img.onerror = done; // a missing frame must not stall the sequence
        img.src = this.cfg.framePath(i + 1);
        this.images[i] = img;
      }
    }

    /* -- sizing (HiDPI, capped) ------------------------------------------- */

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      const w = this.canvas.clientWidth || window.innerWidth;
      const h = this.canvas.clientHeight || window.innerHeight;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.currentFrame = -1; // geometry changed: force a repaint
      this.update(true);
    }

    /* -- progress --------------------------------------------------------- */

    computeProgress() {
      const rect = this.el.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return 0;
      return clamp(-rect.top / scrollable, 0, 1);
    }

    update(force) {
      if (!this.valid) return;

      const rect = this.el.getBoundingClientRect();
      const onScreen = rect.bottom > -200 && rect.top < window.innerHeight + 200;
      if (!onScreen && !force) return;

      this.progress = this.computeProgress();

      const frame = Math.min(
        this.frameCount - 1,
        Math.max(0, Math.round(this.progress * (this.frameCount - 1)))
      );

      // Redraw only when the frame index actually changes.
      if (frame !== this.currentFrame || force) {
        this.draw(frame);
        this.currentFrame = frame;
      }

      this.updateOverlays();
    }

    draw(index, isFirst) {
      const img = this.images[index];
      const ctx = this.ctx;
      const cw = this.canvas.width;
      const ch = this.canvas.height;

      ctx.fillStyle = this.bg;
      ctx.fillRect(0, 0, cw, ch);

      if (!img || !img.complete || !img.naturalWidth) {
        // Fall back to the nearest already-decoded frame rather than flashing bg.
        if (!isFirst) {
          const near = this.nearestLoaded(index);
          if (near !== -1) return this.draw(near, true);
        }
        return;
      }

      // cover-fit
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    }

    nearestLoaded(index) {
      for (let d = 1; d < this.frameCount; d++) {
        const a = index - d;
        const b = index + d;
        if (a >= 0 && this.images[a] && this.images[a].complete && this.images[a].naturalWidth) return a;
        if (b < this.frameCount && this.images[b] && this.images[b].complete && this.images[b].naturalWidth) return b;
      }
      return -1;
    }

    /* -- overlay copy ----------------------------------------------------- */

    updateOverlays() {
      const p = this.progress;
      for (const o of this.overlays) {
        const fade = Math.max(0.001, o.fade);
        let opacity;
        if (p < o.in) {
          opacity = clamp((p - (o.in - fade)) / fade, 0, 1);
        } else if (p > o.out) {
          opacity = clamp(1 - (p - o.out) / fade, 0, 1);
        } else {
          opacity = 1;
        }

        if (Math.abs(opacity - o.lastOpacity) < 0.01) continue;
        o.lastOpacity = opacity;
        o.node.style.opacity = String(opacity);
        o.node.style.transform = `translate3d(0, ${(1 - opacity) * 24}px, 0)`;
        o.node.style.pointerEvents = opacity > 0.5 ? "auto" : "none";
      }
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Scroll-reveal for ordinary (non-canvas) sections                        */
  /* ---------------------------------------------------------------------- */

  function initReveals() {
    const nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;

    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const delay = parseFloat(entry.target.dataset.revealDelay || "0");
          setTimeout(() => entry.target.classList.add("is-visible"), delay * 1000);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 }
    );

    nodes.forEach((n) => io.observe(n));
  }

  /* ---------------------------------------------------------------------- */
  /* Boot                                                                   */
  /* ---------------------------------------------------------------------- */

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  const sections = CONFIG.map((cfg) => new ScrubSection(cfg)).filter((s) => s.valid);

  if (!sections.length && CONFIG.length) {
    console.warn(
      "[scroll-cinematic] no SCRUB_SECTIONS matched the DOM — check the `section` selectors."
    );
  }

  initReveals();

  // Everything is driven from a single rAF loop so it stays correct no matter
  // what moves the page (Lenis, native scroll, anchor jumps, keyboard, dev tools).
  function raf(time) {
    if (lenis) lenis.raf(time);
    for (const s of sections) s.update(false);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Anchor links routed through Lenis when it is running.
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: 0 });
    else target.scrollIntoView({ behavior: "smooth" });
  });

  window.ScrollCinematic = { sections, lenis };
})();

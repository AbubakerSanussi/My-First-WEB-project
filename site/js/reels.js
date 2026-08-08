/* ============================================================================
   JUNGLE CAVE — REEL ENGINE
   ----------------------------------------------------------------------------
   A small version of the scroll-cinematic technique. Each reel preloads a frame
   sequence and paints one frame to its own sticky canvas, chosen by how far you
   have scrolled through that reel. Scrolling forward and backward plays the
   footage.

   Deliberately small: reels sit between ordinary page sections, so there is no
   chapter model, no transition compositing and no shared world canvas — each
   reel owns its canvas and nothing else on the page has to know about it.
   ========================================================================== */

(() => {
  "use strict";

  const REELS = window.JC_REELS || [];
  const mq = (q) => window.matchMedia && window.matchMedia(q).matches;
  const REDUCED = mq("(prefers-reduced-motion: reduce)");
  const IS_MOBILE = mq("(max-width: 820px)") || mq("(pointer: coarse)");
  const DPR_CAP = IS_MOBILE ? 1.5 : 2;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  class Reel {
    constructor(cfg) {
      this.cfg = cfg;
      this.el = document.getElementById(`reel-${cfg.id}`);
      if (!this.el) return;

      this.canvas = this.el.querySelector("canvas");
      this.ctx = this.canvas.getContext("2d", { alpha: false });

      const m = cfg.media;
      this.stride = IS_MOBILE ? m.mobileStride || 2 : 1;
      this.indices = [];
      for (let i = 1; i <= m.count; i += this.stride) this.indices.push(i);
      this.images = new Array(this.indices.length);
      this.loaded = 0;
      this.started = false;
      this.painted = -1;

      this.resize = this.resize.bind(this);
      addEventListener("resize", this.resize, { passive: true });
      addEventListener("orientationchange", this.resize, { passive: true });
      this.resize();
    }

    get valid() { return Boolean(this.el && this.canvas); }
    get total() { return this.indices.length; }

    /* Only download a reel when it is nearly on screen — the page should be
       usable long before the last one has arrived. */
    maybeLoad() {
      if (this.started) return;
      const r = this.el.getBoundingClientRect();
      if (r.top > innerHeight * 2 || r.bottom < -innerHeight) return;
      this.started = true;

      this.indices.forEach((frameNo, slot) => {
        const img = new Image();
        img.decoding = "async";
        const done = () => {
          this.loaded += 1;
          if (this.loaded === 1) this.el.classList.add("is-ready");
          if (this.loaded === this.total) this.el.classList.add("is-loaded");
        };
        img.onload = done;
        img.onerror = done;      // a missing frame must not stall the sequence
        img.src = `${this.cfg.media.dir}/frame_${String(frameNo).padStart(4, "0")}.jpg`;
        this.images[slot] = img;
      });
    }

    resize() {
      if (!this.valid) return;
      const dpr = Math.min(devicePixelRatio || 1, DPR_CAP);
      this.canvas.width = Math.round(innerWidth * dpr);
      this.canvas.height = Math.round(innerHeight * dpr);
      this.painted = -1;                       // geometry changed, force repaint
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

    update() {
      if (!this.valid) return;
      this.maybeLoad();

      const rect = this.el.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > innerHeight + 100) return;

      const travel = rect.height - innerHeight;
      const p = travel > 0 ? clamp(-rect.top / travel, 0, 1) : 0;
      const slot = clamp(Math.round(p * (this.total - 1)), 0, this.total - 1);
      if (slot === this.painted) return;       // repaint only on a frame change
      this.painted = slot;

      let img = this.images[slot];
      if (!img || !img.complete || !img.naturalWidth) img = this.nearest(slot);

      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.fillStyle = this.cfg.bg || "#000";
      ctx.fillRect(0, 0, w, h);
      if (!img) return;

      // cover-fit
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }
  }

  const reels = REELS.map((c) => new Reel(c)).filter((r) => r.valid);

  /* --- scroll reveals for the ordinary sections -------------------------- */
  const revealables = document.querySelectorAll("[data-reveal]");
  if (revealables.length) {
    if (!("IntersectionObserver" in window) || REDUCED) {
      revealables.forEach((n) => n.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const d = parseFloat(e.target.dataset.revealDelay || "0");
          setTimeout(() => e.target.classList.add("is-visible"), d * 1000);
          io.unobserve(e.target);
        }
      }, { rootMargin: "0px 0px -4% 0px", threshold: 0 });
      revealables.forEach((n) => io.observe(n));
    }
  }

  /* --- one rAF loop drives every reel ------------------------------------ */
  let lenis = null;
  if (window.Lenis && !REDUCED) {
    lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    document.documentElement.classList.add("lenis-active");
  }

  function frame(time) {
    if (lenis) lenis.raf(time);
    for (const r of reels) r.update();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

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

  window.JungleCave = { reels, lenis };
})();

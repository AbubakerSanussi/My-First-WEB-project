/* ============================================================================
   JUNGLE CAVE — FLAVOUR CAROUSEL
   ----------------------------------------------------------------------------
   Cups on a horizontal arc. The centre one is upright and full size; the rest
   tilt away and recede, so the row reads as depth rather than a filmstrip.
   Drag it, wheel it sideways, arrow-key it, or click a cup.

   Every cup is positioned purely from its offset to the active index, so there
   is no scroll container, no snapping to fight, and adding a flavour to
   JC_FLAVOURS needs no other change.

   Each item renders a photograph when the flavour has `src`, and a CSS
   stand-in cup in the flavour's colour when it doesn't.
   ========================================================================== */

(() => {
  "use strict";

  const FLAVOURS = window.JC_FLAVOURS || [];
  const stage = document.getElementById("carousel-stage");
  if (!stage || !FLAVOURS.length) return;

  const nameEl = document.getElementById("carousel-name");
  const noteEl = document.getElementById("carousel-note");
  const dotEl = document.getElementById("carousel-dot");
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* How far each step moves, tilts and recedes. */
  const SPAN = 0.62;     // of stage width, per step
  const TILT = 26;       // degrees of Y rotation per step
  const DEPTH = 120;     // px pushed back per step
  const SHRINK = 0.14;   // scale lost per step

  let active = 0;

  const items = FLAVOURS.map((f, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cup";
    btn.style.setProperty("--sw", f.swatch);
    btn.setAttribute("aria-label", f.name);

    btn.innerHTML = f.src
      ? `<img src="${f.src}" alt="${f.name}" draggable="false" />`
      : `<div class="cup__shape">
           <div class="cup__swirl"></div>
           <div class="cup__body"></div>
           <div class="cup__band"></div>
         </div>`;

    btn.addEventListener("click", () => {
      if (dragged) return;              // a drag should not also select
      go(i);
    });
    stage.appendChild(btn);
    return btn;
  });

  function layout() {
    const w = stage.clientWidth;
    const step = w * SPAN * 0.5;

    items.forEach((el, i) => {
      const off = i - active;
      const a = Math.abs(off);
      const scale = Math.max(0.4, 1 - a * SHRINK);

      el.style.transform =
        `translate(-50%, -50%) translateX(${off * step}px) ` +
        `translateZ(${-a * DEPTH}px) rotateY(${off * -TILT}deg) scale(${scale})`;
      el.style.opacity = a > 3 ? 0 : String(Math.max(0.15, 1 - a * 0.3));
      el.style.filter = `brightness(${Math.max(0.55, 1 - a * 0.16)})`;
      el.style.zIndex = String(100 - a);
      el.style.pointerEvents = a > 3 ? "none" : "auto";
      el.setAttribute("aria-current", off === 0 ? "true" : "false");
      el.tabIndex = off === 0 ? 0 : -1;
    });

    const f = FLAVOURS[active];
    if (nameEl) nameEl.textContent = f.name;
    if (noteEl) noteEl.textContent = f.note || "";
    if (dotEl) {
      dotEl.style.left =
        FLAVOURS.length > 1 ? `${(active / (FLAVOURS.length - 1)) * 100}%` : "50%";
    }
  }

  function go(i) {
    const next = Math.max(0, Math.min(FLAVOURS.length - 1, i));
    if (next === active) return;
    active = next;
    layout();
  }

  const step = (d) => go(active + d);

  /* --- arrows ----------------------------------------------------------- */
  for (const b of document.querySelectorAll(".carousel__arrow")) {
    b.addEventListener("click", () => step(parseInt(b.dataset.dir, 10)));
  }

  /* --- keyboard --------------------------------------------------------- */
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft")  { e.preventDefault(); step(-1); }
  });

  /* --- drag / swipe ------------------------------------------------------ */
  let startX = 0, dragging = false, dragged = false;

  const down = (x) => { startX = x; dragging = true; dragged = false; stage.classList.add("is-dragging"); };
  const move = (x) => {
    if (!dragging) return;
    const dx = x - startX;
    // one step per ~18% of the stage width, then re-arm from the new anchor
    const threshold = stage.clientWidth * 0.18;
    if (Math.abs(dx) > threshold) {
      step(dx < 0 ? 1 : -1);
      startX = x;
      dragged = true;
    }
  };
  const up = () => {
    dragging = false;
    stage.classList.remove("is-dragging");
    // let the click handler see `dragged` before it resets
    setTimeout(() => { dragged = false; }, 0);
  };

  stage.addEventListener("pointerdown", (e) => { down(e.clientX); stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", (e) => move(e.clientX));
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);

  /* --- horizontal wheel / trackpad -------------------------------------- */
  let wheelLock = 0;
  stage.addEventListener("wheel", (e) => {
    // only claim clearly horizontal intent, or the page can't scroll past
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = Date.now();
    if (now - wheelLock < 260) return;
    wheelLock = now;
    step(e.deltaX > 0 ? 1 : -1);
  }, { passive: false });

  addEventListener("resize", layout, { passive: true });

  if (REDUCED) stage.style.perspective = "none";
  layout();

  window.JungleCaveCarousel = { go, step, get active() { return active; } };
})();

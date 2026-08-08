/* ============================================================================
   JUNGLE CAVE — REELS
   ----------------------------------------------------------------------------
   The page is a short, ordinary site. Between its parts sit REELS: brief
   scroll-scrubbed strips of real footage that carry you from one section to
   the next. That's the whole cinematic idea, compressed — no eleven-chapter
   film, just three cuts of real Amazon between the content.

   Each reel is ~140vh, so only ~40vh of scroll drives it. Short on purpose.
   Raise `vh` to linger, lower it to move on faster.

   To swap footage: point `dir` at any frame sequence in assets/frames/ and set
   `count` to what extract-frames.sh printed.
   ========================================================================== */

window.JC_BRAND = {
  /* Path string, or { src, blend }. Use blend:"screen" for the neon lockup,
     which is supplied on solid black — screen drops the black and keeps the
     glow. See assets/brand/README.md. */
  primary: null,   // e.g. { src: "assets/brand/logo-neon.png", blend: "screen" }
  hero:    null    // e.g. { src: "assets/brand/logo-neon.png", blend: "screen" }
};

window.JC_REELS = [
  {
    id: "hero",
    /* THE OPENING. The berry falls, bursts, and floods the frame purple, with
       the logo sitting over it. Taller than the others so the burst lands
       properly instead of flicking past — this is the shot the brand is made
       of and it earns the extra screen. */
    vh: 220,
    hero: true,
    bg: "#0a0410",
    media: { kind: "frames", dir: "assets/frames/ch03-acai-burst", count: 179, mobileStride: 4 }
  },
  {
    id: "into",
    vh: 140,
    bg: "#030705",
    /* Aerial over the Amazon canopy — where it all comes from. */
    media: { kind: "frames", dir: "assets/frames/ch01-aerial-canopy", count: 180, mobileStride: 4 },
    caption: "100% organic Brazilian açaí"
  },
  {
    id: "cave",
    vh: 150,
    bg: "#040a0d",
    /* Through the waterfall, into the dark — the way into the cave. */
    media: { kind: "frames", dir: "assets/frames/ch04-waterfall-cave", count: 179, mobileStride: 4 },
    caption: "Find the cave"
  }
];

/* ----------------------------------------------------------------------------
   THE FLAVOUR CAROUSEL

   Cups on a horizontal arc: the centre one upright and full size, the rest
   tilted away and receding. Drag it, scroll it, arrow-key it, or click a cup.

   `swatch` is the colour of the actual serve and drives the CSS stand-in cup
   until real photography arrives. Add `src` and the photograph replaces it:

     { name: "Mango", swatch: "#F7CE45", src: "assets/images/cup-mango.png" }

   The five cup mockups already shot (vanilla, strawberry, mango, chocolate,
   banana) are exactly what `src` wants. They sit on WHITE, which is why this
   section runs on a light panel rather than the site's dark ground — dropped
   onto black they would each show a white box. No cutout needed this way.
---------------------------------------------------------------------------- */
window.JC_FLAVOURS = [
  { name: "Açaí",       swatch: "#6B1F3A", note: "The signature" },
  { name: "Strawberry", swatch: "#F0A8BE", note: "Tart and creamy" },
  { name: "Mango",      swatch: "#F7CE45", note: "Ripe and tropical" },
  { name: "Chocolate",  swatch: "#8A5A3C", note: "Rich cocoa" },
  { name: "Vanilla",    swatch: "#F3E9D2", note: "Clean and classic" },
  { name: "Banana",     swatch: "#F5E2B8", note: "Smooth and sweet" }
];

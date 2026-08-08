/* ============================================================================
   JUNGLE CAVE — CHAPTER MANIFEST
   ----------------------------------------------------------------------------
   THIS IS THE ONE FILE YOU EDIT TO SWAP GENERATED ART FOR REAL FOOTAGE.

   The journey is one continuous camera move through a world. Each chapter
   declares WHAT it renders (`media`) and HOW it becomes the next chapter
   (`transition`). The engine renders every chapter into a single fixed canvas,
   so chapters physically dissolve into one another instead of stacking as
   separate "sections".

   media.kind — three interchangeable backends, all rendered identically:

     "frames"  Scroll-scrubbed image sequence. THE core technique: ~180 JPGs
               preloaded, frame index driven by scroll position. Use for the
               big cinematic beats.
                 { kind:"frames", dir:"assets/frames/ch03-acai-burst", count:179 }

     "still"   One photorealistic plate with an engine-driven camera move
               (push / rise / drift / orbit). Reads as motion without the
               weight of a sequence. Use for connective chapters.
                 { kind:"still", src:"assets/images/01-rainforest-dawn.png",
                   move:"push-in" }

     "video"   YOUR real footage. `mode:"scrub"` maps scroll to currentTime so
               real video scrubs exactly like a frame sequence; `mode:"play"`
               autoplays muted+looping.
                 { kind:"video", src:"assets/video/store-reveal.mp4",
                   mode:"scrub" }

   TO REPLACE A GENERATED SCENE WITH YOUR OWN FOOTAGE:
     1. Drop the file in assets/video/
     2. Change that chapter's `media` block to the "video" form above.
     Nothing else changes. The transitions, copy and timing all still work.

   `swapHint` on each chapter names the real footage that belongs there, so the
   upgrade path from concept to the real Jungle Cave is written into the file.
   ========================================================================== */

/* ----------------------------------------------------------------------------
   BRAND ASSETS

   Set a path here ONLY once the real file is in site/assets/brand/. While a
   slot is null the site renders its typographic fallback instead — so it never
   shows a broken image, and never shows an invented logo.

   The official artwork was not included in the export pack that was supplied
   (the PDF is a cover sheet, the XLSX a status table), and the brief forbids
   redrawing or regenerating the marks — so these start empty on purpose.

     primary     horizontal lockup  → loader + nav
     circle      circular mark      → reserved
     circleNeon  neon circular mark → chapter X logo moment
---------------------------------------------------------------------------- */
window.JC_BRAND = {
  primary:    null,  // e.g. "assets/brand/logo-primary.png"
  circle:     null,  // e.g. "assets/brand/logo-circle.png"
  circleNeon: null   // e.g. "assets/brand/logo-circle-neon.png"
};

window.JC_CHAPTERS = [
  /* --------------------------------------------------------------------- */
  {
    id: "amazon",
    number: "I",
    title: "Enter the Amazon",
    /* Section height in vh. Taller = slower, more luxurious travel. */
    scrollVh: 460,
    bg: "#030705",
    media: {
      kind: "still",
      src: "assets/images/01-rainforest-dawn.png",
      move: "push-in",
      /* How far the camera travels over the chapter (1 = no move). */
      scale: [1.0, 1.22]
    },
    swapHint: "assets/video/rainforest.mp4 — your drone or handheld rainforest footage",
    /* How this chapter becomes the next one. */
    transition: { type: "droplet", band: 0.16 },
    copy: [
      {
        in: 0.06, out: 0.34,
        eyebrow: "Somewhere in the Amazon",
        heading: "Before the light,\nthere was the forest",
        body: "Ten million years of rain, root and canopy. Everything we serve begins here."
      },
      {
        in: 0.46, out: 0.86,
        heading: "Follow the water",
        body: "It knows the way in."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "deeper",
    number: "II",
    title: "Deeper Into the Jungle",
    scrollVh: 420,
    bg: "#040a06",
    media: {
      kind: "still",
      src: "assets/images/02-deep-jungle.png",
      move: "drift-left",
      scale: [1.16, 1.02]
    },
    swapHint: "assets/video/jungle-travel.mp4 — camera moving through dense jungle",
    transition: { type: "leaf", band: 0.15 },
    copy: [
      {
        in: 0.08, out: 0.40,
        eyebrow: "Chapter II",
        heading: "Deeper",
        body: "Past the buttress roots. Under the vines. The canopy closes overhead and the air turns green."
      },
      {
        in: 0.54, out: 0.90,
        heading: "Something moves ahead",
        body: "A macaw breaks from the branches and the camera follows."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "acai",
    number: "III",
    title: "The Fruit Discovery",
    /* Longest chapter — this is the first of the three scrubbed set-pieces. */
    scrollVh: 620,
    bg: "#0a0410",
    media: {
      kind: "frames",
      dir: "assets/frames/ch03-acai-burst",
      count: 179,
      /* Mobile renders every Nth frame to cut memory and bandwidth. */
      mobileStride: 3
    },
    swapHint: "assets/video/acai-preparation.mp4 — real açaí being pressed / poured",
    transition: { type: "juice", band: 0.22 },
    copy: [
      {
        in: 0.05, out: 0.26,
        eyebrow: "Chapter III",
        heading: "Açaí",
        body: "Twenty metres up, in the crown of the palm, the fruit ripens almost black."
      },
      {
        in: 0.38, out: 0.58,
        heading: "One berry falls"
      },
      {
        in: 0.70, out: 0.96,
        heading: "And the forest\nturns purple",
        body: "This is the colour everything downstream is made of."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "water",
    number: "IV",
    title: "Water",
    scrollVh: 560,
    bg: "#040a0d",
    media: {
      kind: "frames",
      dir: "assets/frames/ch04-waterfall-cave",
      count: 179,
      mobileStride: 3
    },
    swapHint: "assets/video/waterfall.mp4 — real waterfall / water footage",
    transition: { type: "water", band: 0.20 },
    copy: [
      {
        in: 0.06, out: 0.30,
        eyebrow: "Chapter IV",
        heading: "The juice becomes\na river",
        body: "Follow it down. Over rock, into the pools, toward the sound getting louder."
      },
      {
        in: 0.44, out: 0.64,
        heading: "Straight through"
      },
      {
        in: 0.76, out: 0.97,
        heading: "Something is\nbehind the water",
        body: "The droplets clear. The rock opens."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "cave",
    number: "V",
    title: "The Hidden Cave",
    scrollVh: 440,
    bg: "#050505",
    media: {
      kind: "still",
      src: "assets/images/05-cave-mouth.png",
      move: "push-in",
      scale: [1.02, 1.26]
    },
    swapHint: "assets/video/exterior.mp4 — the real Jungle Cave exterior / entrance",
    transition: { type: "mist", band: 0.18 },
    copy: [
      {
        in: 0.08, out: 0.40,
        eyebrow: "Chapter V",
        heading: "A cave nobody\nput on a map",
        body: "Limestone, moss, running water. Older than every recipe we have."
      },
      {
        in: 0.56, out: 0.92,
        heading: "There is light\ninside the mountain",
        body: "Which means someone got here first."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "discover",
    number: "VI",
    title: "Discover Jungle Cave",
    /* The reveal — the second scrubbed set-piece, and the longest hold. */
    scrollVh: 640,
    bg: "#0a0705",
    media: {
      kind: "frames",
      dir: "assets/frames/ch06-store-reveal",
      count: 180,
      mobileStride: 3
    },
    swapHint: "assets/video/store-reveal.mp4 — THE hero shot of the real store",
    transition: { type: "light", band: 0.18 },
    /* Brand identity starts asserting itself from this chapter onward. */
    brandPresence: 0.4,
    copy: [
      {
        in: 0.04, out: 0.24,
        eyebrow: "Chapter VI",
        heading: "Warm light\non wet stone"
      },
      {
        in: 0.34, out: 0.54,
        heading: "The cave is\nthe architecture",
        body: "Nothing was built on top of the rock. Everything was built into it."
      },
      {
        in: 0.66, out: 0.96,
        eyebrow: "You found it",
        heading: "Jungle Cave",
        body: "Hidden inside the mountain, at the end of the water."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "store",
    number: "VII",
    title: "The Store Reveal",
    scrollVh: 480,
    bg: "#0d0906",
    media: {
      kind: "still",
      src: "assets/images/07-store-machines.png",
      move: "orbit",
      scale: [1.18, 1.04]
    },
    swapHint: "assets/video/softserve.mp4 — real soft-serve machines in the rock wall",
    transition: { type: "rock", band: 0.16 },
    brandPresence: 0.7,
    copy: [
      {
        in: 0.06, out: 0.34,
        eyebrow: "Chapter VII",
        heading: "Engineered\ninto the mountain",
        body: "Soft-serve machines recessed into raw stone. Blenders in carved alcoves. Wells set flush into counters that grow out of the cave floor."
      },
      {
        in: 0.48, out: 0.90,
        heading: "Ancient nature.\nModern technology.",
        body: "Brushed steel against wet rock. Nothing temporary. Nothing bolted on."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "products",
    number: "VIII",
    title: "Products",
    scrollVh: 520,
    bg: "#0b0610",
    media: {
      kind: "still",
      src: "assets/images/08-products.png",
      move: "rise",
      scale: [1.20, 1.06]
    },
    swapHint: "assets/video/smoothie.mp4 / juice.mp4 — real product preparation",
    transition: { type: "droplet", band: 0.14 },
    brandPresence: 0.85,
    /* The four categories from the official logo lockup, in that exact order. */
    products: [
      { name: "Açaí",          note: "Pressed from the palm. Thick, cold, almost black-purple." },
      { name: "Frozen Yogurt", note: "Soft serve from machines set into the rock wall." },
      { name: "Smoothies",     note: "Mango, passionfruit, coconut, banana. Blended to order." },
      { name: "Juice",         note: "Cold-pressed that morning. Nothing from concentrate." }
    ],
    /* Soft-serve range — swatches are the actual colour of each serve. */
    flavours: [
      { name: "Vanilla",    swatch: "#F3E9D2" },
      { name: "Strawberry", swatch: "#F0A8BE" },
      { name: "Mango",      swatch: "#F7CE45" },
      { name: "Chocolate",  swatch: "#8A5A3C" },
      { name: "Banana",     swatch: "#F5E2B8" }
    ],
    copy: [
      {
        in: 0.05, out: 0.30,
        eyebrow: "Chapter VIII",
        heading: "Everything you\nwalked past",
        body: "The fruit you saw in the canopy. The water you followed. Served cold, at the end of the cave."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "experience",
    number: "IX",
    title: "The Jungle Cave Experience",
    scrollVh: 440,
    bg: "#080a07",
    media: {
      kind: "still",
      src: "assets/images/09-seating.png",
      move: "drift-right",
      scale: [1.14, 1.02]
    },
    swapHint: "assets/video/interior.mp4 — real interior with customers",
    transition: { type: "vines", band: 0.15 },
    brandPresence: 0.9,
    copy: [
      {
        in: 0.08, out: 0.42,
        eyebrow: "Chapter IX",
        heading: "Stay a while",
        body: "Stone benches, timber, running water through the floor, daylight falling through a fissure sixty metres up."
      },
      {
        in: 0.56, out: 0.92,
        heading: "It was never\njust the food"
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "reveal",
    number: "X",
    title: "Final Reveal",
    scrollVh: 520,
    bg: "#0c0803",
    media: {
      kind: "still",
      src: "assets/images/10-cave-opening.png",
      move: "pull-back",
      scale: [1.28, 1.0]
    },
    swapHint: "assets/video/exterior.mp4 — pull-back revealing the real location",
    /* Last chapter — hands off to the CTA, no outgoing transition. */
    transition: null,
    brandPresence: 1,
    /* The logo lands here, on the blank stone slab in the shaft of light. */
    logoMoment: true,
    copy: [
      {
        in: 0.08, out: 0.34,
        heading: "The way out is\nthe way in",
        body: "Golden light through the cave mouth. The rainforest, still there, waiting."
      }
    ]
  }
];

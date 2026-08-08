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
/* ----------------------------------------------------------------------------
   PACING

   Multiplies every chapter's scrollVh. The film ran ~57 viewport heights end
   to end originally — 40-odd swipes before reaching a CTA — and is now ~18.
   Turn this down for a tighter cut, up for a slower one. Nothing else needs
   changing: copy windows are fractions of each chapter, so they scale with it.

   Watch the floor. A chapter's usable travel is (scrollVh - 100), so at 150vh
   there are only 50vh of scroll to move 180 frames. Below that the sequences
   stop reading as motion and start flicking. If you need it shorter still,
   merge chapters rather than shrinking them — say the word and I'll do it.
---------------------------------------------------------------------------- */
window.JC_PACE = 1;

window.JC_BRAND = {
  /* Each slot is either null, a path string, or { src, blend }.
     
     blend: "screen" is for artwork supplied on SOLID BLACK rather than
     transparency — the neon lockups are like this. Screen blending drops pure
     black to nothing and keeps the glow, so the mark sits on the footage
     instead of punching a black rectangle through it. Use plain paths (or
     blend: "normal") for transparent PNGs. */
  primary:    null,  // e.g. { src: "assets/brand/logo-neon.png", blend: "screen" }
  circle:     null,  // e.g. "assets/brand/logo-circle.png"
  circleNeon: null   // e.g. { src: "assets/brand/logo-neon.png", blend: "screen" }
};

window.JC_CHAPTERS = [
  /* --------------------------------------------------------------------- */
  {
    id: "amazon",
    number: "I",
    title: "Enter the Amazon",
    /* Section height in vh. Taller = slower, more luxurious travel. */
    scrollVh: 150,
    bg: "#030705",
    media: {
      /* REAL FOOTAGE — aerial drone over misted Amazon canopy. */
      kind: "frames",
      dir: "assets/frames/ch01-aerial-canopy",
      count: 180,
      mobileStride: 3
    },
    swapHint: "assets/video/ch01-aerial-canopy.mp4 — swap for your own drone footage",
    /* Parrots erupt off the clay wall and carry you deeper. Real footage. */
    transition: { type: "footage", dir: "assets/frames/tr-parrots", count: 48, band: 0.17 },
    copy: [
      {
        in: 0.06, out: 0.34,
        eyebrow: "Somewhere in the Amazon",
        heading: "Before the light,\nthere was the forest",
        body: "Ten million years of rain, root and canopy. Everything in the cup starts here."
      },
      {
        in: 0.44, out: 0.78,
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
    scrollVh: 150,
    bg: "#040a06",
    media: {
      /* REAL FOOTAGE — FPV flight down a mossy waterfall gorge. */
      kind: "frames",
      dir: "assets/frames/ch02-gorge-flight",
      count: 180,
      mobileStride: 3
    },
    swapHint: "assets/video/ch02-gorge-flight.mp4 — swap for your own jungle travel footage",
    /* The macaws the copy promises, actually on screen. Real footage. */
    transition: {
      type: "footage", dir: "assets/frames/tr-macaws", count: 48, band: 0.18,
      /* This clip is a pale dusk sky — it needs pulling down harder than the
         default so the macaws read as silhouettes inside the film's grade. */
      grade: "brightness(0.5) contrast(1.2) saturate(0.9)"
    },
    copy: [
      {
        in: 0.06, out: 0.42,
        eyebrow: "Chapter II",
        heading: "Deeper",
        body: "Past the buttress roots, under the vines. The air turns green."
      },
      {
        in: 0.52, out: 0.76,
        heading: "Something moves ahead"
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "acai",
    number: "III",
    title: "The Fruit Discovery",
    /* Longest chapter — this is the first of the three scrubbed set-pieces. */
    scrollVh: 200,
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
    scrollVh: 175,
    bg: "#040a0d",
    media: {
      kind: "frames",
      dir: "assets/frames/ch04-waterfall-cave",
      count: 179,
      mobileStride: 3
    },
    swapHint: "assets/video/waterfall.mp4 — real waterfall / water footage",
    /* Drone dive down the gorge, ending with spray across the lens — the
       plunge that drops you at the cave mouth. Real footage. */
    transition: { type: "footage", dir: "assets/frames/tr-dive", count: 48, band: 0.20 },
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
        in: 0.70, out: 0.76,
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
    scrollVh: 150,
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
        in: 0.06, out: 0.88,
        eyebrow: "Chapter V",
        heading: "There is light\ninside the mountain",
        body: "Limestone, moss, running water — and someone got here first."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "discover",
    number: "VI",
    title: "Discover Jungle Cave",
    /* The reveal — the second scrubbed set-piece, and the longest hold. */
    scrollVh: 200,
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
    scrollVh: 150,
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
        in: 0.06, out: 0.88,
        eyebrow: "Chapter VII",
        heading: "Engineered\ninto the mountain",
        body: "Machines recessed into raw stone. Brushed steel against wet rock. Nothing bolted on."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "products",
    number: "VIII",
    title: "Products",
    scrollVh: 155,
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
    /* The real menu. Jungle Cave is SELF-SERVE: you fill your own cup, hit the
       topping wall, and pay by weight. Only smoothies are made for you. */
    products: [
      { name: "Açaí Bowls",  kicker: "The signature",
        note: "100% organic Brazilian açaí, blended thick and served cold. The purple stuff the whole place is built around.",
        feature: true },
      { name: "Froyo Wall",  kicker: "Self-serve",
        note: "Rotating premium frozen yoghurt flavours you pour yourself. Tart, creamy, and dairy-free options in the mix." },
      { name: "Smoothies",   kicker: "Blended",
        note: "Fruit-packed smoothies and energy blends made to order, for when you'd rather drink it than spoon it." },
      { name: "Topping Wall", kicker: "The fun part",
        note: "Fresh seasonal fruit cut daily, granola, nuts, candy and sauces on tap. Restocked all day long." }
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
        in: 0.04, out: 0.26,
        eyebrow: "Chapter VIII · The menu",
        heading: "Fill your cup,\nyour way",
        body: "No set menu. No blender queue. You build it — we weigh it at the end."
      }
    ]
  },


  /* --------------------------------------------------------------------- */
  {
    id: "cup",
    number: "IX",
    title: "The Cup",
    /* The product turntable. Long, so a full revolution reads as one slow
       continuous rotation rather than a spin. */
    scrollVh: 190,
    bg: "#08040e",
    media: {
      /* THREE STAGES, built by scroll — the business model as a product shot:
         bare swirl, toppings in mid-air, finished cup. Scroll holds on each
         stage then dissolves to the next.

         These are the three supplied cup photographs. Drop them in
         assets/images/ under these names and the chapter is real art. */
      kind: "stages",
      stages: [
        "assets/images/cup-1-plain.png",     // just the açaí swirl
        "assets/images/cup-2-explode.png",   // toppings suspended mid-air
        "assets/images/cup-3-loaded.png"     // finished, loaded cup
      ],
      /* Fraction of each step spent dissolving; the rest holds. */
      mix: 0.42,
      /* The flavour switcher recolours the swirl live — one set of three
         photographs becomes every flavour, no reshoot. */
      tintable: true
    },
    swapHint: "Replace the three assets/images/cup-*.png with studio shots of the real cup",
    transition: { type: "droplet", band: 0.14 },
    brandPresence: 1,
    /* THE FLAVOUR SWITCHER
       
       Each flavour renders one of two ways, and the engine prefers the first:
       
       1. ITS OWN ARTWORK — add `stages: [...]` (three plates, same build as the
          base chapter) or `src: "..."` (one plate). Real photography of the
          real product always wins: it shows the actual colour, the actual
          toppings, the actual cup.
       
       2. A TINT of the base plates — `hue`/`sat`/`bri`, used only while a
          flavour has no artwork of its own. Cheap and instant, but a hue
          rotation shifts the whole frame, including whatever sits behind the
          cup, so it is a stand-in and not the destination.
       
       The five cup mockups already shot (vanilla, strawberry, mango,
       chocolate, banana) are exactly what slot 1 wants. Drop them in
       assets/images/ and uncomment the `src` lines below — no code change,
       no generation. */
    flavourSwitcher: [
      { id: "acai",       name: "Açaí",       swatch: "#5B1E99", hue: 0,    sat: 1,    bri: 1 },
      { id: "strawberry", name: "Strawberry", swatch: "#F0A8BE", hue: 62,   sat: 0.78, bri: 1.24
        /* , src: "assets/images/cup-strawberry.png" */ },
      { id: "mango",      name: "Mango",      swatch: "#F7CE45", hue: 128,  sat: 1.05, bri: 1.32
        /* , src: "assets/images/cup-mango.png" */ },
      { id: "chocolate",  name: "Chocolate",  swatch: "#8A5A3C", hue: 108,  sat: 0.55, bri: 0.94
        /* , src: "assets/images/cup-chocolate.png" */ },
      { id: "vanilla",    name: "Vanilla",    swatch: "#F3E9D2", hue: 96,   sat: 0.34, bri: 1.34
        /* , src: "assets/images/cup-vanilla.png" */ },
      { id: "banana",     name: "Banana",     swatch: "#F5E2B8", hue: 112,  sat: 0.46, bri: 1.3
        /* , src: "assets/images/cup-banana.png" */ }
    ],
    copy: [
      {
        in: 0.02, out: 0.22,
        eyebrow: "Step one",
        heading: "Choose\nyour flavour",
        body: "Fill your cup with as little or as much as you like."
      },
      {
        in: 0.40, out: 0.60,
        eyebrow: "Step two",
        heading: "Pile it on",
        body: "Fresh fruit, sauces on tap, crunchy bites. The whole topping wall."
      },
      {
        in: 0.78, out: 0.97,
        eyebrow: "Step three",
        heading: "Weigh it,\npay, enjoy",
        body: "One price per 100g. However you filled it."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "experience",
    number: "X",
    title: "The Jungle Cave Experience",
    scrollVh: 150,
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
        in: 0.06, out: 0.90,
        eyebrow: "Chapter X",
        heading: "Every cup\nis yours",
        body: "Greenery, purple neon, and a very long topping wall."
      }
    ]
  },

  /* --------------------------------------------------------------------- */
  {
    id: "reveal",
    number: "XI",
    title: "Final Reveal",
    scrollVh: 155,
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
        in: 0.06, out: 0.30,
        eyebrow: "Opening 2026",
        heading: "Onehunga,\nAuckland",
        body: "157A Onehunga Mall. We're building the cave now — follow along and be there for opening week."
      }
    ]
  }
];

# Jungle Cave

Two pages, one engine idea.

| page | what it is |
|---|---|
| `site/index.html` | **the site.** A short, ordinary page — hero, how it works, menu, flavour carousel, visit — with scroll-scrubbed *reels* of real Amazon footage between the sections. ~8 screens top to bottom. |
| `site/experience.html` | **the film.** The full eleven-chapter cinematic journey: Amazon → deep jungle → açaí → water → hidden cave → Jungle Cave → store → products → experience → final reveal. |

Both use the **scroll-cinematic** technique, not Three.js. Clips are exported to
numbered JPGs, preloaded, and the frame painted to a canvas is chosen by scroll
position — so scrolling forward and backward plays the footage.

## Run it

Media is not committed (large, binary, reproducible), so populate it first —
one command, either source:

```bash
# A. the real generated art — 10 stills + 3 clips, extracts the frame sequences
bash scripts/fetch-assets.sh

# B. or labelled stand-ins, if you just want to see it move (works offline)
bash scripts/make-placeholders.sh
```

Then:

```bash
cd site && python3 -m http.server 8130
# http://localhost:8130              the site
# http://localhost:8130/experience.html   the film
```

Or double-click `site/Launch Demo.command`.

> **Run `fetch-assets.sh` on your own machine.** The environment this was built
> in could not reach `d8j0ntlcm91z4.cloudfront.net` (Higgsfield's CDN) — blocked
> by its network egress policy — so the assets were generated and paid for but
> never downloaded. The script carries every URL and job ID.

Single-file, no-server bundles for sharing:

```bash
bash scripts/build-preview-short.sh   # the site → preview/jungle-cave-short.html
bash scripts/build-preview.sh         # the film → preview/jungle-cave-preview.html
```

## Layout

```
site/
  index.html                  THE SITE — short page, reels between sections
  experience.html             THE FILM — eleven chapters, spacers from the manifest
  css/jungle-cave.css         BRAND TOKENS at the top — edit these first
  js/sections.js              ← EDIT FOR THE SITE. Reels, flavours, brand slots.
  js/reels.js                 the site's small scrub engine
  js/carousel.js              the flavour carousel
  js/experience-chapters.js   ← EDIT FOR THE FILM. Chapter manifest + brand slots.
  js/jungle-cave.js           the film engine (scrub, transitions, loader)
  js/lenis.min.js             vendored, no CDN
  assets/
    images/                   chapter stills
    frames/<name>/            scroll-scrubbed frame sequences
    video/                    YOUR real footage goes here
    brand/                    YOUR logos go here (see its README)
    fonts/                    self-hosted, no CDN
    audio/  products/         reserved
scripts/
  fetch-assets.sh             pull the generated assets + build frames
  make-placeholders.sh        regenerate the stand-in art
  build-preview-short.sh      bundle the site into one file
  build-preview.sh            bundle the film into one file
```

## The site (`index.html`)

Three reels carry you between the sections — the açaí berry falling and
bursting behind the hero, an aerial over the canopy, and the way into the cave.
They're declared in `site/js/sections.js`:

```js
{ id: "into", vh: 140, media: { kind: "frames",
  dir: "assets/frames/ch01-aerial-canopy", count: 180 } }
```

`vh` is the pacing dial: a 140vh reel gives ~40vh of scroll to play through, so
raising it lets a shot linger and lowering it moves on faster. To swap footage,
point `dir` at any sequence in `assets/frames/` and set `count` to what
`extract-frames.sh` printed.

### The flavour carousel

`JC_FLAVOURS` in the same file. Each flavour renders a photograph when it has a
`src`, and a CSS stand-in cup in its `swatch` colour when it doesn't:

```js
{ name: "Mango", swatch: "#F7CE45", src: "assets/images/cup-mango.png" }
```

The cup mockups sit on white, which is why this section runs on a light panel
rather than the site's dark ground — dropped onto black each would show a white
box. No cutout needed this way.

## The film (`experience.html`)

Everything routes through `site/js/experience-chapters.js`. Each chapter
declares one of four interchangeable media backends:

| kind | what it does | use for |
|---|---|---|
| `frames` | scroll-scrubbed image sequence — the core technique | the big cinematic beats |
| `still` | one plate + an engine-driven camera move (push/rise/drift/orbit) | connective chapters |
| `stages` | N plates cross-dissolved as you scroll | builds, like the cup filling |
| `video` | **your footage**; `mode:"scrub"` maps scroll→currentTime, `mode:"play"` autoplays | real Jungle Cave material |

To replace a scene, drop the file in `assets/video/` and change that chapter's
`media` block:

```js
media: { kind: "video", src: "assets/video/store-reveal.mp4", mode: "scrub" }
```

Nothing else changes — transitions, copy windows and timing all still work.
Every chapter carries a `swapHint` naming the real footage that belongs there.

### Nature is the navigation

Chapters never cut. In the transition band at the end of each chapter, the
outgoing and incoming chapters are both rendered and composited through a
procedural natural transition, so each scene is physically removed by something
from the world:

`droplet` · `leaf` · `juice` (the açaí burst flooding the frame) · `water` ·
`mist` · `light` · `rock` · `vines`

All are canvas-composited and driven by scroll progress — no CSS crossfades.
Where real footage exists for a seam, a `footage` transition plays the actual
clip across it instead.

## Brand

`site/css/jungle-cave.css` opens with the brand tokens, sampled from the supplied
logo and cup artwork: the CAVE brush violet, its magenta neon halo, the
tropical-leaf greens, the black keyline. Correct them there and the whole site
re-skins.

The official logo files are **not** in the repo — the supplied export pack was a
PDF cover sheet plus a status spreadsheet, with no artwork attached. The brief
forbids redrawing or regenerating the marks, so nothing was invented: both pages
render a typographic fallback until you set the paths in `JC_BRAND`
(`site/js/sections.js` for the site, `site/js/experience-chapters.js` for the
film). The neon lockup arrives on solid black, so it takes
`{ src, blend: "screen" }` — screen drops the black and keeps the glow. See
`site/assets/brand/README.md`.

On the film, brand presence ramps up per chapter (`brandPresence` 0 → 1), so the
identity emerges as the visitor goes deeper rather than being painted over the
rainforest.

## Performance

Repaints only when the rendered state changes · cover-fit draw · devicePixelRatio
capped (2 desktop / 1.5 mobile) · one rAF loop · lerped scroll on top of Lenis ·
frame sequences loaded only as their reel/chapter approaches · mobile frame
striding · zero external requests.

`prefers-reduced-motion` collapses every chapter to a single viewport: the film
becomes a photo essay with all copy readable and nothing moving on its own.

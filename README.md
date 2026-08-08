# Jungle Cave — cinematic scroll site

A ten-chapter continuous cinematic journey: Amazon rainforest → deep jungle →
açaí → water → hidden cave → Jungle Cave → the store → products → the
experience → final reveal.

Built with the **scroll-cinematic** technique, not Three.js. Cinematic clips are
exported to ~180 numbered JPGs, preloaded, and the frame painted to a canvas is
chosen by scroll position — so scrolling forward and backward plays the film.

## Run it

Media is not committed (it's large, binary and reproducible), so populate it
first — one command, either source:

```bash
# A. the real generated art — 10 stills + 3 clips, extracts the frame sequences
bash scripts/fetch-assets.sh

# B. or labelled stand-ins, if you just want to see it move (works offline)
bash scripts/make-placeholders.sh
```

Then:

```bash
cd site && python3 -m http.server 8130
# open http://localhost:8130
```

Or double-click `site/Launch Demo.command`.

> **Run `fetch-assets.sh` on your own machine.** The environment this was built
> in could not reach `d8j0ntlcm91z4.cloudfront.net` (Higgsfield's CDN) — blocked
> by its network egress policy — so the assets were generated and paid for but
> never downloaded. The script carries every URL and job ID.

## Layout

```
site/
  index.html                  chapter spacers generated from the manifest
  css/jungle-cave.css         BRAND TOKENS at the top — edit these first
  js/chapters.js              ← THE FILE YOU EDIT. Manifest + brand slots.
  js/jungle-cave.js           the engine (canvas scrub, transitions, loader)
  js/lenis.min.js             vendored, no CDN
  assets/
    images/                   10 chapter stills
    frames/<chapter>/         scroll-scrubbed frame sequences
    video/                    YOUR real footage goes here
    brand/                    YOUR logos go here (see its README)
    fonts/                    self-hosted, no CDN
    audio/  products/         reserved
scripts/
  fetch-assets.sh             pull the generated assets + build frames
  make-placeholders.sh        regenerate the stand-in art
```

## Swapping generated art for your real footage

Everything routes through `site/js/chapters.js`. Each chapter declares one of
three interchangeable media backends:

| kind | what it does | use for |
|---|---|---|
| `frames` | scroll-scrubbed image sequence — the core technique | the big cinematic beats |
| `still` | one plate + an engine-driven camera move (push/rise/drift/orbit) | connective chapters |
| `video` | **your footage**; `mode:"scrub"` maps scroll→currentTime, `mode:"play"` autoplays | real Jungle Cave material |

To replace a scene, drop the file in `assets/video/` and change that chapter's
`media` block:

```js
media: { kind: "video", src: "assets/video/store-reveal.mp4", mode: "scrub" }
```

Nothing else changes — transitions, copy windows and timing all still work.
Every chapter carries a `swapHint` naming the real footage that belongs there.

## Nature is the navigation

Chapters never cut. In the transition band at the end of each chapter, the
outgoing and incoming chapters are both rendered and composited through a
procedural natural transition, so each scene is physically removed by something
from the world:

`droplet` · `leaf` · `juice` (the açaí burst flooding the frame) · `water` ·
`mist` · `light` · `rock` · `vines`

All are canvas-composited and driven by scroll progress — no CSS crossfades.

## Brand

`site/css/jungle-cave.css` opens with the brand tokens, sampled from the supplied
logo and cup artwork: the CAVE brush violet `#6D28D9`, its magenta neon halo
`#E879F9`, the tropical-leaf greens, the black keyline. Correct them there and
the whole site re-skins.

The official logo files are **not** in the repo — the supplied export pack was a
PDF cover sheet plus a status spreadsheet, with no artwork attached. The brief
forbids redrawing or regenerating the marks, so nothing was invented: the site
renders a typographic fallback until you set the paths in `JC_BRAND`
(`site/js/chapters.js`). See `site/assets/brand/README.md`.

Brand presence ramps up per chapter (`brandPresence` 0 → 1), so the identity
emerges as the visitor goes deeper rather than being painted over the rainforest.

## Performance

Repaints only when the rendered state changes · cover-fit draw · devicePixelRatio
capped (2 desktop / 1.5 mobile) · one rAF loop · lerped scroll on top of Lenis ·
frame sequences preloaded only as their chapter approaches · mobile frame
striding (180 → 60 frames) · zero external requests.

`prefers-reduced-motion` collapses every chapter to a single viewport: the film
becomes a photo essay with all copy readable and nothing moving on its own.

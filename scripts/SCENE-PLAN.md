# Scene generation plan — "3D and explosive with colour"

Every remaining scene, with the exact prompts to fire. Written so generation is
one action once credits are available, not a fresh round of decisions.

## Direction

The note was: make every scene 3D and explosive with colour. Concretely that
means three things baked into every prompt below:

**Dimensional, not flat.** Every clip is built on a camera move that reveals
depth — dolly through, orbit around, dive down, rise up — with strong
foreground/midground/background separation, parallax, and volumetric light.
Depth is what reads as "3D" in a scroll-scrub; a static subject with a moving
background does not.

**Colour as an event.** Saturation is pushed hard, but the punch comes from
things that *happen*: fruit bursting, juice flooding, neon firing on, mist
catching a beam. A uniformly neon frame has nowhere to go.

**One deliberate exception.** Chapter I stays closer to natural rainforest
colour. The brief's own progression is natural → deep jungle → dark rock →
brand accents → full identity, and if the opening is already saturated the
Jungle Cave reveal has nothing to build to. Everything from Chapter V inward
escalates hard. Say the word and I'll push the opening too.

## Cost

| | 720p | 1080p |
|---|---|---|
| Keyframe (nano_banana_pro) | 2 | 2 |
| Clip (seedance_2_0, 6s) | 27 | 54 |
| **Per scene** | **29** | **56** |

- **6 scenes still missing art** (V, VII, VIII, IX, X, XI) → **174** / 336
- **+4 regenerated** (I–IV, currently real footage or earlier renders) → **290** / 560

Chapter VI needs **nothing**: that clip already rendered and was paid for —
job `85dc5f54-7627-4129-8966-74fc88b35b96`. Upload it rather than spending 27
credits again.

Recommended: 720p. The frames are downscaled to 1600px wide anyway, and at
6s a 1080p render buys detail the scrub throws away.

---

## The shots

Each scene is a keyframe (`nano_banana_pro`, 16:9) then a clip
(`seedance_2_0`, `720p`, `16:9`, `duration: 6`, `medias:[{role:"start_image",
value:<keyframe job id>}]`, `declined_preset_id:
"24bae836-2c4a-48e0-89b6-49fcc0b21612"`).

Every prompt ends with the no-text constraint — without it the models put
invented signage and fake logos in the frame, which the brand rules forbid.

### V · The Hidden Cave

**Keyframe.** Colossal cave mouth erupting out of dense Amazon rainforest, wet
black limestone streaked with electric emerald moss and violet-flowering vines,
water sheeting down the rock face and catching light, heavy mist pooling at the
threshold, a hard shaft of god-ray striking the entrance, deep inside a single
violet glow. Hyper-saturated jungle greens against near-black rock. Extreme
depth, foreground leaves in silhouette, monumental scale. Photorealistic,
ultra sharp, 8k, cinematic grade. No text, lettering, signage, logos, people.

**Motion.** Continuous forward camera flight toward the cave mouth, no cuts.
Foreground leaves sweep past the lens with strong parallax, mist parts around
the camera, the rock face grows until it fills frame, and the violet glow deep
inside intensifies as the camera enters the dark. Smooth accelerating dolly,
volumetric light shafts sweeping across the lens. No cuts, no text.

### VII · The Store (rock-integrated machines)

**Keyframe.** Interior of a premium self-serve açaí and frozen yoghurt bar
engineered into a natural cave. Stainless soft-serve machines recessed deep
into massive raw stone so only their polished fronts and dispensing nozzles
show, rock wrapping tight around each one. A long topping wall of fresh cut
tropical fruit glowing under violet neon. Blenders in carved stone alcoves,
ingredient wells set flush into a counter that grows out of the cave floor.
Violet neon rimming every edge, warm hidden light washing the stone, brushed
steel against ancient wet rock, tropical planting cascading from ledges.
Nothing placed on top; everything carved in. Photorealistic architectural
photography, hyper-saturated, ultra sharp, 8k. No text, lettering, signage,
logos, menu boards, people.

**Motion.** Continuous slow lateral dolly along the topping wall, no cuts.
Camera glides past the recessed machines with strong parallax between
foreground fruit, midground steel and the rock behind. Violet neon flares as it
passes each fixture, steam rising off the fruit, reflections tracking across
polished stone. Smooth continuous move, no cuts, no text.

### VIII · Products

**Keyframe.** Explosive product hero on a polished black stone counter inside a
cave. A deep purple açaí bowl at centre, mid-air fruit suspended around it —
mango, strawberry, banana, blueberry, passionfruit — caught in the instant of a
burst, juice ribbons and droplets frozen mid-flight, cold mist rolling off the
bowl. Violet neon rim light behind, warm key from the left. Hyper-saturated,
almost hyperreal colour against near-black. Photorealistic premium food
advertising, macro detail, ultra sharp, 8k. No text, lettering, logos, branding
on cups.

**Motion.** Continuous slow orbit around the bowl, no cuts. Suspended fruit
rotates with the camera in deep parallax, juice ribbons stretch and fall in slow
motion, droplets drift past the lens, mist rolls over the stone. The purple
deepens and the neon rim intensifies through the move. No cuts, no text.

### IX · The Cup (turntable)

Keyframe already generated — job `2d160410-52ea-4cbb-9a03-03fa3178845f`,
downloadable via `scripts/fetch-assets.sh`. Clip only: **27 credits**.

**Motion.** Smooth seamless full 360-degree rotation, exactly one complete
revolution, the cup stays perfectly centred and the same size throughout. Slow
constant speed, no easing, first and last frame identical so the loop is
invisible. Violet neon rim light travels around the cup as it turns,
condensation catching the light, cold mist drifting low across the stone.
Background stays dark and out of focus. No cuts, no text.

> The turntable must loop cleanly — scrubbing backward past frame 1 is
> instant and any drift shows. `count` in the manifest must match what
> `extract-frames.sh` prints.

### X · The Experience

**Keyframe.** Seating area of a premium café built inside an enormous cave.
Live-edge timber tables growing out of sculpted stone, lush tropical planting
spilling from ledges, a shallow water channel cutting through the floor and
catching violet neon, a hard shaft of daylight falling through a fissure far
above and striking the water. Warm light in the rock crevices against cool
violet in the planting. Deep, layered, saturated. Photorealistic wide-lens
interior photography, ultra sharp, 8k. No text, lettering, signage, logos,
people.

**Motion.** Continuous rising crane move through the seating area, no cuts.
Camera lifts and pushes forward, foreground planting sweeping past with heavy
parallax, the daylight shaft sweeping across frame, reflections rippling in the
water channel, neon deepening in the planting as the camera rises. No cuts, no
text.

### XI · Final Reveal

**Keyframe.** From deep inside the cave looking out through a vast opening,
golden late sun flooding in from the rainforest beyond, hanging vines and
tropical foliage silhouetted against the light. Foreground: a large flat slab
of polished dark cave rock catching a clean shaft of that light, its surface
completely smooth, blank and unmarked. Violet neon glowing from the interior
behind the camera, meeting the gold from outside. Mist in the beam, a still
reflecting pool. Photorealistic, ultra sharp, 8k, cinematic. The slab must be
completely blank. No text, lettering, carving, signage, logos, people.

**Motion.** Continuous slow pull-back from the cave opening, no cuts. The
silhouetted foliage widens into frame, the golden shaft sweeps across the blank
stone slab, mist drifts through the beam, violet neon from behind the camera
creeps across the rock as it recedes. The slab stays clean and centred, framed
for the logo to land on. No cuts, no text.

> The slab is deliberately empty — the official logo composites over it in the
> browser (`JC_BRAND.circleNeon`). Never generate the mark into the plate.

---

## Per-flavour cup art

The switcher can render each flavour from its own artwork instead of hue-shifting
the base. Two ways to get there, cheapest first.

**1. Use the mockups that already exist — 0 credits.** Vanilla, strawberry,
mango, chocolate and banana cups have already been shot. Drop them in
`site/assets/images/` and uncomment the `src` line on each flavour in
`experience-chapters.js`. No generation, no code change, and they show the real cup with
the real branding — which no generated image can legitimately do, since the logo
must never be recreated.

```
site/assets/images/cup-strawberry.png
site/assets/images/cup-mango.png
site/assets/images/cup-chocolate.png
site/assets/images/cup-vanilla.png
site/assets/images/cup-banana.png
```

**2. Generate dimensional plates — 2 credits each, 12 for all six.** Only worth
it if you want the studio look the açaí cup has (dark stone, violet rim light,
cold mist) rather than the white-background mockups. One prompt, swapped per
flavour:

> Premium product photograph of a plain white paper frozen-yogurt cup,
> completely blank and unbranded, filled with a thick swirl of **{FLAVOUR}**
> frozen yoghurt — *vanilla, cream-white · strawberry, soft pink · mango, deep
> golden yellow · chocolate, rich cocoa brown · banana, pale butter yellow ·
> açaí, deep purple-black*. Cup centred on polished dark wet stone inside a
> cave, warm key light from the upper left, violet rim light from behind, cold
> mist drifting low, condensation beading on the cup, matching fresh fruit
> scattered at shallow focus in the dark background. Deep black background
> falling off so the cup floats. Macro lens, centred, generous space around the
> cup. Photorealistic premium food advertising, ultra sharp, 8k. The cup must be
> completely plain white with absolutely no text, lettering, logo, branding or
> graphics of any kind.

Keep the framing identical across all six — same distance, same eye level, same
lighting — or switching flavours will jump instead of cut cleanly.

**On "3D":** `generate_3d` turns an image into a GLB mesh, which is a different
thing — a real-time model needing Three.js and a loader, and a departure from
the frame-scrub technique the whole site is built on. The dimensional look here
comes from lighting and a turntable, not from geometry. Say the word if you
actually want a live 3D model on the page and I will scope it properly.

---

## Optional regenerations (I–IV)

Chapters I–IV currently run real footage you supplied, which is the strongest
material on the site. Regenerating them would trade authenticity for
saturation. My recommendation: leave them. If you want them pushed, the cheaper
move is a grade pass in ffmpeg over the existing frames — free, reversible —
before spending 116 credits.

```bash
ffmpeg -i frame_%04d.jpg -vf "eq=saturation=1.35:contrast=1.12" out_%04d.jpg
```

---

## Firing order

1. Upload `85dc5f54…mp4` → Chapter VI, free
2. `IX` cup turntable — 27 — unlocks the flavour switcher on real art
3. `VII` store machines — 29 — the brief's most-emphasised shot
4. `VI`/`VIII`/`V`/`X`/`XI` — 29 each

---
name: generate
description: Generate images and videos via AI model APIs, always routing to the cheapest capable model and filing every output flat into the generations folder with a sidecar log. Use when the user says /generate, generate image, generate video, create image, make me a picture, thumbnail, poster, mockup, animate, make a clip, or asks for a still or video to be produced.
---

# /generate

One command that makes images and videos, routes every request to the cheapest
capable model, and files every output in a single flat folder with a JSON log
beside it.

Four steps, every time: **Route → Prep refs → Generate → Log.**

## Models

| Task | Default model | Recipe |
|---|---|---|
| Image (default) | Nano Banana 2 Lite | `models/nano-banana-2.md` |
| Image (quality) | Nano Banana 2 | `models/nano-banana-2.md` |
| Image (text in frame) | GPT Image 2 | `models/gpt-image-2.md` |
| Video (default) | Kling 3.0 | `models/kling-3.0.md` |
| Video (hero shot) | Veo 3.1 | `models/veo-3.1.md` |
| Video (from reference images) | Seedance 2.0 Fast | `models/seedance-2.0-fast.md` |

**Read the recipe file before every generation.** It carries the exact model id,
endpoint, auth shape, request body, and whether the call is sync or async.
Do not generate from memory — model ids change when providers ship new versions.

Picking the lane:

- Anything with **readable text** in the frame (signs, posters, menus, packaging,
  UI mockups) → GPT Image 2. Every other image starts on Nano Banana 2 Lite.
- Video defaults to Kling 3.0. Reach for Veo 3.1 only when Kling's motion isn't
  good enough for a hero shot, and Seedance 2.0 Fast when the job is
  "animate these reference images" rather than a text prompt.

## Provider routing

1. Default to the **lowest cost** provider that runs the model well
   (check Kie AI, fal.ai, WaveSpeed AI, Google AI Studio).
2. If the cheapest route lacks the model, fails auth, or errors, fall back to
   the next provider. Order: cheapest → fal.ai → WaveSpeed AI.
3. **Never hide a provider swap.** Say which route ran and why.

Keys live in `.env` at the workspace root. Read them from there — never paste a
key into code, a command line that gets logged, or a file that is committed.

| Provider | Key in `.env` | Auth shape |
|---|---|---|
| Kie AI | `KIE_API_KEY` | Header: `Authorization: Bearer {key}` |
| fal.ai | `FAL_KEY` | Header: `Authorization: Key {key}` |
| WaveSpeed AI | `WAVESPEED_API_KEY` | Header: `Authorization: Bearer {key}` |
| Google AI Studio | `GOOGLE_API_KEY` | Query string: `?key={key}` |

If a needed key is missing from `.env`, stop and ask for it. Do not silently
fall back to a provider the user hasn't set up.

## Output

- Save every file **FLAT** into `/home/user/My-First-WEB-project/generations`.
- **No subfolders.** The one exception is `generations/refs/`, which holds
  reference images and is an input folder, not an output folder.
- Naming: `{project}_{description}_{timestamp}.{ext}` — lowercase, underscores,
  Unix seconds for the timestamp. Example:
  `junglecave_cup_hero_1775001600.jpg`
- Result URLs from providers often expire in hours. Download immediately, then
  write the log. Never hand back a link as the deliverable.

## Rules

- **Quote the cost and wait for an explicit go before any paid video run.**
  State model, duration, resolution, and expected dollars. Quoting is not
  approval. One approval covers one run — a re-roll needs a new go.
- **Draft on the cheap image model first.** Only rerun the same prompt on a
  quality model once the user picks a favourite draft.
- **Never describe a logo or a face in text.** Pass the real image file as a
  reference from `generations/refs/`. If it is missing, stop and ask for it —
  a described logo comes back wrong every time.
- **Run multiple generations one at a time** to avoid rate limits.
- **After every save, write the sidecar log** (see below).

## Logging

After every save, write a JSON file next to the media: same basename,
`.json` extension. Same name + `.json` is the whole contract — that is what
lets any future tool, or a plain folder search, recover how a file was made.

`junglecave_cup_hero_1775001600.json` sits beside
`junglecave_cup_hero_1775001600.jpg`:

```json
{
  "model": "gemini-3.1-flash-lite-image",
  "provider": "google-ai-studio",
  "prompt": "the full text prompt that was sent to the API",
  "refs": ["refs/logo.png", "refs/headshot.jpg"],
  "params": { "aspect": "16:9", "size": "2K" },
  "cost_usd": 0.034,
  "created": "2026-08-08T22:59:37Z"
}
```

`model`, `prompt`, and `created` are required. Everything else is written when
it applies.

## Cost ballparks

| Job | Ballpark | Note |
|---|---|---|
| Draft image, cheap model | $0.01 – $0.03 | The default. Iterate freely here. |
| Quality image, top model | $0.05 – $0.15 | Finals only, after a draft is picked. |
| Video, per second | $0.20 – $0.35 | A 10s clip is $2 – $3.50. This is why the gate exists. |

Prices move. Treat these as ballparks and check the provider's pricing page
before relying on them for a quote.

## Adding a model

Copy `models/_template.md`, fill it from the provider's API docs for that model,
and add a row to the Models table above. Ten minutes, once. Nothing else in the
skill changes.

## When a call fails

- `model not found` → the provider shipped a new version. Open that provider's
  model page, copy the id fresh, update the recipe file. This is the only
  routine maintenance this system needs.
- A first attempt that appears to hang → almost always a sync/async mixup.
  Check the recipe's Method field before debugging anything else.
- Auth 401/403 → check the auth *shape* for that provider in the table above.
  `Bearer` vs `Key` vs query string is the single thing that trips people up.

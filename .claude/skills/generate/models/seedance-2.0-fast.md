# Seedance 2.0 Fast

**Reference to video.** Feed it up to 9 images and it animates them. The right
call when the job is "make these things move" rather than a text prompt —
product shots, a character kept consistent across a cut, a logo in motion.

| Field | Value |
|---|---|
| Model ID | `bytedance/seedance-2.0/fast/reference-to-video` |
| Provider | fal.ai |
| Method | **Sync** — the finished video comes back in one call |
| Type | Video |
| API key | `.env` → `FAL_KEY` |
| Docs | https://fal.ai/models/bytedance/seedance-2.0/fast/reference-to-video |
| Cost | $0.24 per second at 720p — a 5 second clip is about $1.21 |

**Cost gate applies.** Quote model, duration, resolution and expected dollars,
then wait for an explicit go before the call. This one is sync, so there is no
pause between submitting and paying.

## Endpoint

fal.ai — header auth, the word **Key**:

```
POST https://fal.run/bytedance/seedance-2.0/fast/reference-to-video

Authorization: Key {FAL_KEY}
Content-Type: application/json
```

## Request format

```json
{
  "prompt": "what the referenced subjects do, and how the camera moves",
  "reference_image_urls": [
    "https://.../ref-1.png",
    "https://.../ref-2.png"
  ],
  "resolution": "720p",
  "duration": 5,
  "aspect_ratio": "16:9"
}
```

Up to **9** reference images. They must be **URLs** — upload the real files from
`generations/refs/` first (fal's upload endpoint or Kie AI's file upload returns
a public URL). This is the model that most rewards real refs over descriptions.

## Response handling

Sync — the call blocks until the clip is done, then returns:

```
video.url
```

Download it immediately into the generations folder, then write the sidecar log.

## Notes

- Sync means a long HTTP wait. Set a generous client timeout; a slow response is
  the model working, not a failure. Do not fire a second call while one is open —
  that is a second paid run.
- Cost is per second and linear: 5s ≈ $1.21, 10s ≈ $2.40 at 720p.
- Name each reference in the prompt by what it is ("the cup from the first
  reference") so the model knows which subject does what.
- The `/fast` variant trades some fidelity for speed and price. Drop `/fast`
  from the id for the quality tier — and re-quote, because the price changes.

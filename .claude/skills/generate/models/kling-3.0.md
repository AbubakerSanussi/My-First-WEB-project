# Kling 3.0

**The default video model.** Good motion, fair price, sensible for almost every
clip. Start here and only move to Veo 3.1 when a hero shot needs more.

| Field | Value |
|---|---|
| Model ID | `kling-3.0/video` |
| Provider | Kie AI |
| Method | **Async** — submit a task, then poll |
| Type | Video |
| API key | `.env` → `KIE_API_KEY` |
| Docs | https://docs.kie.ai |
| Cost | ~$0.20–$0.35 per second · `std` = 720p, `pro` = 1080p · 3 to 15 seconds |

**Cost gate applies.** Quote model, duration, resolution and expected dollars,
then wait for an explicit go before submitting. One approval covers one run.

## Endpoint

Kie AI — header auth, the word **Bearer**:

```
POST https://api.kie.ai/api/v1/jobs/createTask
GET  https://api.kie.ai/api/v1/jobs/recordInfo?taskId={taskId}

Authorization: Bearer {KIE_API_KEY}
Content-Type: application/json
```

## Request format

```json
{
  "model": "kling-3.0/video",
  "input": {
    "prompt": "the full shot description, including camera move",
    "duration": 5,
    "mode": "std",
    "aspect_ratio": "16:9",
    "image_url": "https://.../start-frame.jpg"
  }
}
```

`image_url` is optional — include it for image-to-video, drop it for
text-to-video. Local start frames must be uploaded to a public URL first
(Kie AI's file upload does this).

## Response handling

Async, five steps:

1. `POST createTask` → the reply contains `data.taskId`
2. Poll `recordInfo?taskId=…` every **10 to 15 seconds**, patiently
3. `data.state` reads `success` → the reply now carries the result URL
   (`data.resultJson` → `resultUrls[0]`)
4. **Download immediately** — result URLs expire in hours
5. Save flat into the generations folder, then write the sidecar log

A `fail` state carries `data.failMsg`. Report it; do not silently re-submit,
because a re-submit is a second paid run.

## Notes

- Duration is 3–15s. Long clips are linear in cost — a 10s `pro` clip is real
  money, so quote it before submitting.
- `std` (720p) is the default; only use `pro` (1080p) for finals.
- Motion prompts beat noun prompts: name the camera move ("slow push in",
  "handheld drift left") and the subject action separately.
- If the first attempt appears to hang, check you are polling — treating this
  model as sync is the single most common mistake.

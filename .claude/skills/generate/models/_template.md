# Model Name

One line on what this model is best at and when to pick it.

| Field | Value |
|---|---|
| Model ID | the-exact-model-id |
| Provider | Kie AI / fal.ai / WaveSpeed AI / Google AI Studio |
| Method | Sync (instant reply) or Async (submit, then poll) |
| Type | Image or Video |
| API key | `.env` → KEY_NAME |
| Docs | link to the provider's page for this model |
| Cost | rough price per image / per second |

## Endpoint

```
POST https://...
```

## Request format

The exact JSON body from the docs, with prompt, aspect ratio, resolution and
reference image fields.

## Response handling

Where the image/video lives in the reply: a base64 field, or a URL to download.
For async: the status endpoint and the field that says "done".

## Notes

Gotchas: rate limits, max sizes, content rules, upload quirks.

---

## The async pattern (most video models)

1. `POST` the job → the reply contains a task id
2. Poll the status URL → every 5 to 10 seconds, patiently
3. Status says complete → the reply now contains a file URL
4. Download immediately → result URLs often expire in hours
5. Save into the generations folder, then write the sidecar log

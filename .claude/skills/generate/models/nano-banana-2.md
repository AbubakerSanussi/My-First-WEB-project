# Nano Banana 2

Everyday images. Cheap, fast, and unusually strong at holding a **reference
image** — the default for anything that isn't text-in-frame. Run the Lite id for
drafts, the full id for the final once a draft is picked.

| Field | Value |
|---|---|
| Model ID | `gemini-3.1-flash-lite-image` (draft) · `gemini-3.1-flash-image-preview` (quality) |
| Provider | Google AI Studio · also on fal.ai |
| Method | **Sync** — the finished image comes back in one call |
| Type | Image |
| API key | `.env` → `GOOGLE_API_KEY` (Google route) or `FAL_KEY` (fal route) |
| Docs | https://ai.google.dev/gemini-api/docs/image-generation |
| Cost | ~$0.034 per 1K image |

## Endpoint

Google AI Studio — key goes in the **URL**:

```
POST https://generativelanguage.googleapis.com/v1beta/models/{model-id}:generateContent?key={GOOGLE_API_KEY}
```

## Request format

```json
{
  "contents": [{
    "parts": [
      { "text": "the full prompt" },
      { "inline_data": { "mime_type": "image/png", "data": "<base64 of refs/logo.png>" } }
    ]
  }],
  "generationConfig": {
    "responseModalities": ["IMAGE"],
    "imageConfig": { "aspectRatio": "16:9" }
  }
}
```

Reference images ride in the same `parts` array as extra `inline_data` blocks —
one per reference, base64 encoded, read straight off disk from
`generations/refs/`. Never swap a reference for a text description of it.

## Response handling

Sync. The image comes back base64 in the response body:

```
candidates[0].content.parts[] → the part carrying inlineData.data
```

Base64-decode that into the generations folder. There is no URL to download and
nothing to poll.

## Notes

- `aspectRatio` accepts the usual `1:1`, `16:9`, `9:16`, `4:3`, `3:4`.
- Prompt in plain descriptive sentences; this model handles long prompts well.
- Weakest at **readable text inside the image** — that job goes to GPT Image 2.
- On the fal.ai route the auth shape is a header (`Authorization: Key {FAL_KEY}`)
  and the response is a URL rather than base64. Use fal as the fallback when the
  Google route errors or the key is missing.
- Model ids move. On `model not found`, open the docs link and copy the id fresh.

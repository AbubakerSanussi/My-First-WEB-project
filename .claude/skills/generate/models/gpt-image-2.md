# GPT Image 2

**Text inside images.** Signs, posters, menus, packaging, UI mockups, anything
where letterforms have to be readable. Reach for it the first time a job needs
words in the frame — otherwise Nano Banana 2 is cheaper.

| Field | Value |
|---|---|
| Model ID | `openai/gpt-image-2` · edit endpoint adds `/edit` |
| Provider | fal.ai |
| Method | **Sync** — the finished image comes back in one call |
| Type | Image |
| API key | `.env` → `FAL_KEY` |
| Docs | https://fal.ai/models/openai/gpt-image-2 |
| Cost | ~$0.05 per image at `medium` quality |

## Endpoint

fal.ai — header auth, the word **Key**:

```
POST https://fal.run/openai/gpt-image-2
POST https://fal.run/openai/gpt-image-2/edit      (image-to-image / inpaint)

Authorization: Key {FAL_KEY}
Content-Type: application/json
```

## Request format

```json
{
  "prompt": "the full prompt, including the exact words to render in quotes",
  "image_size": "landscape_16_9",
  "quality": "medium",
  "num_images": 1
}
```

The `/edit` endpoint takes the same body plus the source images:

```json
{
  "prompt": "...",
  "image_urls": ["https://.../ref.png"],
  "quality": "medium"
}
```

References must be **URLs**, not local paths. Upload local files from
`generations/refs/` first — fal's upload endpoint, or Kie AI's file upload, both
hand back a public URL.

## Response handling

Sync. The reply carries a downloadable URL:

```
images[0].url
```

Download it immediately into the generations folder — fal result URLs expire.

## Notes

- Put the literal text to render **in quotes inside the prompt**. That is what
  makes this model worth the extra cost over Nano Banana.
- `quality` is `low` / `medium` / `high`; `medium` is the working default.
  `high` roughly triples the cost, so keep it for finals.
- `image_size` accepts presets (`square_hd`, `portrait_16_9`, `landscape_16_9`)
  or an explicit `{ "width": …, "height": … }`.
- Content filters are stricter here than on the other image models. A refusal
  comes back as an error, not an empty image — report it, don't silently retry
  on another provider.

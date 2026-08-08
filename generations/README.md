# generations/

Every image and video the `/generate` skill makes lands **here, flat**. No
subfolders — sorting feels tidy but breaks every tool that reads the library,
and nobody remembers the scheme three weeks later.

`refs/` is the one exception. It is an *input* folder: the real logo files,
headshots and style shots that get passed into API calls. Never describe a logo
in words when the file is sitting right here.

## Naming

```
{project}_{description}_{timestamp}.{ext}
junglecave_cup_hero_1775001600.jpg
```

## The sidecar log

Every media file has a JSON file beside it with the same basename. That is the
whole contract — same name plus `.json`. It is what lets a plain folder search
recover exactly how any file was made:

```json
{
  "model": "gemini-3.1-flash-lite-image",
  "provider": "google-ai-studio",
  "prompt": "the full text prompt that was sent to the API",
  "refs": ["refs/logo.png"],
  "params": { "aspect": "16:9", "size": "2K" },
  "created": "2026-08-08T22:59:37Z"
}
```

## Seeing it

Open `../gallery.html` in a browser and point it at this folder. Newest first,
videos preview on hover, click a tile for the full size and its prompt.

## Git

Generated media is **not** committed — it is large, binary and reproducible.
`.gitignore` covers this folder. The one committed pair,
`example_amazon_parrot_wall_1786229977.mp4` and its `.json`, is a worked example
so the gallery has something to show on a fresh clone.

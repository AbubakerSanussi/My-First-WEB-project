# My-First-WEB-project

Two things live here:

- **`site/`** — the Jungle Cave cinematic scroll site. See `README.md`; the file
  you edit is `site/js/chapters.js`.
- **`.claude/skills/generate/`** — the `/generate` skill: one command that makes
  images and videos, routes to the cheapest capable model, and files everything
  in one place.

## Media generation

Anything the `/generate` skill makes is saved **flat into
`/home/user/My-First-WEB-project/generations`** — no subfolders — so it turns up
in `gallery.html` automatically. Reference images (logos, faces, style shots)
live in `generations/refs/` and are passed into API calls as real files, never
described in words.

Every saved file gets a sidecar log beside it: same basename, `.json` extension,
carrying the prompt, model and settings that made it.

API keys come from `.env` at the workspace root (see `.env.example`). Never
paste a key into code or a committed file.

Before any paid video run, quote the model, duration, resolution and expected
dollars, then wait for an explicit go. One approval covers one run.

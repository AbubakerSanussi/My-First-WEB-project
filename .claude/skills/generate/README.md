# /generate

Built from the RoboNuggets **Build your own /generate skill** guide
(`skool.com/robonuggets`). One command that makes images and videos, routes
every request to the cheapest capable model, and files every output in a single
flat folder with a JSON log beside it.

## What's here

```
.claude/skills/generate/
├── SKILL.md                      the brain: routing table + rules
└── models/
    ├── _template.md              copy this to add a model
    ├── nano-banana-2.md          cheap default image model    (sync)
    ├── gpt-image-2.md            text inside images           (sync)
    ├── kling-3.0.md              default video model          (async)
    ├── veo-3.1.md                hero video from a start frame(async)
    └── seedance-2.0-fast.md      animate reference images     (sync)
```

And at the workspace root:

```
generations/          every output lands here, flat
generations/refs/     logos, faces, style references you reuse
gallery.html          the wall — open it in a browser
.env.example          copy to .env, fill in your keys
```

## Setup

1. `cp .env.example .env` and fill in keys from the provider dashboards.
   `.env` is gitignored.
2. That's it. Type `/generate` and ask for something.

The guide recommends starting with **two** models — Nano Banana 2 Lite for
images and Kling 3.0 for video. Those two cover the large majority of requests,
are the cheapest in their lane, and teach both patterns (one sync, one async).
All five recipes are written here, but the routing table in `SKILL.md` defaults
to those two; the rest are opt-in for a specific job.

## The pipeline

**Route** → pick the model and the cheapest provider, read its recipe file ·
**Prep refs** → load real reference files from `generations/refs/` ·
**Generate** → call the API per the recipe, poll if async, save flat ·
**Log** → write the sidecar JSON beside the file.

## The guardrails, and why

| Rule | Why |
|---|---|
| Quote before video | Video is the expensive lane — a 10s clip is $2–$3.50. Quoting is not approval; one approval covers one run. |
| Draft cheap, finish pretty | Iterate on the $0.01 model. Only rerun on a quality model once a favourite is picked. |
| Real refs, never described | A logo described in words comes back wrong every time: wrong shape, wrong colours, invented details. |
| One flat folder | Sorting into subfolders feels tidy but breaks every tool that reads the library. |
| Sidecar log | Three weeks from now, "what prompt made THIS?" has an answer. |

## Maintenance

Model ids change when providers ship new versions. If a call returns
`model not found`, open that provider's model page, copy the id fresh, and
update the recipe file. That is the only routine maintenance this system needs.

Adding a model is copying `models/_template.md`, filling it from the provider's
API docs, and adding a row to the table in `SKILL.md`. Ten minutes, once.

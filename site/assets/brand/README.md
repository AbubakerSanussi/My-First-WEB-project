# Brand assets — drop your official files here

The site loads these by exact filename. Each `<img>` is `hidden` until it loads
successfully, and a typographic fallback shows in its place, so **the site never
displays a broken or invented logo**. Add the real file and it appears; nothing
else needs changing.

| File | Used where | Notes |
|---|---|---|
| `logo-primary.png` | Loader, nav | Primary horizontal lockup. Transparent PNG. ~1200px wide. |
| `logo-circle.png` | Reserved | Circular mark. Transparent PNG, square. |
| `logo-circle-neon.png` | Chapter X logo moment | Neon circular mark. Transparent PNG, square, ~800px. |
| `favicon.png` | Browser tab | 512×512 PNG. |
| `og-image.jpg` | Social sharing | 1200×630 JPG. |

## Why these are not here already

The export pack you supplied came through as two files — `Jungle_Cave_Logo.pdf`
and `Export_Manifest.xlsx`. The PDF is a 1.7 KB ReportLab **cover sheet**; its
entire text content is:

> Jungle Cave Logo Export Pack
> PNG and JPG included. True SVG/AI/EPS vectors require manual redraw from
> source artwork and are not included.

It contains **zero embedded images** (`/Subtype /Image` count: 0). The XLSX is a
status table (PNG ✓, JPG ✓, PDF ✓, SVG/AI/EPS ✗). Neither file carries the
actual artwork — the PNG/JPG the manifest refers to were not attached.

The brief was explicit that the canonical logos must be used exactly and never
redrawn, regenerated or altered, so nothing here was invented. Drop the real
PNGs in and the placeholders disappear.

## What *was* taken from the artwork

The palette in `site/css/jungle-cave.css` was sampled from the logo and cup
mockups shown in conversation — the violet of the CAVE brush wordmark, its
magenta neon halo, the tropical-leaf greens inside JUNGLE, and the black
keyline. If your guidelines specify exact hex values, correct them in that one
`:root` block and the whole site re-skins.

A vector rebuild would be the right long-term fix (the manifest flags SVG/AI/EPS
as needing a redraw) — the neon halo and leaf-filled letterforms will soften if
the PNG is ever scaled up past its native size on large displays.

# Brand assets — drop your official files here

The site loads these by exact filename. Each `<img>` is `hidden` until it loads
successfully, and a typographic fallback shows in its place, so **the site never
displays a broken or invented logo**. Add the real file and it appears; nothing
else needs changing.

| File | Used where | Notes |
|---|---|---|
| `logo-primary.png` | Loader, nav | Primary horizontal lockup. |
| `logo-neon.png` | Chapter X logo moment | The neon lockup. |
| `logo-circle.png` | Reserved | Circular mark, square. |
| `favicon.png` | Browser tab | 512×512 PNG. |
| `og-image.jpg` | Social sharing | 1200×630 JPG. |

Point `JC_BRAND` in `site/js/experience-chapters.js` at whichever files you add:

```js
window.JC_BRAND = {
  primary:    { src: "assets/brand/logo-neon.png", blend: "screen" },
  circleNeon: { src: "assets/brand/logo-neon.png", blend: "screen" }
};
```

## Which artwork to supply — this matters

Two versions have been shown so far and they behave very differently on this
site, which is dark throughout:

**Neon on solid black** — the right choice. Set `blend: "screen"`, which drops
pure black to nothing and keeps the glow, so the mark sits *in* the footage
rather than punching a rectangle through it. This is the version to send.

**The lockup on solid white** — wrong for a dark site. A white rectangle over
cave footage reads as a mistake, and `blend: "multiply"` (the inverse trick)
would knock out the white but also crush the black keyline around JUNGLE and
kill the neon glow.

**Transparent PNG** — best of all if you can export it. Use a plain path string
with no `blend`, and it composites correctly on any background.

If only the white-background file exists, the fix is a background removal in
your editor, not a CSS blend.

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

The logo artwork has since been shown several times in conversation — primary,
neon-on-black, and the cup mockups — but **images have not been reaching the
filesystem in this setup**, while `.mp4`, `.html`, `.xlsx` and `.pdf` all
arrive normally. Two routes that do work: **zip the PNGs and send the archive**,
or **commit them to this repo** directly.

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

# refs/

Real reference files: logos, headshots, product photos, style shots.

This is the **input** folder — the one exception to "no subfolders in
`generations/`". Drop the real artwork here and the `/generate` skill passes the
file itself into the API call.

**Never describe a logo or a face in words.** A described mark comes back wrong
every single time: wrong shape, wrong colours, invented details. If a reference
is missing, the skill stops and asks for it rather than guessing.

Some models take references as base64 inline (Nano Banana 2, Veo 3.1) and some
need a public URL (GPT Image 2, Seedance 2.0 Fast). For the URL models, upload
the local file first — fal.ai's upload endpoint or Kie AI's file upload both
hand back a public link. The recipe file for each model says which it needs.

Reference files are ignored by git — keep masters in your own storage.

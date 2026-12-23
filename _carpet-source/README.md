# Carpet & Upholstery pages: source

The pages in `/carpet-upholstery/` are built from the design canvas
"Gonza Carpet & Upholstery Care" (claude.ai). These files are that design, exported.

Rebuild after changing anything here (from the repo root):

    python3 _carpet-source/build.py carpet-upholstery
    python3 _carpet-source/prerender.py .

- `config.js`: put the Go High Level Inbound Webhook URL here to turn the forms ON. Empty = OFF.
- `dc-lite.js`: small script that makes the design's menus, quote steps and before/after slider work.
- `gonza-forms.js`: sends the forms to GHL (name, phone, email, ZIP, what to clean, page, UTM tags).

Before going live:
1. Real before/after photos (the slider and the van photo are illustrations made with AI).
2. Webhook URL in `config.js` + GHL workflow into the carpet pipeline.
3. Link from the main site menu and add the pages to `sitemap.xml`.

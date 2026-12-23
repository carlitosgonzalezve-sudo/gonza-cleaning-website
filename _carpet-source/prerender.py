#!/usr/bin/env python3
"""Saves each page's first render into its HTML (fast first paint and Google can read it). dc-lite.js takes over after load."""
import asyncio, sys, pathlib, subprocess, time
from playwright.async_api import async_playwright
ROOT = pathlib.Path(sys.argv[1])          # repo root (served as /)
PAGES = sorted(f for f in (ROOT / 'carpet-upholstery').rglob('index.html') if '<x-dc>' in f.read_text())
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8799'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            pg = await b.new_page(viewport={'width': 1440, 'height': 900})
            for f in PAGES:
                rel = f.relative_to(ROOT).parent.as_posix()
                await pg.goto(f'http://localhost:8799/{rel}/', wait_until='domcontentloaded')
                await pg.wait_for_selector('#dc-root > *')
                rendered = await pg.eval_on_selector('#dc-root', 'e => e.outerHTML')
                helmet = await pg.evaluate("Array.from(document.querySelectorAll('[data-dc-helmet]')).map(e=>e.outerHTML).join('\\n')")
                h = f.read_text()
                h = h.replace('</head>', helmet + '\n</head>', 1).replace('<x-dc>', rendered + '\n<x-dc style="display:none">', 1)
                f.write_text(h)
                print('prerendered', rel)
            await b.close()
    finally:
        srv.terminate()
asyncio.run(main())

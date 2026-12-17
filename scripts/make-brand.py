"""Ringly marka görselleri: "Kadran" dili. Tek kaynak: src/components/brand/animated-splash.tsx (R yolu, renkler).
Çalıştır: python3 scripts/make-brand.py
Üretir: assets/splash-icon.png, splash-icon-dark.png (animasyonun ilk karesiyle birebir),
        icon.png, android-icon-foreground.png, android-icon-background.png, android-icon-monochrome.png, favicon.png"""
import asyncio, math, os, re
from playwright.async_api import async_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = open(os.path.join(ROOT, 'src/components/brand/animated-splash.tsx')).read()
R_PATH = re.search(r"const R_PATH =\s*'([^']+)'", SRC).group(1)
C = {
    'light': dict(bg='#E7EBEE', r='#14234F', idle='rgba(230,236,255,0.35)', dial='#1D3FAE', rim='#16318A', face='#F3F5F7'),
    'dark': dict(bg='#0F1733', r='#E7ECF7', idle='rgba(230,236,255,0.35)', dial='#2447C4', rim='#16318A', face='#1A2550'),
}
BRASS = '#E9C46A'

def dial(c, scale, mono=None):
    """100×100 kutuda kadran; `scale` ile ortadan küçültülür. mono: tek renkli siluet (Android tema ikonu)."""
    dots = ''.join(
        f'<circle cx="{50 + 35 * math.cos(i / 26 * 2 * math.pi - math.pi / 2):.3f}" '
        f'cy="{50 + 35 * math.sin(i / 26 * 2 * math.pi - math.pi / 2):.3f}" r="3" fill="{mono and "#000" or c["idle"]}"/>' for i in range(26))
    if mono:
        body = (f'<circle cx="50" cy="50" r="42" fill="{mono}"/><circle cx="50" cy="50" r="28.5" fill="#000"/>'
                f'{dots}<path d="{R_PATH}" fill="{mono}"/><path d="M45 2 L55 2 L50 9.5 Z" fill="{mono}"/>')
        # siyah = şeffaf olacak (maske)
    else:
        body = (f'<circle cx="50" cy="50" r="42" fill="{c["dial"]}" stroke="{c["rim"]}" stroke-width="1.6"/>'
                f'<circle cx="50" cy="50" r="28.5" fill="{c["face"]}"/>{dots}'
                f'<path d="{R_PATH}" fill="{c["r"]}"/><path d="M45 2 L55 2 L50 9.5 Z" fill="{BRASS}"/>')
    return f'<g transform="translate(50 50) scale({scale}) translate(-50 -50)">{body}</g>'

def page(svg_inner, bg='transparent', size=1024):
    return (f'<html><body style="margin:0;background:{bg}"><svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" '
            f'viewBox="0 0 100 100">{svg_inner}</svg></body></html>')

JOBS = [
    ('splash-icon.png', page(dial(C['light'], .64)), True, 1024),
    ('splash-icon-dark.png', page(dial(C['dark'], .64)), True, 1024),
    ('icon.png', page(f'<rect width="100" height="100" fill="{C["light"]["bg"]}"/>' + dial(C['light'], .84)), False, 1024),
    ('android-icon-foreground.png', page(dial(C['light'], .60)), True, 1024),
    ('android-icon-background.png', page(f'<rect width="100" height="100" fill="{C["light"]["bg"]}"/>'), False, 1024),
    ('android-icon-monochrome.png', page(dial(None or C['light'], .60, mono='#fff'), bg='#000'), 'mono', 1024),
    ('favicon.png', page(f'<rect width="100" height="100" fill="{C["light"]["bg"]}"/>' + dial(C['light'], .96), size=48), False, 48),
]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, html, transparent, size in JOBS:
            pg = await b.new_page(viewport={'width': size, 'height': size})
            await pg.set_content(html)
            out = os.path.join(ROOT, 'assets', name)
            await pg.screenshot(path=out, omit_background=transparent is True, clip={'x': 0, 'y': 0, 'width': size, 'height': size})
            if transparent == 'mono':  # siyahı şeffaflığa çevir
                from PIL import Image
                im = Image.open(out).convert('L'); a = im
                Image.merge('RGBA', (Image.new('L', im.size, 255),) * 3 + (a,)).save(out)
            print(out)
        await b.close()
asyncio.run(main())

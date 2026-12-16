"""Yerel splash görselleri: animasyonlu splash'in (src/components/brand/animated-splash.tsx) ilk karesiyle birebir.
Çalıştır: python3 scripts/make-splash.py → assets/splash-icon.png, assets/splash-icon-dark.png"""
import asyncio, math, os, re
from playwright.async_api import async_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = open(os.path.join(ROOT, 'src/components/brand/animated-splash.tsx')).read()
R_PATH = re.search(r"const R_PATH =\s*'([^']+)'", SRC).group(1)
COLORS = {'light': ('#155A5E', 'rgba(21,90,94,0.18)'), 'dark': ('#F3FBFA', 'rgba(243,251,250,0.22)')}

def svg(r_col, idle):
    dots = ''.join(
        f'<circle cx="{50 + 35 * math.cos(i / 26 * 2 * math.pi - math.pi / 2):.3f}" '
        f'cy="{50 + 35 * math.sin(i / 26 * 2 * math.pi - math.pi / 2):.3f}" r="3.6" fill="{idle}"/>' for i in range(26))
    g = f'<g transform="translate(50 50) scale(.64) translate(-50 -50)">{dots}<path d="{R_PATH}" fill="{r_col}"/></g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">{g}</svg>'

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1024, 'height': 1024})
        for name, (r, idle) in COLORS.items():
            html = f'<html><body style="margin:0;background:transparent">{svg(r, idle).replace("<svg ", "<svg width=1024 height=1024 ")}</body></html>'
            await pg.set_content(html)
            out = os.path.join(ROOT, 'assets', 'splash-icon.png' if name == 'light' else 'splash-icon-dark.png')
            await pg.screenshot(path=out, omit_background=True, clip={'x': 0, 'y': 0, 'width': 1024, 'height': 1024})
            print(out)
        await b.close()
asyncio.run(main())

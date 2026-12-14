import asyncio, math, os, sys
from playwright.async_api import async_playwright
NM=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','node_modules','@expo-google-fonts')
FONTS=f"""@font-face{{font-family:Fredoka;src:url(file://{NM}/fredoka/600SemiBold/Fredoka_600SemiBold.ttf)}}
@font-face{{font-family:Jakarta;src:url(file://{NM}/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf)}}
@font-face{{font-family:JakartaX;src:url(file://{NM}/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf)}}
@font-face{{font-family:JakartaR;src:url(file://{NM}/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf)}}"""
TEAL='#155A5E'; INK='#0C2F32'; MINT='#F4F9F9'; YEL='#F7D94C'; GRN='#3DBA6A'; RED='#E5484D'; ORG='#F2A51F'; OFF='#F3FBFA'
STATES='gggggggrggo'  # sonra sarı aktif, gerisi boş

def ring(cx,cy,r,dot,active_scale=1.5,mono=False,idle='rgba(243,251,250,.28)',letters=False,fs=None):
    out=[]
    for i in range(26):
        a=i/26*2*math.pi-math.pi/2; x=cx+r*math.cos(a); y=cy+r*math.sin(a)
        s=STATES[i] if i<len(STATES) else ('a' if i==len(STATES) else 'i')
        col={'g':GRN,'r':RED,'o':ORG,'a':YEL,'i':idle}[s]
        if mono: col='#fff' if s!='i' else 'rgba(255,255,255,.45)'
        rr=dot*(active_scale if s=='a' else 1)
        out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{rr:.2f}" fill="{col}"/>')
        if letters:
            tc= INK if s in 'ao' else (OFF if s!='i' else 'rgba(243,251,250,.75)')
            out.append(f'<text x="{x:.2f}" y="{y:.2f}" font-family="Fredoka" font-size="{fs or rr*1.1:.2f}" fill="{tc}" text-anchor="middle" dominant-baseline="central">{chr(65+i)}</text>')
    return ''.join(out)

def icon_svg(variant):
    bg = f'<rect width="100" height="100" fill="{TEAL}"/>' if variant in('full',) else ''
    mono = variant=='mono'
    g = f'{ring(50,50,35,3.6,mono=mono)}<text x="50" y="52.5" font-family="Fredoka" font-size="46" fill="{"#fff" if mono else OFF}" text-anchor="middle" dominant-baseline="central">R</text>'
    if variant in('fg','mono','splash'):
        g=f'<g transform="translate(50 50) scale(.64) translate(-50 -50)">{g}</g>'
    if variant=='bg': return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="{TEAL}"/></svg>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">{bg}{g}</svg>'

def page(body,w,h,bg='transparent'):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{FONTS}html,body{{margin:0;width:{w}px;height:{h}px;background:{bg};overflow:hidden}}svg{{display:block;width:100%;height:100%}}</style></head><body>{body}</body></html>'

def feature():
    ringsvg=ring(780,250,190,17,letters=True,fs=17)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500"><rect width="1024" height="500" fill="{TEAL}"/>
<circle cx="780" cy="250" r="150" fill="rgba(12,47,50,.55)"/>{ringsvg}
<text x="780" y="232" font-family="Fredoka" font-size="40" fill="{OFF}" text-anchor="middle">brain rot</text>
<text x="780" y="276" font-family="JakartaR" font-size="17" fill="rgba(243,251,250,.8)" text-anchor="middle">beynin erimiş gibi olması</text>
<text x="70" y="215" font-family="Fredoka" font-size="104" fill="{OFF}">Ringly</text>
<text x="74" y="275" font-family="Jakarta" font-size="30" fill="{YEL}">A’dan Z’ye İngilizce</text>
<text x="74" y="318" font-family="JakartaR" font-size="24" fill="rgba(243,251,250,.85)">Türkçesini oku, İngilizcesini yaz.</text></svg>'''

def shot(img,title,sub,dark=False):
    bg = INK if dark else MINT; fg = OFF if dark else INK; sc='rgba(243,251,250,.75)' if dark else '#4C6365'
    return f'''<div style="width:1080px;height:1920px;background:{bg};display:flex;flex-direction:column;align-items:center;box-sizing:border-box;padding-top:110px">
<div style="font-family:JakartaX;font-size:74px;line-height:1.1;letter-spacing:-1px;color:{fg};text-align:center;max-width:940px">{title}</div>
<div style="font-family:JakartaR;font-size:38px;line-height:1.35;color:{sc};text-align:center;max-width:860px;margin-top:28px">{sub}</div>
<div style="margin-top:64px;width:620px;border-radius:58px;overflow:hidden;box-shadow:0 0 0 12px {TEAL};background:#fff">
<img src="file://{img}" style="width:620px;display:block"></div></div>'''

async def main():
    out=os.path.dirname(os.path.abspath(__file__))
    jobs=[('icon-512.png',page(icon_svg('full'),512,512),512,512),
          ('icon-1024.png',page(icon_svg('full'),1024,1024),1024,1024),
          ('android-fg.png',page(icon_svg('fg'),512,512),512,512),
          ('android-bg.png',page(icon_svg('bg'),512,512),512,512),
          ('android-mono.png',page(icon_svg('mono'),432,432),432,432),
          ('splash-icon.png',page(icon_svg('splash'),1024,1024),1024,1024),
          ('feature-1024x500.png',page(feature(),1024,500),1024,500)]
    S='/home/claude/shots/'
    shots=[('shot-1.png',S+'light-play.png','Türkçesini oku,<br>İngilizcesini yaz','26 harf, tek tur. Süre bitmeden çemberi tamamla.',False),
           ('shot-2.png',S+'light-result.png','Bilemediklerini<br>tekrar et','Her kelimenin anlamını gör, telaffuzunu dinle.',False),
           ('shot-3.png',S+'light-home1.png','Seri yap,<br>seviye atla','XP topla, yıldız kazan, ilerlemeni takip et.',False),
           ('shot-4.png',S+'dark-play.png','Gen Z argosundan<br>iş İngilizcesine','5 kategori: günlük, yemek, seyahat, iş ve Gen Z.',True)]
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for name,html,w,h in jobs:
            pg=await b.new_page(viewport={'width':w,'height':h})
            f=f'/tmp/r-{name}.html'; open(f,'w').write(html)
            await pg.goto('file://'+f); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{out}/{name}',omit_background=True); await pg.close()
        for name,img,t,s,d in shots:
            pg=await b.new_page(viewport={'width':1080,'height':1920})
            f=f'/tmp/r-{name}.html'; open(f,'w').write(page(shot(img,t,s,d),1080,1920))
            await pg.goto('file://'+f); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{out}/{name}'); await pg.close()
        await b.close()
asyncio.run(main())

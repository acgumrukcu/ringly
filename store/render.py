"""Play mağaza görselleri (Kadran). Çalıştır: python3 store/render.py  (Playwright gerekir)
Kaynak ekranlar store/src/*.png: web export'tan 390x844 @3x alınmış uygulama görüntüleri."""
import asyncio, math, os
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
NM=os.path.join(HERE,'..','node_modules','@expo-google-fonts')
FONTS=f"""@font-face{{font-family:BS;src:url(file://{NM}/big-shoulders-display/BigShouldersDisplay_900Black.ttf)}}
@font-face{{font-family:BS8;src:url(file://{NM}/big-shoulders-display/BigShouldersDisplay_800ExtraBold.ttf)}}
@font-face{{font-family:IS;src:url(file://{NM}/instrument-sans/400Regular/InstrumentSans_400Regular.ttf)}}
@font-face{{font-family:IS6;src:url(file://{NM}/instrument-sans/600SemiBold/InstrumentSans_600SemiBold.ttf)}}"""
PORC='#E7EBEE'; INK='#14234F'; COB='#1D3FAE'; RIM='#16318A'; BRASS='#E9C46A'; FACE='#F3F5F7'
OK='#86E7B0'; BAD='#FF9A8A'; NIGHT='#0F1733'; MUTED='#4A5675'

def dial(cx,cy,R,cur=10,states='ccpcccwccc',face_word='Anahtar',face_hint='K ile başlar',clock='2:27'):
    """Kadran: sıradaki harf (cur) tepede, pirinç ibrenin altında."""
    band=R*0.30; rl=R-band/2; o=[]
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{COB}" stroke="{RIM}" stroke-width="{R*0.03:.1f}"/>')
    for i in range(26):
        a=(i-cur)/26*2*math.pi-math.pi/2; deg=(i-cur)/26*360
        x=cx+rl*math.cos(a); y=cy+rl*math.sin(a)
        s=states[i] if i<len(states) else ''
        col={'c':OK,'w':BAD}.get(s,'rgba(243,245,247,.92)')
        fs=band*0.62
        if i==cur: col=BRASS; fs*=1.25
        o.append(f'<text x="{x:.1f}" y="{y:.1f}" transform="rotate({deg:.2f} {x:.1f} {y:.1f})" font-family="BS" font-size="{fs:.1f}" fill="{col}" text-anchor="middle" dominant-baseline="central">{chr(65+i)}</text>')
        ta=a+math.pi/26; r1=R-band*0.06; r2=R-band*0.2
        o.append(f'<line x1="{cx+r1*math.cos(ta):.1f}" y1="{cy+r1*math.sin(ta):.1f}" x2="{cx+r2*math.cos(ta):.1f}" y2="{cy+r2*math.sin(ta):.1f}" stroke="rgba(243,245,247,.35)" stroke-width="{R*0.008:.1f}"/>')
    fr=R-band
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{fr}" fill="{FACE}"/>')
    p=R*0.09
    o.append(f'<path d="M{cx-p*0.75:.1f} {cy-R-p*1.05:.1f} L{cx+p*0.75:.1f} {cy-R-p*1.05:.1f} L{cx} {cy-R+p*0.15:.1f}Z" fill="{BRASS}" stroke="{INK}" stroke-width="{R*0.012:.1f}" stroke-linejoin="round"/>')
    o.append(f'<text x="{cx}" y="{cy-fr*0.36:.1f}" font-family="IS6" font-size="{fr*0.12:.1f}" fill="{MUTED}" text-anchor="middle">{face_hint}</text>')
    o.append(f'<text x="{cx}" y="{cy-fr*0.02:.1f}" font-family="BS8" font-size="{fr*0.3:.1f}" fill="{INK}" text-anchor="middle">{face_word}</text>')
    o.append(f'<text x="{cx}" y="{cy+fr*0.42:.1f}" font-family="BS" font-size="{fr*0.36:.1f}" fill="{COB}" text-anchor="middle">{clock}</text>')
    return ''.join(o)

def feature():
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500" width="1024" height="500">
<rect width="1024" height="500" fill="{PORC}"/>
<ellipse cx="770" cy="452" rx="230" ry="26" fill="rgba(20,35,79,.16)"/>
{dial(770,262,212)}
<text x="64" y="218" font-family="BS" font-size="150" fill="{INK}" letter-spacing="-1">Ringly</text>
<text x="68" y="282" font-family="IS6" font-size="28" fill="{INK}">İngilizce kelime oyunu</text>
<text x="68" y="326" font-family="IS" font-size="24" fill="{MUTED}">Aralıklı tekrarla kalıcı öğrenme.</text>
<text x="68" y="404" font-family="BS8" font-size="34" fill="{INK}">YDT, YDS, IELTS, TOEFL ve A1–C1</text>
<rect x="68" y="418" width="96" height="6" fill="{BRASS}"/>
</svg>'''

def shot(img,title,sub,dark=False):
    bg=NIGHT if dark else PORC; fg='#F3F5F7' if dark else INK; sc='rgba(243,245,247,.72)' if dark else MUTED
    edge='#2A3A72' if dark else INK
    return f'''<div style="width:1080px;height:1920px;background:{bg};box-sizing:border-box;padding:96px 90px 0;position:relative;overflow:hidden">
<div style="font-family:BS;font-size:112px;line-height:.98;color:{fg};letter-spacing:-.5px">{title}</div>
<div style="font-family:IS;font-size:38px;line-height:1.3;color:{sc};margin-top:26px;max-width:880px">{sub}</div>
<div style="position:absolute;left:50%;top:466px;transform:translateX(-50%);width:632px;border-radius:50px;overflow:hidden;border:5px solid {edge}">
<img src="file://{img}" style="width:632px;display:block"></div></div>'''

def page(body,w,h):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{FONTS}html,body{{margin:0;width:{w}px;height:{h}px;overflow:hidden}}svg{{display:block}}</style></head><body>{body}</body></html>'

SHOTS=[('shot-1.png','light-play.png','Türkçesini gör,<br>İngilizcesini yaz','A’dan Z’ye kadranda 2.700’den fazla kelime. Her tur farklı.',False),
       ('shot-2.png','light-review.png','Unutmadan<br>tekrar et','Aralıklı tekrar, bilemediğin kelimeyi tam unutacakken yeniden sorar.',False),
       ('shot-3.png','light-result.png','Kelimeler<br>kalıcı olsun','Her turdan sonra neyi öğrendiğini, yarın neyi tekrar edeceğini gör.',False),
       ('shot-4.png','light-levels.png','A1’den C1’e,<br>YDT’den IELTS’e','29 kategori: YDT, YDS ve YÖKDİL, IELTS, TOEFL, phrasal verbs.',False),
       ('shot-5.png','dark-play.png','Gece de<br>göz yormaz','Açık ve karanlık tema. Reklam yok, satın alma yok.',True)]

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        async def render(name,html,w,h):
            pg=await b.new_page(viewport={'width':w,'height':h})
            f=f'/tmp/r-{name}.html'; open(f,'w').write(html)
            await pg.goto('file://'+f); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'{HERE}/{name}'); await pg.close()
        await render('feature-1024x500.png',page(feature(),1024,500),1024,500)
        for name,img,t,s,d in SHOTS:
            await render(name,page(shot(f'{HERE}/src/{img}',t,s,d),1080,1920),1080,1920)
        await b.close()
asyncio.run(main())

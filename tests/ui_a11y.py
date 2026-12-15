# axe-core on every view and in each drawer, at phone and desktop widths; tap targets on phones; Navy Medical Assistant grouping.
import asyncio,sys,json
from playwright.async_api import async_playwright
import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
INDEX=(ROOT/'public'/'index.html').as_uri()
SHOTS=ROOT/'shots';SHOTS.mkdir(exist_ok=True)
URL=INDEX
AXE=open(ROOT/'node_modules'/'axe-core'/'axe.min.js').read()
VIEWS=['check','entries','calendar','numbers','journey','soldiers','ranks','services','sources']
fails=[]
def ok(c,m):
    if not c: fails.append(m)
async def axe(pg,where):
    await pg.add_script_tag(content=AXE)
    r=await pg.evaluate("""async()=>{const r=await axe.run(document,{resultTypes:['violations'],rules:{'color-contrast':{enabled:false}}});return r.violations.filter(v=>v.impact==='serious'||v.impact==='critical'||v.impact==='moderate').map(v=>[v.id,v.impact,v.nodes.length,v.nodes.slice(0,2).map(n=>n.target.join(' '))])}""")
    for v in r: fails.append(f'{where} axe {v}')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w in (390,1280):
            pg=await b.new_page(viewport={'width':w,'height':900});await pg.emulate_media(reduced_motion='reduce')
            await pg.goto(URL);await pg.wait_for_timeout(500)
            for v in VIEWS:
                await pg.click(f'.tab[data-go="{v}"]');await pg.wait_for_timeout(250)
                await axe(pg,f'{w} {v}')
                if w==390:
                    small=await pg.evaluate("""[...document.querySelectorAll('.view.on button, .view.on a, .view.on select, .view.on input, header button, footer button')].filter(e=>e.offsetParent&&!e.closest('p,li,td,dd,.cite,.note')&&getComputedStyle(e).display!=='inline').map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.height),Math.round(r.width),(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,24)]}).filter(x=>x[0]>0&&(x[0]<40||x[1]<40))""")
                    ok(not small,f'{w} {v} tap targets under 40px: {small[:6]} (+{max(0,len(small)-6)})')
            await pg.click('.tab[data-go="entries"]');await pg.wait_for_timeout(200)
            await pg.click('.ent >> nth=0');await pg.wait_for_timeout(300);await axe(pg,f'{w} entry drawer');await pg.keyboard.press('Escape')
            await pg.click('footer .fbk');await pg.wait_for_timeout(300);await axe(pg,f'{w} feedback drawer');await pg.keyboard.press('Escape')
            role=await pg.evaluate("document.getElementById('tip').getAttribute('role')")
            ok(role!='status',f'{w} tooltip is a live region and announces every hover')
            if w==390:
                for vw in (320,360):
                    await pg.set_viewport_size({'width':vw,'height':900});await pg.click('.tab[data-go="ranks"]');await pg.wait_for_timeout(300)
                    over=await pg.evaluate("[...document.querySelectorAll('.view.on .lrung > *, .view.on .lhead > *')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.trim().slice(0,20))")
                    ok(not over,f'{vw} rank ladder text spills out of its cell: {over[:6]}')
                await pg.set_viewport_size({'width':390,'height':900})
                await pg.click('.tab[data-go="soldiers"]');await pg.wait_for_timeout(200)
                await pg.evaluate("window.scrollTo(0,0)")
                tabs=await pg.query_selector_all('#stabs .ntab')
                for t in tabs:
                    if 'check' in ((await t.get_attribute('data-s')) or '') or 'Check' in (await t.inner_text()):
                        await t.click();break
                await pg.wait_for_timeout(200)
                html=await pg.evaluate("document.body.innerText")
                ok('Agniveer: Navy' not in html or 'Medical Assistant' not in html.split('Agniveer: Navy')[1].split('\n\n')[0],f'{w} Navy Medical Assistant still under Agniveer')
            await pg.close()
        await b.close()
asyncio.run(main())
print('\n'.join(fails) if fails else 'a11y: all passed');sys.exit(1 if fails else 0)

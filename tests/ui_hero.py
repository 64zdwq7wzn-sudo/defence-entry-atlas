# Hero: radar shows each entry's immediate window once, no ring labels or legend,
# services shown as tank / submarine / jet with no boxes or text; Army palette.
import asyncio,sys
from playwright.async_api import async_playwright
import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
INDEX=(ROOT/'public'/'index.html').as_uri()
SHOTS=ROOT/'shots';SHOTS.mkdir(exist_ok=True)
URL=INDEX
fails=[]
def ok(c,m):
    if not c: fails.append(m)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w in (1280,390):
            pg=await b.new_page(viewport={'width':w,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL+'#check');await pg.wait_for_timeout(500)
            labels=await pg.evaluate("[...document.querySelectorAll('#radar .blip')].map(g=>g.getAttribute('aria-label').split(',')[0])")
            ok(len(labels)==len(set(labels)),f'{w} duplicate radar blips {sorted(labels)}')
            ok(sum(1 for l in labels if l.startswith('Agniveervayu'))==1,f'{w} Agniveervayu blips {labels}')
            ok(len(labels)>=15,f'{w} too few blips {len(labels)}')
            txt=await pg.evaluate("[...document.querySelectorAll('#radar svg text')].map(t=>t.textContent.trim()).filter(Boolean)")
            ok(not any(('month' in t.lower() or 'year' in t.lower() or t in ('ARMY','NAVY','AIR FORCE')) for t in txt),f'{w} radar still has labels {txt}')
            ok(await pg.query_selector('.rcap') is None,f'{w} radar legend still present')
            icons=await pg.evaluate("[...document.querySelectorAll('#radar .rd-veh')].map(g=>g.dataset.k).sort().join()")
            ok(icons=='jet,sub,tank',f'{w} radar vehicle icons {icons}')
            ok(await pg.query_selector('#stamps, .svstamp') is None,f'{w} boxed stamps still present')
            veh=await pg.evaluate("[...document.querySelectorAll('#pano .veh')].map(g=>g.dataset.k).sort().join()")
            ok(veh=='jet,sub,tank',f'{w} panorama vehicles {veh}')
            ptxt=await pg.evaluate("[...document.querySelectorAll('#pano text')].length")
            ok(ptxt==0,f'{w} panorama has text labels')
            ok(await pg.query_selector('#pano [data-k=soldier], #radar [data-k=soldier]') is None,f'{w} soldier art still shown')
            ok('coast' not in (await pg.inner_text('body')).lower(),f'{w} Coast Guard mentioned')
            # click submarine -> Services, Navy tab
            if await pg.query_selector('#pano .veh[data-k=sub]'):
                await pg.click('#pano .veh[data-k=sub]');await pg.wait_for_timeout(300)
            cur=await pg.evaluate("document.querySelector('.view.on').dataset.view")
            ok(cur=='services',f'{w} sub click went to {cur}')
            sel=await pg.evaluate("[...document.querySelectorAll('#svtabs [aria-pressed=true]')].map(b=>b.textContent).join()")
            ok('Navy' in sel,f'{w} sub click selected {sel}')
            # palette: no blue ground, olive masthead
            bg=await pg.evaluate("getComputedStyle(document.body).backgroundColor")
            ok(bg!='rgb(201, 223, 238)',f'{w} body still blue {bg}')
            mb=await pg.evaluate("getComputedStyle(document.querySelector('.mast')).backgroundColor")
            r,g,bb=[int(x) for x in mb[mb.index('(')+1:mb.index(')')].split(',')[:3]]
            ok(g>=bb and r>=bb and r+g+bb<200,f'{w} masthead not dark olive {mb}')
            ov=await pg.evaluate("document.documentElement.scrollWidth>innerWidth");ok(not ov,f'{w} horizontal overflow')
            ok(not errs,f'{w} errors {errs}')
        await b.close()
asyncio.run(main())
print('\n'.join(fails) if fails else 'hero: all passed');sys.exit(1 if fails else 0)

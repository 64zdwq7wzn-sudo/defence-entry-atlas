# UI tests: takeaways beside every Numbers chart, graphic funnel for every Selection route.
import asyncio,sys,re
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
            await pg.goto(URL+'#numbers');await pg.wait_for_timeout(400)
            for n,ids in (('seats',['seatsMeans','cgMeans']),('cutoffs',['ndaMeans','cdsMeans']),('selection',['ratioMeans','ssbMeans','dbMeans']),('ncc',['nccMeans'])):
                await pg.click(f'.ntab[data-n="{n}"]');await pg.wait_for_timeout(250)
                for i in ids:
                    cnt=await pg.evaluate(f"(()=>{{const e=document.getElementById('{i}');return e&&e.offsetParent?e.querySelectorAll('li').length:-1}})()")
                    ok(cnt>=2,f'{w} {i} has {cnt} visible takeaways')
            await pg.click('.ntab[data-n="selection"]');await pg.wait_for_timeout(200)
            t=await pg.inner_text('#dbMeans');ok('fewer candidates than seats' not in t,f'{w} CDS I 2025 db means wrong: {t}')
            await pg.select_option('#dbMode select','CDS I 2026');await pg.wait_for_timeout(200)
            t=await pg.inner_text('#dbMeans');ok('AFA' in t and 'fewer candidates than seats' in t,f'{w} CDS I 2026 db means: {t}')
            h=await pg.inner_text('#dbTitle');ok('Air Force Academy' in h,f'{w} db title: {h}')
            await pg.goto(URL+'#journey');await pg.wait_for_timeout(400)
            exp={'nda':['617','394'],'cds':['4,011','243','158'],'ota':['483','295'],'tes':['90'],'tech':['410'],'ncc':['76'],'jag':['10']}
            for r,nums in exp.items():
                await pg.click(f'#routeChips button[data-r="{r}"]');await pg.wait_for_timeout(250)
                bands=await pg.query_selector_all('#funnel .fband')
                ok(len(bands)>=7,f'{w} {r} funnel bands {len(bands)}')
                ft=await pg.inner_text('#funnel')
                for x in nums: ok(x in ft,f'{w} {r} funnel missing {x}')
                widths=await pg.evaluate("[...document.querySelectorAll('#funnel .fband')].map(e=>e.getBoundingClientRect().width)")
                ok(all(widths[i]>=widths[i+1]-0.5 for i in range(len(widths)-1)),f'{w} {r} funnel not narrowing {widths}')
                if bands:
                    await bands[2].click();await pg.wait_for_timeout(150)
                    cur=await pg.evaluate("document.querySelector('#funnel .fband[aria-current=step]')?.dataset.i")
                    ok(cur=='2',f'{w} {r} click band 3 -> current {cur}')
            ov=await pg.evaluate("document.documentElement.scrollWidth>innerWidth");ok(not ov,f'{w} horizontal overflow')
            ok(not errs,f'{w} errors {errs}')
        await b.close()
asyncio.run(main())
print('\n'.join(fails) if fails else 'ui_story: all passed');sys.exit(1 if fails else 0)

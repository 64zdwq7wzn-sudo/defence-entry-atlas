import asyncio,sys,json
from playwright.async_api import async_playwright
# usage: python3 shot.py [views...]  -> screenshots img/v_<view>_<w>.png (full page), reports errors + overflow
import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
INDEX=(ROOT/'public'/'index.html').as_uri()
SHOTS=ROOT/'shots';SHOTS.mkdir(exist_ok=True)
VIEWS=sys.argv[1:] or ['check','entries','calendar','numbers','journey','sources']
PROFILE={"dob":"2004-02-02","sex":"female","marital":"unmarried","edu":"degree","stream12":"pcm","degree":"engineering","eng_branch":"computer","ncc_c":"B","cpl":False}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        for w in [1280,390]:
            pg=await b.new_page(viewport={'width':w,'height':900})
            pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
            await pg.goto(INDEX); await pg.wait_for_timeout(600)
            for v in VIEWS:
                if v=='check':
                    await pg.evaluate("window.OENapp.setProfile(%s)"%json.dumps(PROFILE))
                else:
                    await pg.evaluate("location.hash='%s'"%v); await pg.wait_for_timeout(100)
                    await pg.click(f'.tab[data-go="{v}"]')
                await pg.wait_for_timeout(450)
                await pg.screenshot(path=f'{SHOTS}/v_{v}_{w}.png',full_page=True)
                sw=await pg.evaluate("document.documentElement.scrollWidth")
                print(v,w,'scrollWidth',sw,'OVERFLOW' if sw>w else '')
            await pg.close()
        print("errors:",errs); await b.close()
asyncio.run(main())

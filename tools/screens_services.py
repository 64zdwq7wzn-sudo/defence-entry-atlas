import asyncio,sys
from playwright.async_api import async_playwright
import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
INDEX=(ROOT/'public'/'index.html').as_uri()
SHOTS=ROOT/'shots';SHOTS.mkdir(exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        for w in [int(x) for x in sys.argv[1:]] or [1280]:
            pg=await b.new_page(viewport={'width':w,'height':900})
            pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(INDEX+'#services');await pg.wait_for_timeout(400)
            for sv in ['army','navy','iaf']:
                await pg.click(f'#svtabs .ntab[data-v="{sv}"]');await pg.wait_for_timeout(150)
                n=await pg.locator('.svnav button').count()
                for i in range(n):
                    await pg.click(f'.svnav button >> nth={i}');await pg.wait_for_timeout(250)
                    el=await pg.query_selector('#svBody');await el.screenshot(path=f'{SHOTS}/sv_{sv}_{i}_{w}.png')
                    o=await pg.evaluate('document.documentElement.scrollWidth-innerWidth')
                    if o>0:errs.append(f'overflow {sv} {i} {w}')
        print(errs);await b.close()
asyncio.run(main())

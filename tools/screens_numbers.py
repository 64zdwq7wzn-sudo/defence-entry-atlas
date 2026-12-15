import asyncio,sys
from playwright.async_api import async_playwright
import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
INDEX=(ROOT/'public'/'index.html').as_uri()
SHOTS=ROOT/'shots';SHOTS.mkdir(exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        for w in [int(x) for x in sys.argv[1:]] or [1280]:
            pg=await b.new_page(viewport={'width':w,'height':900})
            pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(INDEX+'#numbers'); await pg.wait_for_timeout(500)
            for n in ['cutoffs','selection','ncc']:
                await pg.click(f'.ntab[data-n="{n}"]'); await pg.wait_for_timeout(300)
                await pg.screenshot(path=f'{SHOTS}/n_{n}_{w}.png',full_page=True)
            await pg.click('.tab[data-go="entries"]'); await pg.wait_for_timeout(300)
            await pg.click('.ent[data-entry="NDA"]'); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{SHOTS}/d_nda_{w}.png')
            await pg.keyboard.press('Escape'); await pg.click('.ent[data-entry="SSCT-M"]'); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{SHOTS}/d_ssct_{w}.png')
            await pg.close()
        print('errors',errs); await b.close()
asyncio.run(main())

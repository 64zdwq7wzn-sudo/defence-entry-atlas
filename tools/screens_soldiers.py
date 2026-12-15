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
            async def ov(n):
                o=await pg.evaluate('document.documentElement.scrollWidth-innerWidth')
                if o>0: errs.append(f'overflow {n} {w} {o}')
            await pg.goto(INDEX+'#soldiers'); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'{SHOTS}/s_overview_{w}.png',full_page=True); await ov('overview')
            await pg.click('.echip >> nth=8'); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f'{SHOTS}/s_jump_{w}.png'); await ov('jump')
            await pg.click('.tab[data-go="ranks"]'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{SHOTS}/r2_off_{w}.png',full_page=True); await ov('ranks')
            await pg.click('#rkMode button[data-v="ors"]'); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'{SHOTS}/r2_ors_{w}.png',full_page=True)
            await pg.click('.tab[data-go="services"]'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{SHOTS}/sv_army_{w}.png',full_page=True); await ov('services')
            await pg.click('#svtabs .ntab[data-v="iaf"]'); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'{SHOTS}/sv_iaf_{w}.png',full_page=True); await ov('iaf')
            await pg.close()
        print('errors',errs); await b.close()
asyncio.run(main())

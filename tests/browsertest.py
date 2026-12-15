import asyncio,json
from playwright.async_api import async_playwright
import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
INDEX=(ROOT/'public'/'index.html').as_uri()
SHOTS=ROOT/'shots';SHOTS.mkdir(exist_ok=True)
U=json.load(open(ROOT/'tests'/'cases.json')); A=json.load(open(ROOT/'tests'/'army_cases.json'))
UPSC=['NDA-ARMY','NDA-NAVY','NDA-AF-FLY','NDA-AF-GDT','NDA-AF-GDNT','NA-10PLUS2','CDS-IMA','CDS-INA','CDS-AFA','CDS-OTA-M','CDS-OTA-W']
async def statuses(pg,p):
    await pg.evaluate("p=>window.OENapp.setProfile(p)",p); await pg.wait_for_timeout(30)
    await pg.evaluate("()=>{}")
    # ensure 'All' filter
    vals=await pg.eval_on_selector_all('#ledger li[data-courses]','els=>els.map(e=>e.dataset.courses)')
    d={}
    for v in vals:
        for kv in v.split(','):
            k,s=kv.split(':'); d[k]=s
    return d
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        # rule checks for the notified courses: run while every notified window is still ahead or open
        await pg.clock.set_fixed_time('2026-03-01T10:00:00+05:30')
        await pg.goto(INDEX); await pg.wait_for_timeout(400)
        fails=0
        for t in U['cases']:
            exp=set(sum([U['NDA'] if x=='@NDA' else [x] for x in t['expect']],[]))
            d=await statuses(pg,t['p'])
            if len(d)!=21: fails+=1; print('card count',len(d))
            got={k for k in UPSC if d.get(k)=='yes'}
            if got!=exp: fails+=1; print('UPSC UI FAIL',t['n'],sorted(got),sorted(exp))
        for t in A['cases']:
            d=await statuses(pg,t['p'])
            got={k:d[k] for k in A['ids'] if d[k]!='no'}
            if got!=t['expect']: fails+=1; print('ARMY UI FAIL',t['n'],got,t['expect'])
        # wizard click-through
        await pg.evaluate("localStorage.clear()"); await pg.goto(INDEX+'#check'); await pg.reload(); await pg.wait_for_timeout(300)
        await pg.fill('#in-dob','2004-03-03'); await pg.click('#wizNext')
        for v in ['male','unmarried','degree','pcm','engineering','mechanical','none','false']:
            await pg.click(f'#wizard .chip[data-v="{v}"]'); await pg.wait_for_timeout(40)
        d=await pg.eval_on_selector_all('#ledger li[data-courses]','els=>els.map(e=>e.dataset.courses).join(",")')
        if 'TGC:yes' not in d or 'SSCT-M:yes' not in d or 'CDS-IMA:yes' not in d or 'CDS-AFA:yes' not in d or 'CDS-INA:yes' not in d or 'NCC-M:no' not in d or 'AFCAT-F:yes' not in d or 'AFCAT-GT:check' not in d or 'AFCAT-GN:yes' not in d: fails+=1; print('WIZARD FAIL',d)
        saved=await pg.evaluate("localStorage.getItem('oen-profile-v2')")
        print('wizard profile saved:',saved)
        # change an earlier answer: sex -> female, should jump straight to results with updated statuses
        await pg.click('#steps button[data-i="1"]'); await pg.click('#wizard .chip[data-v="female"]'); await pg.wait_for_timeout(60)
        d=await pg.eval_on_selector_all('#ledger li[data-courses]','els=>els.map(e=>e.dataset.courses).join(",")')
        if 'CDS-OTA-W:yes' not in d or 'SSCT-W:yes' not in d or 'TGC:no' not in d: fails+=1; print('EDIT FAIL',d)
        txt=await pg.evaluate("document.body.innerText")
        for v in ['numbers']:
            await pg.click('.tab[data-go="numbers"]')
            for n in ['seats','cutoffs','selection','ncc']:
                await pg.click(f'.ntab[data-n="{n}"]'); await pg.wait_for_timeout(80)
                txt+=await pg.evaluate("document.querySelector('[data-np=%s]').textContent"%json.dumps(n))
        for sstr in ['287.01','207.83','358.84','2.27×','3.44×','1.96×','1.57×','29.6','26.0','20.0','2,860','41%','NCC \'B\' grade 25 + graduation 20 = 45']:
            if sstr not in txt: fails+=1; print('MISSING',sstr)
        print('UI: upsc',len(U['cases']),'army',len(A['cases']),'fails',fails,'errors',errs); await b.close()
asyncio.run(main())

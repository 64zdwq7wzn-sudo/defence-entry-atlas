# The site on different days: nothing estimated is shown as open, no NaN errors, verdicts use the next course
# once a window has closed, the UPSC 6 pm close is shown, and the drawer traps focus.
import asyncio,sys,json
from playwright.async_api import async_playwright
import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
INDEX=(ROOT/'public'/'index.html').as_uri()
SHOTS=ROOT/'shots';SHOTS.mkdir(exist_ok=True)
URL=INDEX
fails=[]
def ok(c,m):
    if not c: fails.append(m)
LIVE_OK={'2026-12-15':{'NDA & NA','CDS IMA','CDS INA','CDS AFA','CDS OTA'}}
async def page_at(b,day,w=1280):
    pg=await b.new_page(viewport={'width':w,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.clock.set_fixed_time(day+'T10:00:00+05:30')
    await pg.goto(URL+'#check');await pg.wait_for_timeout(500)
    return pg,errs
async def verdicts(pg,p):
    await pg.evaluate("p=>window.OENapp.setProfile(p)",p);await pg.wait_for_timeout(60)
    vals=await pg.eval_on_selector_all('#ledger li[data-courses]','els=>els.map(e=>e.dataset.courses)')
    d={}
    for v in vals:
        for kv in v.split(','):k,s=kv.split(':');d[k]=s
    return d
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for day in ['2026-12-15','2026-12-23','2027-01-08','2027-01-15','2027-03-20','2027-06-20','2027-11-01']:
            pg,errs=await page_at(b,day)
            n=await pg.evaluate("document.querySelectorAll('#radar .blip').length")
            ok(n>=15,f'{day} radar blips {n}')
            bad=await pg.evaluate("[...document.querySelectorAll('#radar circle')].filter(c=>/NaN/.test(c.getAttribute('cx')+c.getAttribute('cy'))).length")
            ok(bad==0,f'{day} radar has {bad} NaN circles')
            live=await pg.evaluate("[...document.querySelectorAll('#ticker .tk.live b')].map(b=>b.textContent)")
            ok(set(live)<=LIVE_OK.get(day,set()),f'{day} ticker shows estimated windows as live: {live}')
            redblips=await pg.evaluate("[...document.querySelectorAll('#radar .blip.open')].map(g=>g.getAttribute('aria-label').split(',')[0])")
            ok(set(redblips)<=LIVE_OK.get(day,set()),f'{day} radar shows estimated windows as open: {redblips}')
            past=await pg.evaluate("""(()=>{const T=new Date();const out=[];document.querySelectorAll('#ticker .tk:not(.live) span').forEach(s=>{const m=s.textContent.match(/expected (\\d+) (\\w{3})$/);if(m){const d=new Date(m[1]+' '+m[2]+' '+T.getFullYear());if(d<new Date(T.getFullYear(),T.getMonth(),T.getDate())&&T.getMonth()-d.getMonth()<6)out.push(s.textContent);}});return out})()""")
            ok(not past,f'{day} ticker shows past expected dates {past}')
            if day=='2026-12-15':
                w=await pg.evaluate("document.body.innerText")
                ok('DAYS LEFT' in w,'2026-12-15 hero postmark has no days-left count')
                d=await verdicts(pg,{"dob":"2004-03-03","sex":"male","marital":"unmarried","edu":"degree","stream12":"pcm","degree":"engineering","eng_branch":"mechanical","ncc_c":"none","cpl":False})
                ok(d.get('CDS-IMA')=='yes',f'{day} CDS IMA open course verdict {d.get("CDS-IMA")}')
                ln=await pg.evaluate("document.querySelector('#ledger li[data-entry=\"CDS-IMA\"] .win').textContent")
                ok('6 pm' in ln,f'{day} CDS IMA window line lacks the 6 pm close: {ln}')
                await pg.click('.tab[data-go="entries"]');await pg.wait_for_timeout(200)
                await pg.click('.ent:has-text("Indian Military Academy")');await pg.wait_for_timeout(300)
                txt=await pg.inner_text('#dBody')
                ok('164th' in txt and '162nd' not in txt,f'{day} IMA course number wrong')
                inert=await pg.evaluate("[document.querySelector('main').inert,document.querySelector('header').inert,document.querySelector('footer').inert]")
                ok(all(inert),f'{day} page behind the drawer is not inert {inert}')
                await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
                inert=await pg.evaluate("document.querySelector('main').inert")
                ok(not inert,f'{day} page stays inert after closing the drawer')
                await pg.click('.tab[data-go="sources"]');await pg.wait_for_timeout(200)
                pv=await pg.evaluate("[...document.querySelectorAll('.acc')].find(a=>/Privacy/.test(a.querySelector('summary').textContent)).textContent")
                ok('Formspree' in pv and 'nothing is sent anywhere' not in pv,f'{day} privacy copy ignores the feedback form')
            if day=='2026-12-23':
                d=await verdicts(pg,{"dob":"2000-05-01","sex":"male","marital":"unmarried","edu":"degree","stream12":"pcm","degree":"engineering","eng_branch":"computer","ncc_c":"none","cpl":False})
                ok(d.get('SSCT-M')=='no',f'{day} SSC Tech men for born 1 May 2000 is {d.get("SSCT-M")}')
                d=await verdicts(pg,{"dob":"2004-03-01","sex":"male","marital":"unmarried","edu":"degree","stream12":"pcm","degree":"engineering","eng_branch":"computer","ncc_c":"none","cpl":False})
                ok(d.get('AFCAT-F')=='no',f'{day} AFCAT Flying for born 1 Mar 2004 is {d.get("AFCAT-F")}')
                d=await verdicts(pg,{"dob":"2009-05-01","sex":"male","marital":"unmarried","edu":"12_appearing","stream12":"pcm","pcm_pct":80,"ncc_c":"none","cpl":False})
                ok(d.get('TES')=='check',f'{day} TES for a Class 12 student is {d.get("TES")}')
                sub=await pg.evaluate("document.querySelector('#ledger li[data-entry=\"NDA\"] .sub').textContent")
                ok('Next course' in sub,f'{day} NDA card does not say it is the next course: {sub}')
            ok(not errs,f'{day} errors {errs[:3]}')
            await pg.close()
        await b.close()
asyncio.run(main())
print('\n'.join(fails) if fails else 'time: all passed');sys.exit(1 if fails else 0)

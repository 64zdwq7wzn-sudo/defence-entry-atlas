# Footer copyright on every view, new tri-service logo, and the feedback form.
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
            await pg.goto(URL+'#check');await pg.wait_for_timeout(400)
            for v in ['check','entries','calendar','numbers','journey','soldiers','ranks','services','sources']:
                await pg.click(f'.tab[data-go="{v}"]');await pg.wait_for_timeout(120)
                cp=await pg.evaluate("(()=>{const e=document.querySelector('footer .copy');if(!e)return null;const r=e.getBoundingClientRect();const wr=document.querySelector('footer .wrap'),cs=getComputedStyle(wr),edge=wr.getBoundingClientRect().right-parseFloat(cs.paddingRight);return {t:e.textContent.trim(),right:Math.abs(edge-r.right),vis:!!e.offsetParent}})()")
                ok(cp and cp['t']=='© 2026 Defence Entry Atlas. All rights reserved.' and cp['vis'],f'{w} {v} copyright line {cp}')
                if cp: ok(cp['right']<=1,f'{w} {v} copyright not at right ({cp["right"]})')
            # logo: shield in three service colours, no old compass-needle mark
            fills=await pg.evaluate("[...document.querySelectorAll('.brand svg rect')].map(r=>r.getAttribute('fill')).join()")
            ok(fills=='#b3242c,#16295c,#3b8bcc',f'{w} brand panels {fills}')
            ok(await pg.evaluate("!!document.querySelector('link[rel=icon]')"),f'{w} no favicon')
            # feedback form
            await pg.click('footer .fbk');await pg.wait_for_timeout(300)
            ok(await pg.evaluate("document.getElementById('drawer').classList.contains('on')"),f'{w} feedback drawer not open')
            for fid in ('fbRole','fbMsg','fbEmail'):
                lab=await pg.evaluate(f"!!document.querySelector('label[for={fid}]')")
                ok(lab,f'{w} {fid} has no visible label')
            await pg.click('#fbForm button[type=submit]');await pg.wait_for_timeout(200)
            inv=await pg.evaluate("document.getElementById('fbMsg').getAttribute('aria-invalid')")
            ok(inv=='true',f'{w} empty message not flagged ({inv})')
            foc=await pg.evaluate("document.activeElement.id");ok(foc=='fbMsg',f'{w} focus not on first bad field ({foc})')
            await pg.fill('#fbMsg','The JAG entry age limit looks off by a year.')
            await pg.fill('#fbEmail','not-an-email')
            await pg.click('#fbForm button[type=submit]');await pg.wait_for_timeout(200)
            ok(await pg.evaluate("document.getElementById('fbEmail').getAttribute('aria-invalid')")=='true',f'{w} bad email not flagged')
            ok(await pg.evaluate("document.getElementById('fbMsg').getAttribute('aria-invalid')")!='true',f'{w} message still flagged')
            sent=await pg.evaluate("!!document.querySelector('#fbForm [data-sent]')")
            ok(not sent,f'{w} success shown without a real send')
            # a good message goes to Formspree as JSON; success shows only after it answers
            got=[]
            async def fake(route,req):
                got.append(req.post_data);await route.fulfill(status=200,content_type='application/json',body='{"ok":true}')
            await pg.route('https://formspree.io/f/xjyrrjoa',fake)
            await pg.fill('#fbEmail','')
            await pg.click('#fbForm button[type=submit]');await pg.wait_for_timeout(400)
            ok(got and 'JAG entry age limit' in got[0],f'{w} nothing posted to Formspree {got}')
            ok(await pg.evaluate("!!document.querySelector('#fbForm [data-sent]')"),f'{w} no success line after a real send')
            # Formspree refuses: show its own reason
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
            await pg.unroute('https://formspree.io/f/xjyrrjoa')
            await pg.route('https://formspree.io/f/xjyrrjoa',lambda r,q: r.fulfill(status=403,content_type='application/json',body='{"error":"reCAPTCHA failed","errors":[{"code":"RECAPTCHA","message":"Form should not have reCAPTCHA enabled for AJAX submissions"}]}'))
            await pg.click('footer .fbk');await pg.wait_for_timeout(300)
            await pg.fill('#fbMsg','Second test message for the form.')
            await pg.click('#fbForm button[type=submit]');await pg.wait_for_timeout(400)
            st=await pg.inner_text('#fbForm [data-form-status]')
            ok('reCAPTCHA' in st,f'{w} Formspree reason not shown: {st}')
            # Formspree unreachable in the background (file:// page, blocked request): fall back to Formspree's own page in a new tab
            await pg.unroute('https://formspree.io/f/xjyrrjoa')
            await pg.route('https://formspree.io/f/xjyrrjoa',lambda r,q: r.abort())
            pops=[]
            pg.context.on('page',lambda np: pops.append(np))
            await pg.click('#fbForm button[type=submit]');await pg.wait_for_timeout(500)
            st=await pg.inner_text('#fbForm [data-form-status]')
            ok('Formspree' in st,f'{w} no fallback message: {st}')
            ok(await pg.evaluate("!!document.querySelector('#fbForm button[type=submit]').disabled")==False,f'{w} send button left disabled')
            fin=await pg.query_selector('#fbFinish')
            ok(fin is not None,f'{w} no button to finish sending on Formspree')
            if fin:
                await fin.click();await pg.wait_for_timeout(600)
            ok(len(pops)>=1,f'{w} no Formspree tab opened')
            for np in pops: await np.close()
            ok(not await pg.evaluate("!!document.querySelector('#fbForm [data-sent]')"),f'{w} success shown after a failed send')
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
            # entry drawer offers feedback on that entry
            await pg.click('.tab[data-go="entries"]');await pg.wait_for_timeout(200)
            await pg.click('.ent >> nth=0');await pg.wait_for_timeout(300)
            ok(await pg.query_selector('#dBody .fbk') is not None,f'{w} entry drawer has no feedback link')
            ov=await pg.evaluate("document.documentElement.scrollWidth>innerWidth");ok(not ov,f'{w} horizontal overflow')
            ok(not errs,f'{w} errors {errs}')
        await b.close()
asyncio.run(main())
print('\n'.join(fails) if fails else 'feedback: all passed');sys.exit(1 if fails else 0)

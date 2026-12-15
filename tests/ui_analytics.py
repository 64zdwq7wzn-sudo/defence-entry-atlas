# PostHog analytics: loads only on the live domain, sends named events with no personal answers,
# and keeps the questionnaire and results out of autocapture.
import asyncio,sys,json,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
INDEX=(ROOT/'public'/'index.html').as_uri()
fails=[]
def ok(c,m):
    if not c: fails.append(m)
FAKE="window.__ph=1;window.__ev=[];window.posthog={capture:(n,p)=>window.__ev.push([n,p||{}])};"
PERSONAL=('2004-03-03','2006-05-10','unmarried','married','male','female','mechanical','engineering','171','72')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        # 1. Off the live domain nothing loads and nothing is sent.
        pg=await b.new_page();reqs=[];pg.on('request',lambda r:reqs.append(r.url))
        await pg.goto(INDEX+'#check');await pg.wait_for_timeout(500)
        ok(not any('posthog' in u for u in reqs),'PostHog requested off the live domain')
        ok(await pg.evaluate("!window.__ph"),'analytics flag set off the live domain')
        ok(await pg.evaluate("typeof phEv==='function'"),'phEv helper missing')
        ok(await pg.evaluate("(()=>{try{phEv('x',{});return true}catch(e){return false}})()"),'phEv throws when PostHog is absent')
        html=await pg.content()
        ok("posthog.init('phc_DmYvcKMcVJrCy4Nmg9xqgSwXmeScByzYeL24aYsqFvwM'" in html,'project token not in page')
        ok("api_host:'https://us.i.posthog.com'" in html,'US host not set')
        ok('disable_session_recording:true' in html and 'mask_all_text:true' in html,'privacy options missing')
        await pg.close()
        # 2. With a stand-in PostHog, the named events fire.
        for w in (1280,390):
            ctx=await b.new_context(viewport={'width':w,'height':900});await ctx.add_init_script(FAKE)
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(INDEX+'#check');await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(300)
            for sel in ('#wizard','#results','#solForm','#solOut'):
                ok(await pg.evaluate(f"document.querySelector('{sel}').classList.contains('ph-no-capture')"),f'{w} {sel} not excluded from autocapture')
            await pg.fill('#in-dob','2004-03-03');await pg.click('#wizNext')
            for v in ['male','unmarried','degree','pcm','engineering','mechanical','none','false']:
                await pg.click(f'#wizard .chip[data-v="{v}"]');await pg.wait_for_timeout(40)
            await pg.wait_for_timeout(200)
            await pg.click('.tab[data-go="entries"]');await pg.wait_for_timeout(150)
            await pg.click('button.ent[data-entry="TES"]');await pg.wait_for_timeout(150)
            await pg.click('#drawer .trk');await pg.wait_for_timeout(100)
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(100)
            await pg.click('.tab[data-go="soldiers"]');await pg.click('.ntab[data-s="check"]');await pg.wait_for_timeout(150)
            await pg.fill('[data-k="dob"]','2006-05-10');await pg.dispatch_event('[data-k="dob"]','change')
            for k,v in [('height','171'),('agg10','60'),('min10','40'),('agg12','72'),('min12','55'),('eng12','65')]:await pg.fill(f'[data-k="{k}"]',v)
            await pg.wait_for_timeout(4500)
            ev=await pg.evaluate("window.__ev");names=[e[0] for e in ev]
            ok(names.count('checker_started')==1,f'{w} checker_started {names.count("checker_started")}')
            done=[e[1] for e in ev if e[0]=='checker_completed']
            ok(len(done)==1 and set(done[0])=={'yes','check','later','no'} and sum(done[0].values())==13,f'{w} checker_completed {done}')
            ok(['view_opened',{'view':'entries'}] in ev,f'{w} view_opened entries missing')
            ok(['entry_opened',{'entry':'TES'}] in ev,f'{w} entry_opened missing')
            ok(['tracker_added',{'entry':'TES'}] in ev,f'{w} tracker_added missing')
            sol=[e[1] for e in ev if e[0]=='soldier_checked']
            ok(len(sol)==1 and sum(sol[0].values())==20,f'{w} soldier_checked {sol}')
            blob=json.dumps(ev)
            ok(not any(x in blob for x in PERSONAL),f'{w} personal answer sent: {blob[:300]}')
            ok(not errs,f'{w} page errors {errs}')
            await ctx.close()
        # 3. Privacy note names PostHog and says answers are not sent.
        pg=await b.new_page();await pg.goto(INDEX+'#check');await pg.wait_for_timeout(300)
        pv=await pg.evaluate("[...document.querySelectorAll('.acc')].find(a=>/Privacy/.test(a.querySelector('summary').textContent)).textContent")
        ok('PostHog' in pv and 'answers' in pv,'privacy note does not explain PostHog')
        await b.close()
    print('analytics:','all passed' if not fails else '\n'.join(fails))
    sys.exit(1 if fails else 0)
asyncio.run(main())

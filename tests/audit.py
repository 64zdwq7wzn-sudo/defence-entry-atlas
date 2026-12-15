# Pre-launch audit: overflow, console errors, text contrast, tap size, count claims, past dates shown as upcoming.
import asyncio,re,json,sys
from playwright.async_api import async_playwright
import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
INDEX=(ROOT/'public'/'index.html').as_uri()
SHOTS=ROOT/'shots';SHOTS.mkdir(exist_ok=True)
URL=INDEX
VIEWS=['check','entries','calendar','numbers','journey','soldiers','ranks','services','sources']
JS_CONTRAST=r"""(()=>{const out=[];const lum=c=>{const srgb=/^color\(srgb/.test(c);const m=c.replace(/^color\(srgb/,'').match(/[\d.]+/g);if(!m)return null;let [r,g,b,a]=m.map(Number);if(srgb){r*=255;g*=255;b*=255;}return {r,g,b,a:a===undefined?1:a};};
const rel=({r,g,b})=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const bgOf=el=>{let e=el;while(e){const s=getComputedStyle(e);const c=lum(s.backgroundColor);if(s.backgroundImage&&s.backgroundImage!=='none'&&!/gradient/.test(s.backgroundImage))return null;if(/gradient/.test(s.backgroundImage)){const m=s.backgroundImage.match(/rgba?\([^)]+\)/);if(m)return lum(m[0]);}if(c&&c.a>0.9)return c;e=e.parentElement;}return {r:255,g:255,b:255,a:1}};
document.querySelectorAll('.view.on *, header *, footer *').forEach(el=>{if(!el.offsetParent&&getComputedStyle(el).position!=='fixed')return;
 const t=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');if(!t)return;
 if(el.closest('svg'))return;const s=getComputedStyle(el);if(s.visibility==='hidden'||+s.opacity<0.5)return;
 const fg=lum(s.color),bg=bgOf(el);if(!fg||!bg)return;const L1=rel(fg),L2=rel(bg);const cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
 const big=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.66&&+s.fontWeight>=700);const need=big?3:4.5;
 if(cr<need)out.push([Math.round(cr*100)/100,need,t.slice(0,50),s.color,el.className&&el.className.baseVal===undefined?el.className:'']);});return out;})()"""
fails=[];warns=[]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w in (320,360,390,414,768,834,1024,1280,1440,1920):
            pg=await b.new_page(viewport={'width':w,'height':900});errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
            await pg.emulate_media(reduced_motion='reduce')
            await pg.goto(URL);await pg.wait_for_timeout(500)
            for v in VIEWS:
                await pg.click(f'.tab[data-go="{v}"]');await pg.wait_for_timeout(250)
                sw=await pg.evaluate("document.documentElement.scrollWidth")
                if sw>w: fails.append(f'{w} {v} overflow {sw}')
                if w in (390,1280):
                    for c in await pg.evaluate(JS_CONTRAST):
                        (fails if c[0]<c[1]-0.3 else warns).append(f'{w} {v} contrast {c}')
                if w==390:
                    small=await pg.evaluate("""[...document.querySelectorAll('.view.on button, .view.on a, header button, footer button')].filter(e=>e.offsetParent&&!e.closest('p,li,td,dd')).map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.height),(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,30),e.className]}).filter(x=>x[0]>0&&x[0]<32)""")
                    for s in small: warns.append(f'{w} {v} small tap {s}')
            if errs: fails.append(f'{w} console errors {errs[:3]}')
            if w==1280:
                info=await pg.evaluate("""(()=>{const A=window.OENapp||{};return {}})()""")
                await pg.click('.tab[data-go="check"]');await pg.wait_for_timeout(200)
                txt=await pg.inner_text('body')
                for m in re.findall(r'[^.\n]*\b(?:thirteen|13|twenty|20|seven|five|six)\b[^.\n]*(?:entr|ways)[^.\n]*',txt,re.I): warns.append('count claim: '+m.strip()[:140])
                await pg.click('.tab[data-go="entries"]');await pg.wait_for_timeout(200)
                n=await pg.evaluate("document.querySelectorAll('.view.on .ent').length");warns.append(f'entries cards {n}')
                vh=await pg.inner_text('.view.on .vh');warns.append('entries head: '+vh.replace('\n',' ')[:300])
                past=await pg.evaluate("""(()=>{const T=new Date('2026-12-15');const out=[];document.querySelectorAll('#ticker .tk').forEach(b=>{out.push(b.textContent)});return out})()""")
                warns.append('ticker: '+' | '.join(past))
            await pg.close()
        await b.close()
asyncio.run(main())
print('FAILS',len(fails));print('\n'.join(fails));print('WARNS',len(warns));print('\n'.join(w for w in warns if 'small tap' not in w));sys.exit(1 if fails else 0)

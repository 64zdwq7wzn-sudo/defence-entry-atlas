import json,pathlib,shutil
ROOT=pathlib.Path(__file__).resolve().parent
SRC=ROOT/'site'
OUT=ROOT/'public'
t=open(str(SRC)+'/template.html').read()
eng=open(str(SRC)+'/js/engine.js').read()
ins=open(str(SRC)+'/js/insights.js').read()
rules=json.dumps(json.load(open(str(SRC)+'/data/rules.json')),ensure_ascii=False)
cy=json.dumps(json.load(open(str(SRC)+'/data/cycles.json')),ensure_ascii=False)
army=json.dumps(json.load(open(str(SRC)+'/data/army.json')),ensure_ascii=False)
sol=json.dumps(json.load(open(str(SRC)+'/data/soldiers.json')),ensure_ascii=False)
rk=json.dumps(json.load(open(str(SRC)+'/data/ranks.json')),ensure_ascii=False)
sj=open(str(SRC)+'/js/soldier.js').read()
v2=open(str(SRC)+'/js/views2.js').read()
sv=json.dumps(json.load(open(str(SRC)+'/data/services.json')),ensure_ascii=False)
af=json.dumps(json.load(open(str(SRC)+'/data/afcat.json')),ensure_ascii=False)
import base64
fd=base64.b64encode(open(str(SRC)+'/fonts/bricolage-grotesque-latin-standard-normal.woff2','rb').read()).decode()
ft=base64.b64encode(open(str(SRC)+'/fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2','rb').read()).decode()
import urllib.parse
logo=open(str(SRC)+'/brand/mark.svg').read()
logo_inline=logo.replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 236">','<svg viewBox="0 0 200 236" aria-hidden="true">')
fav='data:image/svg+xml,'+urllib.parse.quote(logo)
for k,v in [('<!--LOGO-->',logo_inline),('/*FAVICON*/',fav),('/*FONT_DISPLAY*/',fd),('/*FONT_TEXT*/',ft),('/*ENGINE*/',eng),('/*INSIGHTS*/',ins),('/*RULES*/',rules),('/*CYCLES*/',cy),('/*ARMY*/',army),('/*SOL*/',sol),('/*RANKS*/',rk),('/*SOLDIER*/',sj),('/*ART*/',open(str(SRC)+'/js/art.js').read()),('/*VIEWS2*/',v2),('/*AFCAT*/',af),('/*SERVICES*/',sv)]:
    assert t.count(k)==1,k; t=t.replace(k,v)
OUT.mkdir(exist_ok=True)
(OUT/'index.html').write_text(t)
for f in ('og.png','apple-touch-icon.png'):shutil.copy(SRC/'brand'/f,OUT/f)
print('built public/index.html',len(t),'bytes')

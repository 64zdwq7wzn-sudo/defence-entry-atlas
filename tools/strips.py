import sys,re,subprocess,html,os,tempfile
from PIL import Image
# args: out.png then triples pdf|regex|nlines
out=sys.argv[1]; specs=sys.argv[2:]
strips=[]
DPI=110; S=DPI/72
cache={}
for spec in specs:
    pdf,rx,nl=spec.split('|'); nl=int(nl)
    if pdf not in cache:
        x=subprocess.run(['pdftotext','-bbox-layout',pdf,'-'],capture_output=True,text=True).stdout
        pages=x.split('<page ')[1:]
        cache[pdf]=pages
    found=False
    for pi,pg in enumerate(cache[pdf]):
        lines=re.findall(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>',pg,re.S)
        for li,(x0,y0,x1,y1,body) in enumerate(lines):
            txt=' '.join(html.unescape(w) for w in re.findall(r'>([^<]*)</word>',body))
            if re.search(rx,txt):
                ys=[float(l[1]) for l in lines[li:li+nl]]+[float(lines[min(li+nl-1,len(lines)-1)][3])]
                y0=min(ys);y1=max(ys)
                png=os.path.join(tempfile.gettempdir(),'strip_')+f'{os.path.basename(pdf)[:8]}_{pi+1}'
                if not os.path.exists(png+'.png'):
                    subprocess.run(['pdftoppm','-f',str(pi+1),'-l',str(pi+1),'-r',str(DPI),'-png','-singlefile',pdf,png])
                im=Image.open(png+'.png')
                strips.append((f'{os.path.basename(pdf)[:8]} p{pi+1}',im.crop((0,max(0,int(y0*S)-6),im.width,int(y1*S)+6))))
                found=True;break
        if found:break
    if not found: print('NOT FOUND',spec)
W=max(s.width for _,s in strips); H=sum(s.height+4 for _,s in strips)
canvas=Image.new('RGB',(W,H),'white');y=0
from PIL import ImageDraw
for lab,s in strips:
    canvas.paste(s,(0,y));ImageDraw.Draw(canvas).text((2,y),lab,fill='red');y+=s.height+4
canvas.save(out);print(out,canvas.size)

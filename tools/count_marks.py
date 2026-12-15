import re,sys,collections,json
out={}
for f in sys.argv[1:]:
    svc=None; per=collections.defaultdict(list); rows=0
    for line in open(f,encoding='utf-8',errors='ignore'):
        m=re.search(r'SERVICE\s*:\s*(.+)',line)
        if m: svc=m.group(1).strip()
        r=re.match(r'^\s*(\d{1,4})\s+(\d{6,8})\s+\S',line)
        if r:
            per[svc].append((int(r.group(1)),r.group(2))); rows+=1
    res={}
    allrolls=[]
    for s,l in per.items():
        srs=[a for a,_ in l]
        res[str(s)]={"rows":len(l),"max_srno":max(srs),"srno_continuous":sorted(srs)==list(range(1,len(srs)+1)),"unique_rolls":len(set(b for _,b in l))}
        allrolls+= [b for _,b in l]
    res["_all"]={"rows":len(allrolls),"unique_rolls":len(set(allrolls))}
    out[f]=res
print(json.dumps(out,indent=1))

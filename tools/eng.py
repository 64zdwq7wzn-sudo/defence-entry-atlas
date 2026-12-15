import sys,re
f,s,e=sys.argv[1],sys.argv[2],sys.argv[3]
lim=int(sys.argv[4]) if len(sys.argv)>4 else 200
L=[l.rstrip() for l in open(f,encoding='utf-8',errors='ignore') if l.strip() and not re.search('[ऀ-ॿ]',l)]
on=False;n=0
for l in L:
    if not on and re.search(s,l): on=True
    if on:
        if n>0 and re.search(e,l): break
        print(l); n+=1
        if n>=lim: break

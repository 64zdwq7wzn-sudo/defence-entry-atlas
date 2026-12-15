# Defence Entry Atlas mark: a shield in the three service colours (Army red, Navy blue, Air Force sky blue)
# with an eight-point compass star (the atlas) and a brass rim. Original drawing; no national flag,
# Ashoka Chakra, State Emblem or service crest is used or imitated.
import math
C=(100,120)
def star():
    out=[]
    for i in range(8):
        a=-90+i*45; L=84 if i==0 else (76 if i%2==0 else 34); b=12 if i%2==0 else 9
        tip=(C[0]+L*math.cos(math.radians(a)),C[1]+L*math.sin(math.radians(a)))
        for side,shade in ((-1,"lt"),(1,"dk")):
            ba=math.radians(a+side*45); base=(C[0]+b*math.cos(ba),C[1]+b*math.sin(ba))
            cls=("n-"+shade) if i==0 else shade
            out.append('<path class="%s" d="M%.1f %.1fL%.1f %.1fL%.1f %.1fZ"/>'%(cls,C[0],C[1],*tip,*base))
    return "".join(out)
SHIELD="M100 8L188 36V114C188 172 150 210 100 228C50 210 12 172 12 114V36Z"
def mark(idp="dea"):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 236">'
     '<defs><clipPath id="%s-c"><path d="%s"/></clipPath></defs>'
     '<style>.lt{fill:#f4eed8}.dk{fill:#c9bb8f}.n-lt{fill:#e7bd57}.n-dk{fill:#b48a2c}</style>'
     '<path d="%s" fill="#1c2410" stroke="#1c2410" stroke-width="14" stroke-linejoin="round"/>'
     '<g clip-path="url(#%s-c)"><rect x="0" y="0" width="70.7" height="236" fill="#b3242c"/><rect x="70.7" y="0" width="58.6" height="236" fill="#16295c"/><rect x="129.3" y="0" width="70.7" height="236" fill="#3b8bcc"/>'
     '</g>'
     '<path d="%s" fill="none" stroke="#d0a441" stroke-width="6" stroke-linejoin="round"/>'
     '%s<circle cx="100" cy="120" r="7.5" fill="#d0a441" stroke="#1c2410" stroke-width="3"/></svg>')%(idp,SHIELD,SHIELD,idp,SHIELD,star())
if __name__=="__main__":
    open(__import__("pathlib").Path(__file__).resolve().parent/"mark.svg","w").write(mark())
    print("ok")

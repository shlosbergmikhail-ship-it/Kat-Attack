# Gemalte Levelsteine im Mattturm (Johannes 27.12.): Das Motiv steht direkt auf einer grauen Steinstufe in der Form der Holzstufen; vier Bilder nebeneinander in bilder/turm-steine.webp
# Vorher: steine-putzen.py (Sterne an der Laterne und Kreuz der Dame übermalt). Aufruf: python3 tools/turm/steine.py
import os,numpy as np,cairocffi as c
from scipy import ndimage as nd
from PIL import Image,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); V=os.path.join(R,'docs/bilder/figuren/'); W,H=360,490; E=W/88 # E = Bildpunkte je Kartenpunkt
# Motive ohne den gemalten runden Sockel: ab der Höhe y0 gilt nur noch die Umrisslinie. (y0, Umriss, Mitte x, Fuß y, Größe)
M=[(576,[(406,570),(395,600),(382,622),(386,642),(382,665),(392,686),(425,703),(470,712),(512,716),(556,712),(600,703),(635,686),(645,665),(637,642),(642,622),(630,597),(617,582),(615,570)],512,716,.44),
   (494,[(300,488),(294,517),(300,536),(278,561),(275,583),(281,597),(277,614),(291,631),(325,644),(381,648),(397,680),(425,687),(469,682),(500,663),(578,651),(587,665),(612,668),(631,671),(662,682),(697,668),(704,659),(728,656),(737,630),(729,615),(741,608),(743,586),(745,561),(741,542),(728,517),(731,488),(558,488),(555,511),(559,527),(543,552),(550,574),(560,590),(544,586),(500,562),(509,554),(487,535),(453,529),(427,536),(432,517),(431,488)],512,684,.43),
   (520,[(198,514),(200,611),(247,631),(290,615),(290,585),(306,590),(331,595),(349,578),(369,580),(381,568),(400,565),(441,560),(470,552),(459,589),(441,630),(444,656),(475,677),(509,681),(544,677),(575,658),(579,624),(556,592),(549,556),(597,559),(622,551),(700,577),(700,636),(719,640),(753,570),(751,606),(787,617),(828,604),(830,514)],514,681,.385),
   (596,[(368,590),(374,598),(388,608),(406,613),(401,628),(399,690),(427,710),(465,722),(520,727),(580,722),(610,708),(628,690),(626,628),(618,613),(640,606),(656,596),(662,590)],514,727,.47)]
def frei(x):
    x=x.astype(float); r,g,b=x[...,0],x[...,1],x[...,2]; m=g-np.maximum(r,b); Q=np.median(m[:30]); q=m/Q
    l,n=nd.label(q>.42); rand=np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]); weg=np.isin(l,rand[rand>0])|nd.binary_opening(q>.4,iterations=2)
    nah=nd.binary_dilation(weg,iterations=4); al=np.where(nah,1-np.clip((q-.1)/.4,0,1),1); al[weg]=0
    C=x.copy(); C[...,1]=np.minimum(g,np.maximum(r,b)+3); return np.dstack([C,al*255]).clip(0,255).astype(np.uint8)
def stufe(): # graue Steinstufe: Oberseite 18, Vorderseite 28 Kartenpunkte hoch, 66 breit
    s=c.ImageSurface(c.FORMAT_ARGB32,W,H); g=c.Context(s); g.scale(E,E); g.set_line_join(1); g.set_line_cap(1); F=lambda h:g.set_source_rgb(*(int(h[i:i+2],16)/255 for i in (0,2,4)))
    l,r,o,v,u=11,77,72.5,90.7,118.5
    def eck(p): g.move_to(*p[0]); [g.line_to(*q) for q in p[1:]]; g.close_path()
    eck([(l+7,o),(r-7,o),(r,v),(l,v)]); F('B9B4C0'); g.fill_preserve(); F('17121A'); g.set_line_width(2.4); g.stroke()
    eck([(l+9.5,o+2.4),(r-9.5,o+2.4),(r-10.5,o+5),(l+10.5,o+5)]); F('D6D2DB'); g.fill()
    g.rectangle(l,v,r-l,u-v); p=c.LinearGradient(0,v,0,u); p.add_color_stop_rgb(0,.60,.58,.64); p.add_color_stop_rgb(1,.46,.44,.51); g.set_source(p); g.fill_preserve(); F('17121A'); g.stroke()
    F('CFCAD6'); g.set_line_width(2); g.move_to(l+3,v+2.8); g.line_to(r-3,v+2.8); g.stroke()
    F('4A4554'); g.set_line_width(1.5)
    for q in ([(l+9,v+1),(l+11,v+8),(l+8,v+13)],[(r-8,u-1),(r-10,u-9),(r-6,u-14)],[(r-14,v+1),(r-13,v+6)],[(l+5,u-1),(l+7,u-6)]): g.move_to(*q[0]); [g.line_to(*z) for z in q[1:]]; g.stroke()
    a=np.ndarray((H,W,4),np.uint8,bytes(s.get_data())); return Image.fromarray(a[...,[2,1,0,3]].copy())
Z=Image.new('RGBA',(4*W,H))
for i,(y0,P,mx,fu,f) in enumerate(M):
    o=frei(np.array(Image.open(V+f'turm-stein-{i+1}.jpg').convert('RGB'))); m=Image.new('L',(2048,2048)); ImageDraw.Draw(m).polygon([(2*x,2*y) for x,y in P],fill=255); m=np.array(m.resize((1024,1024),Image.LANCZOS))
    o[y0:,:,3]=np.minimum(o[y0:,:,3],m[y0:]); o[y0:,:,3]=np.where(m[y0:]>250,np.maximum(o[y0:,:,3],255*(m[y0:]>250)),o[y0:,:,3])
    l,n=nd.label(o[...,3]>110); g=nd.sum(o[...,3]>110,l,range(1,n+1)); o[~nd.binary_dilation(np.isin(l,[k+1 for k,v in enumerate(g) if v>3000]),iterations=2),3]=0
    im=Image.fromarray(o); im=im.resize((round(1024*f),round(1024*f)),Image.LANCZOS); T=stufe(); yf=round(86.5*E)
    S=Image.new('RGBA',(W,H)); xs=np.where(m[max(P,key=lambda p:p[1])[1]-60:].any(0))[0]; b=(xs[-1]-xs[0])*f/2; ImageDraw.Draw(S).ellipse([W/2-b-8,yf-34,W/2+b+14,yf+8],fill=(23,18,26,90)); T.alpha_composite(S)
    A=Image.new('RGBA',(W,H)); A.paste(im,(round(W/2-mx*f),round(yf-fu*f))); T.alpha_composite(A); Z.paste(T,(i*W,0))
Z.save(os.path.join(R,'bilder/turm-steine.webp'),quality=86,method=6); print(os.path.getsize(os.path.join(R,'bilder/turm-steine.webp'))//1024,'KB')
S=Image.new('RGBA',Z.size,(60,75,120,255)); S.alpha_composite(Z); S.convert('RGB').save('/tmp/steine.png')

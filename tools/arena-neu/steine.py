# Fünf Kartensteine der Katzenarena (Johannes 26.12.): Bühne und Staubwolke von Scenario (Seed 2612), Figuren aus Kapitel 1
import sys; sys.path.insert(0,'/home/claude/ka/kick')
import numpy as np, cv2, cut, math
from PIL import Image, ImageDraw, ImageFilter
D='/home/claude/kat-arena/docs/bilder/figuren/'; g=Image.open(D+'stationen-figuren-gold.jpg').convert('RGB'); w,h=g.width/3,g.height/2
def hol(i):
    c=g.crop((round(i%3*w),round(i//3*h),round((i%3+1)*w),round((i//3+1)*h))); c=c.resize((c.width*2,c.height*2),Image.LANCZOS); c.save('/tmp/an.png'); im=cut.frei('/tmp/an.png',False)
    a=np.array(im).astype(np.float32); r,gg,b,al=[a[...,k] for k in range(4)]
    mx=a[...,:3].max(2); mn=a[...,:3].min(2); s=(mx-mn)/np.maximum(mx,1); gold=np.clip((s-.42)/.15,0,1)*np.clip((mx-110)/40,0,1); L=(mx/255)[...,None]
    br=np.array([150,98,62])*np.clip(L*1.05,0,1.1); a[...,:3]=a[...,:3]*(1-gold[...,None])+br*gold[...,None]
    im=Image.fromarray(a.clip(0,255).astype(np.uint8)); bb=im.getchannel('A').point(lambda v:255*(v>60)).getbbox(); return im.crop(bb)
F=dict(zip('RBQKNP',(hol(i) for i in range(6))))
def dunkel(im):
    a=np.array(im).astype(np.float32); L=(a[...,:3]@np.array([.3,.59,.11]))/255; L=np.clip((L-.15)/.8,0,1)[...,None]; a[...,:3]=np.array([44,25,18])*(1-L)+np.array([132,88,62])*L; return Image.fromarray(a.clip(0,255).astype(np.uint8))

q=Image.open('ebqnDaj2.png').convert('RGB'); S=1
def teil(f):
    im=cut.frei(f,False); a=np.array(im); n,l,st,_=cv2.connectedComponentsWithStats((a[...,3]>60).astype(np.uint8)); a[l!=1+st[1:,4].argmax(),3]=0; im=Image.fromarray(a); return im.crop(im.getchannel('A').point(lambda v:255*(v>60)).getbbox())
B=teil('ebqnDaj2.png'); B=B.resize((950,round(B.height*950/B.width)),Image.LANCZOS)
C=teil('i4xMQ3JN.png'); C=C.resize((800,round(C.height*800/C.width)),Image.LANCZOS); print(B.size,C.size)
OB=330; BW,BH=B.size   # Platz über der Bühne
def leer(): o=Image.new('RGBA',(BW+120,BH+OB)); o.alpha_composite(B,(60,OB)); return o
def fig(p,hh):
    im=dunkel(F[p.upper()]) if p.islower() else F[p]; k=hh/im.height; return im.resize((round(im.width*k),round(hh)),Image.LANCZOS)
def stell(o,p,x,y,hh,dreh=0,schatten=True):  # x: 0..1 über die Bühne, y: 0..1 über den Sand
    im=fig(p,hh); X=60+x*BW; Y=OB+BH*(.52+.27*y)
    if schatten:
        s=Image.new('RGBA',o.size); w=im.width*(.5 if not dreh else .8); ImageDraw.Draw(s).ellipse([X-w,Y-26,X+w*1.12,Y+12],(80,44,16,120)); o.alpha_composite(s.filter(ImageFilter.GaussianBlur(6)))
    if dreh: im=im.rotate(dreh,expand=True,resample=Image.BICUBIC)
    o.alpha_composite(im,(max(0,round(X-im.width/2)),max(0,round(Y-im.height))))
def frei_dreh(o,p,cx,cy,hh,dreh):
    im=fig(p,hh).rotate(dreh,expand=True,resample=Image.BICUBIC); o.alpha_composite(im,(max(0,round(cx-im.width/2)),max(0,round(cy-im.height/2))))
def fertig(n,o):
    o=o.crop(o.getchannel('A').point(lambda v:255*(v>40)).getbbox()); k=440/BW; o=o.resize((round(o.width*k),round(o.height*k)),Image.LANCZOS); o.save(f'/home/claude/kat-arena/bilder/arena-stein-{n}.webp',quality=90,method=6); o.save(f'sk{n}.png'); print(n,o.size)
# 1 Bauernschlacht: Rauferei in der Staubwolke
o=leer(); mx,my=60+BW*.5,OB+BH*.42
frei_dreh(o,'P',mx-205,my-95,370,40); frei_dreh(o,'p',mx+200,my-115,370,-38); frei_dreh(o,'P',mx+75,my-190,330,-10); frei_dreh(o,'p',mx-60,my-180,330,14)
w=np.array(C).astype(np.float32); hell=np.clip((w[...,:3].min(2)-150)/60,0,1)[...,None]; w[...,:3]*=1-hell*(1-np.array([1.0,.94,.74])); w=Image.fromarray(w.clip(0,255).astype(np.uint8)); w=w.resize((round(C.width*.60),round(C.height*.60)),Image.LANCZOS); o.alpha_composite(w,(round(mx-w.width/2),round(my-w.height*.36)))
frei_dreh(o,'p',mx-265,my+112,300,68); frei_dreh(o,'P',mx+268,my+108,300,-70)
fertig(1,o)

# Steine 2 bis 5: Hier wird geschlagen (Johannes 26.12.): Knall, Staub, Schwung und purzelnde Gegner
w=np.array(C).astype(np.float32); hell=np.clip((w[...,:3].min(2)-150)/60,0,1)[...,None]; w[...,:3]*=1-hell*(1-np.array([1.0,.96,.80])); STAUB=Image.fromarray(w.clip(0,255).astype(np.uint8))
aa=np.array(STAUB); n_,l_,st_,_=cv2.connectedComponentsWithStats((aa[...,3]>60).astype(np.uint8)); aa[l_!=1+st_[1:,4].argmax(),3]=0; WOLKE=Image.fromarray(aa); WOLKE=WOLKE.crop(WOLKE.getbbox())  # ohne Sternchen
def P(x,y): return 60+x*BW, OB+BH*(.52+.27*y)
def staub(o,x,y,b): X,Y=P(x,y); m=WOLKE.resize((round(b),round(b*WOLKE.height/WOLKE.width*.72)),Image.LANCZOS); o.alpha_composite(m,(max(0,round(X-m.width/2)),round(Y-m.height*.62)))
def knall(o,cx,cy,r,dreh=0):
    K=3; v=Image.new('RGBA',(o.width,o.height)); 
    b=Image.new('RGBA',(int(r*2.6)*K,)*2); d=ImageDraw.Draw(b); c=b.width/2
    def stern(R,f,um=0):
        p=[]
        for k in range(22): a=math.radians(dreh)+math.pi*k/11; q_=R*((1,.92,1.08,.95)[k//2%4] if k%2==0 else .62); p.append((c+q_*math.cos(a)*K,c+q_*math.sin(a)*K))
        d.polygon(p,f); 
        if um: d.line(p+p[:2],U,um*K,joint='curve')
    U=(58,30,18,255); stern(r,(242,150,45,255),7); stern(r*.74,(255,217,90,255)); stern(r*.46,(255,250,225,255))
    b=b.resize((b.width//K,b.height//K),Image.LANCZOS); o.alpha_composite(b,(round(cx-b.width/2),round(cy-b.height/2)))
def schwung(o,cx,cy,r,a0,a1,n=3):
    K=2; b=Image.new('RGBA',(o.width*K,o.height*K)); d=ImageDraw.Draw(b)
    for k in range(n): R=(r+k*20)*K; d.arc([cx*K-R,cy*K-R,cx*K+R,cy*K+R],a0+k*5,a1-k*5,(58,30,18,255),6*K)
    o.alpha_composite(b.resize(o.size,Image.LANCZOS))
def stern5(o,cx,cy,r,dreh=0):
    K=3; b=Image.new('RGBA',(int(r*2.6)*K,)*2); d=ImageDraw.Draw(b); c=b.width/2; p=[(c+(r if k%2==0 else r*.45)*K*math.cos(math.radians(dreh-90+36*k)),c+(r if k%2==0 else r*.45)*K*math.sin(math.radians(dreh-90+36*k))) for k in range(10)]
    d.polygon(p,(255,217,70,255)); d.line(p+p[:2],(58,30,18,255),5*K,joint='curve'); b=b.resize((b.width//K,)*2,Image.LANCZOS); o.alpha_composite(b,(round(cx-b.width/2),round(cy-b.height/2)))
mx=60+BW*.5
# 2 Die Dame räumt auf: Schwung nach rechts, die Bauern fliegen
o=leer(); X,Y=P(.5,.5); frei_dreh(o,'p',mx-290,Y-250,270,55); stell(o,'p',.17,.75,265,82); knall(o,mx+165,Y-190,125,8); frei_dreh(o,'p',mx+280,Y-300,290,-50); staub(o,.47,.85,430)
frei_dreh(o,'Q',mx-15,Y-215,490,-13); stell(o,'p',.81,1.0,265,-76); staub(o,.36,1.0,190); stern5(o,mx+305,Y-130,30,15); stern5(o,mx-215,Y-370,26,-10); fertig(2,o)
# 3 Das Turm-Team: von beiden Seiten, der Bauer fliegt hoch
o=leer(); X,Y=P(.5,.5); knall(o,mx,Y-215,150,5); frei_dreh(o,'p',mx+10,Y-330,280,24); staub(o,.27,.8,300); staub(o,.73,.8,300)
frei_dreh(o,'R',mx-185,Y-165,410,-13); frei_dreh(o,'R',mx+185,Y-165,410,13); staub(o,.5,.95,330); stell(o,'p',.33,1.12,235,80); stell(o,'p',.70,1.12,235,-80); stern5(o,mx-120,Y-400,28,-12); stern5(o,mx+140,Y-395,28,18); fertig(3,o)
# 4 Springer, Läufer, Bauern: der Springer springt drauf, der Läufer rempelt
o=leer(); X,Y=P(.5,.5); frei_dreh(o,'p',mx-275,Y-235,280,50); knall(o,mx-175,Y-110,120,10); staub(o,.72,.95,360); frei_dreh(o,'B',mx-55,Y-190,430,20); knall(o,mx+150,Y-40,105,0); stell(o,'p',.60,1.0,250,72)
im=fig('N',400).rotate(14,expand=True,resample=Image.BICUBIC); o.alpha_composite(im,(round(mx+215-im.width/2),round(Y-235-im.height/2))); schwung(o,mx+185,Y-235,185,-58,-4); stell(o,'P',.30,1.08,260); stern5(o,mx-330,Y-60,26,8); stern5(o,mx+70,Y-385,28,-15); fertig(4,o)
# 5 Könige und Bauern: Der weiße König schlägt einen Bauern, der schwarze König steht weit weg (Könige stehen nie nebeneinander)
o=leer(); X,Y=P(.5,.5); stell(o,'k',.79,.10,320); knall(o,mx+55,Y-190,140,8); frei_dreh(o,'p',mx+135,Y-300,280,-42); staub(o,.32,.85,400)
frei_dreh(o,'K',mx-120,Y-205,490,-14); staub(o,.2,1.0,200); stell(o,'P',.52,1.08,265); stell(o,'p',.79,1.0,265,-76); stern5(o,mx+30,Y-385,28,-12); stern5(o,mx-290,Y-330,26,10); stern5(o,mx+225,Y-165,24,14); fertig(5,o)
z=Image.new('RGB',(1500,440),(240,214,160))
for i in range(5): a=Image.open(f'sk{i+1}.png'); a.thumbnail((292,420)); z.paste(a,(i*300+4,20),a); b=a.copy(); b.thumbnail((120,120)); z.paste(b,(i*300+90,310),b)
z.save('skizzen2.png')

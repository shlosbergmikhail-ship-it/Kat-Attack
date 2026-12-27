# Breite Hafenkarte für Laptop und Tablet quer (Mike 27.12.): Wasser, Ufer, Stege und Trittsteine als ein Bild. Alles aus vorhandenen Bildern, keine Credits.
# Aufruf: python3 tools/hafen-neu/breit.py   Wer in js/katzendorf.js die Maße von HAFEN_BREIT ändert, muss dieses Bild neu bauen.
# Einheiten: Kartenpunkte im Kern (KB x KH); RX, RY = Rand links/rechts und oben/unten, der auf großen Bildschirmen sichtbar wird
import os, cv2, numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator
Z=2; KB,KH=1500,440; RX,RY=260,230; BW,BH=KB+2*RX,KH+2*RY; W,H=BW*Z,BH*Z; f=np.float32
R1,R2,KAI,LI,RE=92,266,366,200,1118
B=os.path.join(os.path.dirname(__file__),'..','..','bilder','')
o=np.array(Image.open(B+'hafen-bucht.webp').convert('RGB'))
# --- Wasser: ruhige Fläche der bisherigen Karte, daneben gespiegelt, weich überblendet
q=cv2.resize(o[330:1512,0:1160],(2300,H),interpolation=cv2.INTER_CUBIC).astype(f); u=q[:,::-1]; w=np.zeros((H,W,3),f); n=2300; ue=500
w[:,W-n:]=q; t=np.linspace(0,1,ue)[None,:,None]; a=W-n; links=u[:,:a+ue]; w[:,:a]=links[:,:a]; w[:,a:a+ue]=links[:,a:a+ue]*(1-t)+w[:,a:a+ue]*t
# --- Ufer links (die Stege kommen vom Land und führen zum Land zurück)
ky=np.arange(H)/Z-RY; S=PchipInterpolator(np.array([-230,-120,-30,60,120,180,240,300,380,460,560,680]),np.array([95,135,170,166,162,168,186,180,146,142,166,130]))(ky)+4*np.sin(ky/23.)
kx=np.arange(W)[None,:]/Z-RX; d=S[:,None]-kx; g=3*np.sin(ky/17.+1)+1.5*np.sin(ky/5.); G=d-46-g[:,None]-8*np.sin(ky/60.)[:,None]
def misch(farbe,m):
    global w; w=w*(1-m[...,None])+np.array(farbe,f)*m[...,None]
stu=lambda v,b=.5: np.clip(v/b+.5,0,1).astype(f)
misch((150,205,240),stu(d+9)*.55); misch((122,190,232),stu(d+5)*.6)
misch((178,132,92),stu(d+1.6)); misch((243,210,166),stu(d)); misch((236,197,150),stu(d-3)*stu(14-d,6)*.55)
misch((92,122,58),stu(G+1.4)); misch((166,196,112),stu(G)); misch((150,182,98),stu(G-60,40)*.5)
rng=np.random.default_rng(4); w=np.ascontiguousarray(w); s_=lambda y: S[int(np.clip((y+RY)*Z,0,H-1))]
def strich(p,c,b): cv2.polylines(w,[np.round((np.array(p)+(RX,RY))*Z*16).astype(np.int32)],False,c,b,cv2.LINE_AA,4)
for y in range(-RY+10,KH+RY-40,58):
    a=np.arange(y,y+26+rng.integers(0,14),3); v=11+rng.integers(0,12); strich([(s_(k)+v+3*np.sin((k-y)/9),k) for k in a],(170,214,245),3)
for _ in range(110):
    y=rng.uniform(8-RY,KH+RY-10); x=s_(y)-64-rng.uniform(0,300)
    if x>-RX+6: [strich([(x+k*3,y),(x+k*4.2,y-6-(k==0)*2)],(96,128,60),2) for k in (-1,0,1)]
for _ in range(24): y=rng.uniform(10-RY,KH+RY-10); x=s_(y)-rng.uniform(16,34); cv2.ellipse(w,(int((x+RX)*Z),int((y+RY)*Z)),(6,4),0,0,360,(214,170,124),2,cv2.LINE_AA)
# --- Bach: läuft unter der linken Hängebrücke hindurch ins Meer, sonst stünde sie auf trockener Wiese (Mike 27.12.)
C=np.array([(-275,212),(-150,217),(-50,222),(18,232),(58,250),(82,276),(104,310),(150,338),(215,352)],float); ct=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(C,axis=0).T))]); T=np.linspace(0,ct[-1],900); cx,cy=[PchipInterpolator(ct,C[:,i])(T) for i in (0,1)]; cb=np.interp(T,[0,ct[3],ct[5],ct[-1]],[11,15,25,33])+1.6*np.sin(T/19.)
fluss=np.full((H,W),-99,f); gy,gx=np.mgrid[0:H,0:W].astype(f); gy=gy/Z-RY; gx=gx/Z-RX; ya,yb,xb=int((150+RY)*Z),int((420+RY)*Z),int((230+RX)*Z); teil=(slice(ya,yb),slice(0,xb)); F=np.full((yb-ya,xb),-99,f)
for i in range(0,900,3): F=np.maximum(F,cb[i]-np.hypot(gx[teil]-cx[i],gy[teil]-cy[i]))
fluss[teil]=F; land=stu(d+1,2)
misch((92,122,58),stu(fluss+7.4)*stu(G)); misch((243,210,166),stu(fluss+6)*land); misch((243,210,166),stu(fluss+22)*stu(13-G)*land*(ky<300)[:,None]); misch((178,132,92),stu(fluss+1.6)*land); misch((150,205,240),stu(fluss)); misch((112,182,229),stu(fluss-3.5,2)); w=np.ascontiguousarray(w)
for i,k,n in ((330,-6,40),(470,5,34),(560,-7,30),(620,6,46),(700,-8,40),(760,7,36)): strich([(cx[j],cy[j]+k) for j in range(i,i+n,4)],(190,226,248),3)
# --- Leuchtturm, Häuser, Kisten: aus der bisherigen Karte ausgeschnitten (wie in hoch.py) und gespiegelt
def ding(x0,y0,x1,y1):
    p=o[y0:y1,x0:x1].copy(); hs=cv2.cvtColor(p,cv2.COLOR_RGB2HSV).astype(int); boden=((hs[...,0]>26)&(hs[...,0]<50)&(hs[...,1]<150)&(hs[...,2]>120)|(hs[...,0]>=9)&(hs[...,0]<26)&(hs[...,1]<122)&(hs[...,2]>150)|(hs[...,0]>90)&(hs[...,0]<120)&(hs[...,1]>60)&(hs[...,2]>120)).astype(np.uint8)
    boden=cv2.morphologyEx(boden,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(boden,connectivity=4); rand=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1] if x1<2160 else l[0]]))-{0}
    m=1-np.isin(l,list(rand)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(m); m=np.isin(l,[i for i in range(1,n) if s[i,4]>5000 and min(s[i,2],s[i,3])>30]).astype(f)
    m[:6]=0; m[-6:]=0; m[:,:6]=0
    if x1<2160: m[:,-6:]=0
    return p[:,::-1].astype(f),cv2.GaussianBlur(m,(0,0),.9)[:,::-1]
def setz(D,x,y,k): # x, y = linke obere Ecke im Kern, k = Größe
    p,m=D; h,b=p.shape[:2]; p,m=[cv2.resize(v,(round(b*k),round(h*k)),interpolation=cv2.INTER_AREA) for v in (p,m)]; X,Y=round((RX+x)*Z),round((RY+y)*Z); a=max(0,-X); X+=a; p,m=p[:H-Y,a:],m[:H-Y,a:]; h,b=m.shape
    sch=np.zeros_like(m); sch[8:,7:]=m[:-8,:-7]; sch=cv2.GaussianBlur(sch,(0,0),4)*.25; z=w[Y:Y+h,X:X+b]; z[:]=z*(1-sch[...,None]); z[:]=z*(1-m[...,None])+p*m[...,None]
DINGE=[((1850,24,2035,362),36,68,.80),((1725,370,2160,815),-RX+20,-20,1),((1895,815,2160,1215),-RX,230,1),((1895,815,2160,1215),4,-190,.8),((1530,960,1880,1440),470,450,.66)] # das Segelboot unten sieht man nur auf hohen Bildschirmen
for (q4,x,y,k) in DINGE: setz(ding(*q4),x,y,k)
# --- Stege: Streifen aus dem gemalten Steg der bisherigen Karte
st=np.array(Image.open(B+'hafen-steg.webp').convert('RGBA')).astype(f); y0=(214-64-24)*2; S0=st[y0:y0+118,60:1600].copy(); al=np.clip((S0[...,3]-150)/90,0,1); S0[...,3]=al*255; S0[...,:3]*=al[...,None]; DH=96
O=np.zeros((H,W,4),f)
def lang(n,start=0):
    t=[]; j=0
    while sum(x.shape[1] for x in t)<n+start: t.append(S0 if j%2==0 else S0[:,::-1]); j+=1
    return np.concatenate(t,1)[:,start:start+n].copy()
def leg(Q,x,y):
    x,y=int((x+RX)*Z),int((y+RY)*Z); hh,ww=Q.shape[:2]; z=O[y:y+hh,x:x+ww]; z[:]=Q+z*(1-Q[...,3:]/255)
def ende(Q,l,r):
    for an,xa in ((l,0),(r,Q.shape[1]-9)):
        if an: Q[2:DH-4,xa:xa+9]=(58,30,18,255); Q[5:DH-7,xa+3:xa+6]=(176,112,62,255)
    return Q
def waag(x0,x1,y,s=0,l=False,r=False): leg(ende(lang((x1-x0)*Z,s),l,r),x0,y-24)
def senk(x,y0,y1,s=300): leg(np.rot90(lang((y1-y0)*Z,s)[:DH]).copy(),x-24,y0)
UFER=144
waag(UFER,RE+24,R1,0,True,True); waag(UFER,RE+24,R2,420,True,True); senk(RE,R2+24,KAI-20,120)
# --- Hängebrücken (Mike 27.12.): rechts zwischen den Stegen, damit die obere Bootsreihe hinausfahren kann, links über dem Bach. Ein leeres Boot fährt gerade durch.
b=np.array(Image.open(B+'hafen-boote.webp').convert('RGBA'))[2375:2532,:655].astype(f); re_=b[:,436:].copy(); m_=b[:,219:436].copy(); innen=np.repeat(re_[:,:6].mean(1,keepdims=True),217,1); v=np.arange(157)<78; m_[v]=innen[v]; b=np.concatenate([re_[:,::-1],m_,re_],1); b[:22]=0; n_,l_,s_n,_=cv2.connectedComponentsWithStats((b[...,3]>90).astype(np.uint8)); b[cv2.dilate((l_==1+np.argmax(s_n[1:,4])).astype(np.uint8),np.ones((3,3)))==0]=0; b[...,:3]*=b[...,3:]/255
bk=124*Z/655; b=cv2.resize(b,None,fx=bk,fy=bk,interpolation=cv2.INTER_AREA); BX,BY=RE-26,166; X,Y=round((BX+RX)*Z),round((BY+RY)*Z); m=b[...,3:]/255; v=w[Y:Y+b.shape[0],X:X+b.shape[1]]; v[:]=v*(1-m)+b[...,:3]; w=np.ascontiguousarray(w)
for (x0,y,n) in ((BX+16,BY+31,34),(BX+62,BY+34,30),(BX+102,BY+28,26),(BX+30,BY+38,16),(BX+118,BY+22,12)): strich([(x0+k,y+1.6*np.sin(k/5.)) for k in range(0,n+1,2)],(196,228,248),3)
rng=np.random.default_rng(8); PF=lambda p: np.round((np.array(p,float)+(RX,RY))*Z*16).astype(np.int32)
def flaeche(z,p,c,rand=(58,30,18),b=3): cv2.fillPoly(z,[PF(p)],c,cv2.LINE_AA,4); (b and cv2.polylines(z,[PF(p)],True,rand,b,cv2.LINE_AA,4))
def seil(z,p,b=2.6): cv2.polylines(z,[PF(p)],False,(74,42,20),round((b+1.5)*Z),cv2.LINE_AA,4); cv2.polylines(z,[PF(p)],False,(226,192,130),round(b*Z),cv2.LINE_AA,4)
def pfahl(z,x,y,h=30,r=5.5):
    e=[(x+r*np.cos(t),y+2.6*np.sin(t)) for t in np.linspace(0,np.pi,9)]; flaeche(z,e+[(x-r,y-h),(x+r,y-h)],(150,88,46)); flaeche(z,[(x-r+2,y-h),(x-r+4.4,y-h),(x-r+4.4,y+.5),(x-r+2,y+.5)],(186,120,68),b=0)
    flaeche(z,[(x+(r+.6)*np.cos(t),y-h+3*np.sin(t)) for t in np.linspace(0,2*np.pi,20)],(214,152,94))
    for k in (6,9.4): seil(z,[(x-r-.6,y-h+k),(x,y-h+k+1.8),(x+r+.6,y-h+k)],2)
def holz(): k=rng.uniform(.86,1.08); return tuple(int(min(255,c*k)) for c in (203,126,68))
def bretter(ps,dicke):
    schatten=np.zeros((H,W),np.uint8)
    for p in ps: cv2.fillPoly(schatten,[PF(np.array(p)+(9,13))],255,cv2.LINE_AA,4)
    global w; w=w.astype(f); w=w*(1-cv2.GaussianBlur(schatten,(0,0),4)[...,None]/255*.42)+np.array((14,58,102),f)*(cv2.GaussianBlur(schatten,(0,0),4)[...,None]/255*.42); w=np.ascontiguousarray(w.clip(0,255).astype(np.uint8))
    for p in ps:
        a_,b_,c_,d_=p; flaeche(w,[d_,c_,(c_[0],c_[1]+dicke),(d_[0],d_[1]+dicke)],(112,62,32),b=2); flaeche(w,p,holz(),b=2)
def bruecke_senk(x,y0,y1):
    t=lambda y:(y-y0)/(y1-y0); bg=lambda y:np.sin(np.pi*t(y)); n=9; sp=(y1-y0)/n; ps=[]
    for k in range(n):
        y=y0+k*sp+1.2; h=sp-4.9; r=20-2.4*bg(y)+rng.uniform(-.7,.9); q=rng.uniform(-.8,.8); ps.append([(x-r,y-q),(x+r,y+q),(x+r,y+h+q),(x-r,y+h-q)])
    for s_i in (-1,1): seil(w,[(x+s_i*(15.5-2*bg(y)),y) for y in np.linspace(y0-2,y1+2,20)],2)
    bretter(ps,1.3)
    for s_i in (-1,1): pfahl(w,x+s_i*26,y0+5)
    hand=lambda y,s_i:(x+s_i*(26-1.5*bg(y)),y-22+15*bg(y))
    for s_i in (-1,1):
        for y in np.linspace(y0+sp,y1-sp,6): seil(w,[hand(y,s_i),(x+s_i*(19-2.4*bg(y)),y+3)],1.1)
        seil(w,[hand(y,s_i) for y in np.linspace(y0+4,y1+3,24)],2.8)
    for s_i in (-1,1): pfahl(w,x+s_i*26,y1+7)
def bruecke_waag(x0,x1,y,tief=36,durch=10):
    t=lambda x:(x-x0)/(x1-x0); hang=lambda x:durch*4*t(x)*(1-t(x)); n=13; sp=(x1-x0)/n; o_=y-tief/2; ps=[]
    for k in range(n):
        a_=x0+k*sp+1; c_=x0+(k+1)*sp-1.6; q=rng.uniform(-.8,.8); ps.append([(a_,o_+hang(a_)+q),(c_,o_+hang(c_)+q),(c_,o_+tief+hang(c_)-q),(a_,o_+tief+hang(a_)-q)])
    X_=np.linspace(x0,x1,26)
    def gel(yb,h=25):
        for x in np.linspace(x0+sp,x1-sp,7): seil(w,[(x,yb-h+hang(x)*1.7),(x,yb+hang(x)+1)],1.1)
        seil(w,[(x,yb-h+hang(x)*1.7) for x in X_],2.8)
    for x in (x0,x1): pfahl(w,x,o_+4)
    gel(o_); bretter(ps,4); gel(o_+tief-3)
    for x in (x0,x1): pfahl(w,x,o_+tief+4)
A=O[...,3]/255; sch=cv2.GaussianBlur(np.roll(np.roll(A,14,0),6,1),(0,0),7)*.42
w=w*(1-sch[...,None])+np.array((18,70,118),f)*sch[...,None]; w=w*(1-A[...,None])+O[...,:3]
w=np.ascontiguousarray(w.clip(0,255).astype(np.uint8)); bruecke_senk(RE,R1+29,R2-27); bruecke_waag(10,UFER+4,R2); w=np.ascontiguousarray(w.astype(f))
# --- Trittsteine vom oberen Steg zur Seepferdchen-Insel
T=np.array(Image.open(B+'hafen-trittsteine.webp').convert('RGBA')); n,l,s,_=cv2.connectedComponentsWithStats((T[...,3]>60).astype(np.uint8)); st=sorted([i for i in range(1,n) if s[i,4]>2000],key=lambda i:s[i,0])
for i,(x,y) in zip(st,((1168,100),(1206,112),(1244,122))):
    a,b,c,e,_=s[i]; t=T[b:b+e,a:a+c].astype(f); t=cv2.resize(t,(36*Z,round(36*Z*e/c)),interpolation=cv2.INTER_AREA); m=t[...,3:]/255; Y,X=(y+RY)*Z-t.shape[0]//2,(RX+x)*Z-t.shape[1]//2; v=w[Y:Y+t.shape[0],X:X+t.shape[1]]; v[:]=v*(1-m)+t[...,:3]*m
im=Image.fromarray(w.clip(0,255).astype(np.uint8)); im.resize((round(BW*1.6),round(BH*1.6)),Image.LANCZOS).save(B+'hafen-breit.webp',quality=84,method=6); im.resize((BW,BH)).save('/tmp/hb.png'); print(os.path.getsize(B+'hafen-breit.webp'))

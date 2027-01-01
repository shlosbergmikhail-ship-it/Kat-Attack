# Weltkarte Katzmattdu (31.12.2026, Aufbau Mike, Bilder Johannes): python3 tools/weltkarte/katzmattdu.py  (im Spielordner)
# -> bilder/katzmattdu-stadt.webp, katzmattdu-stern.webp (beide Szenen) und katzmattdu-lampe.webp (der Leuchtturm ohne Licht, liegt bis Kapitel 5 darüber)
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
import sys, os; sys.path.insert(0,os.path.dirname(__file__)); from sterninsel import sterninsel
Q='docs/bilder/figuren/katzmattdu-'; B='bilder/katzmattdu-'
def webp(im,n,q=88): im.save(B+n+'.webp',quality=q,method=6)
# Mikes Kritik 31.12.: mehr Türkis, flaches Wasser an der Küste heller, draußen tiefer. MEER = Farbe am Bildrand, steht auch in katzmattdu.css
MEER=np.array((38,146,165),np.float32); MITTE=np.array((47,158,174),np.float32); FLACH=np.array((92,194,194),np.float32)
TURM=[(92,10),(112,30),(125,28),(140,30),(160,10),(158,55),(160,68),(154,72),(154,90),(154,104),(148,113),(148,130),(98,130),(98,113),(90,104),(90,86),(96,72),(90,64),(93,50)]
def meer(im,frei=(),schein=None):  # frei = blaue Bauwerke, die kein Wasser sind
    a=np.array(im).astype(np.float32); H,W=a.shape[:2]; ton=np.median(np.concatenate([a[:6].reshape(-1,3),a[-6:].reshape(-1,3)]),0); R,G,B_=a[...,0],a[...,1],a[...,2]
    w=((G-R>22)&(B_-R>12)&(np.abs(G-B_)<46)).astype(np.uint8)
    for p in frei: cv2.fillPoly(w,[np.array(p,np.int32)],0)
    s_=np.zeros((H,W),np.uint8)
    if schein: cv2.rectangle(s_,(50,0),(200,112),1,-1); cv2.fillPoly(s_,[np.array(schein,np.int32)],0); w[s_>0]=1  # gemalter Lichtschein am Himmel weg, das Spiel zündet ihn erst nach Kapitel 5
    n,l,st,_=cv2.connectedComponentsWithStats(w,connectivity=4)
    rand=set(np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))-{0}; w=np.isin(l,[i for i in rand if st[i,4]>400]).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(1-w,connectivity=8); land=np.isin(l,[i for i in range(1,n) if st[i,4]>700]).astype(np.uint8)
    d=cv2.distanceTransform(1-land,cv2.DIST_L2,5); y,x=np.mgrid[0:H,0:W]; n1=.5*np.sin(x/37+y/61)+.3*np.sin(y/19-x/53)+.2*np.sin(x/11+y/13)  # Küstensaum: schmal, mal breiter, mal fast weg (Mike 1.1.)
    n2=.6*np.sin(x/91-y/67)+.4*np.sin(x/43+y/57); da=(.35+.65/(1+np.exp(-5*(n2+.15))))[...,None]
    stufe=lambda g,n,u,z:1/(1+np.exp(-(d+n*u-g)/z)); f=MITTE+(FLACH-MITTE)*da*(1-stufe(9,n1,8,1.3)[...,None]); f=f+(MEER-f)*stufe(44,n2+.4*n1,24,5)[...,None]
    aussen=np.clip(np.minimum.reduce([x,y,W-1-x,H-1-y])/46,0,1)[...,None]; f=MEER+(f-MEER)*aussen
    neu=f*np.where(s_[...,None]>0,1,np.clip(a/ton,.45,1.7))**np.array((.8,.9,.9),np.float32); m=cv2.GaussianBlur(w.astype(np.float32),(0,0),.8)[...,None]; m=np.where(w[...,None]>0,np.maximum(m,.75),m*.6)
    return a*(1-m)+neu*m
def dach(a,p,farbe):  # ein Dach umfärben, Licht und Ziegel bleiben
    m=Image.new('L',(a.shape[1],a.shape[0]),0); ImageDraw.Draw(m).polygon(p,fill=255); m=np.array(m)>0; R,G,B_=a[...,0],a[...,1],a[...,2]; k=m&(R>112)&(R>G*1.42)&(G>B_*1.1); h=a.mean(2); k2=cv2.GaussianBlur(k.astype(np.float32),(0,0),.7)[...,None]*m[...,None]
    return a*(1-k2)+np.array(farbe,np.float32)*(h/h[k].mean())[...,None]*k2
bild=lambda a:Image.fromarray(a.clip(0,255).astype(np.uint8))
a=meer(Image.open(Q+'stadt.jpg').convert('RGB'),schein=TURM)
a=dach(a,[(355,248),(390,198),(456,226),(480,262),(462,268),(450,240),(430,282)],(98,128,124))   # Haus am Turmweg: Petrol wie im Dorf
a=dach(a,[(502,406),(540,348),(608,366),(636,418),(618,420),(602,388),(572,442)],(206,152,62))   # Haus darunter: Stroh und Ocker
a=dach(a,[(1010,238),(1040,206),(1100,190),(1118,232),(1060,256),(1040,216),(1016,242)],(124,130,138))  # Häuschen an der Arena: Schiefer
S=bild(a); webp(S,'stadt'); webp(bild(sterninsel(meer(Image.open(Q+'stern.jpg').convert('RGB'),[[(733,228),(800,250),(884,226),(916,212),(974,193),(976,240),(1000,218),(1040,250),(960,340),(940,370),(770,370)]]))),'stern')
# Brezel mit Korb vom grünen Grund lösen, klein
k=cv2.imread('docs/bilder/figuren/brezel-neu-korb.jpg').astype(np.float32); b_,g_,r_=k[...,0],k[...,1],k[...,2]; al=1-np.clip((g_-np.maximum(r_,b_)-8)/34,0,1); k[...,1]=np.minimum(g_,np.maximum(r_,b_)+6)
F=Image.fromarray(np.dstack([k[...,::-1],al*255]).clip(0,255).astype(np.uint8),'RGBA'); F=F.crop(F.getchannel('A').point(lambda v:255*(v>60)).getbbox()); F.thumbnail((200,200),Image.LANCZOS); webp(F,'brezel')
bx=(70,40,178,124); c=np.array(S.crop(bx)).astype(np.float32); H,W=c.shape[:2]; K=8
def maske(p,weich=.6):
    im=Image.new('L',(W*K,H*K)); ImageDraw.Draw(im).polygon([((x-bx[0])*K,(y-bx[1])*K) for x,y in p],fill=255); return np.array(im.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(weich))).astype(np.float32)[...,None]/255
himmel=np.median(np.array(S.crop((180,20,230,60))).reshape(-1,3),0)
turm=maske(TURM,.8)
c=c*turm+(himmel+np.random.default_rng(1).normal(0,1.2,(H,W,1)))*(1-turm)  # Lichtschein am Himmel weg
L=c.mean(2,keepdims=True); f=maske([(100,70),(122,75),(146,70),(145,88),(122,94),(101,90)]); c=c*(1-f)+(np.array((44,66,78),np.float32)*(.55+.55*(L/235)**2.4))*f  # dunkle Fenster, Sprossen bleiben
g=maske([(99,89),(122,93),(147,87),(147,103),(122,111),(100,104)]); L=c.mean(2,keepdims=True); c=c*(1-g)+(L*np.array((1.0,.83,.62))*.8)*g
A=Image.fromarray(c.clip(0,255).astype(np.uint8)); a=Image.new('L',(W,H),0); ImageDraw.Draw(a).rectangle((7,7,W-8,H-8),fill=255); a=np.array(a.filter(ImageFilter.GaussianBlur(3.5)))*turm[...,0]; A.putalpha(Image.fromarray(a.astype(np.uint8))); webp(A,'lampe',92)

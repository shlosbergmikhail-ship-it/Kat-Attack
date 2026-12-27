# Flosse in den vier Szenen von Kapitel 2 austauschen; alles andere bleibt, wie Mike es gebaut hat
import sys,numpy as np,cv2; sys.path.insert(0,'.')
from PIL import Image,ImageDraw,ImageFilter
import figur
BL=[((x-475)/.4688,y/.4688,r/.4688) for x,y,r in ((541,64,11),(576,52,18),(563,104,22),(602,87,14),(610,125,10),(579,142,17),(607,161,12))]
R='/home/claude/kat-arena/'; Q='/home/claude/ka/quelle-158/bilder/'
L=lambda n:np.array(Image.open(Q+n+'.webp').convert('RGB').resize((960,720),Image.LANCZOS)).astype(np.float32)
ALT=np.array(Image.open('/home/claude/ka/quelle-158/docs/bilder/figuren/flosse-pfeife.png' if len(sys.argv)<2 else sys.argv[1]).convert('RGBA'))
S=cv2.SIFT_create(4000)
def lage(sz,sp):
    f=ALT[:,::-1].copy() if sp else ALT; g=cv2.cvtColor((f[...,:3]*(f[...,3:]/255.)+128*(1-f[...,3:]/255.)).astype(np.uint8),cv2.COLOR_RGB2GRAY); k,d=S.detectAndCompute(cv2.resize(g,None,fx=.6,fy=.6),None); K,D=S.detectAndCompute(cv2.cvtColor(sz.astype(np.uint8),cv2.COLOR_RGB2GRAY),None)
    m=[a for a,b in cv2.BFMatcher().knnMatch(d,D,k=2) if a.distance<.75*b.distance]; M,i=cv2.estimateAffinePartial2D(np.float32([k[a.queryIdx].pt for a in m])/.6,np.float32([K[a.trainIdx].pt for a in m]),ransacReprojThreshold=3); print('Treffer',int(i.sum()),M.round(3).tolist()); return M,cv2.warpAffine(f[...,3],M,(960,720)).astype(np.float32)/255
neu=Image.open('flosse-blasen.png'); X0,Y0=260,200; NW,NH=686,1234
fig=np.argwhere(np.array(Image.open('/home/claude/ka/quelle-158/docs/bilder/figuren/flosse.png' if len(sys.argv)<2 else sys.argv[2]).convert('RGBA'))[...,3]>60); fy0,fx0=fig.min(0); fy1,fx1=fig.max(0); print('alt',fx0,fy0,fx1,fy1)
def einsetzen(bild,M,sp,schatten,gr=1.0,dx=0,dy=0,eigene=False):
    s=np.hypot(M[0,0],M[1,0])*(fy1-fy0)/NH*gr; mitte=(fx0+fx1)/2-40; mitte=1023-mitte if sp else mitte; X,Y=M@np.array([mitte,fy1,1.]); X+=dx; Y+=dy
    n=neu.transpose(Image.FLIP_LEFT_RIGHT) if sp else Image.open('flosse-pfeife.png') if eigene else neu; ax=X0+NW*.42; ax=n.width-ax if sp else ax; ay=Y0+NH
    q=n.resize((round(n.width*s),round(n.height*s)),Image.LANCZOS); o=Image.fromarray(bild.clip(0,255).astype(np.uint8)).convert('RGBA')
    if schatten: sh=Image.new('RGBA',o.size); ImageDraw.Draw(sh).ellipse((X-150,Y-26,X+165,Y+14),fill=(40,16,6,120)); o.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9)))
    lay=Image.new('RGBA',o.size); lay.paste(q,(round(X-ax*s),round(Y-ay*s))); o.alpha_composite(lay)
    if eigene: k_=np.hypot(M[0,0],M[1,0]); o.alpha_composite(figur.blasen(960*3,720*3,[(*(3*(M@np.array([x,y,1.]))),3*r*k_*1.05,.19) for x,y,r in BL]).resize((960,720),Image.LANCZOS))
    return o,(X,Y,s)
def fuellen(sz,maske,grund,gut):
    m=cv2.dilate((maske>.04).astype(np.uint8),np.ones((9,9))); b=sz.copy(); ok=(m>0)&gut; w=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)[...,None]
    b=np.where(ok[...,None],grund,b); rest=((m>0)&~gut).astype(np.uint8)
    if rest.any(): b=cv2.inpaint(b.astype(np.uint8),rest,7,cv2.INPAINT_TELEA).astype(np.float32)
    return b
raus=lambda o,n:(o.convert('RGB').save(R+f'bilder/{n}.webp',quality=86,method=6),o.convert('RGB').save(f'{n}.png'))
mole=L('spiel-mole'); 
# --- k2-start-4: gespiegelt, neben Krümel
a=L('k2-start-4'); M,m=lage(a,True); print('Mole passt',np.abs(a-mole)[:120].mean()); ms=m.copy(); d=(np.abs(a-mole).max(2)>7).astype(np.uint8); d[:640]=0; d[:,:470]=0; ms=np.maximum(ms,d.astype(np.float32)); b=fuellen(a,ms,mole,np.ones(m.shape,bool)); o,_=einsetzen(b,M,True,True); raus(o,'k2-start-4')
# --- k2-dank: mit Orden in der Pfote
a=L('k2-dank'); M,m=lage(a,False); o,(X,Y,s)=einsetzen(mole,M,False,True)
hs=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2HSV); r=(((hs[...,0]<9)|(hs[...,0]>171))&(hs[...,1]>140)&(hs[...,2]>120)); z=np.zeros(m.shape,np.uint8); z[415:512,520:596]=1; r=(r&(z>0)).astype(np.uint8); r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((5,5))); sch=np.zeros(m.shape,np.uint8); cv2.circle(sch,(555,555),53,1,-1); om=cv2.GaussianBlur(np.maximum(r,sch).astype(np.float32),(0,0),.8); om[om<.2]=0
O=Image.fromarray(np.dstack([a,om*255]).clip(0,255).astype(np.uint8)); lay=Image.new('RGBA',(960,720)); lay.paste(O,(-20,6)); o.alpha_composite(lay); raus(o,'k2-dank')
# --- Boot-Szenen: Grund aus den Baron-Bildern mit demselben Hafen, Wasser von nebenan, Boot aus Mikes Vorlage
BOOT=np.array(Image.open(R+'docs/bilder/figuren/matrosen-boot.png').convert('RGBA'))
def boot(sz):
    best=None
    for sp in (0,1):
        f=BOOT[:,::-1].copy() if sp else BOOT; al=f[...,3:]/255.; g=cv2.cvtColor((f[...,:3]*al+90*(1-al)).astype(np.uint8),cv2.COLOR_RGB2GRAY); k,d=S.detectAndCompute(g,None); K,D=S.detectAndCompute(cv2.cvtColor(sz.astype(np.uint8),cv2.COLOR_RGB2GRAY),None)
        m=[x for x,y in cv2.BFMatcher().knnMatch(d,D,k=2) if x.distance<.75*y.distance]
        if len(m)<6: continue
        M,i=cv2.estimateAffinePartial2D(np.float32([k[x.queryIdx].pt for x in m]),np.float32([K[x.trainIdx].pt for x in m]),ransacReprojThreshold=3)
        if best is None or i.sum()>best[0]: best=(int(i.sum()),M,f)
    n,M,f=best; print('Boot',n); al=f[...,3].astype(np.float32)/255; p=cv2.warpAffine(f[...,:3].astype(np.float32)*al[...,None],M,(960,720),flags=cv2.INTER_AREA); return p,cv2.warpAffine(al,M,(960,720),flags=cv2.INTER_AREA)[...,None]
yy,xx=np.mgrid[0:720,0:960]
for n,g in (('k2-start-3','k2-ende-1'),('k2-baron-2','k2-baron-1')):
    a=L(n); G=L(g); M,m=lage(a,False); bl=m.copy(); cy=119+.553*330
    fa=ALT.astype(np.float32); fa[...,:3]*=fa[...,3:]/255; W=cv2.warpAffine(fa,M,(960,720)); al0=W[...,3:]/255
    links=xx<(M[0,2]+.553*(330 if True else 0)); blasen=links&(yy<cy)   # Seifenblasen: nur den Rand übermalen, innen sieht man ohnehin den Hafen
    zz=np.zeros(m.shape,bool)
    if g=='k2-ende-1': zz[95:690,150:800]=1; dx=290
    else: zz[70:690,190:760]=1; dx=-0
    kern=cv2.dilate((m>.04).astype(np.uint8),np.ones((9,9)))>0; duenn=cv2.dilate(((m>.72)&blasen).astype(np.uint8),np.ones((3,3)))>0; a=np.where((blasen&(m<=.8)&(m>.01))[...,None],((a-W[...,:3])/np.maximum(1-al0,.2)).clip(0,255),a); loch=np.where(blasen,np.where(zz,duenn,kern),kern)
    f=G.copy()
    if g=='k2-ende-1': nx=np.clip(xx+dx,0,959); w=(yy>=425)&(xx<680); f[w]=G[yy,nx][w]; zz&=~w
    else: nx=np.clip(xx-0,0,959); w=(yy>=470)&(xx>=170)&(xx<560); q=G[yy,np.clip(xx+0,0,959)]; src=np.where(xx<560,(xx-170)%165,xx); f[w]=G[yy,src][w]; zz&=~w
    wz=cv2.GaussianBlur(loch.astype(np.float32),(0,0),1.6)[...,None]; c=a*(1-wz)+f*wz; c=np.where(loch[...,None]|(wz>0),c,a); huegel=(cv2.dilate((m>.02).astype(np.uint8),np.ones((5,5)))>0)&blasen&(yy<(205 if g=='k2-ende-1' else 300)); loch=loch|huegel; rest=((loch&zz)|huegel).astype(np.uint8); c=np.where(rest[...,None]>0,a,c); c=cv2.inpaint(c.clip(0,255).astype(np.uint8),rest,3,cv2.INPAINT_TELEA).astype(np.float32)
    p,al=boot(a); h=cv2.GaussianBlur(cv2.dilate(loch.astype(np.float32),np.ones((17,17))),(0,0),2)[...,None]; c=c*(1-h)+(c*(1-al)+p)*h
    Image.fromarray(c.clip(0,255).astype(np.uint8)).save(n+'-leer.png'); o,_=einsetzen(c,M,False,False,eigene=True); raus(o,n)
z=Image.new('RGB',(1930,1450))
for i,n in enumerate(('k2-start-3','k2-start-4','k2-baron-2','k2-dank')): z.paste(Image.open(n+'.png'),(i%2*965,i//2*725))
z.save('/tmp/f.png')

z=Image.new('RGB',(1930,1450))
for i,n in enumerate(('k2-start-3-leer','k2-start-3','k2-baron-2-leer','k2-baron-2')): z.paste(Image.open(n+'.png'),(i%2*965,i//2*725))
z.save('/tmp/f2.png')

# Seepferdchen-Duell auf der Hafenkarte (27.12., Wunsch von Johannes): Sandinsel mit Korallen und Trittsteine vom Kai dorthin. Bilder: Scenario Starter
import sys,cv2,numpy as np; sys.path[:0]=['/home/claude/ka/kick','/home/claude/ka/hneu']; import cut
from PIL import Image,ImageOps
from teile import bb,teil,hoch,breit
OUT='/home/claude/kat-arena/bilder/'; Z=2
i=cut.frei('XYwFUsBq.png',False); a=np.array(i).astype(int); h,w=a.shape[:2]
r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]; hell=a[...,:3].max(2)
# der dunkle Strich außen um das flache Wasser kommt weg, sonst sieht es aus wie ein Teller
wasser=(b>190)&(g>170)&(r<215)&(b>r+20)&(al>200); ys,xs=np.where(wasser); x0,x1,y1=xs.min(),xs.max(),ys.max(); cx,rx=(x0+x1)/2,(x1-x0)/2
mitte=ys[np.abs(xs-cx)<20]; y0=mitte.min(); cy,ry=(y0+y1)/2,(y1-y0)/2
yy,xx=np.mgrid[0:h,0:w]; n=np.hypot((xx-cx)/rx,(yy-cy)/ry)
hsv=cv2.cvtColor(a[...,:3].astype(np.uint8),cv2.COLOR_RGB2HSV); bunt=(hsv[...,1]>95)&(hsv[...,2]>130)&(al>200)&~wasser; k,l,s,_=cv2.connectedComponentsWithStats(bunt.astype(np.uint8)); bunt=np.isin(l,[j for j in range(1,k) if s[j,4]>60])
nah=cv2.dilate((bunt&(n>.93)).astype(np.uint8),np.ones((13,13)))>0
weg=(n>.985)&~nah; al=np.where(weg,0,al); a[...,3]=cv2.GaussianBlur(al.astype(np.float32),(3,3),0)*(al>0)
i=bb(Image.fromarray(a.clip(0,255).astype(np.uint8)))
B,H=500,310; K=Image.new('RGBA',(B*Z,H*Z)); i=breit(i,(B-8)*Z); print('Insel',i.size); K.alpha_composite(i,(4*Z,H*Z-i.height-2*Z))
q=lambda n,m=False:(lambda x:ImageOps.mirror(x) if m else x)(Image.open(OUT+n+'.webp').convert('RGBA'))
def schatten(cx,cy,rx,ry):
    m=np.zeros((H*Z,B*Z),np.uint8); cv2.ellipse(m,(cx*Z,cy*Z),(rx*Z,ry*Z),0,0,360,70,-1,cv2.LINE_AA); K.alpha_composite(Image.fromarray(np.dstack([np.full_like(m,120),np.full_like(m,70),np.full_like(m,20),m])))
for cx_,n_,m_ in ((172,'seepferd-weiss',1),(328,'seepferd-schwarz',0)):
    schatten(cx_+4,240,58,11); p=hoch(q(n_,m_),238*Z); K.alpha_composite(p,(cx_*Z-p.width//2,8*Z))
schatten(251,262,38,8); e=hoch(q('seeigel'),82*Z); K.alpha_composite(e,(250*Z-e.width//2,184*Z))
K=K.resize((B,H),Image.LANCZOS); K.save(OUT+'karte-seepferdchen.webp',quality=90,method=6)
S=cut.frei('N6Fpuaqc.png',False); T=Image.new('RGBA',(400,240)); w4=S.width/4; stein=lambda j: teil(S.crop((int(j*w4),0,int((j+1)*w4),S.height)),0)
for j,x,y,b_ in ((2,2,4,132),(0,126,52,142),(1,258,104,136)): t=breit(stein(j),b_); print(t.size); T.alpha_composite(t,(x,y))
T=bb(T); print('Steine',T.size); T.save(OUT+'hafen-trittsteine.webp',quality=90,method=6)

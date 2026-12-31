# Seepferdchen-Insel, zweite Fassung (31.12., Mike): schmale Sandbank in den Farben des Ufers statt Teller mit dunklem Rand, die Seepferdchen sind größer im Bild.
# Alles aus vorhandenen Vorlagen, keine Credits. Aufruf: python3 tools/seepferdchen-insel/insel-ruhig.py [Ziel]
import os, sys, cv2, numpy as np
from PIL import Image, ImageOps, ImageFilter
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..',''); B=D+'bilder/'; ZIEL=sys.argv[1] if len(sys.argv)>1 else B+'karte-seepferdchen.webp'
V=np.array(Image.open(D+'docs/bilder/figuren/neu-sandinsel.jpg').convert('RGB')).astype(np.float32); hs=cv2.cvtColor(V.astype(np.uint8),cv2.COLOR_RGB2HSV); H,S,W_=[hs[...,k].astype(int) for k in range(3)]
def stueck(x0,y0,x1,y1,farbe,alle=False): # farbiges Teil samt dunklem Umriss aus der Vorlage lösen
    m=np.zeros(V.shape[:2],np.uint8); m[y0:y1,x0:x1]=farbe[y0:y1,x0:x1]; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); k,l,s,_=cv2.connectedComponentsWithStats(m); m=(np.isin(l,[j for j in range(1,k) if s[j,4]>250]) if alle else l==1+np.argmax(s[1:,4])).astype(np.uint8)
    dunkel=((W_<115)&(cv2.dilate(m,np.ones((11,11),np.uint8))>0)).astype(np.uint8); g=cv2.morphologyEx(((m|dunkel)>0).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); g=cv2.morphologyEx(g,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    F=V.copy(); x=np.where(dunkel>0,np.maximum(np.minimum(F[...,0],F[...,2])-F[...,1]-4,0),0); F[...,0]-=x*.8; F[...,2]-=x # magentafarbener Saum am Umriss
    a=np.dstack([F,cv2.GaussianBlur(g.astype(np.float32),(0,0),.8)*255]); return Image.fromarray(a.clip(0,255).astype(np.uint8)).crop(Image.fromarray(g*255).getbbox())
KORALLE=stueck(180,130,400,320,(H<11)&(S>170)&(W_>150)); TANG=stueck(620,85,840,290,(H>35)&(H<62)&(S>120)&(W_>90),True); TUERKIS=stueck(660,235,775,345,(H>76)&(H<95)&(S>110)&(W_>110)); MUSCHEL=stueck(280,280,375,360,((H>155)&(H<177))&(S>50)&(S<170)&(W_>150))
def hoch(im,h): return im.resize((round(im.width*h/im.height),round(h)),Image.LANCZOS)
B_,H_=600,410; K=Image.new('RGBA',(B_,H_))
def form(cx,cy,rx,ry,farbe,al=255,unruhe=1): # weiche, unregelmäßige Sandbank
    t=np.linspace(0,2*np.pi,240,endpoint=False); f=1+unruhe*(.028*np.sin(3*t+.6)+.02*np.sin(5*t+2)+.012*np.sin(8*t)); p=np.stack([cx+rx*f*np.cos(t),cy+ry*f*np.sin(t)],1); m=np.zeros((H_*4,B_*4),np.uint8); cv2.fillPoly(m,[np.round(p*4).astype(int)],255); m=cv2.resize(m,(B_,H_),interpolation=cv2.INTER_AREA)
    K.alpha_composite(Image.fromarray(np.dstack([np.full_like(m,c) for c in farbe]+[(m*(al/255)).astype(np.uint8)])))
form(300,322,262,76,(160,214,240),150); form(300,320,250,69,(226,246,252),235) # flaches Wasser und Schaum, wie am Ufer
form(300,318,240,64,(205,160,108)); form(300,312,238,60,(238,206,158)); form(300,306,206,45,(246,220,176)) # nasser Sand, Sand, Licht
def schatten(cx,cy,rx,ry):
    m=np.zeros((H_,B_),np.uint8); cv2.ellipse(m,(cx,cy),(rx,ry),0,0,360,80,-1,cv2.LINE_AA); m=cv2.GaussianBlur(m,(0,0),2); K.alpha_composite(Image.fromarray(np.dstack([np.full_like(m,110),np.full_like(m,68),np.full_like(m,28),m])))
def setz(im,cx,unten): K.alpha_composite(im,(round(cx-im.width/2),round(unten-im.height)))
schatten(128,302,50,9); setz(hoch(KORALLE,146),130,306); schatten(478,300,46,8); setz(hoch(TANG,176),478,304)
q=lambda n:Image.open(B+n+'.webp').convert('RGBA')
for cx,n,m in ((200,'seepferd-weiss',1),(400,'seepferd-schwarz',0)):
    p=q(n); p=hoch(ImageOps.mirror(p) if m else p,318); schatten(cx+4,336,78,13); setz(p,cx,342)
schatten(114,334,28,6); setz(hoch(MUSCHEL,46),112,338); schatten(490,334,32,6); setz(hoch(TUERKIS,62),488,338)
schatten(300,356,44,8); setz(hoch(q('seeigel'),88),300,360)
K=K.crop(K.getbbox()); K.save(ZIEL,quality=90,method=6); print(K.size,os.path.getsize(ZIEL))

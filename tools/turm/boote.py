# Flosses Flotte vor dem Mattturm (Johannes 27.12.), aus vorhandenen Bildern: links Flosses großes Schiff, dann Segelboot und Ruderboot mit Mäusematrosen
# Ergebnis: bilder/turm-boote.webp, drei Felder zu je 700 x 600 nebeneinander, Wasserlinie bei y = 560. Aufruf: python3 tools/turm/boote.py
import os,numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); B=lambda n:Image.open(os.path.join(R,'bilder',n+'.webp')).convert('RGBA'); V=os.path.join(R,'docs/bilder/figuren/')
W,H,L=700,600,560
def frei(n,box): # Magenta freistellen
    x=np.array(Image.open(V+n).convert('RGB').crop(box)).astype(float); r,g,b=x[...,0],x[...,1],x[...,2]; m=np.minimum(r,b)-g; q=m/np.median(m[:20]); al=1-np.clip((q-.12)/.45,0,1); l,k=nd.label(al<.5)
    x[...,0]=np.where(q>.1,np.minimum(r,g+60),r); x[...,2]=np.where(q>.1,np.minimum(b,g),b); im=Image.fromarray(np.dstack([x,al*255]).clip(0,255).astype(np.uint8)); return im.crop(im.getbbox())
gr=lambda im,b:im.resize((b,round(im.height*b/im.width)),Image.LANCZOS)
sp=lambda im:im.transpose(Image.FLIP_LEFT_RIGHT)
def maus(n,h): a=B('matrose-'+n); a=a.crop(a.getbbox()); return a.resize((round(a.width*h/a.height),h),Image.LANCZOS)
def wasser(F,x0,x1): # Rumpf taucht ins Wasser: unten weich ausblenden, helle Wellenlinien davor
    a=np.array(F); y=np.arange(H)[:,None]; w=L-10+5*np.sin(np.arange(W)/26.)[None]; a[...,3]=(a[...,3]*np.clip((w-y)/3+1,0,1)).astype(np.uint8); F=Image.fromarray(a); D=ImageDraw.Draw(F)
    for d,al,e in ((0,230,0),(13,150,60),(25,90,130)): D.line([(x,L-10+d+5*np.sin((x+d*9)/26.)) for x in range(x0-24+e,x1+24-e,4)],fill=(214,236,250,al),width=6,joint='curve')
    return F
# 1. Flosses Schiff
A=Image.new('RGBA',(830,760)); o=110
for n in ('schiff-mast-3','schiff-segel'): A.alpha_composite(B(n),(0,o))
m=maus('springer',250); A.alpha_composite(m,(560,o+245))
f=gr(B('flosse-pfeife'),400); A.alpha_composite(f,(48,o+192)); A.alpha_composite(B('schiff-rad-3'),(0,o)); A.alpha_composite(B('schiff-rumpf'),(0,o))
bb=A.getbbox(); A=A.crop(bb); A=A.resize((round(A.width*560/A.height),560),Image.LANCZOS) if A.height*W>A.width*560 else gr(A,W-10); F1=Image.new('RGBA',(W,H)); F1.alpha_composite(A,((W-A.width)//2,L+18-A.height)); F1=wasser(F1,(W-A.width)//2+60,(W+A.width)//2-60)
# 2. Segelboot mit Matrosin am Mast
s=gr(frei('hafen2-segelboot-pfosten.jpg',(60,100,640,700)),430); F2=Image.new('RGBA',(W,H)); X,Y=135,L+16-s.height; F2.alpha_composite(s,(X,Y)); F2.alpha_composite(maus('dame',210),(X+55,Y+s.height-275)); F2.alpha_composite(sp(maus('laeufer',205)),(X+235,Y+s.height-268))
k=int(s.height*.735); F2.alpha_composite(s.crop((0,k,s.width,s.height)),(X,Y+k)); F2=wasser(F2,X+50,X+380)
# 3. Ruderboot mit zwei Mäusen
s=gr(frei('hafen2-ruderboot.jpg',(60,240,1190,560)),600); F3=Image.new('RGBA',(W,H)); X,Y=50,L+18-s.height; F3.alpha_composite(s,(X,Y)); F3.alpha_composite(maus('turm',250),(X+110,Y-150)); F3.alpha_composite(maus('bauer',245),(X+330,Y-146))
v=np.array(s); yy,xx=np.mgrid[0:s.height,0:s.width]; rand=s.height*(.20+.24*(1-((xx-s.width/2)/(s.width/2))**2)); v[yy<rand,3]=0; F3.alpha_composite(Image.fromarray(v),(X,Y)); F3=wasser(F3,X+70,X+530)
Z=Image.new('RGBA',(3*W,H)); [Z.paste(x,(i*W,0)) for i,x in enumerate((F1,F2,F3))]; Z=Z.resize((1500,429),Image.LANCZOS); p=os.path.join(R,'bilder/turm-boote.webp'); Z.save(p,quality=86,method=6); print(os.path.getsize(p)//1024,'KB')
S=Image.new('RGBA',Z.size,(24,60,120,255)); S.alpha_composite(Z); S.convert('RGB').save('/tmp/boote.png')

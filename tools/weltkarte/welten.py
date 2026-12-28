# Welten und Schachkatzen der Weltkarte freistellen (Scenario, Johannes 28.12.2026)
# Vorlagen: docs/bilder/figuren/welten/*.jpg -> bilder/karte-welten.webp (4 x 2 Felder) und bilder/karte-waechter.webp (7 x 2: oben schlafend, unten jubelnd)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
V='docs/bilder/figuren/welten/'
def frei(im,loch=25):
    a=np.asarray(im.convert('RGB')).astype(float); h,w,_=a.shape; yy,xx=np.mgrid[0:h,0:w]; x=xx/w-.5; y=yy/h-.5
    M=np.stack([np.ones_like(x),x,y,x*x,y*y,x*y],-1); rand=np.zeros((h,w),bool); rand[:14]=rand[-14:]=True; rand[:,:14]=rand[:,-14:]=True
    med=np.median(a[rand],0); nah=np.abs(a-med).sum(-1)<60
    bg=np.dstack([M@np.linalg.lstsq(M[nah],a[nah][:,c],rcond=None)[0] for c in range(3)])
    d=np.abs(a-bg).sum(-1); hell=a.sum(-1)>215 # dunkle Linie umschliesst jede Figur
    lab,_=nd.label(hell); aussen=np.isin(lab,np.unique(lab[rand])[1:] if 0 in lab[rand] else np.unique(lab[rand]))
    l2,n=nd.label(d<45); gr=nd.sum(np.ones_like(d),l2,range(1,n+1)); aussen|=nd.binary_dilation(np.isin(l2,1+np.flatnonzero(gr>loch)),iterations=2)&(d<240) # Loecher
    aussen|=nd.binary_dilation(aussen,iterations=1)
    t=np.where(a>bg,(a-bg)/(255-bg+1e-6),(bg-a)/(bg+1e-6)).max(-1); al=np.clip((t-.07)/.93,0,1)
    F=np.clip((a-bg*(1-al[...,None]))/np.maximum(al[...,None],.02),0,255); al=np.where(aussen,al,1); F=np.where(aussen[...,None],F,a)
    return Image.fromarray(np.dstack([F,al*255]).round().astype('uint8'))
def aus(i,box): # brennendes Licht loeschen: gelbe Flaechen im Kasten werden dunkles Glas
    a=np.array(i).astype(float); x0,y0,x1,y1=box; t=a[y0:y1,x0:x1]; g=np.clip((np.minimum(t[...,0],t[...,1])-t[...,2]-25)/50,0,1)*(t[...,0]>150); l=t[...,:3].mean(-1,keepdims=True)
    t[...,:3]=t[...,:3]*(1-g[...,None])+(l*np.array([.42,.5,.62]))*g[...,None]; a[y0:y1,x0:x1]=t; return Image.fromarray(a.clip(0,255).astype('uint8'))
def klein(i,s): # vormultipliziert verkleinern, damit keine Farbraender entstehen
    a=np.asarray(i).astype('float32'); a[...,:3]*=a[...,3:]/255; k=[np.asarray(Image.fromarray(a[...,c]).resize(s,Image.LANCZOS)) for c in range(4)]
    A=np.clip(k[3],0,255); return Image.fromarray(np.dstack([np.clip(k[c]*255/np.maximum(A,1),0,255) for c in range(3)]+[A]).round().astype('uint8'))
ORTE=['k1','k2','k3','k4','k5','k5c','k5b','heim']; FW,FH=440,430; K=(72,20,952,880) # gleicher Ausschnitt fuer alle: das Brett liegt immer genau gleich
Z=Image.new('RGBA',(FW*4,FH*2))
for n,o in enumerate(ORTE):
    i=frei(Image.open(V+o+'.jpg'),1e9 if o=='k4' else 25) # Koenigshof: Teppich und Fahnen sind so lila wie der Grund, dort keine Loecher suchen
    if o=='k5': i=aus(i,(440,100,590,260)) # im Mattturm brennt noch kein Licht
    Z.paste(klein(i.crop(K),(FW,FH)),(n%4*FW,n//4*FH))
Z.save('bilder/karte-welten.webp',quality=88,method=6)
WW,WH=170,200; Y=Image.new('RGBA',(WW*7,WH*2))
for n,o in enumerate(ORTE[:7]):
    i=frei(Image.open(V+'w_'+o+'.jpg')); i=aus(i,(60,460,157,650)) if o=='k5' else i; A=np.asarray(i.getchannel('A'))
    m=A[:,380:640].max(0)<60; g=380+int(np.median(np.flatnonzero(m))) # Luecke zwischen den beiden Haltungen
    paar=[i.crop((0,0,g,i.height)),i.crop((g,0,i.width,i.height))]; bx=[p.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox() for p in paar]
    s=min(min((WW-6)/(b[2]-b[0]),(WH-8)/(b[3]-b[1])) for b in bx)
    for z,(p,b) in enumerate(zip(paar,bx)):
        b=(max(0,b[0]-12),max(0,b[1]-12),min(p.width,b[2]+12),min(p.height,b[3]+4)); q=p.crop(b); q=klein(q,(round(q.width*s),round(q.height*s))); F=Image.new('RGBA',(WW,WH)); F.paste(q,((WW-q.width)//2,WH-2-q.height)); Y.paste(F,(n*WW,z*WH))
Y.save('bilder/karte-waechter.webp',quality=90,method=6)
for d,i in(('/tmp/welten.png',Z),('/tmp/waechter.png',Y)): H=Image.new('RGB',i.size,(150,185,105)); H.paste(i,(0,0),i); H.save(d)

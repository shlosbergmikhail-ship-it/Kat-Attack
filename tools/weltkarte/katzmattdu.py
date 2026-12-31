# Weltkarte Katzmattdu (31.12.2026, Aufbau Mike, Bilder Johannes): python3 tools/weltkarte/katzmattdu.py  (im Spielordner)
# -> bilder/katzmattdu-stadt.webp, katzmattdu-stern.webp (beide Szenen) und katzmattdu-lampe.webp (der Leuchtturm ohne Licht, liegt bis Kapitel 5 darüber)
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
Q='docs/bilder/figuren/katzmattdu-'; B='bilder/katzmattdu-'
def webp(im,n,q=88): im.save(B+n+'.webp',quality=q,method=6)
S=Image.open(Q+'stadt.jpg').convert('RGB'); webp(S,'stadt'); webp(Image.open(Q+'stern.jpg').convert('RGB'),'stern')
bx=(70,40,178,124); c=np.array(S.crop(bx)).astype(np.float32); H,W=c.shape[:2]; K=8
def maske(p,weich=.6):
    im=Image.new('L',(W*K,H*K)); ImageDraw.Draw(im).polygon([((x-bx[0])*K,(y-bx[1])*K) for x,y in p],fill=255); return np.array(im.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(weich))).astype(np.float32)[...,None]/255
himmel=np.median(np.array(S.crop((180,20,230,60))).reshape(-1,3),0)
turm=maske([(92,10),(112,30),(125,28),(140,30),(160,10),(158,55),(160,68),(154,72),(154,90),(154,104),(148,113),(148,130),(98,130),(98,113),(90,104),(90,86),(96,72),(90,64),(93,50)],.8)
c=c*turm+(himmel+np.random.default_rng(1).normal(0,1.2,(H,W,1)))*(1-turm)  # Lichtschein am Himmel weg
L=c.mean(2,keepdims=True); f=maske([(100,70),(122,75),(146,70),(145,88),(122,94),(101,90)]); c=c*(1-f)+(np.array((44,66,78),np.float32)*(.55+.55*(L/235)**2.4))*f  # dunkle Fenster, Sprossen bleiben
g=maske([(99,89),(122,93),(147,87),(147,103),(122,111),(100,104)]); L=c.mean(2,keepdims=True); c=c*(1-g)+(L*np.array((1.0,.83,.62))*.8)*g
A=Image.fromarray(c.clip(0,255).astype(np.uint8)); a=Image.new('L',(W,H),0); ImageDraw.Draw(a).rectangle((7,7,W-8,H-8),fill=255); A.putalpha(a.filter(ImageFilter.GaussianBlur(3.5))); webp(A,'lampe',92)

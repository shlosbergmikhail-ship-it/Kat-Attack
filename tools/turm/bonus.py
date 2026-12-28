# Die zwei Bonusbilder auf der Turmkarte (Mattfalle, Turmsturm) freistellen und nebeneinandersetzen -> bilder/turm-bonus.webp
# Aufruf: python3 tools/turm/bonus.py   (Vorlagen: docs/bilder/figuren/turm-mattfalle.jpg, turm-turmsturm.jpg)
import numpy as np
from PIL import Image
def frei(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
    gruen=g-np.maximum(r,b); al=np.clip(1-(gruen-18)/50,0,1)          # auch das Grün zwischen den Latten
    g2=np.minimum(g,np.maximum(r,b)+4); o=np.dstack([r,g2,b,al*255]).clip(0,255).astype('uint8')
    i=Image.fromarray(o); return i.crop(i.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox())
Z=Image.new('RGBA',(640,320))
for n,f in enumerate(('turm-mattfalle','turm-turmsturm')):
    i=frei(f'docs/bilder/figuren/{f}.jpg'); s=min(312/i.width,312/i.height); i=i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS)
    Z.alpha_composite(i,(n*320+(320-i.width)//2,320-4-i.height))
Z.save('bilder/turm-bonus.webp',quality=88)
H=Image.new('RGB',Z.size,(70,50,40)); H.paste(Z,(0,0),Z); H.save('/tmp/turm-bonus.png')

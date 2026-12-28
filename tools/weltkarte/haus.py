# Zuhause des Kätzchens auf der Weltkarte freistellen -> bilder/karte-haus.webp (400 x 420). Vorlage: docs/bilder/figuren/ort-zuhause.jpg
import numpy as np
from PIL import Image
a=np.asarray(Image.open('docs/bilder/figuren/ort-zuhause.jpg').convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
rosa=np.minimum(r,b)-g; al=np.clip(1-(rosa-25)/55,0,1); m=np.minimum(r,b); k=np.clip(rosa/60,0,1)*(al>0)
r2=np.where(rosa>8,np.minimum(r,g+22),r); b2=np.where(rosa>8,np.minimum(b,g+6),b)
i=Image.fromarray(np.dstack([r2,g,b2,al*255]).clip(0,255).astype('uint8')); box=i.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox(); i=i.crop(box)
s=min(392/i.width,412/i.height); i=i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS); Z=Image.new('RGBA',(400,420)); Z.alpha_composite(i,((400-i.width)//2,418-i.height)); Z.save('bilder/karte-haus.webp',quality=88)
H=Image.new('RGB',Z.size,(205,165,75)); H.paste(Z,(0,0),Z); H.resize((800,840)).save('/tmp/haus.png'); print(box,s)

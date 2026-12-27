# Hohe Arena für Handy und Tablet hochkant (Johannes 27.12.): die breite Arena wird nur dort gestreckt, wo Bande und Sand gerade laufen. Keine neuen Credits.
# Wer in js/katzendorf.js die Maße von ARENA_LANG ändert, muss das Bild neu bauen. Auf schmalen Schirmen zeigt die Karte linke und rechte Hälfte zusammengeschoben
import cv2,numpy as np
from PIL import Image
B='/home/claude/kat-arena/bilder/'; HH=1270; PLUS=HH-756; TOR=765-372
o=np.array(Image.open(B+'arena-karte.webp').convert('RGB')); g=np.array(Image.open(B+'arena-schachrasen.webp').convert('RGB'))
# Wimpel, Stein und Grasbüschel rechts weg, sonst werden sie mitgestreckt
hs=cv2.cvtColor(o,cv2.COLOR_RGB2HSV); m=np.zeros(o.shape[:2],np.uint8); z=(slice(192,300),slice(925,978)); m[z]=((hs[z][...,1]>120)&((hs[z][...,0]<6)|(hs[z][...,0]>21))&(hs[z][...,2]>90)).astype(np.uint8)*255
m=cv2.dilate(m,np.ones((7,7),np.uint8)); cv2.circle(m,(1032,229),14,255,-1); cv2.rectangle(m,(1042,192),(1079,222),255,-1); o2=cv2.inpaint(o,m,5,cv2.INPAINT_TELEA)
def strecke(img,xp,yp):  # yp im Original, xp in der neuen Höhe
    y=np.interp(np.arange(HH*2)/2,xp,yp).astype(np.float32); X,Y=np.meshgrid((np.arange(2160)/2).astype(np.float32),y); return cv2.remap(img,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
L=strecke(o,[0,262,330+PLUS,HH-1],[0,262,330,755]); R=strecke(o2,[0,197,262+TOR,486+TOR,522+PLUS,HH-1],[0,197,262,486,522,755])
t=np.clip((np.arange(2160)/2-470)/140,0,1)[None,:,None]; O=(L*(1-t)+R*t).clip(0,255).astype(np.uint8); O=cv2.resize(O,(1620,round(HH*1.5)),interpolation=cv2.INTER_AREA); Image.fromarray(O).save(B+'arena-hoch.webp',quality=84,method=6)
# Rasen einzeln
d=np.abs(o.astype(int)-g).max(2); h2=cv2.cvtColor(g,cv2.COLOR_RGB2HSV); a=((h2[...,0]>27)&(h2[...,0]<62)&(h2[...,1]>75)&(d>12)).astype(np.uint8); a[:205]=0; a[555:]=0; a[:,:352]=0; a[:,726:]=0; a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); a=cv2.GaussianBlur(a.astype(np.float32),(0,0),.6)
Image.fromarray(np.dstack([g,(a*255).astype(np.uint8)])).crop((354,206,726,554)).save(B+'arena-rasen.webp',quality=86,method=6)
s=Image.fromarray(O); w=s.width/1080; Z=Image.new('RGB',(1700,950),'white'); Z.paste(s.resize((807,949)),(0,0)); p=Image.new('RGB',(600,HH)); q=s.resize((1080,HH)); p.paste(q.crop((60,0,360,HH)),(0,0)); p.paste(q.crop((720,0,1020,HH)),(300,0)); Z.paste(p.resize((449,950)),(830,0)); r=Image.open(B+'arena-rasen.webp'); Z.paste(r,(1300,100),r); Z.save('/tmp/ah.png')

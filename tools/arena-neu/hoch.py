# Hohe Arena für Handy und Tablet hochkant (Johannes 27.12.): die breite Arena wird nur dort gestreckt, wo Bande und Sand gerade laufen. Keine neuen Credits.
# Wer in js/katzendorf.js die Maße von ARENA_LANG ändert, muss das Bild neu bauen. Auf schmalen Schirmen zeigt die Karte linke und rechte Hälfte zusammengeschoben
# Seit 27.12. abends kürzer (Mike: am Handy ohne Scrollen). Aufruf: python3 tools/arena-neu/hoch.py
import os,cv2,numpy as np
from PIL import Image
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','bilder',''); HH=930; PLUS=HH-756; TOR=540-372
o=np.array(Image.open(B+'arena-karte.webp').convert('RGB')); g=np.array(Image.open(B+'arena-schachrasen.webp').convert('RGB'))
# Wimpel, Stein und Grasbüschel rechts weg, sonst werden sie mitgestreckt
hs=cv2.cvtColor(o,cv2.COLOR_RGB2HSV); m=np.zeros(o.shape[:2],np.uint8); z=(slice(192,300),slice(925,978)); m[z]=((hs[z][...,1]>120)&((hs[z][...,0]<6)|(hs[z][...,0]>21))&(hs[z][...,2]>90)).astype(np.uint8)*255
m=cv2.dilate(m,np.ones((7,7),np.uint8)); cv2.circle(m,(1032,229),14,255,-1); cv2.rectangle(m,(1042,192),(1079,222),255,-1); o2=cv2.inpaint(o,m,5,cv2.INPAINT_TELEA)
def strecke(img,xp,yp):  # yp im Original, xp in der neuen Höhe
    y=np.interp(np.arange(HH*2)/2,xp,yp).astype(np.float32); X,Y=np.meshgrid((np.arange(2160)/2).astype(np.float32),y); return cv2.remap(img,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
L=strecke(o,[0,262,330+PLUS,HH-1],[0,262,330,755]); R=strecke(o2,[0,197,262+TOR,486+TOR,522+PLUS,HH-1],[0,197,262,486,522,755])
t=np.clip((np.arange(2160)/2-470)/140,0,1)[None,:,None]; O=(L*(1-t)+R*t).clip(0,255).astype(np.uint8); O=cv2.resize(O,(1620,round(HH*1.5)),interpolation=cv2.INTER_AREA); Image.fromarray(O).save(B+'arena-hoch.webp',quality=84,method=6)
cv2.imwrite('/tmp/ah.png',O[...,::-1])

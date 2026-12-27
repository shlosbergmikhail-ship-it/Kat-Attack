# Alle 22 Orden in einem Bild (Prüfseite hat höchstens 512 Dateien): oben silbern, unten golden, Reihenfolge wie ORDEN_REIHE in js/app.js
# Aufruf: python3 tools/orden/sammeln.py   (Einzelbilder in docs/bilder/orden)
import os
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); W,H,L=168,187,6; REIHE=['k1','k2','k3','k4','k5','k5d','k5t','k6','k7','k8','k9']
Z=Image.new('RGBA',(len(REIHE)*(W+L),2*(H+L)))
for i,k in enumerate(REIHE):
    for j,g in enumerate(('','-gold')): Z.paste(Image.open(os.path.join(R,f'docs/bilder/orden/orden-{k}{g}.webp')).convert('RGBA'),(i*(W+L),j*(H+L)))
Z.save(os.path.join(R,'bilder/orden-alle.webp'),quality=93,method=6,exact=False); print(Z.size,os.path.getsize(os.path.join(R,'bilder/orden-alle.webp')))

# Mattturm der Insel mit geschlossenem und offenem Bootstor: turm.py <zu.png> <auf.png> <Ziel.webp>   Quellen: docs/bilder/figuren/insel-turm-zu.jpg, insel-turm-auf.jpg
import sys, numpy as np
from PIL import Image, ImageEnhance
from scipy import ndimage as N
def frei(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(int); weiss = (a.min(2) > 226) & (a.max(2) - a.min(2) < 16); l, n = N.label(weiss); g = N.sum(weiss, l, range(n + 1)); weg = []
    for k in range(1, n + 1):
        y = np.where(l == k)[0]
        if g[k] > 14 and not (y.min() > 170 and y.max() < 290 and g[k] < 9000): weg.append(k) # die Fenster der Laterne bleiben hell
    m = N.binary_erosion(~np.isin(l, weg)); lab, n = N.label(m); m = lab == 1 + np.argmax(N.sum(m, lab, range(1, n + 1))); al = N.gaussian_filter(m.astype(float), .8) * 255
    i = Image.fromarray(np.dstack([a, al]).round().clip(0, 255).astype('uint8'), 'RGBA'); rgb = ImageEnhance.Color(ImageEnhance.Brightness(i.convert('RGB')).enhance(1.12)).enhance(1.12); return Image.merge('RGBA', [*rgb.split(), i.split()[3]])
B = Image.new('RGBA', (1280, 640))
for k, p in enumerate(sys.argv[1:3]): B.paste(frei(p).resize((640, 640), Image.LANCZOS), (k * 640, 0))
B.save(sys.argv[3], quality=86, method=6)

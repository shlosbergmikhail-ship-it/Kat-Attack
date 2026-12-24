# Zerlegt die gemalten Böden (bilder/land-*.webp, 1000 × 756) für die Formate hoch und flach der Dorfkarte (js/katzendorf.js):
# land-<name>-boden.webp = nur der leere Boden (darf gestreckt werden), land-<name>-haus.webp = das Gebäude, weich ausgeschnitten.
from PIL import Image, ImageFilter, ImageDraw
import os, cv2, numpy as np
B = os.path.join(os.path.dirname(__file__), '..', 'bilder')
L = {'turm': ((460, 110, 940, 370), (575, 375, 1000, 756)), 'laeufer': ((20, 60, 540, 520), (530, 330, 1000, 756)), 'dame': ((540, 60, 1000, 740), (45, 370, 510, 756)),
     'koenig': ((100, 330, 960, 700), (340, 0, 870, 325)), 'springer': ((520, 60, 980, 600), (30, 340, 500, 745)), 'bauer': ((40, 60, 960, 370), (380, 350, 1000, 756)), 'dorfplatz': ((60, 60, 600, 740), (610, 330, 1000, 756))}
for name, (boden, haus) in L.items():
    im = Image.open(f'{B}/land-{name}.webp').convert('RGB'); k = im.width / 1000
    c = lambda r: im.crop([round(v * k) for v in r])
    c(boden).resize((800, 640), Image.LANCZOS).save(f'{B}/../docs/bilder/figuren/land-{name}-boden.webp', quality=82)
    p = c(haus); e = 36; m = Image.new('L', p.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((e, 4 if haus[1] == 0 else e, p.width - e, p.height - e), e, fill=255)
    # nur das Gebäude mit seinem Schatten behalten, nicht den alten Boden drumherum
    lab = cv2.cvtColor(np.array(p), cv2.COLOR_RGB2LAB).astype(float); g = cv2.cvtColor(np.array(c(boden)), cv2.COLOR_RGB2LAB).astype(float).reshape(-1, 3); med, streu = np.median(g, 0), np.percentile(np.abs(g - np.median(g, 0)).sum(1), 97)
    v = (np.abs(lab - med).sum(2) > max(26, streu * 1.35)).astype(np.uint8); v = cv2.morphologyEx(v, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); n, l, s, _ = cv2.connectedComponentsWithStats(v); v = np.isin(l, [i for i in range(1, n) if s[i, 4] > 500]).astype(np.uint8)
    kont, _ = cv2.findContours(v, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); voll = np.zeros_like(v); cv2.drawContours(voll, kont, -1, 1, -1); innen = cv2.morphologyEx(voll, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
    w = cv2.GaussianBlur(cv2.dilate(innen, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 3.2)
    p.putalpha(Image.fromarray((np.array(m.filter(ImageFilter.GaussianBlur(e * .42))) * np.clip(w * 1.15, 0, 1)).astype(np.uint8))); p.save(f'{B}/land-{name}-haus.webp', quality=86)
    print(name, p.size)

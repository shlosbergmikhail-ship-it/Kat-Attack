"""Bilder für das große Pferderennen (25.12.2026, Lehrkraft: „edel und spielattraktiv“): schneidet docs/bilder/figuren/rennen-figuren.jpg aus,
dreht den Teich fürs Hochformat und rechnet zwei Sandfelder. Aufruf: python3 tools/rennbahn-bilder.py"""
import os, sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stationsbilder as S  # wechselt in den Projektordner
B = S.frei_eng('docs/bilder/figuren/rennen-figuren.jpg'); a = np.asarray(Image.open('docs/bilder/figuren/rennen-figuren.jpg').convert('RGB'))
def raus(n, i, h): i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS) if i.height > h else i; i.save(f'bilder/rennen-{n}.webp', quality=88, method=6); print(n, i.size)
B[396:512, 572:672, 3] = np.where((B[396:512, 572:672, 0].astype(int) > B[396:512, 572:672, 1].astype(int) + 14) | (B[396:512, 572:672, :3].max(-1) < 105), 0, B[396:512, 572:672, 3])  # geteiltes Hufeisen am Kranz weg
# Gesprungen wird mit den Springern des Spiels (Lehrkraft 25.12.: „doch nur die Springer“), die Pferde vom Blatt bleiben ungenutzt
raus('springer-hell', S.springer, 260); raus('springer-dunkel', S.dunkel(S.springer), 260); raus('heu', S.teil(B, 560, 120, 745, 272), 150); raus('karotte', S.teil(B, 755, 70, 970, 325), 200)
raus('brunnen', S.teil(B, 60, 385, 285, 640), 250); raus('fahne', S.teil(B, 300, 390, 495, 635), 200); raus('kranz', S.teil(B, 505, 405, 735, 648), 240)
t = Image.open('docs/bilder/figuren/rennen-teich.jpg').convert('RGB').resize((1008, 336), Image.LANCZOS); t.save('bilder/rennen-teich-quer.webp', quality=84, method=6); t.transpose(Image.ROTATE_90).save('bilder/rennen-teich-hoch.webp', quality=84, method=6)
# Turnierrasen: zwei Grüntöne wie frisch gemäht, Halme gegeneinander gelegt, an den Rändern nahtlos
r = np.random.default_rng(4); n = 160
for name, f, quer in (('hell', (176, 208, 112), 0), ('dunkel', (144, 184, 86), 1)):
    roh = np.tile(r.normal(0, 1, (n, n)).astype(np.float32), (3, 3)); halm = cv2.GaussianBlur(roh, (0, 0), sigmaX=.7 if not quer else 3.2, sigmaY=3.2 if not quer else .7)[n:2 * n, n:2 * n]; halm /= halm.std()
    fleck = cv2.GaussianBlur(np.tile(r.normal(0, 1, (n, n)).astype(np.float32), (3, 3)), (0, 0), 18)[n:2 * n, n:2 * n]; fleck /= fleck.std(); d = halm * 3.4 + fleck * 3
    Image.fromarray(np.clip(np.array(f, np.float32) + d[..., None] * np.array([1, .9, .7]), 0, 255).astype(np.uint8)).save(f'bilder/rennen-rasen-{name}.webp', quality=84, method=6)
# Teppich als Start und Ziel: vier gleich große Felder aus dem gemalten Läufer, Hufeisen immer aufrecht
T = np.asarray(Image.open('docs/bilder/figuren/rennen-teppich.jpg').convert('RGB')); H = 200; samt = Image.fromarray(T[52:206, 250:340]).resize((H * 4, H), Image.LANCZOS)
hell = lambda i: Image.fromarray(np.clip(np.asarray(i).astype(np.float32) * np.array([1.42, 1.3, 1.3]) + np.array([10, 0, 2]), 0, 255).astype(np.uint8))
lauf = hell(Image.fromarray(np.tile(cv2.GaussianBlur(T[60:200, 540:610], (0, 0), 3), (1, 12, 1))).resize((H * 4, H), Image.LANCZOS)); borte = Image.fromarray(T[9:32, 60:964]).resize((H * 4 - 40, 28), Image.LANCZOS); rand = Image.fromarray(T[9:247, 9:32]).resize((28, H), Image.LANCZOS)
lauf.paste(borte, (20, 4)); lauf.paste(borte.transpose(Image.FLIP_TOP_BOTTOM), (20, H - 32)); lauf.paste(rand, (4, 0)); lauf.paste(rand.transpose(Image.FLIP_LEFT_RIGHT), (H * 4 - 32, 0))
l = np.asarray(lauf).copy()
for k in (1, 2, 3): cv2.line(l, (k * H, 34), (k * H, H - 34), (222, 172, 84), 4, cv2.LINE_AA)
cv2.rectangle(l, (2, 2), (H * 4 - 3, H - 3), (74, 42, 20), 5); lauf = Image.fromarray(l); huf = np.asarray(Image.fromarray(T[88:166, 612:684])).copy(); m = np.clip((huf[..., 1].astype(np.float32) - 38) / 50, 0, 1); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5))); HUF = Image.fromarray(np.dstack([huf, (m * 255).astype(np.uint8)])).resize((84, 91), Image.LANCZOS)
quer = lauf.transpose(Image.ROTATE_90)
for i, hoch in ((lauf, 1), (quer, 0)):
    for k in range(4): x, y = (k * H + H // 2, H // 2) if hoch else (H // 2, k * H + H // 2); i.paste(HUF, (x - 42, y - 45), HUF)
    i.save(f"bilder/rennen-teppich-{'hoch' if hoch else 'quer'}.webp", quality=86, method=6)

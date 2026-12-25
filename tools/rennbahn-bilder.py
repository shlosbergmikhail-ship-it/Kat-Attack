"""Bilder für das große Pferderennen (25.12.2026, Lehrkraft: „edel und spielattraktiv“): schneidet docs/bilder/figuren/rennen-figuren.jpg aus,
dreht den Teich fürs Hochformat und rechnet zwei Sandfelder. Aufruf: python3 tools/rennbahn-bilder.py"""
import os, sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stationsbilder as S  # wechselt in den Projektordner
B = S.frei_eng('docs/bilder/figuren/rennen-figuren.jpg'); a = np.asarray(Image.open('docs/bilder/figuren/rennen-figuren.jpg').convert('RGB'))
def raus(n, i, h): i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS) if i.height > h else i; i.save(f'bilder/rennen-{n}.webp', quality=88, method=6); print(n, i.size)
yy, xx = np.mgrid[:B.shape[0], :B.shape[1]]; auge = ((xx - 397) ** 2 + (yy - 98) ** 2 < 64) & (B[..., :3].min(-1) > 110); B[auge, :3] = (92, 52, 26)  # Auge des Rappen: braun statt weiß
B[396:512, 572:672, 3] = np.where((B[396:512, 572:672, 0].astype(int) > B[396:512, 572:672, 1].astype(int) + 14) | (B[396:512, 572:672, :3].max(-1) < 105), 0, B[396:512, 572:672, 3])  # geteiltes Hufeisen am Kranz weg
raus('schimmel', S.teil(B, 60, 40, 262, 330), 260); raus('rappe', S.teil(B, 315, 40, 490, 330), 260); raus('heu', S.teil(B, 560, 120, 745, 272), 150); raus('karotte', S.teil(B, 755, 70, 970, 325), 200)
raus('brunnen', S.teil(B, 60, 385, 285, 640), 250); raus('fahne', S.teil(B, 300, 390, 495, 635), 200); raus('kranz', S.teil(B, 505, 405, 735, 648), 240)
t = Image.open('docs/bilder/figuren/rennen-teich.jpg').convert('RGB').resize((1008, 336), Image.LANCZOS); t.save('bilder/rennen-teich-quer.webp', quality=84, method=6); t.transpose(Image.ROTATE_90).save('bilder/rennen-teich-hoch.webp', quality=84, method=6)
# Sand: feine Körner und geharkte Wellen, an den Rändern nahtlos
r = np.random.default_rng(4); n = 160; y, x = np.mgrid[:n, :n] / n * 2 * np.pi
for name, f in (('hell', (244, 224, 182)), ('dunkel', (216, 176, 120))):
    korn = cv2.GaussianBlur(np.tile(r.normal(0, 1, (n, n)).astype(np.float32), (3, 3)), (0, 0), .8)[n:2 * n, n:2 * n]; fleck = cv2.GaussianBlur(np.tile(r.normal(0, 1, (n, n)).astype(np.float32), (3, 3)), (0, 0), 16)[n:2 * n, n:2 * n]; fleck /= fleck.std()
    welle = np.sin(9 * y + 1.1 * np.sin(x) + .5 * np.sin(2 * x + 1)) * 2.6; punkte = cv2.GaussianBlur((r.random((n, n)) > .9965).astype(np.float32), (0, 0), .9) * 90
    d = korn * 5 + fleck * 2.6 + welle - punkte; Image.fromarray(np.clip(np.array(f, np.float32) + d[..., None] * np.array([1, .95, .8]), 0, 255).astype(np.uint8)).save(f'bilder/rennen-sand-{name}.webp', quality=80, method=6)

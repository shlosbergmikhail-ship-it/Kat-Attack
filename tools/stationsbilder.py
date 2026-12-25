"""Stationsbilder für die Karte von Kapitel 1 (25.12.2026): schneidet die gemalten Figuren und Dinge aus den Scenario-Blättern
docs/bilder/figuren/stationen-*.jpg aus und setzt daraus bilder/station-*.webp (512 x 512, transparent) zusammen.
Aufruf: python3 tools/stationsbilder.py [name ...]. Danach STAND in js/stationsbilder.js hochzählen.
Soll ein Motiv ein eigenes gemaltes Bild bekommen: Datei ersetzen und den Namen hier aus BILDER streichen."""
import os, sys
import cv2
import numpy as np
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
N = 1024  # Arbeitsgröße, am Ende 512

def frei(datei):
    """Magenta weg: Deckkraft aus dem Magenta-Anteil, Farbsaum herausgerechnet"""
    a = np.asarray(Image.open(datei).convert('RGB')).astype(np.float32)
    bg = np.median(a[:12].reshape(-1, 3), 0); m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; mb = min(bg[0], bg[2]) - bg[1]
    al = np.clip(1.1 - 1.4 * m / mb, 0, 1); al[al < .06] = 0
    c = (a - (1 - al[..., None]) * bg) / np.maximum(al[..., None], .05)
    rest = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 12, 0, None); rand = (cv2.erode(al, np.ones((7, 7))) < 1)
    c[..., 0] -= rest * rand; c[..., 2] -= rest * rand
    # Außenkontur überall gleich dunkelbraun (das Magenta färbt sie sonst rötlich)
    nah = cv2.GaussianBlur((cv2.erode((al > .5).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=3) == 0).astype(np.float32), (0, 0), .8); hell = c.mean(-1)
    w = (nah * np.clip((150 - hell) / 60, 0, 1))[..., None]; w[al < .9] = 1
    c = c * (1 - w) + np.array([62, 30, 16]) * w
    return np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)

def teil(blatt, x0, y0, x1, y1):
    t = blatt[y0:y1, x0:x1].copy(); n, l, st, _ = cv2.connectedComponentsWithStats((t[..., 3] > 30).astype(np.uint8))
    for k in range(1, n):
        if st[k, 4] < 60: t[l == k, 3] = 0
    ys, xs = np.where(t[..., 3] > 20); return Image.fromarray(t[ys.min():ys.max() + 1, xs.min():xs.max() + 1])

F1, F2, DG = (frei(f'docs/bilder/figuren/stationen-{n}.jpg') for n in ('figuren-1', 'figuren-2', 'dinge'))
turm, dame = teil(F1, 60, 50, 320, 330), teil(F1, 700, 20, 960, 330)
springer, bauer = teil(F1, 390, 360, 630, 660), teil(F1, 720, 395, 940, 660)
# Läufer: Kugel auf der Spitze (Blatt 2), Kerbe aus Blatt 1
laeufer = F2.copy(); k = F1[95:190, 474:538]; s = np.clip((230 - k[..., :3].astype(np.float32).min(-1)) / 60, 0, 1)[..., None]; z = laeufer[100:195, 472:536, :3]
z[:] = (z * (1 - s) + k[..., :3] * s).astype(np.uint8); laeufer = teil(laeufer, 390, 10, 630, 330)
# König: Kuppel mit Kreuz (Blatt 2 oben links) auf dem hohen Schaft (Blatt 2 unten links)
schaft = teil(F2[461:660], 60, 0, 320, 199); kuppel = teil(F2[10:229], 60, 0, 320, 219); kuppel = kuppel.resize((round(kuppel.width * .74), round(kuppel.height * .74)), Image.LANCZOS)
koenig = Image.new('RGBA', (max(schaft.width, kuppel.width), schaft.height + kuppel.height - 10)); koenig.alpha_composite(kuppel, ((koenig.width - kuppel.width) // 2 - 1, 0)); koenig.alpha_composite(schaft, ((koenig.width - schaft.width) // 2, kuppel.height - 10))
sockel, kiste, fisch = teil(DG, 30, 60, 350, 300), teil(DG, 380, 30, 640, 310), teil(DG, 680, 60, 980, 290)
stall, podest, brett = teil(DG, 30, 350, 340, 640), teil(DG, 380, 370, 640, 640), teil(DG, 660, 360, 1000, 650)

def dunkel(i):
    """Elfenbein -> dunkles Holz wie die schwarzen Figuren auf dem Brett"""
    a = np.asarray(i).astype(np.float32); h = a[..., :3].mean(-1, keepdims=True) / 255; v = np.array([48, 26, 14]) + (np.array([158, 104, 66]) - np.array([48, 26, 14])) * np.clip((h - .25) / .72, 0, 1) ** 1.25
    return Image.fromarray(np.dstack([v, a[..., 3]]).clip(0, 255).astype(np.uint8))

def krone():
    """nur die Zackenkrone der Dame, vergoldet"""
    a = np.asarray(dame.crop((0, 0, dame.width, 118))).astype(np.float32); h = np.clip((a[..., :3].mean(-1, keepdims=True) / 255 - .25) / .72, 0, 1)
    v = np.where(h < .5, np.array([74, 38, 14]) + (np.array([224, 148, 26]) - np.array([74, 38, 14])) * h * 2, np.array([224, 148, 26]) + (np.array([255, 214, 84]) - np.array([224, 148, 26])) * (h - .5) * 2)
    return Image.fromarray(np.dstack([v, a[..., 3]]).clip(0, 255).astype(np.uint8))

def bild(*teile):
    """teile: (Bild, Mitte x, Unterkante y, Breite, [gespiegelt], [Drehung]) in einem Feld von 1000 x 1000, hinten zuerst"""
    b = Image.new('RGBA', (N, N))
    for t in teile:
        i, x, y, w = t[:4]; w = w * N / 1000; j = i.resize((round(w), round(i.height * w / i.width)), Image.LANCZOS)
        if len(t) > 4 and t[4]: j = j.transpose(Image.FLIP_LEFT_RIGHT)
        if len(t) > 5: j = j.rotate(t[5], Image.BICUBIC, expand=True)
        b.alpha_composite(j, (max(0, round(x * N / 1000 - j.width / 2)), max(0, round(y * N / 1000 - j.height))))
    return b

def funkeln(b, orte):
    a = np.asarray(b).copy()
    for x, y, r in orte:
        p = lambda q, w: (x + q * r * np.cos(w), y + q * r * np.sin(w)); pts = np.array([p(1 if k % 2 == 0 else .3, k * np.pi / 4) for k in range(8)]) * N / 1000
        for f, farbe in ((1.35, (90, 48, 16, 255)), (1, (255, 214, 84, 255))): m = pts.mean(0); cv2.fillPoly(a, [np.round((m + (pts - m) * f) * 16).astype(np.int32)], farbe, cv2.LINE_AA, 4)
    return Image.fromarray(a)

def schachbrett():
    """Das gemalte Brett hat falsche Felder: Rahmen behalten, 8 x 8 richtige Felder perspektivisch einsetzen"""
    a = np.asarray(brett).copy(); E = np.float32([[80, 25], [258, 47], [246, 203], [36, 164]])
    f = np.zeros((640, 640, 3), np.uint8)
    for r in range(8):
        for c in range(8): f[r * 80:r * 80 + 80, c * 80:c * 80 + 80] = (250, 232, 190) if (r + c) % 2 == 0 else (176, 116, 66)
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [640, 0], [640, 640], [0, 640]]), E); h, w = a.shape[:2]
    g = cv2.warpPerspective(f, M, (w, h), flags=cv2.INTER_AREA); m = cv2.GaussianBlur(cv2.warpPerspective(np.full((640, 640), 255, np.uint8), M, (w, h)), (0, 0), .6)[..., None] / 255
    a[..., :3] = (a[..., :3] * (1 - m) + g * m).astype(np.uint8); return Image.fromarray(a)

# Breite je Figur im Verhältnis, damit alle gleich dick stehen
FIG = {'turm': (turm, 1.0), 'laeufer': (laeufer, .99), 'dame': (dame, 1.12), 'koenig': (koenig, 1.0), 'springer': (springer, 1.03), 'bauer': (bauer, .98)}
HOCH = {'turm': 1.0, 'laeufer': .86, 'dame': .92, 'koenig': .81, 'springer': .96, 'bauer': 1.06}
BILDER = {}
for n, (i, b) in FIG.items():
    q = b * HOCH[n]
    BILDER[f'station-{n}-vorfuehrung'] = lambda i=i, q=q: bild((sockel, 500, 985, 790), (i, 500, 735, 440 * q))
    BILDER[f'station-{n}-fische'] = lambda i=i, q=q: bild((i, 500, 830, 540 * q), (fisch, 215, 850, 370, False, 8), (fisch, 785, 835, 370, True, -8), (fisch, 490, 985, 400))
    if n in ('turm', 'laeufer', 'dame', 'koenig'): BILDER[f'station-{n}-kisten'] = lambda i=i, q=q: bild((kiste, 770, 720, 320), (i, 500, 880, 560 * q), (kiste, 205, 930, 370), (kiste, 775, 990, 400))
BILDER['station-springer-parken'] = lambda: bild((stall, 500, 860, 860), (springer, 505, 850, 270), (springer, 205, 985, 330), (springer, 800, 985, 330, True))
BILDER['station-bauer-blockiert'] = lambda: bild((sockel, 500, 985, 790), (bauer, 615, 690, 320), (bauer, 400, 745, 350))
BILDER['station-bauer-hindernis'] = lambda: bild((dunkel(springer), 700, 800, 520), (bauer, 285, 985, 470))
BILDER['station-bauer-dame'] = lambda: funkeln(bild((bauer, 500, 985, 610), (krone(), 500, 290, 500)), [(150, 420, 70), (860, 380, 85), (170, 720, 48), (850, 690, 55)])
BILDER['station-grundstellung'] = lambda: bild((schachbrett(), 500, 985, 1000), (dame, 420, 600, 300), (koenig, 690, 640, 265), (turm, 225, 800, 290), (springer, 800, 900, 300), (bauer, 510, 880, 265))
BILDER['station-pruefung-k1'] = lambda: bild((podest, 500, 960, 830), (fisch, 215, 985, 370))

if __name__ == '__main__':
    for n, f in BILDER.items():
        if sys.argv[1:] and n not in sys.argv[1:]: continue
        i = f().resize((512, 512), Image.LANCZOS); i.save(f'bilder/{n}.webp', quality=88, method=6); print(n, i.getbbox(), os.path.getsize(f'bilder/{n}.webp'))

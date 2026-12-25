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
    # nur echter Hintergrund (auch kleine Lücken) und sein Saum; Violett und Rosa im Motiv bleiben
    ton = a / np.maximum(a.max(-1, keepdims=True), 1); weit = np.abs(ton - bg / bg.max()).max(-1); leer = ((weit < .24) & (a.max(-1) > .7 * bg.max())).astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(leer)
    for k in range(1, n):
        if st[k, 4] < 25: leer[l == k] = 0
    al[cv2.dilate(leer, np.ones((5, 5), np.uint8)) == 0] = 1
    c = (a - (1 - al[..., None]) * bg) / np.maximum(al[..., None], .05)
    rest = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 12, 0, None); rand = cv2.dilate(leer, np.ones((9, 9), np.uint8)) > 0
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

FG, OR, SO, DG = (frei(f'docs/bilder/figuren/stationen-{n}.jpg') for n in ('figuren-gold', 'orte', 'sockel', 'dinge'))
turm, laeufer, dame = teil(FG, 60, 30, 320, 336), teil(FG, 390, 15, 640, 336), teil(FG, 720, 15, 970, 336)
koenig, springer, bauer = teil(FG, 60, 338, 320, 660), teil(FG, 390, 380, 640, 660), teil(FG, 720, 390, 970, 660)
kiste, fisch, brett = teil(DG, 380, 30, 640, 310), teil(DG, 680, 60, 980, 290), teil(DG, 660, 360, 1000, 650)
OR[440:470, 384:428, :3] = cv2.medianBlur(OR[440:470, 384:428, :3].copy(), 15)  # Schein-Schrift auf dem Wegweiser weg
teich, hof, stall = teil(OR, 10, 50, 345, 335), teil(OR, 348, 35, 675, 335), teil(OR, 685, 20, 1005, 335)
buehne, feld, platz = teil(OR, 30, 360, 335, 660), teil(OR, 340, 370, 675, 660), teil(OR, 680, 400, 1005, 660)

def sockel(n):
    """n = 0 bis 5. Auf dem Blatt steht die Münze oben auf dem Sockel: abnehmen, Oberseite schließen, Münze kleiner vorn anbringen"""
    x0, y0 = (n % 3) * 341, (n // 3) * 340; b = SO[y0 + 25:y0 + 330, x0 + 10:x0 + 341].copy()
    (mx, my), (cx, cy, rx, ry) = [((166, 98), (170, 165, 107, 31)), ((156, 98), (157, 166, 103, 31)), ((147, 98), (146, 164, 107, 31)),
                                  ((164, 85), (168, 152, 108, 31)), ((156, 85), (157, 152, 107, 31)), ((145, 85), (145, 152, 106, 31))][n]
    h, w = b.shape[:2]; yy, xx = np.mgrid[:h, :w]; scheibe = ((xx - mx) / 74) ** 2 + ((yy - my) / 80) ** 2 < 1; weg = ((xx - mx) / 80) ** 2 + ((yy - my) / 86) ** 2 < 1; oben = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 < 1
    m = b[max(0, my - 80):my + 80, mx - 74:mx + 74].copy(); mm = scheibe[max(0, my - 80):my + 80, mx - 74:mx + 74]; m[~mm, 3] = 0
    rand = oben & ~scheibe & (b[..., 3] > 200) & (b[..., :3].mean(-1) > 110); farbe = np.median(b[rand][:, :3], 0) if rand.sum() > 50 else np.array([200, 190, 180])
    b[weg & ~oben & (yy < cy + 4), 3] = 0; b[(weg | (xx - mx) ** 2 + (yy - my - 14) ** 2 < 82 ** 2) & oben] = [*farbe, 255]
    cv2.ellipse(b, (cx, cy), (rx, ry), 0, 200, 340, (62, 30, 16, 255), 4, cv2.LINE_AA)
    if n == 4: b[:, :cx] = b[:, cx + 1:2 * cx + 1][:, ::-1]  # ohne Stroh: rechte Seite spiegeln (Turm-Land)
    return Image.fromarray(b), Image.fromarray(m), (cx, cy)

def dunkel(i):
    """Elfenbein -> dunkles Holz wie die schwarzen Figuren auf dem Brett"""
    a = np.asarray(i).astype(np.float32); h = a[..., :3].mean(-1, keepdims=True) / 255; v = np.array([48, 26, 14]) + (np.array([158, 104, 66]) - np.array([48, 26, 14])) * np.clip((h - .25) / .72, 0, 1) ** 1.25
    return Image.fromarray(np.dstack([v, a[..., 3]]).clip(0, 255).astype(np.uint8))

def krone():
    """nur die goldene Zackenkrone der Dame"""
    return dame.crop((0, 0, dame.width, 108)).crop(dame.crop((0, 0, dame.width, 108)).getbbox())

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

def welle(b, x, y, w):
    """helle Wasserringe um etwas, das im Teich steht"""
    a = np.asarray(b).copy(); q = N / 1000
    for f, d in ((1.0, 7), (1.3, 4)): cv2.ellipse(a, (round(x * q), round(y * q)), (round(w * f * q), round(w * .3 * f * q)), 0, 15, 165, (232, 252, 250, 255), d, cv2.LINE_AA)
    return Image.fromarray(a)

def ueber(b, *teile):
    c = b.copy(); c.alpha_composite(bild(*teile)); return c

FIG = {'turm': turm, 'laeufer': laeufer, 'dame': dame, 'koenig': koenig, 'springer': springer, 'bauer': bauer}
HOCH = {'turm': 1.08, 'laeufer': .98, 'dame': 1.0, 'koenig': .96, 'springer': 1.12, 'bauer': 1.08}  # damit alle gleich gut zu sehen sind
def auf_sockel(n, *figuren):
    s, m, (cx, cy) = sockel(n); q = 900 / s.width; u = 994
    kx, ky = 500 + (cx - s.width / 2) * q, u - (s.height - cy) * q
    b = bild((s, 500, u, 900)); b = ueber(b, *[(i, kx + dx, ky + dy, w) for i, dx, dy, w in figuren]); return ueber(b, (m, kx, u - 6, 300))
def im_teich(i, q):
    b = welle(bild((teich, 500, 995, 1000)), 500, 745, 235)
    b = ueber(b, (fisch, 175, 470, 250, True, 24), (fisch, 838, 440, 250, False, -24), (i, 500, 800, 430 * q), (fisch, 330, 985, 300, False, 6))
    return b
def im_hof(i, q):
    k = kiste
    return bild((hof, 500, 995, 1000), (i, 510, 890, 430 * q), (k, 150, 935, 280), (k, 835, 985, 310))
BILDER = {}
for k, (n, i) in enumerate(FIG.items()):
    q = HOCH[n]; so = [4, 0, 1, 2, 3, 5][k]
    BILDER[f'station-{n}-vorfuehrung'] = lambda i=i, q=q, so=so, n=n: auf_sockel(so, (i, 0, 48, (345 if n in ('koenig', 'bauer') else 365) * q))
    BILDER[f'station-{n}-fische'] = lambda i=i, q=q: im_teich(i, q)
    if n in ('turm', 'laeufer', 'dame', 'koenig'): BILDER[f'station-{n}-kisten'] = lambda i=i, q=q: im_hof(i, q)
BILDER['station-springer-parken'] = lambda: bild((stall, 500, 995, 1000), (springer, 400, 860, 300), (springer, 690, 975, 370, True))
BILDER['station-bauer-blockiert'] = lambda: auf_sockel(5, (bauer, 95, 10, 330), (bauer, -85, 60, 360))
BILDER['station-bauer-hindernis'] = lambda: bild((feld, 500, 995, 1000), (dunkel(springer), 500, 600, 340), (bauer, 485, 990, 285))
BILDER['station-bauer-dame'] = lambda: funkeln(bild((platz, 500, 995, 1000), (bauer, 500, 890, 480), (krone(), 500, 325, 370)), [(255, 330, 75), (770, 300, 90), (240, 600, 50), (770, 610, 55)])
BILDER['station-grundstellung'] = lambda: bild((platz, 500, 995, 1000), (schachbrett(), 500, 965, 800), (dame, 440, 640, 230), (koenig, 640, 670, 215), (turm, 285, 790, 230), (springer, 730, 870, 240), (bauer, 500, 870, 215))
BILDER['station-pruefung-k1'] = lambda: bild((buehne, 500, 995, 960))

if __name__ == '__main__':
    for n, f in BILDER.items():
        if sys.argv[1:] and n not in sys.argv[1:]: continue
        i = f().resize((512, 512), Image.LANCZOS); i.save(f'bilder/{n}.webp', quality=88, method=6); print(n, i.getbbox(), os.path.getsize(f'bilder/{n}.webp'))

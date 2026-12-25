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

def frei_eng(datei):
    """wie frei(), aber Violett im Motiv bleibt: Hintergrund ist nur, was genau die Blattfarbe hat (auch in Lücken) oder als Schatten vom Rand her daran hängt"""
    a = np.asarray(Image.open(datei).convert('RGB')).astype(np.float32); bg = np.median(a[:12].reshape(-1, 3), 0)
    ton = np.abs(a / np.maximum(a.sum(-1, keepdims=True), 1) - bg / bg.sum()).max(-1); v = a.max(-1) / bg.max(); gleich = (np.abs(a - bg).max(-1) < 30).astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(gleich)
    for k in range(1, n):
        if st[k, 4] < 60: gleich[l == k] = 0
    sch = ((ton < .05) & (v > .55) & (v < 1.12)).astype(np.uint8) | gleich; n, l = cv2.connectedComponents(sch, connectivity=4); rand = set(np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]])) - {0}
    leer = np.isin(l, list(rand)).astype(np.uint8) | gleich; weit = cv2.dilate(leer, np.ones((3, 3), np.uint8)); al = np.clip(1.15 - cv2.GaussianBlur(weit.astype(np.float32), (0, 0), .9) * 1.3, 0, 1)
    saum = cv2.dilate(leer, np.ones((7, 7), np.uint8))[..., None] * np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 40, 0, 1)[..., None]  # rötlicher Rand wird dunkelbraun
    return np.dstack([a * (1 - saum) + np.array([62, 30, 16]) * saum, al * 255]).clip(0, 255).astype(np.uint8)

def teil(blatt, x0, y0, x1, y1):
    t = blatt[y0:y1, x0:x1].copy(); n, l, st, _ = cv2.connectedComponentsWithStats((t[..., 3] > 30).astype(np.uint8))
    for k in range(1, n):
        if st[k, 4] < 60: t[l == k, 3] = 0
    ys, xs = np.where(t[..., 3] > 20); return Image.fromarray(t[ys.min():ys.max() + 1, xs.min():xs.max() + 1])

def rampe(h, *farben):
    """Helligkeit 0 bis 1 -> Farbverlauf"""
    f = np.array(farben, np.float32); x = np.clip(h, 0, 1) * (len(f) - 1); i = np.minimum(x.astype(int), len(f) - 2); t = (x - i)[..., None]; return f[i] * (1 - t) + f[i + 1] * t

def gold(a):
    """0 bis 1: wie golden ist jeder Punkt"""
    hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32); return cv2.GaussianBlur((((hsv[..., 0] > 9) & (hsv[..., 0] < 31) & (hsv[..., 1] > 105) & (hsv[..., 2] > 95) & (a[..., 3] > 60))).astype(np.float32), (0, 0), .7)

def holz(a):
    """Gold -> warmes braunes Holz (25.12.: Gold bleibt den Belohnungen vorbehalten)"""
    g = gold(a)[..., None]; v = a[..., :3].astype(np.float32); h = (v @ np.array([.3, .59, .11], np.float32) - 60) / 170
    a[..., :3] = (v * (1 - g) + rampe(h, (74, 38, 20), (134, 76, 40), (178, 112, 64), (222, 166, 112)) * g).clip(0, 255).astype(np.uint8); return a

def faerbe(a, h0, h1, s0, *farben):
    """einen Farbton im Bild ersetzen"""
    hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32); m = (hsv[..., 0] >= h0) & (hsv[..., 0] <= h1) & (hsv[..., 1] > s0) & (a[..., 3] > 60); m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .7)[..., None]
    v = a[..., :3].astype(np.float32); h = (v @ np.array([.3, .59, .11], np.float32) - 50) / 170; a[..., :3] = (v * (1 - m) + rampe(h, *farben) * m).clip(0, 255).astype(np.uint8); return a

FG, OR, SO, DG, MA, BK = (frei(f'docs/bilder/figuren/stationen-{n}.jpg') for n in ('figuren-gold', 'orte', 'sockel', 'dinge', 'markt', 'bruecke-korb'))
FG = holz(FG)

turm, laeufer, dame = teil(FG, 60, 30, 320, 336), teil(FG, 390, 15, 640, 336), teil(FG, 720, 15, 970, 336)
koenig, springer, bauer = teil(FG, 60, 338, 320, 660), teil(FG, 390, 380, 640, 660), teil(FG, 720, 390, 970, 660)
kiste, fisch, brett = teil(DG, 380, 30, 640, 310), teil(DG, 680, 60, 980, 290), teil(DG, 660, 360, 1000, 650)
OR[440:470, 384:428, :3] = cv2.medianBlur(OR[440:470, 384:428, :3].copy(), 15)  # Schein-Schrift auf dem Wegweiser weg
stall = teil(OR, 685, 20, 1005, 335)
parcours, korb = teil(MA, 10, 50, 345, 340), teil(BK, 55, 85, 305, 290)
brunnen, rathaus, stand = teil(MA, 680, 15, 1010, 340), teil(MA, 358, 335, 668, 660), teil(MA, 688, 380, 1000, 665)
buehne, feld, platz = teil(OR, 30, 360, 335, 660), teil(OR, 340, 370, 675, 660), teil(OR, 680, 400, 1005, 660)

def sockel(n):
    """n = 0 bis 5. Auf dem Blatt steht die Münze oben auf dem Sockel: abnehmen, Oberseite schließen, Münze kleiner vorn anbringen"""
    x0, y0 = (n % 3) * 341, (n // 3) * 340; b = SO[y0 + 25:y0 + 330, x0 + 10:x0 + 341].copy()
    (mx, my), (cx, cy, rx, ry) = [((166, 98), (170, 165, 107, 31)), ((156, 98), (157, 166, 103, 31)), ((147, 98), (146, 164, 107, 31)),
                                  ((164, 85), (168, 152, 108, 31)), ((156, 85), (157, 152, 107, 31)), ((145, 85), (145, 152, 106, 31))][n]
    h, w = b.shape[:2]; yy, xx = np.mgrid[:h, :w]; scheibe = ((xx - mx) / 74) ** 2 + ((yy - my) / 80) ** 2 < 1; weg = ((xx - mx) / 80) ** 2 + ((yy - my) / 86) ** 2 < 1; oben = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 < 1
    if n == 1: b[:] = faerbe(b, 160, 179, 70, (70, 14, 26), (126, 30, 46), (170, 58, 72), (206, 112, 118))  # Rosen bordeauxrot
    m = b[max(0, my - 80):my + 80, mx - 74:mx + 74].copy(); w0 = m[..., :3].min(-1) > 170; g0 = (gold(m) > .3) & ~w0; hh = (m[..., :3].astype(np.float32) @ np.array([.3, .59, .11], np.float32) - 60) / 170
    m[g0, :3] = rampe(hh, (16, 74, 70), (26, 122, 112), (52, 164, 150), (128, 214, 198))[g0]  # Play-Münze petrolgrün wie der Weiter-Knopf
    if n in (2, 3): b[:] = holz(b)
    mm = scheibe[max(0, my - 80):my + 80, mx - 74:mx + 74]; m[~mm, 3] = 0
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

def ueber(b, *teile):
    c = b.copy(); c.alpha_composite(bild(*teile)); return c

FIG = {'turm': turm, 'laeufer': laeufer, 'dame': dame, 'koenig': koenig, 'springer': springer, 'bauer': bauer}
HOCH = {'turm': 1.08, 'laeufer': .98, 'dame': 1.0, 'koenig': .96, 'springer': 1.12, 'bauer': 1.08}  # damit alle gleich gut zu sehen sind
def auf_sockel(n, *figuren):
    s, m, (cx, cy) = sockel(n); q = 900 / s.width; u = 994
    kx, ky = 500 + (cx - s.width / 2) * q, u - (s.height - cy) * q
    b = bild((s, 500, u, 900)); b = ueber(b, *[(i, kx + dx, ky + dy, w) for i, dx, dy, w in figuren]); return ueber(b, (m, kx, u - 6, 300))
def am_korb(i, q): return bild((korb, 540, 960, 920), (i, 175, 990, 250 * q))             # Brezels umgestoßener Fischkorb aus der Geschichte ist das Hauptmotiv
def im_hof(i, q): return bild((parcours, 510, 960, 980), (i, 330, 990, 250 * q))          # Kistenparcours, die Figur steht am Start
BILDER = {}
for k, (n, i) in enumerate(FIG.items()):
    q = HOCH[n]; so = [4, 0, 1, 2, 3, 5][k]
    BILDER[f'station-{n}-vorfuehrung'] = lambda i=i, q=q, so=so, n=n: auf_sockel(so, (i, 0, 48, (345 if n in ('koenig', 'bauer') else 365) * q))
    BILDER[f'station-{n}-fische'] = lambda i=i, q=q: am_korb(i, q)
    if n in ('turm', 'laeufer', 'dame', 'koenig'): BILDER[f'station-{n}-kisten'] = lambda i=i, q=q: im_hof(i, q)
BILDER['station-springer-parken'] = lambda: bild((stall, 500, 995, 1000), (springer, 400, 860, 300), (springer, 690, 975, 370, True))
BILDER['station-bauer-blockiert'] = lambda: auf_sockel(5, (bauer, 95, 10, 330), (bauer, -85, 60, 360))
BILDER['station-bauer-hindernis'] = lambda: bild((feld, 500, 995, 1000), (dunkel(springer), 500, 600, 340), (bauer, 485, 990, 285))
BILDER['station-bauer-dame'] = lambda: funkeln(bild((platz, 500, 995, 1000), (bauer, 500, 890, 480), (krone(), 500, 325, 370)), [(255, 330, 75), (770, 300, 90), (240, 600, 50), (770, 610, 55)])
BILDER['station-grundstellung'] = lambda: bild((platz, 500, 995, 1000), (schachbrett(), 500, 965, 800), (dame, 440, 640, 230), (koenig, 640, 670, 215), (turm, 285, 790, 230), (springer, 730, 870, 240), (bauer, 500, 870, 215))
BILDER['station-pruefung-k1'] = lambda: bild((buehne, 500, 995, 960))

# Gebäude für den Marktplatz (Dorfplatz)
_g = np.asarray(stand).copy(); _g[:round(_g.shape[0] * .36)] = faerbe(_g[:round(_g.shape[0] * .36)].copy(), 168, 179, 90, (22, 48, 34), (40, 84, 58), (70, 122, 84), (120, 164, 124)); _g[:round(_g.shape[0] * .36)] = faerbe(_g[:round(_g.shape[0] * .36)].copy(), 0, 5, 120, (22, 48, 34), (40, 84, 58), (70, 122, 84), (120, 164, 124))
ORTE = {'ort-rathaus': rathaus, 'ort-brunnen': brunnen, 'ort-stand-rot': stand, 'ort-stand-gruen': Image.fromarray(_g).transpose(Image.FLIP_LEFT_RIGHT)}

# Rosengarten der Dame: Rosen und Kuppel bordeauxrot statt rosa
_r = np.asarray(Image.open('docs/bilder/figuren/land-dame-haus-rosa.webp').convert('RGBA')).copy(); BX = ((70, 14, 26), (126, 30, 46), (170, 58, 72), (206, 112, 118))
ORTE['land-dame-haus'] = Image.fromarray(faerbe(faerbe(_r, 158, 179, 62, *BX), 0, 6, 95, *BX))

# Zugbrücke der Dorfkarte: zwei hochgeklappte Hälften (quer) und eine hochgeklappte Platte (hochkant)
ORTE['bruecke-links'], ORTE['bruecke-rechts'], ORTE['bruecke-hoch'] = teil(BK, 335, 30, 499, 260), teil(BK, 505, 30, 665, 260), teil(BK, 60, 390, 310, 610)

# Stadttor (Versuch 25.12., Turm-Land zum Läufer-Land): Rahmen mit höherem Sturz für die Platten, zwei Flügel, Mauerstücke, Wappen
TO = frei('docs/bilder/figuren/stationen-tor.jpg')
TH = frei('docs/bilder/figuren/stationen-torhaus.jpg')
def tor():  # Torhaus mit Dach; der Sturz (Zeilen 92 bis 124) wird höher, damit die Schachfelder hineinpassen
    r = np.asarray(teil(TH, 30, 35, 465, 485)); y0, y1 = 92, 122; b = [Image.fromarray(r[:y0]), Image.fromarray(r[y0:y1]).resize((r.shape[1], 60), Image.LANCZOS), Image.fromarray(r[y1:])]
    o = Image.new('RGBA', (r.shape[1], sum(i.height for i in b))); y = 0
    for i in b: o.paste(i, (0, y)); y += i.height
    return o
def wappen(i, b=400, u=830):
    a = np.zeros((N, N, 4), np.uint8); c = (N // 2, N // 2)
    for r, f in ((470, (62, 30, 16)), (440, (176, 146, 106)), (380, (62, 30, 16)), (362, (240, 222, 188))): cv2.circle(a, c, r, (*f, 255), -1, cv2.LINE_AA)
    return ueber(Image.fromarray(a), (i, 500, u, b)).resize((256, 256), Image.LANCZOS)
def tor_schraeg(D=24):  # schräges Torhaus fürs Querformat; der Sturz wird um D höher, spaltenweise der Schräge nach
    r = frei('docs/bilder/figuren/stationen-torhaus-schraeg.jpg'); h, w = r.shape[:2]; o = np.zeros((h + D, w, 4), np.uint8)
    for x in range(w):
        if x < 299 or x > 705: t = b = 0
        elif x <= 600: t = 153 + .35 * (x - 300); b = t + 38
        else: t = 258 - .56 * (x - 600); b = t + 36
        t, b = round(t), round(b); o[:t, x] = r[:t, x]; o[b + D:, x] = r[b:, x]
        if b > t: o[t:b + D, x] = np.stack([np.interp(np.linspace(0, b - t - 1, b - t + D), np.arange(b - t), r[t:b, x, c]) for c in range(4)], -1).astype(np.uint8)
    o = o[40:625, 225:790]; o[:, :3, 3] = 0; return Image.fromarray(o)
ORTE['tor-schraeg'] = tor_schraeg(); ORTE['tor-rahmen'] = tor(); ORTE['tor-links'], ORTE['tor-rechts'] = Image.fromarray(TO[104:319, 455:525]), Image.fromarray(TO[104:319, 526:596])
ORTE['busch-1'], ORTE['busch-2'] = teil(TH, 415, 482, 585, 650), teil(TH, 602, 508, 760, 655)
for _n, _i in (('laeufer', laeufer), ('dame', dame), ('koenig', koenig), ('springer', springer), ('bauer', bauer)): ORTE['wappen-' + _n] = wappen(_i)
ORTE['wappen-dorfplatz'] = wappen(rathaus, 600, 800)

# Jedes Tor sieht anders aus, passend zum Land dahinter (Johannes 25.12.): Dach und Stein umgefärbt, dazu Dachschmuck und Pflanzen
_S, _P = frei_eng('docs/bilder/figuren/stationen-torschmuck.jpg'), frei_eng('docs/bilder/figuren/stationen-torpflanzen.jpg')
def dicht(blatt, *k):  # Löcher in Blüten schließen
    t = np.asarray(teil(blatt, *k)).copy(); m = np.zeros(t.shape[:2], np.uint8); c, _ = cv2.findContours((t[..., 3] > 120).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(m, c, -1, 255, -1); t[..., 3] = np.maximum(t[..., 3], m); return Image.fromarray(t)
SCHMUCK = {'laeufer': teil(_S, 90, 10, 280, 325), 'dame': teil(_S, 400, 90, 600, 325), 'koenig': teil(_S, 750, 10, 900, 325), 'springer': springer, 'bauer': teil(_S, 400, 370, 600, 660), 'dorfplatz': teil(_S, 720, 340, 940, 655)}
PFLANZE = {'laeufer': teil(_P, 40, 20, 320, 320), 'dame': teil(_P, 370, 30, 650, 320), 'koenig': dicht(_P, 710, 40, 970, 320), 'springer': teil(_P, 50, 375, 325, 650), 'bauer': teil(_P, 385, 375, 670, 655), 'dorfplatz': dicht(_P, 715, 380, 980, 650)}
DACH = {'laeufer': ((24, 40, 24), (52, 92, 50), (92, 138, 74), (150, 184, 112)), 'dame': BX, 'koenig': ((40, 26, 66), (92, 62, 136), (140, 106, 188), (196, 168, 226)), 'springer': ((50, 28, 14), (104, 64, 36), (150, 98, 56), (198, 148, 98)),
        'bauer': ((92, 50, 12), (184, 118, 30), (226, 166, 56), (250, 212, 118)), 'dorfplatz': ((34, 38, 46), (82, 92, 106), (124, 136, 150), (182, 192, 202))}
STEIN = {'dame': ((62, 30, 16), (142, 116, 98), (204, 184, 164), (238, 226, 210), (254, 249, 240)), 'koenig': ((52, 34, 40), (112, 108, 128), (162, 160, 182), (206, 205, 222), (238, 238, 248)), 'springer': ((52, 26, 12), (118, 78, 46), (164, 118, 76), (198, 156, 110), (226, 192, 150)),
         'bauer': ((62, 30, 16), (156, 92, 58), (200, 128, 86), (226, 164, 120), (244, 200, 160)), 'dorfplatz': ((62, 30, 16), (138, 128, 112), (190, 182, 166), (222, 216, 202), (246, 242, 232))}
def torfarbe(i, n, dach):
    """dach = Umriss des Daches im Bild"""
    a = np.asarray(i).copy(); m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(dach)], 1); d = faerbe(a.copy(), 0, 30, 120, *DACH[n]); r = a
    if n in STEIN:
        r = a.copy(); hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV); g = cv2.GaussianBlur(((hsv[..., 0] <= 25) & (a[..., 3] > 0)).astype(np.float32), (0, 0), .7)[..., None]; v = a[..., :3].astype(np.float32)
        r[..., :3] = (v * (1 - g) + rampe((v @ np.array([.3, .59, .11], np.float32) - 36) / 176, *STEIN[n]) * g).clip(0, 255).astype(np.uint8)
    return Image.fromarray(np.where(m[..., None] > 0, d, r).astype(np.uint8))
for _n in DACH:
    ORTE[f'tor-rahmen-{_n}'] = torfarbe(ORTE['tor-rahmen'], _n, [(0, 0), (410, 0), (410, 86), (0, 86)]); ORTE[f'tor-schraeg-{_n}'] = torfarbe(ORTE['tor-schraeg'], _n, [(130, 0), (150, 0), (415, 92), (484, 152), (480, 164), (376, 220), (82, 110)])
    for _w, _d in (('schmuck', SCHMUCK), ('pflanze', PFLANZE)): _i = _d[_n].copy(); _i.thumbnail((150, 180), Image.LANCZOS); ORTE[f'tor-{_w}-{_n}'] = _i

# Baron auf dem Dorfplatz: vor der Prüfung spielt er gegen sich selbst, danach ist der Sessel leer (gleicher Ausschnitt, damit nichts springt)
for _n, _f in (('ort-baron', 'baron-sessel'), ('ort-baron-weg', 'baron-weg')): ORTE[_n] = Image.fromarray(frei_eng(f'docs/bilder/figuren/stationen-{_f}.jpg')[70:830, 105:955]).resize((425, 380), Image.LANCZOS)

if __name__ == '__main__':
    for n, i in ORTE.items():
        if not sys.argv[1:] or n in sys.argv[1:]: i.save(f'bilder/{n}.webp', quality=90, method=6); print(n, i.size)
    for n, f in BILDER.items():
        if sys.argv[1:] and n not in sys.argv[1:]: continue
        i = f().resize((512, 512), Image.LANCZOS); i.save(f'bilder/{n}.webp', quality=88, method=6); print(n, i.getbbox(), os.path.getsize(f'bilder/{n}.webp'))

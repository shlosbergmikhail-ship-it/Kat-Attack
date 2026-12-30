"""Flosses Schiff und die Matrosen im gefalteten Stil (Johannes 30.12.2026). Quellen docs/bilder/figuren/schiff-neu, Ergebnis bilder/schiff-*.webp und matrose-*.webp.
Alle Schiffsteile liegen auf derselben Fläche von 1000 x 800 Punkten. Aufruf: python3 tools/schiff-neu/schiff.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from frei import frei, eng
import numpy as np
from PIL import Image, ImageDraw
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
Q, B, OX, OY, ALLES = 'docs/bilder/figuren/schiff-neu/', 'bilder/', 130, 160, 10 ** 9
leer = lambda: Image.new('RGBA', (1000, 800), (0, 0, 0, 0))
def speichere(m, n): m.save(B + n + '.webp', quality=88, method=6); print(n, m.size, os.path.getsize(B + n + '.webp'))
def hoehe(m, h): return m.resize((round(m.width * h / m.height), h), Image.LANCZOS)
def drauf(z, m, x, unten): z.alpha_composite(m, (round(x), round(unten - m.height)))
# Rumpf: hinten alles, vorn ohne die Öffnung
r = frei(Q + 'schiff-rumpf.jpg'); a = np.array(r); s = a[:560 + 40, 180:345, :3].astype(int)
h = (s[..., 1] > s[..., 0] - 12) & (s.min(-1) > 120); a[:600, 180:345, 3][h] = 0; r = Image.fromarray(a) # grüne Reste zwischen den Geländerstäben
hinten = leer(); hinten.paste(r.crop((OX, OY, OX + 1000, OY + 800)), (0, 0)); speichere(hinten, 'schiff-innen')
weg = Image.new('L', (4000, 3200), 255); P = [(352, 540), (352, 594), (362, 601), (405, 680), (427, 705), (455, 723), (550, 727), (650, 727), (740, 719), (777, 700), (800, 661), (972, 629), (985, 540)]
ImageDraw.Draw(weg).polygon([((x - OX) * 4, (y - OY) * 4) for x, y in P], fill=0); weg = np.array(weg.resize((1000, 800), Image.LANCZOS)).astype(int)
v = np.array(hinten); v[..., 3] = v[..., 3].astype(int) * weg // 255; speichere(Image.fromarray(v), 'schiff-rumpf')
# Segel mit Rah, etwas kleiner
s = frei(Q + 'schiff-segel.jpg', ALLES); m = Image.new('L', (s.width * 4, s.height * 4), 0)
S = [(403, 157), (773, 194), (773, 208), (766, 209), (775, 250), (786, 330), (792, 400), (791, 480), (786, 561), (700, 557), (600, 553), (500, 554), (402, 559), (411, 510), (420, 430), (423, 360), (421, 290), (411, 174), (403, 172)]
ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in S], fill=255); a = np.array(s); a[..., 3] = 255; a[..., 3] = np.array(m.resize(s.size, Image.LANCZOS))
SEG = Image.fromarray(a).crop((400, 150, 796, 564)); SEG = SEG.resize((round(396 * .8), round(414 * .8)), Image.LANCZOS)
z = leer(); z.alpha_composite(SEG, (470 - round(200 * .8), 64)); speichere(z, 'schiff-segel')
# Mast in drei Stufen, zuletzt mit Fahne und Tauen
def mast(oben, voll):
    z = Image.new('RGBA', (4000, 3200), (0, 0, 0, 0)); d = ImageDraw.Draw(z); L = lambda *p, w, f: d.line([(x * 4, y * 4) for x, y in p], fill=f, width=w * 4)
    if voll:
        for ziel in ((905, 446), (92, 392)): L((470, 44), ziel, w=6, f='#4A1C08'); L((470, 44), ziel, w=3, f='#A9743A')
    d.rounded_rectangle([457 * 4, oben * 4, 483 * 4, 575 * 4], 5 * 4, fill='#97430F', outline='#4A1404', width=5 * 4); d.rectangle([463 * 4, (oben + 6) * 4, 469 * 4, 570 * 4], fill='#C0702F')
    if voll: # Tau um den Mast
        for y in (48, 56): d.rounded_rectangle([453 * 4, y * 4, 487 * 4, (y + 9) * 4], 16, fill='#B5682B', outline='#4A1404', width=12)
    z = z.resize((1000, 800), Image.LANCZOS)
    if voll:
        f = frei(Q + 'schiff-segel.jpg', ALLES).crop((606, 38, 734, 118)); m = Image.new('L', (512, 320), 0); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in ((0, 22), (0, 78), (24, 70), (70, 66), (118, 52), (80, 36), (127, 0), (60, 10))], fill=255); m = np.array(m.resize((128, 80), Image.LANCZOS)).astype(int)
        a = np.array(f); a[..., 3] = a[..., 3].astype(int) * m // 255; z.alpha_composite(Image.fromarray(a).resize((115, 72), Image.LANCZOS), (482, 0))
    return z
for i, (o, voll) in enumerate(((380, 0), (200, 0), (6, 1))): speichere(mast(o, voll), f'schiff-mast-{i + 1}')
# Steuerrad: Ring mit Ständer, dann Speichen, dann die Griffe
t = frei(Q + 'schiff-teile.jpg'); a = np.array(t); x, y = np.meshgrid(np.arange(a.shape[1]), np.arange(a.shape[0])); al = a[..., 3].copy(); cx, cy = 225, 302; dx, dy = x - cx, y - cy; R = np.hypot(dx, dy)
staender = (dy > 66) & (abs(dx) < 80 + (dy > 160) * 60) & ~((abs(dx) < 15) & (dy < 160)); rad = x < 420
for i, sicht in enumerate(((R > 80) & (R < 118) | (R >= 118) & staender, (R < 118) | staender, rad)):
    b = a.copy(); b[..., 3] = al * (sicht & rad); m = Image.fromarray(b).crop((50, 135, 400, 505)); z = leer(); drauf(z, hoehe(m, 158), 118, 447); speichere(z, f'schiff-rad-{i + 1}')
# Ladung: Kiste, Fass, Fischkiste
teil = lambda l, r_: eng(t.crop((l, 0, r_, t.height)), 2); K, F, X = teil(430, 740), teil(790, 1085), teil(1095, 1536)
z = leer()
for i, (m, hh, xx, u) in enumerate(((K, 112, 694, 520), (F, 112, 790, 502), (X, 112, 584, 556))): 
    drauf(z, hoehe(m, hh), xx, u)
    speichere(z, f'schiff-kiste-{i + 1}')
# Matrosen: stehend (Fenster und an Deck) und bei der Arbeit
m, OFFEN = frei(Q + 'maeuse-stehen.jpg', ALLES), frei(Q + 'maeuse-stehen.jpg', 40) # OFFEN: auch die Lücken im Tau und hinter dem Besen; der Fisch in der Kiste ist selbst etwas grün
from scipy import ndimage as N
L, n = N.label(np.array(m)[..., 3] > 40); teile = sorted((s for i, s in enumerate(N.find_objects(L)) if (L[s] == i + 1).sum() > 8000), key=lambda s: s[1].start); assert len(teile) == 5, len(teile)
NAMEN = ['turm', 'laeufer', 'dame', 'springer', 'bauer']
for name, s in zip(NAMEN, teile):
    k = L[s[0].start + (s[0].stop - s[0].start) // 2, (s[1].start + s[1].stop) // 2]; a = np.array(m if name == 'springer' else OFFEN); maske = N.binary_dilation(L == k, iterations=2); a[..., 3] = a[..., 3] * maske
    speichere(eng(Image.fromarray(a)).resize((lambda e: (round(e.width * .85), round(e.height * .85)))(eng(Image.fromarray(a))), Image.LANCZOS), 'matrose-' + name)
for name in NAMEN: e = eng(frei(Q + f'maus-{name}.jpg', ALLES)); speichere(e.resize((round(e.width * .62), round(e.height * .62)), Image.LANCZOS), 'matrose-' + name + '-arbeit')

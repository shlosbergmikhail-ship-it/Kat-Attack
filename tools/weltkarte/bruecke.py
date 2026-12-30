# Brücke zwischen Mattturm und Schachcafé aus Teilen der Inselbilder (Pfosten und Dielen vom Mäusehafen, Steine von der Katzentreppe)
# Aufruf: bruecke.py <Dorf.png> <Stern.png> <Zielordner>   Fläche 120 × 190 Karteneinheiten, 4 Bildpunkte je Einheit
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
D, S, Z = sys.argv[1:4]; K = 4; W, H = 120 * K, 190 * K
hafen = Image.open(D).convert('RGBA').crop((0, 768, 768, 1536)); treppe = Image.open(S).convert('RGBA').crop((0, 0, 768, 768))
def frei(t): # nur das größte zusammenhängende Stück behalten
    from scipy import ndimage as N
    a = np.asarray(t).copy(); l, n = N.label(a[..., 3] > 40); g = N.sum(a[..., 3] > 40, l, range(1, n + 1)); a[l != 1 + np.argmax(g)] = 0; return Image.fromarray(a, 'RGBA')
def mitte(t): # Weg der Brücke: leicht geschwungen, nach vorn breiter
    return (60 + 5 * math.sin(math.pi * t * 1.0) * -1.2) * K, (28 + 134 * t) * K, (19.5 + 5.5 * t) * K
def seil(d, a, b, tief, dick):
    P = [(a[0] + (b[0] - a[0]) * i / 24, a[1] + (b[1] - a[1]) * i / 24 + tief * 4 * (i / 24) * (1 - i / 24)) for i in range(25)]
    d.line(P, fill='#4a2a14', width=dick + 5, joint='curve'); d.line(P, fill='#c99a58', width=dick, joint='curve'); d.line([(x, y - 2) for x, y in P], fill='#ecc98c', width=max(2, dick // 3), joint='curve')
    for x, y in P[1:-1]: d.line([(x - 3, y + 3), (x + 2, y - 4)], fill='#8a5a2a', width=2)
def baue(art, offen=False):
    # offen = Klappbrücke: Mitte frei, beide Hälften hochgeklappt, damit die Boote aus dem Hafen kommen
    A, E = .27, .73; frei_t = lambda t: offen and A < t < E
    random.seed(7); B = Image.new('RGBA', (W, H)); schatten = Image.new('RGBA', (W, H)); sd = ImageDraw.Draw(schatten)
    TEILE = [(0, A), (E, 1)] if offen else [(0, 1)]
    for a, b in TEILE:
        R = [mitte(a + (b - a) * i / 20) for i in range(21)]
        sd.polygon([(x - w + 26, y + 26) for x, y, w in R] + [(x + w + 30, y + 26) for x, y, w in R[::-1]], fill=(6, 52, 74, 135))
    B.alpha_composite(schatten.filter(ImageFilter.GaussianBlur(9)))
    d = ImageDraw.Draw(B)
    if art == 'holz':
        tex = [hafen.crop(k).rotate(90, expand=True) for k in [(147, 392, 172, 470), (240, 392, 268, 470), (428, 398, 456, 470), (478, 398, 508, 470), (531, 398, 560, 470)]]
        n, pfosten, ph = 15, frei(hafen.crop((680, 497, 750, 698))), 33
    else:
        tex = [treppe.crop(k) for k in [(262, 464, 340, 482), (355, 464, 480, 482), (240, 504, 395, 524), (405, 504, 500, 524), (240, 548, 350, 570)]]
        n, pfosten, ph = 13, frei(treppe.crop((912, 368, 1000, 548)) if treppe.width > 900 else treppe.crop((134, 370, 214, 545))), 27
    # Balken an den Seiten
    for v, (a, b) in [(v, q) for v in (-1, 1) for q in TEILE]:
        P = [(x + v * (w - 3 * K * .4), y + 7) for x, y, w in [mitte(a + (b - a) * i / 20) for i in range(21)]]; d.line(P, fill='#3a200f' if art == 'holz' else '#4d4434', width=5 * K, joint='curve'); d.line(P, fill='#7a4a22' if art == 'holz' else '#8d816a', width=3 * K, joint='curve')
    def belag(i):
        t = (i + .5) / n; x, y, w = mitte(t); x2, y2, _ = mitte(min(1, t + .03)); h = 134 * K / n - (3 if art == 'holz' else 2)
        q = random.uniform(-.8, 1.2) * K if art == 'holz' else 0; teile = [(-w - q, w + q)]
        if art == 'stein': s = random.uniform(-.35, .35) * w; teile = [(-w, s - 1), (s + 1, w)]
        for a, b in teile:
            br, ho = int(b - a), int(h); T = random.choice(tex).resize((br, ho), Image.LANCZOS).convert('RGB')
            T = ImageEnhance.Brightness(T).enhance(random.uniform(.96, 1.14) * (1.12 if art == 'stein' else 1.0)); T = ImageEnhance.Color(T).enhance(.96)
            g = 4; M = Image.new('RGBA', (br + 12, ho + 14)); m = ImageDraw.Draw(M); dunkel = '#4a2a14' if art == 'holz' else '#4a4132'
            m.rounded_rectangle((2, 2, br + 9, ho + 11), 7, fill=dunkel); vor = '#8a5426' if art == 'holz' else '#94886f'; m.rounded_rectangle((5, 5, br + 6, ho + 8), 5, fill=vor)
            maske = Image.new('L', (br, ho)); ImageDraw.Draw(maske).rounded_rectangle((0, 0, br - 1, ho - 5), 5, fill=255); M.paste(T, (6, 5), maske); m.line((10, 7, br + 1, 7), fill=(255, 226, 160, 170) if art == 'holz' else (250, 244, 222, 190), width=2)
            if art == 'holz':
                for c in (15, br - 6): m.ellipse((c - 3, ho // 2 - 1, c + 2, ho // 2 + 4), fill='#4a2a14')
            M = M.rotate(math.degrees(math.atan2(x2 - x, y2 - y)) * 1, Image.BICUBIC, expand=True); B.alpha_composite(M, (int(x + (a + b) / 2 - M.width / 2), int(y - M.height / 2)))
    def klappe(t, sued): # hochgeklappte Hälfte: hinten sieht man die Unterseite mit Balken, vorn die Dielen
        x, y, w = mitte(t); h, m = 25 * K, 6; P = Image.new('RGBA', (int(2 * w) + 8, h + 8)); q = ImageDraw.Draw(P); q.rounded_rectangle((0, 0, P.width - 1, P.height - 1), 8, fill='#4a2a14')
        for j in range(m):
            ho = h // m; T = random.choice(tex).resize((P.width - 8, ho - 3), Image.LANCZOS).convert('RGB'); T = ImageEnhance.Brightness(T).enhance((1.1 if sued else .72) * random.uniform(.95, 1.06)); P.paste(T, (4, 5 + j * ho))
        if not sued:
            for bx in (.2, .8): q.rounded_rectangle((P.width * bx - 9, 3, P.width * bx + 9, P.height - 4), 5, fill='#6b4020', outline='#3a200f', width=3)
        B.alpha_composite(P, (int(x - P.width / 2), int(y - h)))
        return y - h, w
    ober = {}
    for i in range(n):
        if not frei_t((i + .5) / n): belag(i)
    if offen: ober[1] = klappe(A, False)
    # Pfosten und Geländer von hinten nach vorn
    ts = [.0, A, E, 1.0] if offen else [.0, .34, .68, 1.0] if art == 'holz' else [.02, .5, .98]; orte = []
    for t in ts:
        x, y, w = mitte(t); f = .86 + .26 * t; p = pfosten.resize((int(pfosten.width * ph * K * f / pfosten.height), int(ph * K * f)), Image.LANCZOS); orte.append((x, y, w, p))
    d = ImageDraw.Draw(B)
    for i, (x, y, w, p) in enumerate(orte):
        if offen and i == 2: ober[2] = klappe(E, True); d = ImageDraw.Draw(B)
        for v in (-1, 1):
            px, fuss = x + v * (w + p.width * .28), y + p.height * .52
            if art == 'holz' and i and not (offen and i == 2): # Seil vom hinteren zum vorderen Pfosten
                a = orte[i - 1]; seil(d, (a[0] + v * (a[2] + a[3].width * .28), a[1] - a[3].height * .16), (px, y - p.height * .16), 5 * K, 7)
        for v in (-1, 1):
            px, fuss = x + v * (w + p.width * .28), y + p.height * .52
            if 0 < i < len(orte) - 1: # Schaumring am Fuß im Wasser
                R2 = Image.new('RGBA', (W, H)); r = ImageDraw.Draw(R2); b = p.width * .75; r.ellipse((px - b, fuss - 13, px + b, fuss + 9), outline=(235, 252, 255, 215), width=5); B.alpha_composite(R2.filter(ImageFilter.GaussianBlur(1.2)))
            B.alpha_composite(p, (int(px - p.width / 2), int(fuss - p.height)))
        d = ImageDraw.Draw(B)
    return B
baue('holz', True).save(f'{Z}/insel-bruecke-offen.webp', quality=88, method=6); baue('holz').save(f'{Z}/insel-bruecke.webp', quality=88, method=6) # 'stein' war der Vergleich, Holz passt besser zu Flosses Steg

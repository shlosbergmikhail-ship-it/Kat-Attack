# Relief für die Dorfkarte (Lehrkraft 24.12.: „leere Flächen mit Relief statt mit Gegenständen“): sanfte Terrassen, die nur dort ansteigen,
# wo Weg, Steine, Namen und Rennen frei lassen. Maße aus js/katzendorf.js (tools/karten-masse.json, erzeugt mit CatAttack.katzendorf.masse()).
import json, os, sys, numpy as np, cv2
W = os.path.join(os.path.dirname(__file__), '..'); M = json.load(open(f'{W}/tools/karten-masse.json'))
N = 'turm laeufer dame koenig springer bauer dorfplatz'.split(); S = 1.5
def hell(im, f): return np.clip(im.astype(np.float32) * np.array(f, np.float32), 0, 255)
# je Land: Kante der Terrasse (BGR)
KANTE = {'turm': (92, 132, 176), 'laeufer': (52, 112, 118), 'dame': (150, 150, 205), 'koenig': (165, 138, 132), 'springer': (62, 142, 128), 'bauer': (58, 112, 172), 'dorfplatz': (100, 142, 182)}
def relief(l, f, stufen=(17, 36, 58), tiefe=8):
    m = M[f][l]; w, h = round(m['LW'] * S), round(m['HH'] * S); rng = np.random.default_rng(l * 7 + (3 if f == 'flach' else 0))
    grund = cv2.resize(cv2.imread(f'{W}/bilder/land-{N[l]}-boden.webp'), (w, h), interpolation=cv2.INTER_CUBIC)
    # belegt = 0, frei = 255
    frei = np.full((h, w), 255, np.uint8)
    for x, y, b, k in m['R']: # rund statt eckig, damit die Terrassen weich um alles herumlaufen
        cv2.ellipse(frei, (round((x + b / 2) * S), round((y + k / 2) * S)), (round(b * .56 * S), round(k * .56 * S)), 0, 0, 360, 0, -1)
    pts = np.array([[round(x * S), round(y * S)] for x, y in m['W']], np.int32); cv2.polylines(frei, [pts], False, 0, round(48 * S), cv2.LINE_AA)
    d = cv2.distanceTransform((frei > 127).astype(np.uint8), cv2.DIST_L2, 5) / S
    n = cv2.resize(rng.normal(0, 1, (max(3, h // 260), max(3, w // 260))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    d = cv2.GaussianBlur(d.astype(np.float32) + n * 7, (0, 0), 21 * S)
    out = grund.astype(np.float32) * .985; t = round(tiefe * S)
    yy, xx = np.mgrid[:h, :w].astype(np.float32)
    for i, g in enumerate(stufen):
        a = (d > g).astype(np.uint8); c, lab, st, _ = cv2.connectedComponentsWithStats(a) # winzige Inseln weglassen
        a = (np.isin(lab, [j for j in range(1, c) if st[j, 4] > 5200 * S * S])).astype(np.float32); a = np.clip((cv2.GaussianBlur(a, (0, 0), 6 * S) - .5) * 9 + .5, 0, 1)
        if a.max() < .3: continue
        # Schlagschatten nach unten rechts
        sch = cv2.GaussianBlur(cv2.warpAffine(a, np.float32([[1, 0, 7 * S], [0, 1, (tiefe + 6) * S]]), (w, h)), (0, 0), 7 * S)[..., None]; out *= 1 - sch * .17
        # Kante: die Fläche nach unten gezogen
        seite = cv2.dilate(a, np.ones((t, 1), np.uint8), anchor=(0, t - 1)); seite = np.maximum(seite, cv2.warpAffine(a, np.float32([[1, 0, 0], [0, 1, t]]), (w, h)))[..., None]
        kante = np.array(KANTE[N[l]], np.float32) * (1 + .05 * i); out = out * (1 - seite) + (kante * .82 + out * .18) * seite
        # Oberseite: je höher, desto heller, oben links am hellsten
        licht = 1.02 + .022 * i + .02 * (1 - (xx / w + yy / h)); top = np.clip(grund * licht[..., None] + np.array([5, 4, 2], np.float32) * (i + 1), 0, 255)
        out = out * (1 - a[..., None]) + top * a[..., None]
        # Lichtkante oben, feine Linie rundum
        rand = np.clip(a - cv2.erode(a, np.ones((round(3.4 * S),) * 2, np.uint8)), 0, 1); oben = np.clip(a - cv2.warpAffine(a, np.float32([[1, 0, 3 * S], [0, 1, 3 * S]]), (w, h)), 0, 1)[..., None]
        out = out * (1 - oben * .38) + 255 * oben * .38 * np.array([.8, .97, 1.]); linie = np.clip(cv2.dilate(a, np.ones((3, 3), np.uint8)) - a, 0, 1)[..., None]; out *= 1 - linie * .22
    return out.clip(0, 255).astype(np.uint8)
# Zweite Fassung „Wellen“: gemalte sanfte Geländekanten (docs/bilder/figuren/relief-wellen.jpg); nur Licht und Schatten davon, gefärbt mit dem Boden des Landes
def wellen(l, f):
    m = M[f][l]; w, h = round(m['LW'] * S), round(m['HH'] * S); q = cv2.imread(f'{W}/docs/bilder/figuren/relief-wellen.jpg').astype(np.float32)
    g = cv2.GaussianBlur(q @ np.array([.114, .587, .299], np.float32), (0, 0), .8); g = g / cv2.GaussianBlur(g, (0, 0), 170)
    if f == 'hoch': g = [g, g[:, ::-1], g[::-1, ::-1][::-1, ::-1], g[:, ::-1], g, g[:, ::-1], g][l]; b = [0, 0, 40, 60, 120, 30, 90][l]; g = g[b:b + 1100, b // 3:b // 3 + 916]
    else: y = [560, 150, 330, 620, 60, 420, 240][l]; g = g[y:y + 420, :1010]; g = g[:, ::-1] if l % 2 else g
    g = cv2.resize(np.ascontiguousarray(g), (w, h), interpolation=cv2.INTER_CUBIC)
    grund = cv2.resize(cv2.imread(f'{W}/bilder/land-{N[l]}-boden.webp'), (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    grund = cv2.GaussianBlur(grund, (0, 0), 9) * .75 + grund * .25 # Streifen und Flecken im Boden beruhigen
    dunkel = np.clip(1 - g, 0, .6)[..., None]; licht = np.clip(g - 1, 0, .4)[..., None]
    ton = np.array(KANTE[N[l]], np.float32) * .8
    out = grund * (1 - dunkel * 1.05) + ton * dunkel * 1.05; out = out + (255 - out) * licht * .95
    return out.clip(0, 255).astype(np.uint8)
if __name__ == '__main__':
    for f in ('hoch', 'flach'):
        for l in range(7):
            cv2.imwrite(f'{W}/bilder/land-{N[l]}-relief-{f}.webp', relief(l, f), [cv2.IMWRITE_WEBP_QUALITY, 84])
            cv2.imwrite(f'{W}/bilder/land-{N[l]}-wellen-{f}.webp', wellen(l, f), [cv2.IMWRITE_WEBP_QUALITY, 84])

# Relief für die Dorfkarte (Lehrkraft 24.12.: „leere Flächen mit Relief statt mit Gegenständen“): sanfte Terrassen, die nur dort ansteigen,
# wo Weg, Steine, Namen und Rennen frei lassen. Maße aus js/katzendorf.js (tools/karten-masse.json, erzeugt mit CatAttack.katzendorf.masse()).
import json, os, sys, numpy as np, cv2
W = os.path.join(os.path.dirname(__file__), '..'); M = json.load(open(f'{W}/tools/karten-masse.json'))
N = 'turm laeufer dame koenig springer bauer dorfplatz'.split(); S = 1.5
def hell(im, f): return np.clip(im.astype(np.float32) * np.array(f, np.float32), 0, 255)
# je Land: Kante der Terrasse (BGR)
KANTE = {'turm': (92, 132, 176), 'laeufer': (52, 112, 118), 'dame': (112, 152, 190), 'koenig': (165, 138, 132), 'springer': (62, 142, 128), 'bauer': (58, 112, 172), 'dorfplatz': (100, 142, 182)}
def schach(w, h, k=46):
    """Schachfelder schräg von oben, 0 oder 1, mit weichen Kanten (Idee Lehrkraft 25.12.): k = Kantenlänge in Kartenpunkten"""
    yy, xx = np.mgrid[:h, :w].astype(np.float32); u, v = xx / (k * S * 1.42) + yy / (k * S * .86), xx / (k * S * 1.42) - yy / (k * S * .86)
    return cv2.GaussianBlur(((np.floor(u) + np.floor(v)) % 2).astype(np.float32), (0, 0), .8)
def relief(l, f, stufen=(17, 36, 58), tiefe=8):
    m = M[f][l]; w, h = round(m['LW'] * S), round(m['HH'] * S); rng = np.random.default_rng(l * 7 + (3 if f == 'flach' else 0))
    grund = cv2.resize(cv2.imread(f'{W}/docs/bilder/figuren/land-{N[l]}-boden.webp'), (w, h), interpolation=cv2.INTER_CUBIC)
    if l == 2:  # Damen-Land: heller Sandstein statt Rosa (25.12.), Maserung bleibt
        g = cv2.cvtColor(grund, cv2.COLOR_BGR2GRAY).astype(np.float32); g = g - cv2.GaussianBlur(g, (0, 0), 90) + 224; grund = np.clip(g[..., None] / 224 * np.array((196, 222, 238), np.float32), 0, 255).astype(np.uint8)
    # belegt = 0, frei = 255
    frei = np.full((h, w), 255, np.uint8)
    for x, y, b, k in m['R']: # rund statt eckig, damit die Terrassen weich um alles herumlaufen
        cv2.ellipse(frei, (round((x + b / 2) * S), round((y + k / 2) * S)), (round(b * .56 * S), round(k * .56 * S)), 0, 0, 360, 0, -1)
    pts = np.array([[round(x * S), round(y * S)] for x, y in m['W']], np.int32); cv2.polylines(frei, [pts], False, 0, round(48 * S), cv2.LINE_AA)
    d = cv2.distanceTransform((frei > 127).astype(np.uint8), cv2.DIST_L2, 5) / S
    n = cv2.resize(rng.normal(0, 1, (max(3, h // 260), max(3, w // 260))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    d = cv2.GaussianBlur(d.astype(np.float32) + n * 7, (0, 0), 21 * S)
    out = grund.astype(np.float32) * .985; t = round(tiefe * S)
    yy, xx = np.mgrid[:h, :w].astype(np.float32); felder = schach(w, h)[..., None]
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
        innen = np.clip(cv2.GaussianBlur(cv2.erode(a, np.ones((round(9 * S),) * 2, np.uint8)), (0, 0), 3 * S), 0, 1)[..., None]  # Schachfelder nur oben auf den Terrassen, am Rand frei
        top = top * (1 - felder * innen * np.array((.13, .1, .085), np.float32)); out = out * (1 - a[..., None]) + top * a[..., None]
        # Lichtkante oben, feine Linie rundum
        rand = np.clip(a - cv2.erode(a, np.ones((round(3.4 * S),) * 2, np.uint8)), 0, 1); oben = np.clip(a - cv2.warpAffine(a, np.float32([[1, 0, 3 * S], [0, 1, 3 * S]]), (w, h), borderMode=cv2.BORDER_REPLICATE), 0, 1)[..., None]
        out = out * (1 - oben * .38) + 255 * oben * .38 * np.array([.8, .97, 1.]); linie = np.clip(cv2.dilate(a, np.ones((3, 3), np.uint8)) - a, 0, 1)[..., None]; out *= 1 - linie * .22
    return out.clip(0, 255).astype(np.uint8)
if __name__ == '__main__':
    for f in ('hoch', 'flach'):
        for l in (map(int, sys.argv[1:]) if sys.argv[1:] else range(7)):
            cv2.imwrite(f'{W}/bilder/land-{N[l]}-relief-{f}.webp', relief(l, f), [cv2.IMWRITE_WEBP_QUALITY, 84])

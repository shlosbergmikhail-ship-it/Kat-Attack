# Fensterplatz im Zimmer (27.12.2026): zwei Raumbilder mit freigestelltem Fenster, dazu Schrank und Regal aus dem alten Zimmer
import cv2, numpy as np
D, B = 'docs/bilder/figuren/', 'bilder/'
def frei(im):  # Magenta → durchsichtig, Saum entfärben
    b, g, r = [im[..., i].astype(int) for i in range(3)]
    m = ((np.minimum(r, b) - g) > 70).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    weit = cv2.dilate(m, np.ones((5, 5), np.uint8))
    a = 255 - cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), np.uint8)), (3, 3), 0)
    aus = im.copy(); saum = (weit > 0) & ((np.minimum(r, b) - g) > 12); aus[saum] = (18, 40, 74)
    return np.dstack([aus, a])
def speichern(n, im, q=84): cv2.imwrite(B + n + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, q])
# hoch: 1024 × 1360
h = cv2.imread(D + 'zimmer-fensterplatz-hoch.jpg'); hf = frei(h)
# Das Kissen rückt nach rechts, weil links jetzt der Schrank an der Wand steht (er verdeckt die alte Stelle)
# Die Bank wird links kürzer (28.12.: der Schrank soll neben dem Bett stehen, nicht darauf): linkes Ende um BX nach rechts, dahinter Wand und Dielen
BX = 150; alt = hf.copy()
for z in range(706, 946):
    stueck_ = alt[z, 84:370].copy()
    bl = np.clip((370 - np.arange(84, 370)) / 60., 0, 1)[:, None]; hf[z, 84 + BX:370 + BX] = stueck_ * bl + alt[z, 84 + BX:370 + BX] * (1 - bl)
    hf[z, 84:84 + BX] = alt[z, np.abs((np.arange(BX) + 78) % 156 - 78)]
for z in range(600, 706): hf[z, 100:192] = alt[z, 40:41]; hf[z, 186:300] = alt[z, 1019 - np.arange(186, 300)]  # Vorhang gespiegelt, wo das alte Kissen lag
for z in range(576, 600): t = (z - 576) / 24.; hf[z, 186:285] = (alt[z, 186:285] * (1 - t) + alt[z, 1019 - np.arange(186, 285)] * t).astype(np.uint8)
FX, FY = 511, 400  # Dielen unter der alten Bank: von weiter vorn in den Fluchtpunkt zurückgerechnet
for z in range(898, 962): x = np.arange(70, 84 + BX + 14); hf[z, x] = alt[z + 64, np.clip(FX + (x - FX) * (z + 64 - FY) / (z - FY), 0, 1023).astype(int)] if z < 932 else hf[z, x]
for z in range(932, 962): x = np.arange(70, 252); t = min(1, (962 - z) / 16.); hf[z, x] = (alt[z + 64, np.clip(FX + (x - FX) * (z + 64 - FY) / (z - FY), 0, 1023).astype(int)] * t + alt[z, x] * (1 - t)).astype(np.uint8)
for z in range(706, 932): hf[z, 84 + BX:84 + BX + 20] = alt[z, 84:104]
km = np.full(h.shape[:2], cv2.GC_BGD, np.uint8); kp = np.array([(134, 627), (170, 628), (225, 622), (262, 613), (270, 650), (296, 733), (240, 744), (172, 758), (155, 715)], np.int32); ki = np.zeros_like(km); cv2.fillPoly(ki, [kp], 1)
km[cv2.dilate(ki, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_PR_BGD; km[ki > 0] = cv2.GC_PR_FGD; km[cv2.erode(ki, np.ones((13, 13), np.uint8)) > 0] = cv2.GC_FGD
cv2.grabCut(h.copy(), km, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); ka = np.where((km == 1) | (km == 3), 255, 0).astype(np.uint8); ka = cv2.GaussianBlur(cv2.morphologyEx(ka, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), (3, 3), 0)
KX, KY = 150, 0; y0, y1, x0, x1 = 600, 770, 120, 306; al = (ka[y0:y1, x0:x1] / 255.)[..., None]; ziel = hf[y0 + KY:y1 + KY, x0 + KX:x1 + KX].astype(float)
ziel[..., :3] = h[y0:y1, x0:x1] * al + ziel[..., :3] * (1 - al); ziel[..., 3:] = 255 * al + ziel[..., 3:] * (1 - al); hf[y0 + KY:y1 + KY, x0 + KX:x1 + KX] = ziel.astype(np.uint8)
speichern('zimmer-hoch', hf)
# breit: Mittelpfosten weg, Boden nach vorn verlängern (Fluchtpunkt), Fenster und Bank um 70 Punkte breiter
w = cv2.imread(D + 'zimmer-fensterplatz-breit.jpg'); H, W = w.shape[:2]
w[101:402, 496:528] = w[250, 440]
for z in list(range(84, 106)) + list(range(390, 424)): w[z, 478:636] = w[z, 470]  # Rahmen oben und unten durchgehend
w[106:390, 632:642] = w[250, 440]
# Der halbe Teppich verschwindet: Dielen in den Fluchtpunkt weiterzeichnen, dann kommt der runde Teppich aus dem Hochformat
VP = (511, 270); maske = np.zeros((H, W), np.uint8); cv2.ellipse(maske, (494, 690), (274, 97), 0, 0, 360, 255, -1)
boden = w.copy()
for z in range(588, H): boden[z] = (w[z, 100:200].mean(0) + w[z, 830:930].mean(0)) / 2
for k in range(-6, 7): cv2.line(boden, (int(511 + k * 45), 588), (int(511 + k * 45 * (H + 60 - VP[1]) / (588 - VP[1])), H + 60), (22, 52, 92), 2, cv2.LINE_AA)
m3 = cv2.GaussianBlur(maske, (7, 7), 0)[..., None] / 255.; m3[:589] = 0; w = (boden * m3 + w * (1 - m3)).astype(np.uint8)
Z, VY, CX = 772, 270, 494
Y, X = np.mgrid[0:Z, 0:W].astype(np.float32); ys = np.where(Y < H - 1, Y, 2 * (H - 1) - Y); f = (ys - VY) / np.maximum(Y - VY, 1)
w = cv2.remap(w, np.where(Y < H - 1, X, CX + (X - CX) * f).astype(np.float32), ys.astype(np.float32), cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
N = W + 70; x = np.arange(N, dtype=np.float32); qx = np.interp(x, [0, 376, 636 + 70, N - 1], [0, 376, 636, W - 1]).astype(np.float32)
w = cv2.remap(w, np.tile(qx, (Z, 1)), np.tile(np.arange(Z, dtype=np.float32)[:, None], (1, N)), cv2.INTER_CUBIC)
tm = np.zeros(h.shape[:2], np.uint8); cv2.ellipse(tm, (508, 1136), (403, 169), 0, 0, 360, 255, -1)
tep = h[960:1312, 98:918]; tm = tm[960:1312, 98:918]; g = (680, 168); tep = cv2.resize(tep, g, interpolation=cv2.INTER_AREA); tm = cv2.resize(tm, g, interpolation=cv2.INTER_AREA)
tx, ty = 536 - g[0] // 2, 597; sch = np.zeros((Z, N), np.uint8); cv2.ellipse(sch, (536, ty + 90), (346, 84), 0, 0, 360, 110, -1); sch = cv2.GaussianBlur(sch, (13, 13), 0)[..., None] / 255.
w = (w * (1 - sch) + np.array([18, 44, 84]) * sch).astype(np.uint8); al = (tm / 255.)[..., None]; w[ty:ty + g[1], tx:tx + g[0]] = (tep * al + w[ty:ty + g[1], tx:tx + g[0]] * (1 - al)).astype(np.uint8)
speichern('zimmer-breit', frei(w[:766]))
# Der alte Schrank, einzeln (links im Zimmer)
a = cv2.imread(D + 'zimmer.png')[..., :3]
def stueck(x0, y0, x1, y1, poly):
    t = a[y0:y1, x0:x1].copy(); m = np.full(t.shape[:2], cv2.GC_BGD, np.uint8); p = np.array(poly, np.int32) - [x0, y0]
    innen = np.zeros_like(m); cv2.fillPoly(innen, [p], 1); m[cv2.dilate(innen, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_PR_BGD; m[innen > 0] = cv2.GC_PR_FGD; m[cv2.erode(innen, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_FGD
    cv2.grabCut(t, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    k = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8); k = cv2.GaussianBlur(cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), (3, 3), 0)
    return np.dstack([t, k])
schrank = stueck(0, 244, 216, 820, [(6, 284), (108, 268), (150, 254), (180, 264), (206, 300), (202, 312), (196, 330), (198, 756), (188, 764), (182, 744), (120, 794), (114, 808), (104, 790), (30, 772), (18, 784), (12, 744), (18, 324), (4, 308)])
speichern('zimmer-schrank', cv2.resize(schrank, (324, 768), interpolation=cv2.INTER_CUBIC), 88)
def moebel(datei, x0=0, y0=0, x1=None, y1=None):
    m = cv2.imread(D + datei)[y0:y1, x0:x1]; b, g, r = [m[..., i].astype(int) for i in range(3)]
    rosa = ((np.minimum(r, b) - g) > 60).astype(np.uint8); n, marken = cv2.connectedComponents(rosa); aussen = (marken == marken[2, 2]).astype(np.uint8) * 255
    aussen = cv2.dilate(aussen, np.ones((3, 3), np.uint8)); band = cv2.dilate(aussen, np.ones((5, 5), np.uint8)); m = m.copy(); m[(band > 0) & ((np.minimum(r, b) - g) > 12)] = (14, 34, 66)
    return np.dstack([m, 255 - cv2.GaussianBlur(aussen, (3, 3), 0)])
# Niedriger Kratzbaum (28.12.): verdeckt das Bett nicht, Farben von Bank und Teppich; gespiegelt, damit die Maus zur Raummitte hängt
m = cv2.imread(D + 'zimmer-kratzbaum.jpg'); b, g, r = [m[..., i].astype(int) for i in range(3)]; rosa = ((np.minimum(r, b) - g) > 48).astype(np.uint8) * 255
rosa = cv2.dilate(rosa, np.ones((3, 3), np.uint8)); band = cv2.dilate(rosa, np.ones((5, 5), np.uint8)); m[(band > 0) & ((np.minimum(r, b) - g) > 8)] = (14, 34, 62)
hs = cv2.cvtColor(m, cv2.COLOR_BGR2HSV).astype(np.float32); gelb = (hs[..., 0] > 14) & (hs[..., 0] < 32) & (hs[..., 1] > 170) & (hs[..., 2] > 140); holz = (hs[..., 0] < 18) & (hs[..., 1] > 90) & (hs[..., 2] > 60) & (hs[..., 2] < 150) & ~gelb
hs[gelb] *= (1, .93, .88); hs[holz] *= (1, 1.12, 1.28); m = cv2.cvtColor(np.clip(hs, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)
bm = np.dstack([m, 255 - cv2.GaussianBlur(rosa, (3, 3), 0)])[88:950, 140:872][:, ::-1]; speichern('zimmer-baum', cv2.resize(bm, (440, 518), interpolation=cv2.INTER_AREA), 88)
# Schachtisch aus Krümels Cafébild: Krümel weg, verdecktes Bein ergänzt; einmal mit allen Figuren, einmal mit leerem Brett (für das Spielpferd)
q = cv2.imread(D + 'kruemel-denkt.png', cv2.IMREAD_UNCHANGED); F = 717 / 1150
P = lambda pts: np.array([((x - 730) * F + 307, y * F + 542) for x, y in pts], np.float32)
def maske(pts): m = np.zeros(q.shape[:2], np.uint8); cv2.fillPoly(m, [np.round(P(pts) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return m
TISCH = [(935, 218), (1001, 205), (1328, 115), (1617, 174), (1665, 187), (1664, 242), (1592, 264), (1592, 414), (1562, 421), (1524, 415), (1516, 284), (1291, 344), (1290, 510), (1250, 524), (1207, 511), (1205, 352), (1100, 316), (936, 262)]
koerper = maske(TISCH); hsv = q[..., :3].astype(int); hell, dunkel = hsv.min(-1), hsv.max(-1)
fig = (((dunkel < 62) & (maske([(1166, 74), (1560, 74), (1560, 185), (1166, 172)]) > 0)) | ((hell > 165) & (maske([(1084, 130), (1410, 130), (1410, 215), (1084, 215)]) > 0))).astype(np.uint8) * 255
fig = cv2.GaussianBlur(cv2.dilate(cv2.morphologyEx(fig, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)), np.ones((3, 3), np.uint8)), (3, 3), 0)
def tisch(figuren):
    b = q[..., :3].copy(); a1 = np.minimum(koerper, 255) if not figuren else np.maximum(koerper, fig); a1 = np.minimum(a1, q[..., 3])
    bein = maske([(1516, 262), (1592, 262), (1592, 414), (1562, 421), (1524, 415)]); M = np.float32([[1, 0, -562 * F], [0, 1, 12 * F]])
    bb, ba = cv2.warpAffine(b, M, b.shape[1::-1]), cv2.warpAffine(np.minimum(bein, q[..., 3]), M, b.shape[1::-1])
    if not figuren:  # Brett neu zeichnen
        G = 4; g = cv2.resize(b, None, fx=G, fy=G, interpolation=cv2.INTER_CUBIC); r = P([(1000, 206), (1328, 116), (1618, 175), (1298, 282)]) * G; e = P([(1042, 206), (1327, 130), (1580, 177), (1297, 264)]) * G
        cv2.fillPoly(g, [r.astype(np.int32)], (38, 78, 128), cv2.LINE_AA); cv2.polylines(g, [r.astype(np.int32)], True, (20, 38, 66), 6, cv2.LINE_AA)
        H = cv2.getPerspectiveTransform(np.float32([[0, 0], [8, 0], [8, 8], [0, 8]]), e)
        for x in range(8):
            for y in range(8): cv2.fillPoly(g, [cv2.perspectiveTransform(np.float32([[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]]]), H)[0].astype(np.int32)], (168, 210, 240) if (x + y) % 2 else (44, 72, 108), cv2.LINE_AA)
        cv2.polylines(g, [e.astype(np.int32)], True, (20, 38, 66), 5, cv2.LINE_AA); b = cv2.resize(g, b.shape[1::-1], interpolation=cv2.INTER_AREA)
        x0, y0, x1, y1 = AUS; print('Felder in %:', {f: [round(float(v), 1) for v in ((cv2.perspectiveTransform(np.float32([[[f[0] + .5, f[1] + .5]]]), H)[0, 0] / G - [x0, y0]) / [x1 - x0, y1 - y0] * 100)] for f in ((3, 4), (4, 2), (6, 3), (5, 5), (3, 2), (6, 2), (6, 5), (3, 5))})
    A = a1[..., None] / 255.; al = np.maximum(a1, ba); c = b * A + bb * (1 - A); rand = cv2.GaussianBlur(cv2.dilate(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))), (3, 3), 0); L = al[..., None] / 255.
    return np.dstack([(c * L + np.array([10, 30, 62]) * (1 - L)).astype(np.uint8), rand])  # dunkle Umrisslinie wie bei den anderen Möbeln
eck = P([(928, 70), (1672, 530)]); AUS = [int(eck[0][0]), int(eck[0][1]), int(eck[1][0]), int(eck[1][1])]
def hoch(t, mehr=66):  # längere Beine: unter der Tischkante jede Spalte strecken
    th, tw = t.shape[:2]; kante = np.interp(np.arange(tw), [0, 210, 459, tw], [118, 174, 104, 104])[None, :] + 14; Y = np.arange(th + mehr, dtype=np.float32)[:, None]
    ys = np.where(Y < kante, Y, np.where(Y < kante + 40 + mehr, kante + (Y - kante) * 40 / (40 + mehr), Y - mehr)).astype(np.float32); return cv2.remap(t, np.tile(np.arange(tw, dtype=np.float32), (th + mehr, 1)), ys, cv2.INTER_CUBIC)
for n, f in (('zimmer-tisch', False), ('zimmer-tisch-voll', True)): t = hoch(tisch(f)[AUS[1]:AUS[3], AUS[0]:AUS[2]]); print(n, t.shape); speichern(n, t, 90)
# Sessel (28.12., statt Stuhl): Magenta samt Schatten weg
m = cv2.imread(D + 'zimmer-sessel.jpg'); b, g, r = [m[..., i].astype(int) for i in range(3)]; rosa = ((np.minimum(r, b) - g) > 48).astype(np.uint8) * 255
rosa = cv2.dilate(rosa, np.ones((3, 3), np.uint8)); band = cv2.dilate(rosa, np.ones((5, 5), np.uint8)); m[(band > 0) & ((np.minimum(r, b) - g) > 8)] = (14, 34, 62)
hs = cv2.cvtColor(m, cv2.COLOR_BGR2HSV).astype(np.float32); blau = (hs[..., 0] > 80) & (hs[..., 0] < 135); hs[blau, 0] = 74; hs[blau] *= (1, 1.55, .66); m = cv2.cvtColor(np.clip(hs, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)  # Grün der Fensterbank
st = np.dstack([m, 255 - cv2.GaussianBlur(rosa, (3, 3), 0)])[116:924, 128:872]; speichern('zimmer-sessel', cv2.resize(st, (480, round(480 * st.shape[0] / st.shape[1])), interpolation=cv2.INTER_AREA), 88)

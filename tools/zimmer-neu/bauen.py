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
            for y in range(8): cv2.fillPoly(g, [cv2.perspectiveTransform(np.float32([[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]]]), H)[0].astype(np.int32)], (44, 72, 108) if (x + y) % 2 else (168, 210, 240), cv2.LINE_AA)
        cv2.polylines(g, [e.astype(np.int32)], True, (20, 38, 66), 5, cv2.LINE_AA); b = cv2.resize(g, b.shape[1::-1], interpolation=cv2.INTER_AREA)
        x0, y0, x1, y1 = AUS; print('Felder in %:', {f: [round(float(v), 1) for v in ((cv2.perspectiveTransform(np.float32([[[f[0] + .5, f[1] + .5]]]), H)[0, 0] / G - [x0, y0]) / [x1 - x0, y1 - y0] * 100)] for f in ((3, 4), (4, 2), (6, 3), (5, 5), (3, 2), (6, 2), (6, 5), (3, 5))})
    A = a1[..., None] / 255.; al = np.maximum(a1, ba); c = b * A + bb * (1 - A); rand = cv2.GaussianBlur(cv2.dilate(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))), (3, 3), 0); L = al[..., None] / 255.
    return np.dstack([(c * L + np.array([10, 30, 62]) * (1 - L)).astype(np.uint8), rand])  # dunkle Umrisslinie wie bei den anderen Möbeln
eck = P([(928, 70), (1672, 530)]); AUS = [int(eck[0][0]), int(eck[0][1]), int(eck[1][0]), int(eck[1][1])]
def hoch(t, mehr=66):  # längere Beine: unter der Tischkante jede Spalte strecken
    th, tw = t.shape[:2]; kante = np.interp(np.arange(tw), [0, 210, 459, tw], [118, 174, 104, 104])[None, :] + 14; Y = np.arange(th + mehr, dtype=np.float32)[:, None]
    ys = np.where(Y < kante, Y, np.where(Y < kante + 40 + mehr, kante + (Y - kante) * 40 / (40 + mehr), Y - mehr)).astype(np.float32); return cv2.remap(t, np.tile(np.arange(tw, dtype=np.float32), (th + mehr, 1)), ys, cv2.INTER_CUBIC)
# Figuren auf dem Brett (28.12., statt Spielpferd): selbst gezeichnet, eine echte Stellung. Das Kätzchen im Sessel spielt Weiß und sitzt an der
# hinteren linken Kante (y = 0); von dort liegt a links, also x = 7 - Linie. Rechts unten ist für beide ein weißes Feld.
Q_ = 4  # Zeichenmaßstab der Figuren
FORM = {  # halbe Breite je Höhe (von unten), Einheit: Hundertstel der Königshöhe
 'p': [(0, 17), (6, 17), (9, 13), (14, 10), (30, 6), (34, 10), (37, 10), (39, 7), (43, 10), (49, 11.5), (55, 10), (60, 5), (61, 0)],
 'r': [(0, 19), (7, 19), (10, 15), (16, 12), (42, 10), (46, 15), (64, 15), (64, 0)],
 'b': [(0, 18), (7, 18), (10, 14), (16, 11), (42, 6.5), (45, 12), (48, 12), (50, 8), (58, 11), (66, 9.5), (75, 4), (77, 4), (80, 3.5), (82, 0)],
 'q': [(0, 20), (7, 20), (10, 15), (17, 12), (56, 7), (59, 13), (62, 13), (64, 8), (84, 14), (84, 0)],
 'k': [(0, 20), (7, 20), (10, 15), (17, 12), (56, 7.5), (59, 13.5), (62, 13.5), (64, 9), (82, 13.5), (87, 8), (88, 0)]}
def figur(k, hell, hoehe):
    f, dunkel, licht = ((150, 205, 238), (92, 152, 198), (205, 238, 252)) if hell else ((38, 56, 88), (22, 34, 58), (72, 100, 142)); rand = (14, 30, 58) if hell else (8, 16, 32)
    g = hoehe * Q_ / 100; B, Hh = int(60 * g), int(116 * g); cx, by = B / 2, 108 * g; F = np.array(FORM[k], np.float32); ys = np.arange(0, F[-1, 0] + .01, .5); ws = np.interp(ys, F[:, 0], F[:, 1])
    bogen = 1.5 * np.sqrt(np.clip(1 - np.linspace(-1, 1, 40) ** 2, 0, 1)); unten = [(cx + F[0, 1] * g * t, by + 2.6 * b * g) for t, b in zip(np.linspace(-1, 1, 40), bogen)]
    pts = np.array(unten + [(cx + w * g, by - y * g) for y, w in zip(ys, ws)] + [(cx - w * g, by - y * g) for y, w in zip(ys[::-1], ws[::-1])], np.float32)
    teile = [pts]
    if k == 'r': teile += [np.array([(cx + (d - 3.6) * g, by - 60 * g), (cx + (d + 3.6) * g, by - 60 * g), (cx + (d + 3.6) * g, by - 73 * g), (cx + (d - 3.6) * g, by - 73 * g)], np.float32) for d in (-11.4, 0, 11.4)]
    if k == 'q': teile += [np.array([(cx + (d - 4) * g, by - 80 * g), (cx + (d + 4) * g, by - 80 * g), (cx + d * 1.25 * g, by - 95 * g)], np.float32) for d in (-10, 0, 10)]
    if k == 'k': teile += [np.array([(cx + a * g, by - b * g) for a, b in q_], np.float32) for q_ in ([(-2.6, 84), (2.6, 84), (2.6, 104), (-2.6, 104)], [(-7, 93), (7, 93), (7, 98.5), (-7, 98.5)])]
    m = np.zeros((Hh, B), np.uint8)
    for t in teile: cv2.fillPoly(m, [np.round(t * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    x = (np.arange(B) - cx) / (18 * g); y = np.zeros((Hh, B, 3), np.float32); u = np.clip((x + .55) / 1.3, 0, 1)[None, :, None]; y[:] = np.array(f) * (1 - u) + np.array(dunkel) * u
    gl = np.exp(-((x + .33) / .16) ** 2)[None, :, None] * .75; y = y * (1 - gl) + np.array(licht) * gl; y = y.astype(np.uint8).copy()
    for h_, w_ in {'p': [(9, 13), (36, 10)], 'r': [(10, 15), (46, 15)], 'b': [(10, 14), (47, 12)], 'q': [(10, 15), (61, 13)], 'k': [(10, 15), (61, 13.5)]}[k]: cv2.ellipse(y, (int(cx), int(by - h_ * g)), (int(w_ * g), int(2.4 * g)), 0, 0, 180, rand, max(1, int(1.8 * g)), cv2.LINE_AA)
    if k == 'b': cv2.line(y, (int(cx + 2 * g), int(by - 62 * g)), (int(cx + 8 * g), int(by - 70 * g)), rand, max(1, int(2 * g)), cv2.LINE_AA)
    R = max(3, int(3.4 * g)); aussen = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * R + 1, 2 * R + 1))); al = m[..., None] / 255.
    return np.dstack([(y * al + np.array(rand) * (1 - al)).astype(np.uint8), aussen]), cx, by
def pferd(hell, hoehe):
    q_ = cv2.imread(B + 'rennen-springer-' + ('hell' if hell else 'dunkel') + '.webp', cv2.IMREAD_UNCHANGED); yy, xx = np.where(q_[..., 3] > 40); q_ = q_[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
    if hell: q_ = q_[:, ::-1]  # Weiß schaut nach rechts zum Gegner
    else: q_ = q_.copy()
    f = hoehe * .86 * Q_ / q_.shape[0]; q_ = cv2.resize(q_, None, fx=f, fy=f, interpolation=cv2.INTER_AREA); return q_, q_.shape[1] / 2, q_.shape[0] - .06 * q_.shape[0]
STELLUNG = {'g1': 'K', 'e1': 'R', 'f3': 'N', 'c4': 'B', 'f2': 'P', 'g2': 'P', 'h2': 'P', 'b2': 'P', 'e4': 'P', 'g8': 'k', 'a8': 'r', 'c6': 'n', 'd6': 'b', 'f7': 'p', 'g7': 'p', 'h7': 'p', 'b7': 'p', 'e5': 'p'}
def bestuecken(t):
    Z = 2; t = cv2.resize(t, None, fx=Z, fy=Z, interpolation=cv2.INTER_CUBIC); x0, y0 = AUS[:2]; e = P([(1042, 206), (1327, 130), (1580, 177), (1297, 264)]) - np.float32([x0, y0])
    H = cv2.getPerspectiveTransform(np.float32([[0, 0], [8, 0], [8, 8], [0, 8]]), e); oben = 56; t = np.vstack([np.zeros((oben, t.shape[1], 4), np.uint8), t]); L = []
    for feld, k in STELLUNG.items():
        x, y = 7 - (ord(feld[0]) - 97), int(feld[1]) - 1; q_ = cv2.perspectiveTransform(np.float32([[[x + .5, y + .5]]]), H)[0, 0] * Z; L.append((q_[1] + oben, q_[0], k))
    for py, px, k in sorted(L):  # hinten zuerst
        hoehe = 94 * (.86 + .22 * (py - oben) / 200); im, cx, by = pferd(k.isupper(), hoehe) if k.lower() == 'n' else figur(k.lower(), k.isupper(), hoehe)
        cv2.ellipse(t, (int(px + 7), int(py + 3)), (int(hoehe * .26), int(hoehe * .09)), 0, 0, 360, (24, 44, 74, 255), -1, cv2.LINE_AA)
        im = cv2.resize(im, None, fx=1 / Q_, fy=1 / Q_, interpolation=cv2.INTER_AREA); X, Y = int(px - cx / Q_), int(py + 3 - by / Q_); h_, w_ = im.shape[:2]; z = t[Y:Y + h_, X:X + w_].astype(np.float32); im = im[:z.shape[0], :z.shape[1]]
        a_ = im[..., 3:] / 255.; b_ = z[..., 3:] / 255.; o = a_ + b_ * (1 - a_); z[..., :3] = (im[..., :3] * a_ + z[..., :3] * b_ * (1 - a_)) / np.maximum(o, 1e-3); z[..., 3:] = o * 255; t[Y:Y + h_, X:X + w_] = z.astype(np.uint8)
    return t
t = bestuecken(hoch(tisch(False)[AUS[1]:AUS[3], AUS[0]:AUS[2]])); print('zimmer-tisch', t.shape); speichern('zimmer-tisch', t, 88)
# Sessel (28.12., statt Stuhl): Magenta samt Schatten weg
m = cv2.imread(D + 'zimmer-sessel.jpg'); b, g, r = [m[..., i].astype(int) for i in range(3)]; rosa = ((np.minimum(r, b) - g) > 48).astype(np.uint8) * 255
rosa = cv2.dilate(rosa, np.ones((3, 3), np.uint8)); band = cv2.dilate(rosa, np.ones((5, 5), np.uint8)); m[(band > 0) & ((np.minimum(r, b) - g) > 8)] = (14, 34, 62)
hs = cv2.cvtColor(m, cv2.COLOR_BGR2HSV).astype(np.float32); blau = (hs[..., 0] > 80) & (hs[..., 0] < 135); hs[blau, 0] = 74; hs[blau] *= (1, 1.55, .66); m = cv2.cvtColor(np.clip(hs, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)  # Grün der Fensterbank
st = np.dstack([m, 255 - cv2.GaussianBlur(rosa, (3, 3), 0)])[116:924, 128:872]; speichern('zimmer-sessel', cv2.resize(st, (480, round(480 * st.shape[0] / st.shape[1])), interpolation=cv2.INTER_AREA), 88)

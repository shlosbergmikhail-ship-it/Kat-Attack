# Meer links und rechts der Insel weitermalen: Wasser aus dem Inselbild selbst (Patchwork mit kleinster Naht), angeschnittene Felsen gespiegelt ergänzt
# meer.py <grund.png 2048 breit> <Zielordner>   Ergebnis je 640 × 941 Karteneinheiten, liegt 3 Bildpunkte über dem Rand
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
G = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)[:1152]; H = 1152; F = 2048 / 1672; B = round(640 * F); rng = np.random.default_rng(5)
Q = [G[4:118, 372:690], G[4:104, 1250:1540]]
def teppich(b, h, p=76, o=30):
    A = np.zeros((h + p, b + p, 3)); st = p - o
    for y in range(0, h, st):
        for x in range(0, b, st):
            ziel = A[y:y + p, x:x + p]; best = None
            for _ in range(90):
                q = Q[rng.integers(2)]; i, j = rng.integers(q.shape[0] - p), rng.integers(q.shape[1] - p); s = q[i:i + p, j:j + p]; s = s[:, ::-1] if rng.random() < .3 else s; e = 0
                if x: e += ((s[:, :o] - ziel[:, :o]) ** 2).mean()
                if y: e += ((s[:o] - ziel[:o]) ** 2).mean()
                if best is None or e < best[0]: best = (e, s)
            s = best[1]; m = np.ones((p, p))
            def naht(d): # kleinste Fehlernaht von oben nach unten durch den Überlapp
                c = d.copy()
                for k in range(1, len(c)): c[k] += np.minimum(np.minimum(np.r_[1e9, c[k - 1, :-1]], c[k - 1]), np.r_[c[k - 1, 1:], 1e9])
                w = np.zeros(len(c), int); w[-1] = c[-1].argmin()
                for k in range(len(c) - 2, -1, -1): a = max(0, w[k + 1] - 1); w[k] = a + c[k, a:w[k + 1] + 2].argmin()
                return w
            if x:
                w = naht(((s[:, :o] - ziel[:, :o]) ** 2).sum(2)); m = np.minimum(m, np.clip((np.arange(p)[None] - w[:, None]) / 3 + .5, 0, 1))
            if y:
                w = naht(((s[:o] - ziel[:o]) ** 2).sum(2).T); m = np.minimum(m, np.clip((np.arange(p)[:, None] - w[None]) / 3 + .5, 0, 1))
            A[y:y + p, x:x + p] = ziel * (1 - m[..., None]) + s * m[..., None]
    return A[:h, :b]
def seite(R): # R: Bild so gedreht, dass der Rand links liegt; Ergebnis: Spalte 0 grenzt an die Insel
    T = teppich(B, H); S = R[:, :B].copy(); r, g, b = S[..., 0], S[..., 1], S[..., 2]
    land = N.binary_opening((r > b - 22) & ~((r > 190) & (b > 188)), iterations=2) | (g > b + 12)
    if warm: land[:int(165 * F)] &= False
    land = N.binary_closing(land, iterations=5); l, n = N.label(land); d = np.arange(B)[None]; keep = np.zeros((H, B)); surf = np.zeros((H, B))
    for k in range(1, n + 1):
        y, x = np.where(l == k)
        if x.min() > 6 or len(y) < 150: continue
        yr = y[x < 8]; m = l == k; yk = np.arange(H)[:, None]
        if x.max() > 118 * F: # hängt an der Insel: runde Klippe daraus machen
            c, hh = (yr.min() + yr.max()) / 2, (yr.max() - yr.min()) / 2 + 6; e = (d / (58 * F + 9 * np.sin(yk / 9.) + 6 * np.sin(yk / 4.3))) ** 2 + np.abs((yk - c) / hh) ** 2.6 < 1; m &= e
        m = N.binary_fill_holes(m); keep = np.maximum(keep, N.gaussian_filter(N.binary_dilation(m, iterations=2).astype(float), 1.5)); a = N.distance_transform_edt(~m); surf = np.maximum(surf, np.exp(-((a - 6) / 4) ** 2) * .8 * np.clip((yk - N.center_of_mass(m)[0]) / 18, 0, 1))
    w = (~N.binary_dilation(land, iterations=14)).astype(float); fern = np.clip(1 - d / (300 * F), 0, 1) ** 1.5
    def weich(X, M, s): return np.stack([N.gaussian_filter(X[..., c] * M, s) for c in range(3)], -1) / (N.gaussian_filter(M, s)[..., None] + 1e-3)
    nah = d < 60 * F; rand = weich(S, w * nah, 45); da = np.clip(N.gaussian_filter(w * nah, 45) * 8, 0, 1)[..., None]; T = T + (rand - weich(T, np.ones((H, B)), 45)) * fern[..., None] * da
    a = np.clip(1 - d / (46 * F), 0, 1) * np.clip(w + 0, 0, 1); a = N.gaussian_filter(a, (6, 2)); a[:, 0] = 1; a = np.maximum(a, np.clip(1 - d / 6, 0, 1))
    E = T * (1 - a[..., None]) + S * a[..., None]; E = E * (1 - surf[..., None]) + np.array([225, 246, 250]) * surf[..., None]; return E * (1 - keep[..., None]) + S * keep[..., None]
for name, dreh in (('links', False), ('rechts', True)):
    warm = dreh; R = (G[:, ::-1] if dreh else G)[:, 3:]; E = seite(R).clip(0, 255).astype('uint8'); E = E if dreh else E[:, ::-1]
    Image.fromarray(E).save(f'{sys.argv[2]}/insel-meer-{name}.webp', quality=78, method=6)

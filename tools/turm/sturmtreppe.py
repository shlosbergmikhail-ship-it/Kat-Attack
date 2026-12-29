# Turmsturm (Johannes 29.12.): Stufe für die kleine Treppe unter dem Brett, aus den Levelsteinen der Turmkarte (keine neuen Credits)
from PIL import Image, ImageDraw
s = Image.open('bilder/turm-steine.webp').convert('RGBA'); w = s.width // 4
a = s.crop((3 * w, 0, 4 * w, s.height))
px = a.load(); H = a.height
# Vorderseite: breite Fläche unten; Oberkante = dunkle Linie über die ganze Breite
unten = max(y for y in range(H) if sum(px[x, y][3] > 200 for x in range(w)) > w * .5)
oben = next(y for y in range(unten - 20, 0, -1) if sum(sum(px[x, y][:3]) < 110 and px[x, y][3] > 200 for x in range(w)) > w * .5)
xs = [x for x in range(w) if px[x, unten - 20][3] > 200]; l, r = xs[0], xs[-1]
while sum(sum(px[x, oben][:3]) < 110 and px[x, oben][3] > 200 for x in range(w)) > w * .5: oben -= 1
vorn = a.crop((l, oben, r + 1, unten + 1)); B, T = vorn.width, round(vorn.width * .24)
S = 4; d = Image.new('RGBA', (B * S, (T + 8) * S)); z = ImageDraw.Draw(d); e = round(B * .1) * S; k = 7 * S
P = [(k // 2, (T + 6) * S), (e, k // 2), (B * S - e, k // 2), (B * S - k // 2, (T + 6) * S)]
z.polygon(P, fill=(186, 181, 200, 255)); z.line(P + [P[0]], fill=(26, 22, 32, 255), width=k, joint='curve'); z.line([(e + 14 * S, 9 * S), (B * S - e - 14 * S, 9 * S)], fill=(214, 210, 224, 255), width=3 * S)
o = Image.new('RGBA', (B, T + vorn.height)); o.alpha_composite(d.resize((B, T + 8), Image.LANCZOS)); o.alpha_composite(vorn, (0, T))
o = o.resize((160, round(o.height * 160 / B)), Image.LANCZOS); o.save('bilder/turm-stufe.webp', quality=90, method=6); print(o.size)

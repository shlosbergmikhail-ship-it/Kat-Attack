"""Vorläufige Stationsbilder (Lehrkraft 25.12.2026) als SVG zeichnen und als transparentes WebP (512 x 512) ablegen.
Aufruf: python3 tools/stationsbilder.py  ->  docs/bilder/stationen/<name>.svg und bilder/<name>.webp
Sobald ein gemaltes Bild da ist: bilder/<name>.webp ersetzen und den Namen hier aus BILDER nehmen, sonst wird es überschrieben."""
import io, math, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
K = '#3A2012'  # Kontur
DEFS = '''<defs>
<linearGradient id="e" x1="0" x2="1"><stop offset="0" stop-color="#FFF9E8"/><stop offset=".38" stop-color="#FBEACA"/><stop offset=".74" stop-color="#E6C48E"/><stop offset="1" stop-color="#C2935A"/></linearGradient>
<linearGradient id="ei" x1="0" x2="1"><stop offset="0" stop-color="#B98A52"/><stop offset="1" stop-color="#E7C897"/></linearGradient>
<linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#D8CFC2"/><stop offset=".5" stop-color="#B9AEA0"/><stop offset="1" stop-color="#8A7F74"/></linearGradient>
<linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EDE6DA"/><stop offset="1" stop-color="#C9BEAF"/></linearGradient>
<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D79A57"/><stop offset="1" stop-color="#AE6F36"/></linearGradient>
<linearGradient id="hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A5652F"/><stop offset="1" stop-color="#7C4820"/></linearGradient>
<linearGradient id="ho" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EDBD7C"/><stop offset="1" stop-color="#D49A56"/></linearGradient>
<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9A3A"/><stop offset=".6" stop-color="#F47A1F"/><stop offset="1" stop-color="#FFC27A"/></linearGradient>
<radialGradient id="g" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#FFE58A"/><stop offset=".55" stop-color="#F9BE3C"/><stop offset="1" stop-color="#D98E17"/></radialGradient></defs>'''

def turm(cx, y, s=1.0):
    """Elfenbeinturm, leicht von oben; y = Unterkante, Höhe rund 280 bei s = 1"""
    # Zinnenkranz: Ring aus Blöcken, hinten zuerst
    def ring(a0, a1, ro=74, ry=25, ri=50, riy=16, oben=-263, unten=-229):
        P = lambda r, q, a, o: f'{r*math.cos(a):.1f} {o + q*math.sin(a):.1f}'
        n = 8; A = [a0 + (a1 - a0) * i / n for i in range(n + 1)]
        top = 'M' + ' L'.join(P(ro, ry, a, oben) for a in A) + ' L' + ' L'.join(P(ri, riy, a, oben) for a in reversed(A)) + 'Z'
        vorn = math.sin((a0 + a1) / 2) > -.05
        rr, qq = (ro, ry) if vorn else (ri, riy)
        seite = 'M' + ' L'.join(P(rr, qq, a, oben) for a in A) + ' L' + ' L'.join(P(rr, qq, a, unten) for a in reversed(A)) + 'Z'
        x0 = (math.cos((a0 + a1) / 2) + 1) / 2
        ton = ['#FBECCD', '#F3DDB4', '#DDB981', '#BF9058'][min(3, int(x0 * 4))]
        return f'<path d="{seite}" fill="{ton if vorn else "#C99D66"}" stroke="{K}" stroke-width="6" stroke-linejoin="round"/><path d="{top}" fill="#FFF6DF" stroke="{K}" stroke-width="5.5" stroke-linejoin="round"/>'
    hinten = ''.join(ring(math.radians(a - 20), math.radians(a + 20)) for a in (210, 270, 330))
    vorn = ''.join(ring(math.radians(a - 20), math.radians(a + 20)) for a in (150, 30, 90))
    d = f'''<path d="M-104 -34 C-104 -52 -86 -60 -76 -64 L76 -64 C86 -60 104 -52 104 -34 L104 -20 A104 32 0 0 1 -104 -20Z" fill="url(#e)" stroke="{K}" stroke-width="8" stroke-linejoin="round"/>
<path d="M-104 -34 A104 32 0 0 0 104 -34" fill="none" stroke="{K}" stroke-width="5" opacity=".55"/>
<path d="M-80 -68 A80 24 0 0 0 80 -68 L64 -96 L-64 -96Z" fill="url(#e)" stroke="{K}" stroke-width="7" stroke-linejoin="round"/>
<path d="M-60 -94 C-51 -122 -47 -148 -47 -171 L47 -171 C47 -148 51 -122 60 -94 A60 18 0 0 1 -60 -94Z" fill="url(#e)" stroke="{K}" stroke-width="8" stroke-linejoin="round"/>
<path d="M-38 -110 C-32 -130 -29 -146 -29 -160" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>
<g transform="translate(0 55)"><path d="M-62 -232 A62 19 0 0 0 62 -232 L62 -222 A62 19 0 0 1 -62 -222Z" fill="url(#e)" stroke="{K}" stroke-width="7" stroke-linejoin="round"/>
<path d="M-74 -288 L-74 -264 C-74 -250 -66 -242 -60 -236 A60 18 0 0 0 60 -236 C66 -242 74 -250 74 -264 L74 -288Z" fill="url(#e)" stroke="{K}" stroke-width="8" stroke-linejoin="round"/>
<ellipse cx="0" cy="-286" rx="74" ry="25" fill="url(#ei)" stroke="{K}" stroke-width="7"/></g>'''
    return f'<g transform="translate({cx} {y}) scale({s})">{d}{hinten}<ellipse cx="0" cy="-229" rx="48" ry="14" fill="#9C6E3C"/>{vorn}</g>'

def fisch(cx, cy, s=1.0, dreh=0, spiegel=False):
    return f'''<g transform="translate({cx} {cy}) rotate({dreh}) scale({-s if spiegel else s} {s})">
<path d="M46 0 C62 -10 74 -30 90 -34 C86 -14 86 12 92 32 C76 28 62 12 46 2Z" fill="#F47A1F" stroke="{K}" stroke-width="7" stroke-linejoin="round"/>
<path d="M-18 -30 C-6 -52 20 -50 30 -26Z" fill="#E9661A" stroke="{K}" stroke-width="6" stroke-linejoin="round"/>
<path d="M-74 4 C-58 -34 -8 -46 30 -24 C44 -16 50 -8 54 0 C44 22 14 38 -20 34 C-48 32 -66 20 -74 4Z" fill="url(#f)" stroke="{K}" stroke-width="7" stroke-linejoin="round"/>
<path d="M-6 -20 q12 18 0 40 M16 -18 q11 17 0 34" fill="none" stroke="#C9550F" stroke-width="5" stroke-linecap="round" opacity=".75"/>
<path d="M-26 -20 q10 20 -2 40" fill="none" stroke="{K}" stroke-width="5" stroke-linecap="round"/>
<circle cx="-46" cy="-6" r="10" fill="#fff" stroke="{K}" stroke-width="4"/><circle cx="-48" cy="-5" r="4.500" fill="{K}"/><path d="M-66 12 q8 5 15 1" fill="none" stroke="{K}" stroke-width="4.500" stroke-linecap="round"/>
<path d="M-40 -26 C-20 -36 2 -36 18 -28" fill="none" stroke="#FFD9A0" stroke-width="6" stroke-linecap="round" opacity=".9"/></g>'''

def kiste(cx, y, s=1.0):
    """Holzkiste leicht von oben: Deckel, linke und rechte Seite; y = Unterkante vorn"""
    L, R, T = '0 -100 -84 -132 -84 -36 0 0', '0 -100 84 -132 84 -36 0 0', '0 -100 -84 -132 0 -164 84 -132'
    w = f'stroke="{K}" stroke-width="7" stroke-linejoin="round"'
    leiste = lambda p, f: f'<polygon points="{p}" fill="{f}" stroke="{K}" stroke-width="5" stroke-linejoin="round"/>'
    return f'''<g transform="translate({cx} {y}) scale({s})"><polygon points="{L}" fill="url(#h)" {w}/><polygon points="{R}" fill="url(#hd)" {w}/><polygon points="{T}" fill="url(#ho)" {w}/>
<path d="M-28 -111 L56 -143 M-56 -121 L28 -153" stroke="{K}" stroke-width="4" opacity=".65"/>
<path d="M-70 -92 L-14 -71 M-70 -62 L-14 -40" stroke="{K}" stroke-width="4" opacity=".5"/><path d="M70 -92 L14 -71 M70 -62 L14 -40" stroke="{K}" stroke-width="4" opacity=".5"/>
{leiste("-72 -112 -56 -106 -12 -16 -28 -22", "#E3AB68")}{leiste("72 -112 56 -106 12 -16 28 -22", "#925829")}
{leiste("-84 -132 0 -100 0 -82 -84 -114", "#E3AB68")}{leiste("-84 -54 0 -18 0 0 -84 -36", "#D0904C")}{leiste("84 -132 0 -100 0 -82 84 -114", "#A5652F")}{leiste("84 -54 0 -18 0 0 84 -36", "#8A5024")}
<g fill="{K}"><circle cx="-74" cy="-119" r="3.500"/><circle cx="-10" cy="-95" r="3.500"/><circle cx="-74" cy="-41" r="3.500"/><circle cx="-10" cy="-14" r="3.500"/><circle cx="74" cy="-119" r="3.500"/><circle cx="10" cy="-95" r="3.500"/><circle cx="74" cy="-41" r="3.500"/><circle cx="10" cy="-14" r="3.500"/></g></g>'''

def sockel(cx, y):
    """Runder Steinsockel mit eingelassenem goldenen Abspiel-Zeichen"""
    fugen = ''.join(f'<path d="M{x} {-96 + 50 * math.sqrt(1 - (x / 168) ** 2):.0f} l0 34" />' for x in (-128, 128))
    return f'''<g transform="translate({cx} {y})"><path d="M-190 -44 A190 54 0 0 0 190 -44 L190 -24 A190 54 0 0 1 -190 -24Z" transform="translate(0 -30)" fill="url(#s)" stroke="{K}" stroke-width="8" stroke-linejoin="round"/>
<ellipse cx="0" cy="-74" rx="190" ry="54" fill="url(#st)" stroke="{K}" stroke-width="7"/>
<path d="M-160 -166 L-168 -84 A168 48 0 0 0 168 -84 L160 -166Z" fill="url(#s)" stroke="{K}" stroke-width="8" stroke-linejoin="round"/>
<ellipse cx="0" cy="-166" rx="160" ry="44" fill="url(#st)" stroke="{K}" stroke-width="7"/><path d="M-130 -168 A130 32 0 0 1 60 -196" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>
<g stroke="{K}" stroke-width="5" opacity=".5" fill="none"><path d="M-162 -124 A164 47 0 0 0 -70 -82 M162 -124 A164 47 0 0 1 70 -82"/>{fugen}</g>
<circle cx="0" cy="-82" r="78" fill="url(#g)" stroke="{K}" stroke-width="8"/><circle cx="0" cy="-82" r="63" fill="none" stroke="#FFF1B8" stroke-width="5" opacity=".8"/>
<path d="M-23 -121 L42 -82 L-23 -43Z" fill="#fff" stroke="{K}" stroke-width="8" stroke-linejoin="round"/></g>'''

BILDER = {
    'station-turm-vorfuehrung': sockel(256, 500) + turm(256, 338, 1.16),
    'station-turm-fische': turm(256, 404, 1.36) + fisch(120, 392, 1.22, -14) + fisch(396, 380, 1.22, 14, True) + fisch(250, 452, 1.28, 4),
    'station-turm-kisten': kiste(396, 384, 1.1) + turm(258, 432, 1.44) + kiste(118, 470, 1.32) + kiste(382, 504, 1.4),
}

if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    from PIL import Image
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = b.new_page(viewport={'width': 512, 'height': 512}, device_scale_factor=2)
        for n, x in BILDER.items():
            svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-9 -9 530 530" width="512" height="512">{DEFS}{x}</svg>'
            open(f'docs/bilder/stationen/{n}.svg', 'w').write(svg); pg.set_content(f'<style>*{{margin:0}}</style>{svg}')
            Image.open(io.BytesIO(pg.screenshot(omit_background=True))).resize((512, 512), Image.LANCZOS).save(f'bilder/{n}.webp', quality=88, method=6)
            i = Image.open(f'bilder/{n}.webp'); print(n, i.size, i.getbbox(), os.path.getsize(f'bilder/{n}.webp'))

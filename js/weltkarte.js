// Landkarte über den ganzen Bildschirm (Lehrkraft 18.12.2026, Skizze + Sprachnachricht + Prototyp „Weltkarte“):
// Im Zimmer auf die Landkarte an der Wand tippen → die Karte geht über den ganzen Bildschirm auf. Man sieht, wo welches
// Kapitel liegt: links das Katzendorf, oben am Meer der Mäusehafen, rechts die Katzenarena, dann weiter in Schleifen bis
// zum Großen Katzenturnier. Tipp auf einen Ort → direkt der Lernpfad dieses Kapitels (Katzendorf: die Dorfkarte).
// Die Kapitelseite zeigt die Pflichtstationen als Steine auf einem Weg, die freiwilligen am Seitenweg.
// Seit 19.12. (Stern der fünf Orden): Pflichtweg, Stern mit Turniertor, dahinter Turnierlager und Turnier.
// Freischaltung, Sterne und Orden kommen unverändert aus der App.
(function () {
  const CA = window.CatAttack;
  if (!CA || !CA.intern) return;
  const I = CA.intern, $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const SYMBOL = CA.ORT_SYMBOL || {};
  const kurzName = n => (n === 'Das Große Katzenturnier' ? 'Großes Katzenturnier' : n.replace(/^(Das|Der|Die) /, ''));

  // ---------- Lagen der Orte (Lehrkraft 19.12.: Stern der fünf Orden) ----------
  // Oben der Pflichtweg bis zum Fischmarkt, darunter der Stern: fünf Sternorte als Zacken um das Turniertor in der Mitte.
  // Lage der Zacken wie in der Skizze: oben Damenschloss, links oben Katzentreppe, rechts oben Sternwarte, links unten
  // Zirkuswiese, rechts unten Nebelwald. Eine Zacke wird golden, sobald der Orden des Ortes geholt ist. Hinter dem Tor
  // Turnierlager und Großes Katzenturnier. Seit 21.12. in 2,5D (Bauwerke auf Inseln, siehe unten).
  const STERN_LAGE = ['k5d', 'k8', 'k9', 'k7', 'k5t']; // im Uhrzeigersinn, oben beginnend
  function sternPunkte(mx, my, r) {
    const pkt = (w, rr) => [Math.round(mx + rr * Math.cos(w * Math.PI / 180)), Math.round(my + rr * Math.sin(w * Math.PI / 180))];
    const orte = {}, zacken = {};
    STERN_LAGE.forEach((id, i) => { const w = -90 + 72 * i; orte[id] = pkt(w, r); zacken[id] = [pkt(w - 36, r * 0.382), pkt(w, r), pkt(w + 36, r * 0.382)]; });
    return { orte, zacken, tor: [mx, my] };
  }
  // Quer (Tablet, Computer): Fläche 1180 × 880
  const QUER = (() => {
    const S = sternPunkte(560, 575, 185);
    return { w: 1180, h: 880, rand: 34, bild: 'quer',
      orte: { k1: [110, 210], k2: [300, 110], k3: [490, 210], k4: [680, 110], k5: [870, 210], k5c: [1060, 180], k5b: [1072, 378], k6: [916, 486], ...S.orte, kl: [890, 742], k10: [1080, 650] },
      zacken: S.zacken, tor: S.tor, eingang: 'k8', sternText: [290, 470], heim: [94, 420],
      meerText: [600, 46] };
  })();
  // Hochkant (Handy): Pflichtweg in Schlangenlinien (drei Orte je Reihe), darunter der Stern, dann Lager und Turnier; 600 × 1520
  const HOCH = (() => {
    // 2,5D (21.12.): alles etwas tiefer, damit die Bauwerke oben nicht anstoßen, und mehr Abstand zum Stern
    // Johannes 28.12.: unter dem Katzendorf steht das Zuhause des Kätzchens, darum liegt ab der zweiten Reihe alles 120 tiefer
    // Alle Welten stehen auf dem großen Schachbrett (28.12.), darum haben die Reihen mehr Abstand
    const S = sternPunkte(300, 1188, 195), orte = { ...S.orte, kl: [300, 1538], k10: [300, 1748] };
    ['k1', 'k2', 'k3', 'k4', 'k5', 'k5c', 'k5b', 'k6'].forEach((id, i) => { const r = Math.floor(i / 3), c = i % 3, cc = r % 2 ? 2 - c : c; orte[id] = [110 + cc * 190, 215 + r * 215 + (r ? 178 : 0) + (c === 1 ? -30 : 0)]; });
    return { w: 600, h: 1880, rand: 8, randY: 20, bild: 'hoch', orte, zacken: S.zacken, tor: S.tor, eingang: 'k5d', sternText: [470, 918], heim: [116, 415],
      meerText: [300, 48] };
  })();
  function kurve(pts) { // weiche Kurve durch alle Orte
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(0)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(0)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(0)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(0)} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  // Übergang (Johannes 30.12.): zuNoch = Welten, die gleich vor den Augen des Kindes aufgehen, katzeBei = wo das Kätzchen so lange steht
  let zuNoch = [], katzeBei = '';
  function ortStand(ci) {
    const ch = CA.KAPITEL[ci], n = CA.naechsteStation();
    const fertig = CA.kapitelGeschafft(ch), offen = CA.kapitelOffen(ci) && !zuNoch.includes(ch.id), jetzt = offen && (katzeBei ? katzeBei === ch.id : !!n && n.ci === ci);
    const orden = (window.ORDEN || []).some(o => o.kap === ch.id), pokal = ch.id === 'k10';
    return { fertig, offen, jetzt, gold: I.kapitelGold(ch), zeile: fertig ? (pokal ? '🏆 Pokal' : orden ? '✓ Orden' : '✓ geschafft') : jetzt ? 'Hier geht’s weiter' : offen ? 'offen' : '🔒' };
  }
  // Lehrkraft 23.12.: das gewählte Kätzchen steht gezeichnet auf der Karte
  const KATZE = () => { const k = CA.progress().kaetzchen, v = (window.KAETZCHEN || []).find(x => k && x.id === k.variante) || { id: 'rot' }; return `<img src="bilder/kaetzchen-${v.id}.png?v=2" alt="" draggable="false">`; };

  // ---------- 2,5D (Lehrkraft 21.12.: „Mach mal Karte 2,5D“) ----------
  // Jeder Ort steht als kleines Bauwerk auf einer erhöhten Insel, isometrisch gezeichnet (SVG), bis echte Bilder kommen.
  // Lage, Freischaltung und Knöpfe bleiben wie bisher. Achsen: x nach rechts unten, z nach links unten, y nach oben.
  const r1 = v => Math.round(v * 10) / 10;
  const iso = (cx, cy) => (x, y, z) => [r1(cx + (x - z) * 0.866), r1(cy + (x + z) * 0.5 - y)];
  function ton(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1))))).map(v => v.toString(16).padStart(2, '0')).join('');
  }
  const LINIE = 'stroke="#4A2A14" stroke-width="1.6" stroke-linejoin="round"';
  const flaeche = (a, fill, rand = true) => `<path d="M${a.map(p => p.join(' ')).join(' L')} Z" fill="${fill}"${rand ? ' ' + LINIE : ''}/>`;
  function quader(P, x0, z0, w, d, h, farbe, y0 = 0) {
    const x1 = x0 + w, z1 = z0 + d, y1 = y0 + h;
    return flaeche([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], ton(farbe, 0.88))
      + flaeche([P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0)], ton(farbe, 0.7))
      + flaeche([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], ton(farbe, 1.12));
  }
  function satteldach(P, x0, z0, w, d, h, rh, wand, dach, ue = 3) {
    const xa = x0 - ue, xb = x0 + w + ue, za = z0 - ue, zb = z0 + d + ue, zm = z0 + d / 2, y1 = h + rh;
    return flaeche([P(xa, h, za), P(xb, h, za), P(xb, y1, zm), P(xa, y1, zm)], ton(dach, 1.15))
      + flaeche([P(x0 + w, h, z0), P(x0 + w, h, z0 + d), P(x0 + w, y1, zm)], ton(wand, 0.7))
      + flaeche([P(xa, h, zb), P(xb, h, zb), P(xb, y1, zm), P(xa, y1, zm)], ton(dach, 0.92));
  }
  const fenster = (P, x, y, z, b = 6, h = 6, f = '#FFE7A3') => flaeche([P(x, y, z), P(x + b, y, z), P(x + b, y + h, z), P(x, y + h, z)], f);
  function haus(P, x0, z0, w, d, h, wand, dach, rh = 13) {
    const z1 = z0 + d;
    return quader(P, x0, z0, w, d, h, wand) + fenster(P, x0 + w * 0.22, 0, z1, 6, 11, '#7A5232') + fenster(P, x0 + w * 0.6, h * 0.45, z1)
      + satteldach(P, x0, z0, w, d, h, rh, wand, dach);
  }
  function zylinder(P, x, z, r, h, farbe, y0 = 0) {
    const [ax, ay] = P(x, y0, z), [bx, by] = P(x, y0 + h, z), rx = r1(r * 1.22), ry = r1(r * 0.71);
    return `<path d="M${ax - rx} ${ay} A${rx} ${ry} 0 0 0 ${ax + rx} ${ay} L${bx + rx} ${by} A${rx} ${ry} 0 0 0 ${bx - rx} ${by} Z" fill="${ton(farbe, 0.86)}" ${LINIE}/>`
      + `<path d="M${ax} ${r1(ay + ry)} A${rx} ${ry} 0 0 0 ${ax + rx} ${ay} L${bx + rx} ${by} L${bx} ${r1(by + ry)} Z" fill="${ton(farbe, 0.7)}"/>`
      + `<ellipse cx="${bx}" cy="${by}" rx="${rx}" ry="${ry}" fill="${ton(farbe, 1.12)}" ${LINIE}/>`;
  }
  function kegel(P, x, z, r, h, farbe, y0 = 0, streifen = '') {
    const [ax, ay] = P(x, y0, z), [sx, sy] = P(x, y0 + h, z), rx = r1(r * 1.22), ry = r1(r * 0.71);
    let s = `<path d="M${ax - rx} ${ay} A${rx} ${ry} 0 0 0 ${ax + rx} ${ay} L${sx} ${sy} Z" fill="${ton(farbe, 0.95)}" ${LINIE}/>`
      + `<path d="M${ax} ${r1(ay + ry)} A${rx} ${ry} 0 0 0 ${ax + rx} ${ay} L${sx} ${sy} Z" fill="${ton(farbe, 0.72)}"/>`;
    if (streifen) [-0.6, 0, 0.6].forEach(t => { s += `<path d="M${sx} ${sy} L${r1(ax + rx * t)} ${r1(ay + ry * Math.sqrt(1 - t * t))}" stroke="${streifen}" stroke-width="3.5" opacity=".9"/>`; });
    return s + `<path d="M${ax - rx} ${ay} A${rx} ${ry} 0 0 0 ${ax + rx} ${ay} L${sx} ${sy} Z" fill="none" ${LINIE}/>`;
  }
  function kuppel(P, x, z, r, h, farbe, y0 = 0) {
    const [ax, ay] = P(x, y0, z), rx = r1(r * 1.22), ry = r1(r * 0.71);
    return `<path d="M${ax - rx} ${ay} A${rx} ${ry} 0 0 0 ${ax + rx} ${ay} A${rx} ${h} 0 0 0 ${ax - rx} ${ay} Z" fill="${farbe}" ${LINIE}/>`
      + `<path d="M${r1(ax - rx * 0.45)} ${r1(ay - h * 0.55)} Q${r1(ax - rx * 0.2)} ${r1(ay - h * 0.95)} ${ax} ${r1(ay - h * 0.98)}" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>`;
  }
  function fahne(P, x, z, y0, h, farbe) {
    const [ax, ay] = P(x, y0, z), [bx, by] = P(x, y0 + h, z);
    return `<path d="M${ax} ${ay} L${bx} ${by}" stroke="#4A2A14" stroke-width="2.2" stroke-linecap="round"/><path class="wk-wimpel" d="M${bx} ${by} L${r1(bx + 17)} ${r1(by + 5)} L${bx} ${r1(by + 10)} Z" fill="${farbe}" ${LINIE}/>`;
  }
  function baum(P, x, z, s = 1, f = '#5E8F4A') {
    return quader(P, x - 1.5, z - 1.5, 3, 3, 6 * s, '#8E6A45') + kegel(P, x, z, 7 * s, 20 * s, f, 5 * s);
  }
  // Insel: Oberfläche als Ellipse, darunter die sichtbare Erdkante
  function insel(x, y, rx, ry, oben, rand = '#8C6A45', t = 12) {
    return `<ellipse cx="${x}" cy="${y + t + 5}" rx="${rx + 4}" ry="${ry + 3}" fill="#4A2A14" opacity=".14"/>`
      + `<path d="M${x - rx} ${y} A${rx} ${ry} 0 0 0 ${x + rx} ${y} L${x + rx} ${y + t} A${rx} ${ry} 0 0 1 ${x - rx} ${y + t} Z" fill="${rand}" ${LINIE}/>`
      + `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${oben}" ${LINIE}/>`;
  }
  // Die Bauwerke der Orte (lokale Maße: etwa ±30 um die Inselmitte)
  const BAUWERK = {
    k1: P => haus(P, -30, -2, 22, 18, 16, '#F3E3C3', '#C2553A') + haus(P, 2, -28, 20, 16, 14, '#EBD9B4', '#D9822B') + baum(P, 22, 12),
    k2: P => haus(P, -30, -6, 22, 18, 12, '#D9E6EE', '#3F6F8F') + zylinder(P, 14, -14, 7, 14, '#F4F1EA') + zylinder(P, 14, -14, 7, 10, '#C2553A', 14)
      + zylinder(P, 14, -14, 7, 12, '#F4F1EA', 24) + zylinder(P, 14, -14, 5, 6, '#FFD36B', 36) + kegel(P, 14, -14, 7, 9, '#C2553A', 42)
      + quader(P, 4, 16, 8, 8, 6, '#B98A55'),
    k3: P => { const [ax, ay] = P(0, 16, 0); return zylinder(P, 0, 0, 27, 16, '#D8B07A') + `<ellipse cx="${ax}" cy="${ay}" rx="26" ry="15" fill="#EBD49C" ${LINIE}/>` + fahne(P, -20, 12, 16, 16, '#4F8A4F') + fahne(P, 20, -12, 16, 16, '#C2553A'); },
    k4: P => quader(P, -22, -12, 44, 24, 20, '#F1E4F0') + fenster(P, -14, 8, 12) + fenster(P, 4, 8, 12) + kuppel(P, 0, 0, 10, 18, '#E8B83A', 20)
      + zylinder(P, -26, 10, 6, 30, '#E9D8EA') + kegel(P, -26, 10, 7, 14, '#8A5AA8', 30) + zylinder(P, 24, -12, 6, 30, '#E9D8EA') + kegel(P, 24, -12, 7, 14, '#8A5AA8', 30),
    k5: P => zylinder(P, 0, 0, 12, 60, '#C9CDD6') + [[-9, 0], [0, -9], [9, 0], [0, 9]].map(([x, z]) => quader(P, x - 3, z - 3, 6, 6, 6, '#C9CDD6', 60)).join('')
      + fenster(P, -4, 36, 10.5, 6, 9) + fahne(P, 0, 0, 66, 18, '#6F7F99'),
    k5c: P => { const z1 = 12; let s = haus(P, -22, -14, 34, 26, 18, '#FFF3E0', '#7A4A2A');
      for (let i = 0; i < 5; i++) s += flaeche([P(-22 + i * 6.8, 13, z1), P(-15.2 + i * 6.8, 13, z1), P(-15.2 + i * 6.8, 9, z1 + 8), P(-22 + i * 6.8, 9, z1 + 8)], i % 2 ? '#FFFDF8' : '#C2553A');
      return s + zylinder(P, 20, 20, 5, 6, '#E9E0D0') + zylinder(P, 20, 20, 2, 3, '#FFFDF8', 6); },
    k5b: P => zylinder(P, 0, 0, 15, 30, '#B7A6D6') + zylinder(P, 0, 0, 10, 26, '#C9BCE3', 30) + kegel(P, 0, 0, 12, 18, '#6A4FA0', 56) + fenster(P, -4, 14, 15, 6, 8) + fenster(P, -3, 40, 10, 5, 7),
    k6: P => [[-30, -12, '#2F8A86'], [-6, -26, '#D9822B'], [4, 6, '#C2477A']].map(([x, z, f]) => quader(P, x, z, 16, 12, 8, '#C69A62') + satteldach(P, x, z, 16, 12, 8, 8, '#C69A62', f)).join('')
      + quader(P, 24, 18, 7, 7, 5, '#9FC3D9'),
    k7: P => zylinder(P, 0, 0, 25, 12, '#F4E1E9') + kegel(P, 0, 0, 27, 34, '#C2477A', 12, '#FFFDF8') + fahne(P, 0, 0, 46, 14, '#F2B33D'),
    k5t: P => { let s = ''; for (let i = 0; i < 5; i++) s += quader(P, -30 + i * 10, -8, 10, 16, 5 + i * 7, '#B9B2A6'); return s + zylinder(P, 15, 0, 5, 12, '#C9CDD6', 33) + zylinder(P, 15, 0, 3, 4, '#FFD36B', 45); },
    k5d: P => quader(P, -26, -16, 52, 30, 14, '#F2E6D8') + quader(P, -9, -8, 18, 16, 28, '#F7EEE4') + kegel(P, 0, 0, 13, 16, '#E8B83A', 28)
      + [[-26, -16], [26, -16], [-26, 14], [26, 14]].map(([x, z]) => zylinder(P, x, z, 6, 26, '#EFE0D0') + kegel(P, x, z, 7, 13, '#D46A9A', 26)).join(''),
    k8: P => zylinder(P, 0, 0, 18, 18, '#DDE3F0') + kuppel(P, 0, 0, 18, 18, '#3B4F9C', 18) + `<path d="M${P(4, 30, 4).join(' ')} L${P(22, 46, -8).join(' ')}" stroke="#4A2A14" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M${P(4, 30, 4).join(' ')} L${P(22, 46, -8).join(' ')}" stroke="#C9CDD6" stroke-width="2.6" stroke-linecap="round"/>` + fenster(P, -4, 5, 18, 7, 8),
    k9: P => baum(P, -20, -14, 1.3, '#3E6B3A') + baum(P, 10, -24, 1.5, '#365F33') + baum(P, 20, 8, 1.2, '#3E6B3A') + baum(P, -14, 16, 1.1, '#4A7A40')
      + `<ellipse class="wk-nebel" cx="${P(0, 10, 0)[0]}" cy="${P(0, 10, 0)[1]}" rx="44" ry="12" fill="#FFFFFF" opacity=".55"/>`,
    kl: P => [[-22, -12, '#C2553A'], [10, -22, '#3F6F8F'], [6, 12, '#4F8A4F']].map(([x, z, f]) => kegel(P, x, z, 11, 20, f, 0, '#FFFDF8')).join('') + fahne(P, -4, 0, 0, 34, '#F2B33D'),
    k10: P => { const [ax, ay] = P(0, 18, 0); return zylinder(P, 0, 0, 30, 18, '#E8D6B0') + `<ellipse cx="${ax}" cy="${ay}" rx="30" ry="17" fill="#8DBB66" ${LINIE}/>`
      + kegel(P, 0, 0, 5, 12, '#F2B33D', 18) + zylinder(P, 0, 0, 5, 4, '#F2B33D', 28) + [[-24, 16], [24, -16], [-24, -16], [24, 16]].map(([x, z], i) => fahne(P, x, z, 18, 16, ['#C2553A', '#3F6F8F', '#4F8A4F', '#8A5AA8'][i])).join(''); }
  };
  // ---------- Ein gemeinsames Podest für alle Welten (Idee von Johannes, 28.12.) ----------
  // Jede Welt steht auf demselben Schachbrett mit geschnitzten Katzenköpfen. Kapitel 1 bis 7 und das Zuhause sind mitsamt Brett gemalt
  // (bilder/karte-welten.webp, 4 × 2 Felder zu 440 × 430), die übrigen Orte stehen vorerst gezeichnet auf dem leeren Brett (bilder/karte-brett.webp).
  // Vorn wacht je eine Schachkatze (bilder/karte-waechter.webp, 7 × 2 Felder zu 170 × 200): Sie schläft, bis der Ort geschafft ist, dann jubelt sie. Bilder: tools/weltkarte/welten.py
  const GEMALT = { k1: 0, k2: 1, k3: 2, k4: 3, k5: 4, k5c: 5, k5b: 6, heim: 7 }, WAECHTER = { k1: 0, k2: 1, k3: 2, k4: 3, k5: 4, k5c: 5, k5b: 6 };
  const BRETT = 172, BF = BRETT / 431.5, brettOben = y => r1(y + 22 - BRETT * .765 * .44);
  const ausschnitt = (bild, bw, bh, w, h, sp, z, x, y, f, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} x="${r1(x)}" y="${r1(y)}" width="${r1(w * f)}" height="${r1(h * f)}" viewBox="${sp * w} ${z * h} ${w} ${h}"><image href="bilder/${bild}.webp?v=1" width="${bw}" height="${bh}"/></svg>`;
  function welt(id, x, y) {
    const o = brettOben(y), n = GEMALT[id], schatten = `<ellipse cx="${x}" cy="${y + 64}" rx="78" ry="32" fill="#4A2A14" opacity=".2"/>`;
    return schatten + (n === undefined ? `<image href="bilder/karte-brett.webp?v=1" x="${x - BRETT / 2}" y="${o}" width="${BRETT}" height="${r1(BRETT * .77)}"/>`
      : ausschnitt('karte-welten', 1760, 860, 440, 430, n % 4, Math.floor(n / 4), x - BRETT / 2 - 2.5 * BF, o - 78.5 * BF, BF));
  }
  const waechter = (id, x, y, wach) => id in WAECHTER ? ausschnitt('karte-waechter', 1190, 400, 170, 200, WAECHTER[id], wach ? 1 : 0, x - 92, y + 26, .36, 'wk-waechter' + (wach ? ' wach' : '')) : '';
  // Ferne Orte liegen im Nebel (Lehrkraft 23.12.), statt grau zu sein
  const NEBEL = (x, y) => `<g class="wk-dunst">${[[-34, 4, 58, 26], [32, 10, 60, 27], [0, -22, 60, 26], [0, 14, 78, 26]].map(([dx, dy, rx, ry], i) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="${rx}" ry="${ry}" fill="url(#wk-dunst)" opacity="${[1, 1, .8, 1][i]}"/>`).join('')}</g>`;
  function bauwerkSvg(id, x, y, O) {
    const P = iso(x, y + 20), zeichner = BAUWERK[id];
    const cls = ['wk-bau', O.offen ? '' : 'zu', O.jetzt ? 'jetzt' : '', O.fertig ? 'fertig' : ''].join(' ');
    let s = `<g class="${cls}" data-bau="${id}">` + (O.jetzt ? `<path class="wk-glanz" d="M${x} ${y - 32} L${x + 90} ${y + 26} V${y + 42} L${x} ${y + 102} L${x - 90} ${y + 42} V${y + 26} Z" fill="none" stroke="#FFD36B" stroke-width="9" stroke-linejoin="round"/>` : '') + welt(id, x, y);
    if (!(id in GEMALT)) s += zeichner ? zeichner(P) : '';
    s += waechter(id, x, y, O.fertig);
    if (!O.offen) s += id in GEMALT ? `<g opacity=".6">${NEBEL(x, y + 24)}</g>` : NEBEL(x, y + 24); // gemalte Welten schimmern durch den Nebel
    if (O.fertig && !(id in GEMALT)) s += fahne(iso(x, y + 24), 30, 14, 0, 30, O.gold ? '#F2B33D' : '#DDE2EA');
    return s + '</g>';
  }
  function torSvg(mx, my, offen) {
    const P = iso(mx, my + 22), stein = offen ? '#F2C75C' : '#C9C2B6';
    return `<g class="wk-bau tor${offen ? ' offen' : ''}">` + insel(mx, my + 22, 52, 24, offen ? '#F7E2A0' : '#D8CDB8')
      + quader(P, -22, -4, 9, 9, 34, stein) + (offen ? `<ellipse cx="${P(0, 16, 4)[0]}" cy="${P(0, 16, 4)[1]}" rx="20" ry="18" fill="#FFF3B0" opacity=".8"/>`
        : flaeche([P(-13, 0, 5), P(13, 0, 5), P(13, 32, 5), P(-13, 32, 5)], '#8E6A45'))
      + quader(P, 13, -4, 9, 9, 34, stein) + quader(P, -22, -4, 44, 9, 9, ton(stein, 1.05), 34) + fahne(P, 0, 0, 43, 14, offen ? '#C2553A' : '#9A8A74') + '</g>';
  }

  // ---------- Das Zuhause des Kätzchens (Idee von Johannes, 28.12.) ----------
  // Aus dem Fenster im Zimmer sieht man über die Dächer des Katzendorfs auf Hafen und Arena: Das Haus steht also gleich hinter dem Dorf.
  // Antippen: Das Kätzchen hüpft hin, dann geht es ins Zimmer. Abends und nachts leuchten Fenster und Laterne (style.css).
  const heimName = () => { const k = CA.progress().kaetzchen, n = (k && k.name || '').trim(); return n ? (/[sßxz]$/i.test(n) ? n + '’' : n + 's') + ' Zuhause' : 'Mein Zimmer'; };
  function heimSvg([x, y]) {
    const o = brettOben(y), px = (u, v) => [r1(x - BRETT / 2 + (u - 2.5) * BF), r1(o + (v - 78.5) * BF)], [fx, fy] = px(150, 255), [lx, ly] = px(227, 256); // Fenster und Laterne im Bild
    return `<g class="wk-heim-bau">${welt('heim', x, y)}`
      + `<g class="wk-heim-licht"><circle cx="${fx}" cy="${fy}" r="28" fill="url(#wk-licht)"/><circle cx="${lx}" cy="${ly}" r="17" fill="url(#wk-licht)"/></g></g>`;
  }
  // Schmaler Trampelpfad vom Haus zum Dorf
  const heimWeg = ([x, y], [dx, dy]) => { const d = `M${x + 44} ${y + 18} C${x + 104} ${y + 6} ${dx + 118} ${dy + 92} ${dx + 58} ${dy + 34}`;
    return `<path d="${d}" fill="none" stroke="#7A5A36" stroke-width="17" stroke-linecap="round" transform="translate(0 4)"/><path d="${d}" fill="none" stroke="#C9A46E" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F0DDB4" stroke-width="11" stroke-linecap="round"/>`; };
  function heimgehen() {
    const weiter = () => CA.showZimmer(), k = $('#weltkarte .wk-katze'), h = $('#weltkarte .wk-heim'), ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!k || !h || !k.animate || ruhig || h.dataset.los) { if (!h || !h.dataset.los) weiter(); return; }
    h.dataset.los = 1; const x = parseFloat(h.style.left) + 62 - parseFloat(k.style.left), y = parseFloat(h.style.top) + 62 - parseFloat(k.style.top), n = Math.min(5, Math.max(2, Math.round(Math.hypot(x, y) / 170))), F = [];
    for (let i = 0; i <= n; i++) { F.push({ transform: `translate(${x * i / n}px, ${y * i / n}px)`, offset: i / n }); if (i < n) F.push({ transform: `translate(${x * (i + .5) / n}px, ${y * (i + .5) / n - 46}px)`, offset: (i + .5) / n }); }
    k.style.zIndex = 5; k.animate(F, { duration: 170 * n + 260, easing: 'ease-in-out', fill: 'forwards' }); setTimeout(() => { if (h.isConnected) weiter(); }, 170 * n + 300);
  }

  // ---------- Die Karte ----------
  const ordenZahl = () => { const O = window.ORDEN || []; return [O.filter(o => { const c = CA.KAPITEL.find(k => k.id === o.kap); return c && CA.kapitelGeschafft(c); }).length, O.length]; };
  const torOffen = () => (CA.turniertorOffen ? CA.turniertorOffen() : false);
  // Weg mit Tiefe: eine dunkle Kante unter dem Sandweg (2,5D)
  const weg = (d, offen = true) => `<path d="${d}" fill="none" stroke="#7A5A36" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 6)"${offen ? '' : ' opacity=".35"'}/>`
    + `<path d="${d}" fill="none" stroke="#C9A46E" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"${offen ? '' : ' opacity=".45"'}/><path d="${d}" fill="none" stroke="#F0DDB4" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>`
    + (offen ? `<path d="${d}" fill="none" stroke="#A8542A" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round" opacity=".55"/>` : `<path d="${d}" fill="none" stroke="#B9A57E" stroke-width="4" stroke-dasharray="10 10"/>`);
  // Lehrkraft 27.12. (Fenster im Zimmer): Man steht draußen in der Landschaft. Vom Bild ist nur das Land ohne Pergamentrand
  // zu sehen; links und rechts geht es gespiegelt weiter, damit auch breite Bildschirme gefüllt sind.
  const LAND = { quer: [1560, 1185, 92, 70, 1468, 1092], hoch: [770, 2037, 45, 47, 726, 1971] }; // Bildgröße und Lage des Landes darin
  function land(L) {
    const [bw, bh, x0, y0, x1, y1] = LAND[L.bild], fx = L.w / (x1 - x0), fy = L.h / (y1 - y0);
    return [-1, 0, 1].map(k => `<div class="wk-land" style="left:${k * L.w}px;width:${L.w}px;height:${L.h}px${k ? ';transform:scaleX(-1)' : ''}"><img src="bilder/karte-${L.bild}.webp?v=1" alt="" draggable="false" style="left:${r1(-x0 * fx)}px;top:${r1(-y0 * fy)}px;width:${r1(bw * fx)}px;height:${r1(bh * fy)}px"></div>`).join('');
  }
  // Gemaltes Vorhängeschloss statt 🔒: Beim Aufschließen klappt der Bügel hoch
  const SCHLOSS = '<svg viewBox="0 0 60 70"><g class="buegel"><path d="M17 36V21a13 13 0 0 1 26 0v15" fill="none" stroke="#4A2A14" stroke-width="13" stroke-linecap="round"/><path d="M17 36V21a13 13 0 0 1 26 0v15" fill="none" stroke="#D9DEE6" stroke-width="6.5" stroke-linecap="round"/></g><rect x="7" y="31" width="46" height="35" rx="9" fill="#F2B33D" stroke="#4A2A14" stroke-width="4"/><path d="M12 41q0-6 6-6h24" fill="none" stroke="#FFE7A3" stroke-width="3.500" stroke-linecap="round"/><g fill="#4A2A14"><ellipse cx="30" cy="53" rx="6" ry="5"/><circle cx="21.500" cy="48" r="2.600"/><circle cx="27" cy="44" r="2.800"/><circle cx="33" cy="44" r="2.800"/><circle cx="38.500" cy="48" r="2.600"/></g></svg>';
  function karteHtml(L) {
    const K = CA.KAPITEL, P = id => L.orte[id];
    const pflichtIds = K.filter(c => !c.stern && !['kl', 'k10'].includes(c.id)).map(c => c.id).filter(P);
    const d = kurve(pflichtIds.map(P)), letzte = P(pflichtIds[pflichtIds.length - 1]), ein = P(L.eingang);
    const ziel = ['kl', 'k10'].filter(P).map(P), [mx, my] = L.tor;
    const fertigId = id => { const c = K.find(k => k.id === id); return !!c && CA.kapitelGeschafft(c); };
    const ids = Object.keys(L.zacken), stern = [0, 2, 4, 1, 3, 0].map(i => L.orte[ids[i]]);
    // Zacken als erhöhte Kacheln: Kante (Pfad) unter der Fläche (Polygon); golden, sobald der Orden geholt ist
    const zackenSvg = ids.map(id => { const g = fertigId(id), pt = L.zacken[id];
      return `<path d="M${pt.map(p => p[0] + ' ' + (p[1] + 9)).join(' L')} Z" fill="${g ? '#B8801A' : '#C9B58E'}" stroke="#4A2A14" stroke-width="1.6" stroke-linejoin="round"/>`
        + `<polygon points="${pt.map(p => p.join(',')).join(' ')}" fill="${g ? '#F2B33D' : '#F7EED9'}" stroke="${g ? '#8E6212' : '#B9A57E'}" stroke-width="3" stroke-linejoin="round"/>`; }).join('');
    let s = `${land(L)}<svg class="wk-boden" width="${L.w}" height="${L.h}" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true">
      <text x="${L.meerText[0]}" y="${L.meerText[1]}" font-weight="800" font-size="20" fill="#F6FBF4" stroke="#2B6470" stroke-width="4" paint-order="stroke" text-anchor="middle">Großes Katzenmeer</text>
      ${ziel.length ? weg(kurve([L.tor, ...ziel]), torOffen()) : ''}
      ${letzte && ein ? weg(`M${letzte[0]} ${letzte[1]} L${ein[0]} ${ein[1]}`) : ''}
      <path d="M${stern.map(p => p.join(' ')).join(' L')}" fill="none" stroke="#D8C8A6" stroke-width="6" stroke-linejoin="round"/>${zackenSvg}
      <text x="${L.sternText[0]}" y="${L.sternText[1]}" font-weight="800" font-size="18" fill="#5A3A1C" text-anchor="middle">Stern der fünf Orden</text>
      ${L.heim && P('k1') ? heimWeg(L.heim, P('k1')) : ''}${weg(d)}</svg>`;
    let katze = null; const n = CA.naechsteStation(), [hat, alle] = ordenZahl(), offen = torOffen();
    // Bauwerke von hinten nach vorn (nach y), damit sich nahe Orte richtig überdecken
    const bauten = K.map((ch, ci) => ({ ch, ci, p: P(ch.id) })).filter(b => b.p).sort((a, b) => a.p[1] - b.p[1]);
    let bauSvg = '', torGezeichnet = false, heimDa = !L.heim;
    bauten.forEach(({ ch, ci, p }) => {
      if (!heimDa && p[1] > L.heim[1]) { bauSvg += heimSvg(L.heim); heimDa = true; }
      if (!torGezeichnet && p[1] > my) { bauSvg += torSvg(mx, my, offen); torGezeichnet = true; }
      bauSvg += bauwerkSvg(ch.id, p[0], p[1], ortStand(ci));
    });
    if (!torGezeichnet) bauSvg += torSvg(mx, my, offen);
    s += `<svg class="wk-bauten" width="${L.w}" height="${L.h}" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true"><defs><radialGradient id="wk-licht"><stop offset="0" stop-color="#FFF0B0" stop-opacity=".95"/><stop offset=".4" stop-color="#FFD15A" stop-opacity=".5"/><stop offset="1" stop-color="#FFC03A" stop-opacity="0"/></radialGradient><radialGradient id="wk-dunst"><stop offset="0" stop-color="#FFF9EA" stop-opacity=".8"/><stop offset=".55" stop-color="#FFF9EA" stop-opacity=".5"/><stop offset="1" stop-color="#FFF9EA" stop-opacity="0"/></radialGradient></defs>${bauSvg}</svg>`;
    K.forEach((ch, ci) => {
      const p = P(ch.id); if (!p) return;
      const [x, y] = p, O = ortStand(ci);
      if (katzeBei ? katzeBei === ch.id : n && n.ci === ci) katze = [x, y];
      const cls = ['wk-ort', ch.stern ? 'stern' : '', O.fertig ? 'fertig' : '', O.offen ? '' : 'zu', O.jetzt ? 'jetzt' : '', O.gold ? 'gold' : ''].join(' ');
      s += `<button type="button" class="${cls}" data-ort="${ci}" aria-label="${esc(ch.titel + ': ' + ch.name + ', ' + O.zeile.replace(/^[^A-Za-zÄÖÜäöüß]+/, ''))}" style="left:${x - 70}px;top:${y - 48}px">${O.offen ? '' : `<span class="wk-wappen schloss" aria-hidden="true">${SCHLOSS}</span>`}</button>
        <span class="wk-schild${O.offen ? '' : ' zu'}${O.gold ? ' gold' : ''}" style="left:${x - 90}px;top:${y + 90}px"><b>${esc(kurzName(ch.name))}</b><small class="${O.fertig ? 'ok' : O.jetzt ? 'weiter' : ''}">${O.zeile}</small></span>`;
    });
    if (L.heim) { const [x, y] = L.heim, n1 = heimName(); s += `<button type="button" class="wk-heim" aria-label="${esc(n1)}: zurück ins Zimmer" style="left:${x - 62}px;top:${y - 50}px"></button><span class="wk-heim-schild" style="left:${x - 90}px;top:${y + 90}px"><b>${esc(n1)}</b></span>`; }
    s += `<button type="button" class="wk-tor${offen ? ' offen' : ''}" id="wk-tor" aria-label="Turniertor: ${offen ? 'offen' : 'zu'}, ${hat} von ${alle} Orden" style="left:${mx - 46}px;top:${my - 46}px"><small>${hat}/${alle}</small></button>`;
    const pokal = K.find(c => c.id === 'k10');
    if (!katze && pokal && CA.kapitelGeschafft(pokal)) katze = P('k10');
    if (katze) s += `<span class="wk-katze" aria-hidden="true" style="left:${katze[0] + 36}px;top:${katze[1] + 2}px">${KATZE()}</span>`;
    return s;
  }
  // in den Platzhalter #weltkarte der Landkarte zeichnen (von showHome aufgerufen)
  function zeichne(opts = {}) {
    const el = $('#weltkarte'); if (!el) return;
    if (opts.welt) { zuNoch = opts.welt.nach.slice(); katzeBei = opts.welt.von; } else if (!opts.bleib) { zuNoch = []; katzeBei = ''; }
    const B = el.clientWidth || 1180, H = Math.max(420, (window.innerHeight || 820) - (el.getBoundingClientRect ? Math.max(0, el.getBoundingClientRect().top) : 64) - 8);
    // Quer passt die ganze Karte auf den Bildschirm; hochkant (Handy) füllt sie die Breite und scrollt senkrecht (Lehrkraft 19.12.)
    const L = B / H < 0.85 ? HOCH : QUER, rx = 0, ry = 0, LW = L.w + 2 * rx, LH = L.h + 2 * ry, s = L === HOCH ? Math.min(B / LW, 1.25) : Math.min(B / LW, H / LH, 1.25);
    el.style.height = Math.round(LH * s) + 'px';
    el.innerHTML = `<div class="wk-flaeche${opts.zoom ? ' wk-zoom' : ''}" style="width:${L.w}px;height:${L.h}px;transform:scale(${s});left:${Math.max(0, (B - LW * s) / 2) + rx * s}px;top:${ry * s}px">${karteHtml(L)}</div><div class="wk-hinweis" id="wk-hinweis" aria-live="polite" hidden></div>`;
    if (CA.fenster) el.dataset.zeit = CA.fenster.zeit(); // draußen ist dieselbe Tageszeit wie im Fenster
    el.dataset.lage = L === HOCH ? 'hoch' : 'quer';
    el.querySelectorAll('.wk-ort').forEach(b => b.addEventListener('click', () => ortTippen(+b.dataset.ort, b)));
    const heim = el.querySelector('.wk-heim'); if (heim) heim.addEventListener('click', heimgehen);
    const tor = el.querySelector('#wk-tor'); if (tor) tor.addEventListener('click', () => torTippen(tor));
  }
  // Übergang: Schloss springt auf, die Welt wird farbig, das Kätzchen läuft hin. Ein Tipp überspringt alles.
  let lauf = 0;
  function aufschliessen() {
    const w = CA.weltNeu && CA.weltNeu(), el = $('#weltkarte'); if (!w || !el || !zuNoch.length) return Promise.resolve();
    const nr = ++lauf, ids = zuNoch.slice(), ziel = ids[0], K = CA.KAPITEL, ci = id => K.findIndex(c => c.id === id), F = el.firstElementChild, q = s => el.querySelector(s);
    const ruhig = !Element.prototype.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const kurz = id => K[ci(id)].name;
    let zu = false, uhren = []; const warte = ms => new Promise(r => uhren.push(setTimeout(r, ms))), da = () => !zu && nr === lauf && F.isConnected;
    const fertig = () => {
      if (zu) return; zu = true; uhren.forEach(clearTimeout); document.removeEventListener('click', tipp, true); if (!F.isConnected || nr !== lauf) return;
      CA.weltGezeigt(); zuNoch = []; katzeBei = ziel; zeichne({ bleib: true }); $('#weltkarte').classList.add('wk-ruhig');
      const s = $(`#weltkarte .wk-ort[data-ort="${ci(ziel)}"]`); if (s) { s.classList.add('eben-auf'); mitte(s, false); }
      hinweis(ids.length > 1 ? 'Neue Welten sind offen! Such dir eine aus.' : `${kurz(ziel)} ist jetzt offen! Tippe darauf.`, 5200);
    };
    const tipp = e => { if (e.target.closest && e.target.closest('.overlay, #z-zimmer')) return; e.preventDefault(); e.stopPropagation(); fertig(); };
    const mitte = (e, sanft = true) => { const r = e.getBoundingClientRect(), y = window.scrollY + r.top + r.height / 2 - window.innerHeight / 2; if (document.documentElement.scrollHeight > window.innerHeight + 8) window.scrollTo({ top: Math.max(0, y), behavior: sanft ? 'smooth' : 'auto' }); };
    if (ruhig) { fertig(); return Promise.resolve(); }
    setTimeout(() => { if (!zu) document.addEventListener('click', tipp, true); }, 0);
    return (async () => {
      await warte(650); if (!da()) return;
      const knopf = ids.map(id => q(`.wk-ort[data-ort="${ci(id)}"]`)); mitte(knopf[0]); await warte(650); if (!da()) return;
      for (const b of knopf) b.querySelector('.schloss').classList.add('ruettelt'); klang('ruetteln'); await warte(700); if (!da()) return;
      for (const b of knopf) b.querySelector('.schloss').classList.add('auf'); klang('auf'); await warte(620); if (!da()) return;
      ids.forEach((id, i) => { const g = q(`[data-bau="${id}"]`); g.classList.add('erwacht'); g.classList.remove('zu'); knopf[i].classList.remove('zu'); const sch = knopf[i].nextElementSibling; sch.querySelector('small').textContent = ''; sch.classList.remove('zu'); funken(L0(), id, F); });
      klang('farbe'); await warte(1050); if (!da()) return;
      const k = q('.wk-katze'), a = L0().orte[katzeBei], b = L0().orte[ziel]; if (k && a && b) {
        const x = b[0] - a[0], y = b[1] - a[1], n = Math.max(3, Math.round(Math.hypot(x, y) / 62)), B = [], D = 230 * n + 150, links = x < 0 ? -1 : 1; k.style.zIndex = 5;
        for (let i = 0; i <= n; i++) { const p = i / n; B.push({ transform: `translate(${x * p}px, ${y * p}px) scale(${1.06 * links}, .94)`, offset: p }); if (i < n) { const h = (i + .5) / n; B.push({ transform: `translate(${x * h}px, ${y * h - 26}px) scale(${.97 * links}, 1.05) rotate(${(i % 2 ? 3 : -3) * links}deg)`, offset: h }); } }
        const A = k.animate(B, { duration: D, easing: 'linear', fill: 'forwards' });
        for (let i = 0; i < n * 2; i++) uhren.push(setTimeout(() => { if (!da()) return; const p = (i + .5) / (n * 2), t = document.createElement('i'), s = i % 2 ? 7 : -7, d = Math.hypot(x, y) || 1; t.className = 'wk-tapse'; t.style.cssText = `left:${a[0] + 62 + x * p - y / d * s}px;top:${a[1] + 84 + y * p + x / d * s}px;rotate:${Math.atan2(y, x) * 180 / Math.PI + 90}deg`; t.innerHTML = TAPSE; F.appendChild(t); if (i % 2 === 0) klang('tapp'); }, D * (i + .5) / (n * 2)));
        mitte(knopf[0]); await warte(D + 250); if (!da()) return; A.cancel();
      }
      fertig();
    })();
  }
  const TAPSE = '<svg viewBox="0 0 24 24"><g fill="#8A4A14"><ellipse cx="12" cy="16" rx="5.500" ry="4.500"/><circle cx="4.500" cy="10.500" r="2.200"/><circle cx="9.200" cy="6.500" r="2.400"/><circle cx="14.800" cy="6.500" r="2.400"/><circle cx="19.500" cy="10.500" r="2.200"/></g></svg>';
  const L0 = () => ($('#weltkarte').dataset.lage === 'hoch' ? HOCH : QUER);
  function funken(L, id, F) { const [x, y] = L.orte[id]; for (let i = 0; i < 14; i++) { const f = document.createElement('i'), w = i * 25.7 * Math.PI / 180; f.className = 'wk-funke'; f.style.cssText = `left:${x}px;top:${y + 24}px`; F.appendChild(f); f.animate([{ transform: 'translate(-50%, -50%) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(w) * 92}px), calc(-50% + ${Math.sin(w) * 72}px)) scale(1.1) rotate(120deg)`, opacity: 1, offset: .6 }, { transform: `translate(calc(-50% + ${Math.cos(w) * 118}px), calc(-50% + ${Math.sin(w) * 92}px)) scale(0) rotate(220deg)`, opacity: 0 }], { duration: 850 + i % 4 * 110, easing: 'ease-out', fill: 'forwards' }).onfinish = () => f.remove(); } }
  // Leise Klänge ohne Dateien, über die gemeinsame Tonquelle (js/ton.js)
  function klang(was) {
    if (window.K1Klang && !window.K1Klang.an()) return;
    try {
      const ac = window.TON.kontext(), t0 = ac.currentTime + .02, ton = (f, w, d, laut, art = 'triangle') => { const o = ac.createOscillator(), g = ac.createGain(), t = t0 + w; o.type = art; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(laut, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .03); };
      if (was === 'ruetteln') [0, .14, .28, .42].forEach((w, i) => { ton(i % 2 ? 1150 : 980, w, .06, .05, 'square'); ton(210, w, .05, .08); });
      else if (was === 'auf') { ton(170, 0, .12, .2); ton(1400, 0, .09, .07, 'square'); ton(2100, .06, .25, .05, 'sine'); }
      else if (was === 'farbe') [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, i * .09, .5, .075, 'sine'));
      else ton(300, 0, .05, .045);
    } catch (e) { /* geht auch ohne Ton */ }
  }
  let hinweisUhr = null;
  function hinweis(text, ms = 2800) {
    const h = $('#wk-hinweis'); if (!h) return;
    h.textContent = text; h.hidden = false; clearTimeout(hinweisUhr); hinweisUhr = setTimeout(() => { h.hidden = true; }, ms);
  }
  function ortTippen(ci, b) {
    if (!CA.kapitelOffen(ci)) {
      if (b) { b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln'); }
      return hinweis(`${CA.KAPITEL[ci].name} ist noch zu. ${CA.sperrText ? CA.sperrText(ci) + '!' : ''}`);
    }
    if (CA.karten && CA.karten[ci]) return CA.karten[ci].dorf(); // Lehrkraft 22.12.: Katzendorf und Mäusehafen haben eigene Karten
    kapitel(ci);
  }
  // Das Turniertor: zu → Hinweis mit der Zahl der Orden, offen → ins Turnierlager
  function torTippen(b) {
    const [hat, alle] = ordenZahl(), kl = CA.KAPITEL.findIndex(c => c.id === 'kl');
    if (torOffen() && kl >= 0) return kapitel(kl);
    if (b) { b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln'); }
    hinweis(`Das Turniertor öffnet sich mit allen ${alle} Orden. Du hast ${hat}. Hol dir die Orden in den fünf Sternorten!`);
  }

  // ---------- Kapitelseite: der Lernpfad eines Kapitels ----------
  function kapitel(ci) {
    const ch = CA.KAPITEL[ci], app = $('#app');
    app.classList.remove('station-view', 'kd-view'); app.classList.add('wk-view');
    const O = ortStand(ci), K = ch.stationen;
    const fertig = K.filter(st => CA.starsOf(st.id) > 0).length, summe = I.sterneKapitel(ch);
    app.innerHTML = `<div class="wk-kapitel"><div class="kd-kopf"><button class="btn kd-zurueck" id="wk-zurueck">‹ Landkarte</button><div class="kd-titel">${ch.titel} · ${esc(kurzName(ch.name))}</div><div class="kd-summe">⭐ ${summe} von ${K.length * 3}</div></div>
      <div class="wk-held"><span class="wk-held-symbol" aria-hidden="true">${SYMBOL[ch.id] || '🐾'}</span><div><h1>${esc(ch.name)}</h1><p>${esc(ch.untertitel)} · ${fertig} von ${K.length} Stationen${O.fertig ? ' · ' + O.zeile : ''}</p></div></div>
      ${I.goldText ? I.goldText(ch) : ''}
      ${ch.id === 'k10' && CA.turnierbaum ? CA.turnierbaum() : ''}
      <div class="wk-pfad-rahmen"><div class="wk-pfad" id="wk-pfad"></div><aside class="wk-seite" id="wk-seite"></aside></div>
      <div class="tools wk-werkzeuge"><button class="linkbtn" id="wk-geschichte">📖 Geschichte ansehen</button></div></div>`;
    $('#wk-zurueck').addEventListener('click', () => CA.showHome());
    $('#wk-geschichte').addEventListener('click', async () => { await I.showScene(ch.id, 'start'); if (CA.kapitelGeschafft(ch)) { await I.showScene(ch.id, 'vorPruefung'); await I.showScene(ch.id, 'ende'); } });
    pfad(ci);
    window.scrollTo(0, 0);
  }
  function pfad(ci) {
    const ch = CA.KAPITEL[ci], K = ch.stationen, el = $('#wk-pfad'), seite = $('#wk-seite');
    const chOffen = CA.kapitelOffen(ci);
    const haupt = [], bonus = [];
    let naechste = -1;
    K.forEach((st, i) => {
      const n = CA.starsOf(st.id), offen = chOffen && I.unlocked(ch, i), frei = I.uebersprungen(ch, i);
      if (naechste < 0 && offen && !n && !st.bonus && !frei) naechste = i;
      (st.bonus ? bonus : haupt).push({ st, i, n, offen, frei });
    });
    const B = el.clientWidth || (el.parentNode && el.parentNode.clientWidth - 32) || 860, sp = B >= 820 ? 5 : B >= 560 ? 4 : 3, colW = B / sp, rowH = 150;
    const pts = haupt.map((_, j) => { const r = Math.floor(j / sp), c = j % sp, cc = r % 2 ? sp - 1 - c : c; return [Math.round(colW * (cc + 0.5)), 52 + r * rowH]; });
    const h = pts.length ? pts[pts.length - 1][1] + 110 : 120;
    const d = pts.length ? 'M' + pts.map(p => p.join(' ')).join(' L') : '';
    let s = `<svg class="wk-pfad-weg" width="${B}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="#C9A46E" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#F0DDB4" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    let nr = 0;
    haupt.forEach((H, j) => {
      const [x, y] = pts[j]; nr++;
      const cls = ['wk-stein', H.n ? 'fertig' : '', H.offen ? '' : 'zu', H.i === naechste ? 'jetzt' : '', H.st.boss ? 'boss' : ''].join(' ');
      const inhalt = H.offen ? (H.st.boss ? '★' : nr) : '🔒';
      s += `<button type="button" class="${cls}" data-i="${H.i}" aria-label="${esc(nr + '. ' + H.st.titel)}${H.offen ? '' : ' (noch zu)'}" style="left:${x - 32}px;top:${y - 32}px">${inhalt}</button>
        <span class="wk-stein-name" style="left:${x - colW / 2 + 4}px;top:${y + 38}px;width:${colW - 8}px">${esc(H.st.titel)}${H.frei && !H.n ? '<small>freiwillig</small>' : ''}${H.n ? `<i>${'★'.repeat(H.n)}</i>` : ''}</span>`;
    });
    el.style.height = h + 'px'; el.innerHTML = s;
    const mitFreizeitspiel = bonus.some(h => h.st.ohneGold);
    seite.innerHTML = bonus.length ? `<b class="wk-seite-titel">Extra-Stationen · freiwillig${mitFreizeitspiel ? '' : ', für Gold'}</b>` + bonus.map(H => `<button type="button" class="wk-bonus${H.n ? ' fertig' : ''}${H.offen ? '' : ' zu'}" data-i="${H.i}">+ ${esc(H.st.titel)}${H.st.ohneGold ? ' · Freies Spiel' : mitFreizeitspiel ? ' · für Gold' : ''}${H.n ? ` <i>${'★'.repeat(H.n)}</i>` : H.offen ? '' : ' 🔒'}</button>`).join('') : '';
    seite.hidden = !bonus.length;
    document.querySelectorAll('.wk-kapitel [data-i]').forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('zu')) { b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln'); return; }
      CA.openStation(ci, +b.dataset.i);
    }));
  }
  let uhr = null;
  window.addEventListener('resize', () => { clearTimeout(uhr); uhr = setTimeout(() => { if (!$('#weltkarte')) return; if (zuNoch.length && CA.weltNeu && CA.weltNeu()) { zeichne({ bleib: true }); if (!document.querySelector('.vorspann, .vorspann-titel')) aufschliessen(); } else zeichne({ bleib: true }); }, 150); });

  // Kleine Ausgabe derselben Karte für die Wand im Zimmer: geschaffte Orte farbig, der nächste mit roter Nadel
  function miniatur() {
    const L = QUER, r = L.rand, K = CA.KAPITEL, vb = `viewBox="${-r} ${-r} ${L.w + 2 * r} ${L.h + 2 * r}"`;
    const t = document.createElement('div'); t.innerHTML = karteHtml(L);
    t.querySelectorAll('text, .wk-dunst').forEach(x => x.remove());
    t.querySelectorAll('[data-bau]').forEach(g => { const [x, y] = L.orte[g.dataset.bau]; g.setAttribute('transform', `translate(${x} ${y + 24}) scale(1.35) translate(${-x} ${-y - 24})`); });
    const n = CA.naechsteStation(), p = n && L.orte[K[n.ci].id];
    const nadel = p ? `<g class="mini-nadel"><path d="M${p[0]} ${p[1] + 20} V${p[1] - 50}" stroke="#4A2A14" stroke-width="7" stroke-linecap="round"/><circle cx="${p[0]}" cy="${p[1] - 62}" r="27" fill="#D8332B" stroke="#4A2A14" stroke-width="6"/><circle cx="${p[0] - 9}" cy="${p[1] - 71}" r="7" fill="#fff" opacity=".7"/></g>` : '';
    return `<img src="bilder/karte-quer.webp?v=1" alt="" draggable="false"><svg ${vb} aria-hidden="true">${t.querySelector('.wk-boden').innerHTML}${t.querySelector('.wk-bauten').innerHTML}${nadel}</svg>`;
  }
  function wandkarte() { const el = $('#z-karte-bild'); if (el) el.innerHTML = miniatur(); }

  CA.weltkarte = { aufschliessen, wandkarte, zeichne, kapitel, ortTippen, torTippen, SYMBOL, QUER, HOCH };
  wandkarte(); // das Zimmer kann schon stehen, bevor diese Datei geladen ist
})();

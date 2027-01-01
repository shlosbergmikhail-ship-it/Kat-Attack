// Landkarte über den ganzen Bildschirm (Lehrkraft 18.12.2026, Skizze + Sprachnachricht + Prototyp „Weltkarte“):
// Im Zimmer auf die Landkarte an der Wand tippen → die Karte geht über den ganzen Bildschirm auf. Man sieht, wo welches
// Kapitel liegt: links das Katzendorf, oben am Meer der Mäusehafen, rechts die Katzenarena, dann weiter in Schleifen bis
// zum Großen Katzenturnier. Tipp auf einen Ort → direkt der Lernpfad dieses Kapitels (Katzendorf: die Dorfkarte).
// Die Kapitelseite zeigt die Pflichtstationen als Steine auf einem Weg, die freiwilligen am Seitenweg.
// Seit 19.12. (Stern der fünf Orden): Pflichtweg, Stern mit Turniertor, dahinter Turnierlager und Turnier.
// Seit 31.12.2026 (Aufbau Mike, Bilder Johannes): Katzmattdu in zwei Szenen. Die Hafenstadt trägt den Pflichtweg bis zum Fischmarkt, dann lichtet sich
// draußen der Nebel und Flosses Boot fährt zur Sterninsel mit den fünf Sternorten, dem Turnierlager und dem Turnier. Orte zum Antippen haben Katzenohren.
// Es gibt nur einen Mattturm für zwei Besuche (k5 oben, k5b unten am Bootshaus). Freischaltung, Sterne und Orden kommen unverändert aus der App.
// Bilder: tools/weltkarte/katzmattdu.py
(function () {
  const CA = window.CatAttack;
  if (!CA || !CA.intern) return;
  const I = CA.intern, $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const SYMBOL = CA.ORT_SYMBOL || {};
  const kurzName = n => (n === 'Das Große Katzenturnier' ? 'Großes Katzenturnier' : n.replace(/^(Das|Der|Die) /, ''));

  // ---------- Die zwei Szenen ----------
  // Fläche 1672 × 941. Alle Orte sind in Bildpunkten der Vorlagen (1600 × 900) gemessen: Mitte, Trefferbreite, Schild (Mitte, Oberkante), Kätzchen (Pfoten)
  const L = { w: 1672, h: 941 }, r1 = v => Math.round(v * 10) / 10, px = (x, y) => [r1(x * L.w / 1600), r1(y * L.h / 900)];
  const PLATZ = {
    heim: [290, 690, 200, 300, 806, 395, 778], k1: [760, 610, 230, 775, 726, 672, 744], k2: [195, 482, 150, 140, 574, 226, 480], k3: [1370, 235, 250, 1372, 364, 1284, 374], k4: [800, 180, 230, 826, 328, 748, 340],
    k5: [125, 140, 160, 128, 244, 226, 270], k5b: [150, 335, 130, 150, 376, 240, 392], k5c: [1200, 600, 230, 1196, 742, 1048, 742], k6: [335, 440, 140, 352, 508, 262, 516], tor: [580, 528, 84],
    k7: [282, 650, 200, 282, 762, 430, 748], k5t: [285, 370, 190, 285, 480, 404, 508], k5d: [565, 190, 220, 565, 298, 462, 330], k8: [853, 350, 190, 853, 462, 752, 484], k9: [832, 640, 190, 832, 740, 690, 716], kl: [1218, 365, 145, 1178, 400, 1126, 396], k10: [1375, 300, 190, 1396, 458, 1522, 398]
  };
  const STERN = ['k5d', 'k8', 'k9', 'k7', 'k5t'], OSTEN = [...STERN, 'kl', 'k10', 'tor']; // Stern im Uhrzeigersinn, oben beginnend; OSTEN = alles auf der Sterninsel
  const ORTE = Object.fromEntries(Object.entries(PLATZ).map(([id, p]) => [id, px(p[0], p[1])]));
  const KASTEN = Object.fromEntries(Object.entries(PLATZ).map(([id, p]) => [id, [...px(p[0], p[1]), r1(p[2] * L.w / 1600)]]));
  const schildOrt = id => px(PLATZ[id][3], PLATZ[id][4]), pfoten = id => px(PLATZ[id][5], PLATZ[id][6]);
  const POKAL = px(1548, 50), TURNIER = ['kl', 'k10', 'ufer'], seite = id => (OSTEN.includes(id) || id === 'landung' || id === 'ufer' ? 'osten' : 'stadt');
  // Flosses Boot (Johannes 1.1.) bringt das Kätzchen von Insel zu Insel. Je Insel: Anleger (Knoten im Straßennetz) und Platz des Bootes (Mitte, Wasserlinie, Breite)
  const inselVon = id => (TURNIER.includes(id) ? 'turnier' : seite(id) === 'osten' ? 'stern' : 'stadt'), ANLEGER = { stadt: 'steg', stern: 'landung', turnier: 'ufer' }, BOOT = { stadt: [58, 500, 92], stern: [655, 838, 104], turnier: [1268, 532, 104] };
  // Übergang (Johannes 30.12.): zuNoch = Welten, die gleich vor den Augen des Kindes aufgehen, katzeBei = wo das Kätzchen so lange steht
  let zuNoch = [], katzeBei = '';
  let szene = null, gelichtet = false; // szene = vom Kind gewählt, sonst dort, wo es weitergeht; gelichtet = der Nebel ist im Übergang schon abgezogen
  function ortStand(ci) {
    const ch = CA.KAPITEL[ci], n = CA.naechsteStation();
    const fertig = CA.kapitelGeschafft(ch), offen = CA.kapitelOffen(ci) && !zuNoch.includes(ch.id), jetzt = offen && (katzeBei ? katzeBei === ch.id : !!n && n.ci === ci);
    const orden = (window.ORDEN || []).some(o => o.kap === ch.id), pokal = ch.id === 'k10';
    return { fertig, offen, jetzt, gold: I.kapitelGold(ch), zeile: fertig ? (pokal ? '🏆 Pokal' : orden ? '✓ Orden' : '✓ geschafft') : jetzt ? 'Hier geht’s weiter' : offen ? 'offen' : '🔒' };
  }
  // Lehrkraft 23.12.: das gewählte Kätzchen steht gezeichnet auf der Karte
  const KATZE = () => { const k = CA.progress().kaetzchen, v = (window.KAETZCHEN || []).find(x => k && x.id === k.variante) || { id: 'rot' }; return `<img src="bilder/kaetzchen-${v.id}.png?v=2" alt="" draggable="false">`; };

  const geschafft = id => { const c = CA.KAPITEL.find(k => k.id === id); return !!c && CA.kapitelGeschafft(c); };
  const kapNr = id => CA.KAPITEL.findIndex(c => c.id === id);
  // Die Sterninsel bleibt im Nebel, bis der Fischmarkt geschafft ist. Alte Spielstände mit Sternen dort sehen sie gleich.
  let nebelProbe = false; // nur wenn im Testmodus alles offen ist: Nebel von Hand lichten
  const nebel = () => !nebelProbe && !gelichtet && (zuNoch.some(id => STERN.includes(id)) || (!geschafft('k6') && !CA.KAPITEL.some(c => OSTEN.includes(c.id) && c.stationen.some(s => CA.starsOf(s.id) > 0))));
  // Ein Turm, zwei Besuche: ab dem Schachcafé geht es unten weiter
  const turmId = () => (geschafft('k5c') || geschafft('k5b') || katzeBei === 'k5b' ? 'k5b' : 'k5');
  // Wo es weitergeht: beim nächsten Ort. Geht es nicht weiter (alles geschafft oder „Fortsetzung folgt“), beim letzten geschafften
  const hier = () => { const n = CA.naechsteStation(), fertig = CA.KAPITEL.filter(c => ORTE[c.id] && CA.kapitelGeschafft(c)); return katzeBei || (n ? CA.KAPITEL[n.ci].id : fertig.length ? fertig[fertig.length - 1].id : 'k1'); };
  // Wo das Kätzchen steht (Johannes 1.1.): vor der Welt, in der das Kind zuletzt war, sonst dort, wo es weitergeht. Leuchten, Pfotenspur und Pfote zeigen immer auf hier().
  const standort = () => { const id = CA.progress().katzeAn, ci = kapNr(id); return (id === 'steg' || id === 'landung' || (ORTE[id] && ci >= 0 && CA.kapitelOffen(ci))) && !(seite(id) === 'osten' && nebel()) && !(katzeBei && seite(id) !== seite(katzeBei)) ? id : hier(); };
  const heimName = () => { const k = CA.progress().kaetzchen, n = (k && k.name || '').trim(); return n ? (/[sßxz]$/i.test(n) ? n + '’' : n + 's') + ' Zuhause' : 'Mein Zimmer'; };
  const ordenZahl = () => { const O = window.ORDEN || []; return [O.filter(o => geschafft(o.kap)).length, O.length]; };
  const torOffen = () => (CA.turniertorOffen ? CA.turniertorOffen() : false);

  // ---------- Wege ----------
  // Punkte auf den gemalten Straßen (Bildpunkte der Vorlage), dazwischen eine weiche Kurve. Ein Weg führt vom Ort davor zum genannten Ort.
  const PLATZWEG = [[620, 712], [480, 610], [345, 540]], HOCH = [[975, 560], [1060, 482], [1180, 432], [1262, 396]], TURMWEG = [[262, 455], [262, 395], [290, 335], [235, 285]];
  const STRASSE = {
    k1: [[430, 752], [560, 728]], k2: [...PLATZWEG, [285, 508]], k3: [[290, 512], [345, 540], [480, 610], [620, 712], [780, 752], [895, 735], [935, 625], ...HOCH], k4: [[1262, 396], [1180, 432], [1060, 478], [950, 442], [862, 392]],
    k5: [[862, 392], [960, 448], [1010, 500], [950, 590], [900, 735], [760, 752], ...PLATZWEG, ...TURMWEG], k5c: [...TURMWEG.slice().reverse(), ...PLATZWEG.slice().reverse(), [780, 752], [930, 758]], k5b: [[930, 758], [780, 752], ...PLATZWEG, [262, 455]], k6: [[258, 440]],
    kl: [[628, 535], [800, 505], [1010, 560]], k10: [[1210, 432], [1400, 452]]
  };
  const DAVOR = { k1: 'heim', k2: 'k1', k3: 'k2', k4: 'k3', k5: 'k4', k5c: 'k5', k5b: 'k5c', k6: 'k5b', kl: 'tor', k10: 'kl' };
  function kurve(P, schritt = 46) { // Catmull-Rom, gleichmäßig abgetastet
    const E = [P[0], ...P, P[P.length - 1]], F = [];
    for (let i = 1; i < E.length - 2; i++) for (let k = 0; k < 24; k++) { const t = k / 24, w = j => .5 * (2 * E[i][j] + (E[i + 1][j] - E[i - 1][j]) * t + (2 * E[i - 1][j] - 5 * E[i][j] + 4 * E[i + 1][j] - E[i + 2][j]) * t * t + (3 * E[i][j] - E[i - 1][j] - 3 * E[i + 1][j] + E[i + 2][j]) * t * t * t); F.push([w(0), w(1)]); }
    F.push(P[P.length - 1]); const aus = [F[0]]; let rest = 0;
    for (let i = 1; i < F.length; i++) { rest += Math.hypot(F[i][0] - F[i - 1][0], F[i][1] - F[i - 1][1]); if (rest >= schritt) { aus.push(F[i]); rest = 0; } }
    if (rest > 0) aus.push(F[F.length - 1]); return aus;
  }
  // Straßennetz (Johannes 1.1.): Von jedem Ort findet das Kätzchen den kürzesten Weg zu jedem anderen. Knoten in Bildpunkten der Vorlage, Orte = ihre Pfoten.
  const KNOTEN = {
    a1: [430, 752], a2: [560, 728], p1: [620, 712], p2: [480, 610], p3: [345, 540], p4: [285, 508], t1: [262, 455], t2: [262, 395], t3: [290, 335], t4: [235, 285], steg: [165, 468],
    b1: [780, 752], b2: [900, 735], b3: [940, 625], b4: [985, 555], h2: [1060, 481], h3: [1180, 432], h4: [1262, 396], s1: [950, 443], s2: [862, 392], c1: [930, 758],
    landung: [575, 790], ufer: [1300, 462], o4: [1210, 432], o5: [1400, 452]
  };
  const NETZWEGE = ['heim a1 a2 k1 p1 p2 p3 p4 k2', 'a2 p1', 'k2 steg', 'p4 t1 t2 t3 t4 k5', 't1 k5b t2', 'k6 p4', 'k6 p3', 'p1 b1 c1 k5c', 'k1 b1 b2 b3 b4 h2 h3 h4 k3', 'b2 c1', 'h2 s1 s2 k4', 'kl o4 o5 k10', 'kl ufer o5', ...STERN.map(id => 'landung ' + id), ...STERN.flatMap((id, i) => STERN.slice(i + 1).map(z => id + ' ' + z))];
  const KANTEN = {}, punkt = id => (KNOTEN[id] ? px(...KNOTEN[id]) : pfoten(id));
  NETZWEGE.forEach(z => z.split(' ').forEach((b, i, A) => { if (!i) return; const a = A[i - 1]; (KANTEN[a] = KANTEN[a] || new Set()).add(b); (KANTEN[b] = KANTEN[b] || new Set()).add(a); }));
  function route(von, nach) { // kürzester Weg (Dijkstra) als Liste von Knoten
    const weit = { [von]: 0 }, davor = {}, offen = new Set([von]), L2 = (a, b) => { const [p, q] = [punkt(a), punkt(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1]); };
    while (offen.size) {
      const k = [...offen].reduce((a, b) => (weit[b] < weit[a] ? b : a)); offen.delete(k); if (k === nach) break;
      (KANTEN[k] || []).forEach(b => { const w = weit[k] + L2(k, b); if (!(b in weit) || w < weit[b]) { weit[b] = w; davor[b] = k; offen.add(b); } });
    }
    const W = [nach]; while (davor[W[0]]) W.unshift(davor[W[0]]); return W[0] === von ? W : [von, nach];
  }
  // Weg des Kätzchens als Punktfolge. Von einer anderen Insel kommt es mit Flosses Boot und läuft ab dem Anleger.
  function lauflinie(von, nach) {
    const P = route(inselVon(von) === inselVon(nach) ? von : ANLEGER[inselVon(nach)], nach).map(punkt), lang = P.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);
    return kurve(P, Math.max(46, lang / 16)); // weite Wege mit größeren Sprüngen
  }

  // ---------- Was nach einem Kapitel auf der Insel bleibt (Zeichnungen aus der Kartenprobe von Mike) ----------
  const reihe = n => Array.from({ length: n }, (_, i) => i), P2 = (x, y) => px(x, y).join(' ');
  const licht = (x, y, r) => { const [a, b] = px(x, y); return `<circle cx="${a}" cy="${b}" r="${r}" fill="url(#wk-sonne)" class="wk-schein"/><circle cx="${a}" cy="${b}" r="${r1(r * .135)}" fill="#FFFADA"/>`; };
  const funkel = (x, y, r, t) => `<g transform="translate(${P2(x, y)}) scale(${r / 10})"><path class="wk-schein" style="animation-delay:-${t}s" d="M0 -13L2 -3L10 0L2 3L0 13L-2 3L-10 0L-2 -3Z" fill="#FFFFDA" stroke="#FDAD19" stroke-width="1.5"/></g>`;
  const rauch = (x, y, k) => `<g transform="translate(${P2(x, y)}) scale(${k})">${reihe(5).map(i => `<g class="wk-rauch" style="animation-delay:-${i * 1.35}s"><path d="M-12 0Q-16 -9 -6 -10Q-3 -18 6 -12Q17 -13 14 -4Q20 5 9 6Q-4 12 -12 0" fill="#FFF5DF" stroke="#D7C6BB" stroke-width="1.4"/></g>`).join('')}</g>`;
  const vieleck = (p, rest) => `<polygon points="${p.map(q => px(...q).join()).join(' ')}" ${rest}/>`;
  const gast = (wer, x, y, h) => { const [a, b] = px(x, y); return `<image class="wk-fan" style="animation-delay:-${r1(x % 5)}s" href="bilder/kz-${wer}.webp" x="${r1(a - h / 2)}" y="${r1(b - h)}" width="${h}" height="${h}" preserveAspectRatio="xMidYMax meet"/>`; };
  // Zuschauer auf den Rängen: dieselben gemalten Katzen wie auf der Tribüne im Kapitel (Pfoten in Bildpunkten der Vorlage)
  const TRIBUENE = [['creme', 1300, 196], ['weiss', 1345, 184], ['sw', 1396, 184], ['rot', 1442, 196], ['plauder', 1268, 228], ['grau', 1472, 228], ['rot', 1322, 222], ['creme', 1420, 222]];
  const fahne = (x, y) => `<g transform="translate(${P2(x, y)})" stroke="#4A2A14" stroke-linejoin="round"><path d="M0 4V-50" stroke-width="4" stroke-linecap="round"/><path d="M1 -49L38 -38L1 -26Z" fill="#C9361F" stroke-width="2"/><path d="M1 -37L38 -38L1 -26Z" fill="#A12A1B" stroke="none"/></g>`;
  const auge = x => { const [a, b] = px(x, 82); return `<ellipse class="wk-auge" cx="${a}" cy="${b}" rx="2.600" ry="7.500" fill="#3A2110"/>`; };
  const SPUR = {
    k1: () => rauch(682, 488, .6),
    k3: () => fahne(1262, 128) + fahne(1484, 128) + TRIBUENE.map(([wer, x, y], i) => { const [a, b] = px(x, y); return `<image class="wk-fan" style="animation-delay:-${r1(i * 1.7 % 5)}s" href="bilder/rang-${wer}.webp?v=2" x="${r1(a - 13)}" y="${r1(b - 40)}" width="26" height="43"/>`; }).join(''),
    k4: () => vieleck([[801, 274], [801, 232], [806, 221], [814, 216], [829, 216], [837, 221], [842, 232], [842, 274]], 'fill="url(#wk-saal)" stroke="#3A2110" stroke-width="2"') + vieleck([[811, 273], [817, 254], [826, 254], [832, 273]], 'fill="#7A3FA0"')
      + vieleck([[801, 274], [801, 232], [805, 222], [810, 227], [810, 279]], 'fill="#6D3F1E" stroke="#3A2110" stroke-width="1.6"') + vieleck([[842, 274], [842, 232], [838, 222], [833, 227], [833, 279]], 'fill="#59311A" stroke="#3A2110" stroke-width="1.6"')
      + licht(765, 180, 14) + licht(818, 174, 14) + licht(872, 180, 14) + funkel(836, 48, 12, 1), // Tor auf, Licht in den Fenstern, Glanz auf der Krone
    k5: () => `<g transform="translate(${P2(123, 82)})"><g class="wk-strahl">${[40, 28, 16].map(b => `<path d="M0 0L-330 ${-b}Q-346 0 -330 ${b}Z" fill="url(#wk-strahl)" opacity=".4"/>`).join('')}</g></g>${licht(123, 82, 52).split('<circle').slice(0, 2).join('<circle')}${auge(112)}${auge(134)}`,
    k5c: () => gast('grau-lacht', 1086, 716, 60) + gast('weiss-winkt', 1268, 722, 60),
    k6: () => funkel(392, 418, 9, 1) + funkel(322, 452, 8, 2),
    k5t: () => reihe(5).map(j => licht(300 + j * 14, 372 + j * 17, 13)).join('') + funkel(262, 222, 11, 1),
    k5d: () => licht(565, 152, 14) + licht(462, 202, 11) + licht(662, 202, 11) + funkel(565, 62, 13, 1),
    k8: () => funkel(1018, 214, 14, 0) + funkel(980, 170, 8, 2) + funkel(1046, 160, 11, 1),
    k7: () => reihe(7).map(j => licht(190 + j * 31, 640 + 22 * Math.sin((j + .5) * Math.PI / 7), 12)).join(''),
    k9: () => reihe(12).map(j => `<g style="animation-delay:-${r1(j * .57)}s" class="wk-gluehwurm">${licht(828 + Math.sin(j * 13) * 120, 650 + Math.cos(j * 16) * 46, 10)}</g>`).join(''),
    kl: () => licht(1222, 392, 26) + funkel(1224, 306, 10, 1),
    k10: () => licht(1378, 232, 46) + funkel(1340, 214, 15, 0) + funkel(1420, 200, 11, 1)
  };
  // ---------- Leben auf der Karte (Mikes Kritik 31.12.): Kleinigkeiten am Hafen, Laternen, Fensterlichter, seltene Besuche ----------
  const lat = (x, y) => { const [a, b] = px(x, y); return `<image href="bilder/katzmattdu-laterne.webp?v=1" x="${r1(a - LAT[0] / 2)}" y="${r1(b - LAT[1] + 3)}" width="${LAT[0]}" height="${LAT[1]}"/>`; };
  const LAT = [25.5, 78]; // gemalte Katzenlaterne (Johannes 1.1.): Breite und Höhe auf der Karte
  const LATERNEN = [[462, 560], [905, 716], [905, 462], [1300, 424], [890, 806], [214, 262]];
  const blumen = (x, y, w, dy = 0) => { const [a, b] = px(x, y); return `<g transform="translate(${a} ${b}) skewY(${dy})"><rect x="${-w / 2}" width="${w}" height="7" rx="2" fill="#8A4F22" stroke="#4A2A14" stroke-width="1.500"/>${reihe(Math.round(w / 6)).map(i => `<circle cx="${r1(-w / 2 + 4 + i * 6)}" cy="${i % 2 ? -2 : -4}" r="3.400" fill="${['#E8503A', '#FFD25A', '#F4F0E0', '#C95BA0'][i % 4]}" stroke="#4F6B22" stroke-width="1"/>`).join('')}</g>`; };
  const kiste = (x, y, g) => { const [a, b] = px(x, y); return `<g transform="translate(${a} ${b}) scale(${g})" stroke="#3A2110" stroke-width="2" stroke-linejoin="round"><path d="M0 0L-16 -8V-24L0 -16Z" fill="#B87333"/><path d="M0 0L16 -8V-24L0 -16Z" fill="#8F5424"/><path d="M0 -16L-16 -24L0 -32L16 -24Z" fill="#D49A55"/><path d="M-16 -16L0 -8L16 -16" fill="none" stroke-width="1.500"/></g>`; };
  const tau = (x, y) => { const [a, b] = px(x, y); return `<g transform="translate(${a} ${b})" fill="none">${[[0, 13], [-3, 12], [-6, 10]].map(([d, w]) => `<ellipse cy="${d}" rx="${w}" ry="${w * .46}" stroke="#4A2A14" stroke-width="5"/><ellipse cy="${d}" rx="${w}" ry="${w * .46}" stroke="#E3C489" stroke-width="2.800"/>`).join('')}</g>`; };
  // Fischernetz zwischen zwei Pfählen, mit Korken
  const NETZ = (() => { const [a, b] = px(112, 440), [c, d] = px(187, 474), n = 8, oben = i => [a + (c - a) * i / n, b + (d - b) * i / n + Math.sin(i / n * Math.PI) * 9], unten = i => { const [x, y] = oben(i); return [x, y + 15 + Math.sin(i / n * Math.PI) * 17]; }, zug = f => 'M' + reihe(n + 1).map(i => f(i).map(r1).join(' ')).join('L'), mitte = t => i => { const o = oben(i), u = unten(i); return [o[0], o[1] + (u[1] - o[1]) * t]; };
    const schraeg = reihe(n).map(i => `M${oben(i).map(r1).join(' ')}L${unten(i + 1).map(r1).join(' ')}M${unten(i).map(r1).join(' ')}L${oben(i + 1).map(r1).join(' ')}`).join('');
    return `<path d="${schraeg}${zug(mitte(.5))}" fill="none" stroke="#EAD9A6" stroke-width="1.500"/><path d="${zug(oben)}${zug(unten)}" fill="none" stroke="#C49A5A" stroke-width="2.600"/>${[1, 3, 5, 7].map(i => { const [x, y] = unten(i); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="3.600" fill="#E2622F" stroke="#4A2A14" stroke-width="1.300"/>`; }).join('')}`; })();
  const DEKO = () => kiste(172, 424, .9) + kiste(192, 432, .75) + tau(150, 436) + tau(228, 486) + NETZ + LATERNEN.map(([x, y]) => lat(x, y)).join('') + blumen(396, 157, 26, -12) + blumen(471, 400, 20, 22) + blumen(369, 751, 28, -10) + blumen(1126, 441, 20, -14) + blumen(630, 662, 32, 20);
  // Fenster (Mitte, Breite, Höhe, Neigung in Grad): abends gehen sie nach und nach an, nachts leuchten sie
  const FENSTER = [[396, 137, 20, 26, -12], [472, 378, 15, 26, 22], [600, 420, 12, 16, -8], [313, 149, 7, 13, 18], [631, 626, 22, 30, 20], [897, 621, 28, 34, -14], [895, 559, 14, 20, -14], [818, 525, 26, 15, -14], [732, 562, 7, 18, -14], [779, 670, 10, 10, -8], [1039, 261, 11, 18, 14], [1090, 435, 10, 18, -14], [1127, 424, 15, 17, -14], [1127, 392, 10, 20, -14], [1039, 391, 8, 14, 14], [220, 727, 17, 32, 20], [369, 734, 22, 28, -12], [1187, 168, 9, 12, -12], [1118, 640, 30, 34, 10], [1206, 655, 28, 30, 4], [1275, 648, 24, 34, -12]];
  const LICHTER = () => FENSTER.map(([x, y, w, h, g], i) => { const [a, b] = px(x, y); return `<g class="wk-licht-an" style="--i:${i * 7 % FENSTER.length}"><circle cx="${a}" cy="${b}" r="${r1(w + 14)}" fill="url(#wk-sonne)" opacity=".5"/><rect x="${r1(-w / 2)}" y="${r1(-h / 2)}" width="${w}" height="${h}" rx="2" transform="translate(${a} ${b}) skewY(${g})" fill="#FFCB52" fill-opacity=".72"/></g>`; }).join('')
    + LATERNEN.map(([x, y], i) => { const [a, b] = px(x, y); return `<g class="wk-licht-an" style="--i:${i * 3}"><ellipse cx="${a}" cy="${b}" rx="74" ry="34" fill="url(#wk-sonne)" opacity=".42"/><circle cx="${a}" cy="${b - 52}" r="34" fill="url(#wk-sonne)" opacity=".6"/><circle cx="${a}" cy="${b - 52}" r="5" fill="#FFFADA"/></g>`; }).join('');
  const LICHTER_STERN = () => [[1206, 382, 34], [1378, 312, 40], [565, 268, 34], [853, 420, 30], [283, 700, 40], [290, 330, 30]].map(([x, y, r], i) => { const [a, b] = px(x, y); return `<circle class="wk-licht-an" style="--i:${i * 3}" cx="${a}" cy="${b}" r="${r}" fill="url(#wk-sonne)" opacity=".8"/>`; }).join('');
  const welle = (x, y, w, i) => { const [a, b] = px(x, y); return `<path class="wk-welle" style="animation-delay:-${r1(i * 1.9 % 9)}s" d="M${r1(a - w)} ${b}q${w / 2} -8 ${w} 0t${w} 0" fill="none" stroke="#C9F2EA" stroke-width="3" stroke-linecap="round"/>`; };
  // Wer selten vorbeischaut: Katze am Fenster (schaut hinter dem Rahmen hervor)
  const guckt = (n, wer, x, y, w, h, warte) => { const [a, b] = px(x, y); return `<clipPath id="wk-f${n}"><rect x="${r1(a - w / 2)}" y="${r1(b - h / 2)}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#wk-f${n})"><image class="wk-guckt" style="animation-delay:${warte}s" href="bilder/rang-${wer}.webp?v=2" x="${r1(a - 14)}" y="${r1(b - h / 2 + 3)}" width="28" height="46"/></g>`; };
  const moewe = '<svg class="wk-moewe" viewBox="-40 -24 80 48" aria-hidden="true"><g stroke="#3A2110" stroke-width="2" stroke-linejoin="round"><path class="wk-fluegel" d="M-2 0Q-14 -18 -36 -10Q-18 -8 -6 5Z" fill="#fff"/><path class="wk-fluegel" d="M2 0Q14 -18 36 -10Q18 -8 6 5Z" fill="#E4EDF0"/><path d="M-9 3Q0 -7 12 0L17 2L11 5Q2 11 -14 7Z" fill="#fff"/><path d="M16 1L23 3L16 5Z" fill="#F2A02C" stroke-width="1.400"/></g><circle cx="12" cy="1" r="1.300" fill="#3A2110"/></svg>';
  // Nebelwald: Aus dem Versteck schauen zwei Augen, davor zieht der Nebel
  const WALD = (() => { const [x, y] = px(836, 662), schwade = (a, b, w, i) => { const [u, v] = px(a, b); return `<path class="wk-schwade" style="animation-delay:-${i * 4}s" d="M${r1(u - w)} ${v}q6 -12 ${r1(w * .4)} -11q${r1(w * .3)} -14 ${r1(w * .7)} -3q${r1(w * .5)} -7 ${r1(w * .9)} 14q-6 8 ${r1(-w * .8)} 7h${r1(-w * .8)}q${r1(-w * .4)} 1 ${r1(-w * .4)} -7Z" fill="#F4F5EA" fill-opacity=".62"/>`; };
    return `<g class="wk-waldauge">${[-14, 14].map(d => `<ellipse cx="${x + d}" cy="${y}" rx="9" ry="10.500" fill="#FFD94A"/><ellipse cx="${x + d}" cy="${y}" rx="2.600" ry="8.500" fill="#13222E"/>`).join('')}</g>${schwade(770, 716, 62, 0)}${schwade(900, 734, 74, 1)}${schwade(836, 700, 44, 2)}`; })();
  function leben() {
    const bild = (cls, src, x, y, b) => { const [a, c] = px(x, y); return `<img class="${cls}" src="bilder/${src}" alt="" draggable="false" style="left:${r1(a - b / 2)}px;top:${c}px;width:${b}px">`; }, [bx, by] = px(983, 676);
    return `<div class="wk-leben" aria-hidden="true"><svg class="wk-spur stadt" viewBox="0 0 ${L.w} ${L.h}">${guckt(1, 'creme', 472, 378, 17, 28, 9)}${guckt(2, 'sw', 369, 733, 25, 31, 24)}<g fill="none" stroke="#E9FFFB" stroke-linecap="round">${[[964, 652], [969, 654], [1001, 653], [1005, 655]].map(([x, y], i) => `<path class="wk-strahlt" style="animation-delay:-${i * .3}s" d="M${P2(x, y)}V${r1(px(0, y)[1] + 22)}" stroke-width="2.400" stroke-dasharray="5 6"/>`).join('')}${[[-22, 0], [22, 2]].map(([d, t]) => `<ellipse class="wk-ring" style="animation-delay:-${t * .8}s" cx="${bx + d}" cy="${by + 6}" rx="15" ry="5" stroke-width="2"/>`).join('')}</g>${[[60, 250], [40, 600], [700, 880], [1120, 872], [1560, 470], [1500, 60], [360, 878]].map(([x, y], i) => welle(x, y, 17, i)).join('')}</svg>
      <svg class="wk-spur osten" viewBox="0 0 ${L.w} ${L.h}">${[[1010, 80], [1180, 620], [1440, 560], [1530, 720], [1250, 800], [60, 60], [1080, 420], [1500, 130]].map(([x, y], i) => welle(x, y, 19, i)).join('')}${WALD}</svg>
      ${geschafft('k1') ? bild('wk-brezel stadt', 'katzmattdu-brezel.webp?v=1', 842, 664, 40) : ''}${bild('wk-baron osten', 'ort-baron.webp?v=1', 1184, 262, 72)}${moewe}</div>`;
  }
  // Was vor einem Kapitel noch fehlt: der Turm ist dunkel, das Bootstor zu, die Kiste auf dem Fischmarkt leer
  const latte = (a, b) => vieleck([a, b, [b[0], b[1] + 6], [a[0], a[1] + 6]], 'fill="#8B8172" stroke="#3A2110" stroke-width="1.5"');
  const BOOTSTOR = vieleck([[113, 353], [113, 318], [119, 304], [130, 297], [146, 294], [162, 297], [174, 307], [182, 322], [184, 356], [168, 364], [140, 361]], 'fill="#6D3F1E" stroke="#3A2110" stroke-width="3" stroke-linejoin="round"')
    + [[127, 300, 357], [141, 296, 361], [155, 297, 362], [170, 305, 362]].map(([x, a, b]) => `<path d="M${P2(x, a)}L${P2(x, b)}" stroke="#4B2A13" stroke-width="2"/>`).join('') + latte([114, 316], [181, 320]) + latte([114, 341], [183, 345]);
  const LEERE_KISTE = vieleck([[326, 466], [327, 446], [338, 438], [351, 431], [375, 431], [389, 437], [394, 445]], 'fill="#43260F"') + vieleck([[326, 466], [327, 458], [393, 439], [394, 445]], 'fill="#5C361A"');
  const NOCH = { k5: () => { const [x, y] = px(70, 40); return `<image href="bilder/katzmattdu-lampe.webp?v=3" x="${x}" y="${y}" width="112.900" height="87.800"/>`; }, k5b: () => `<g class="wk-bootstor${zuNoch.includes('k6') ? ' geht-auf' : ''}">${BOOTSTOR}</g>`, kiste: () => LEERE_KISTE };
  const PFOTE = '<svg viewBox="0 0 48 48" fill="#FF9A11" stroke="#FFF9CF" stroke-width="2.5"><ellipse cx="7" cy="21" rx="5" ry="7"/><ellipse cx="17" cy="11" rx="5" ry="7"/><ellipse cx="31" cy="11" rx="5" ry="7"/><ellipse cx="41" cy="21" rx="5" ry="7"/><path d="M10 36Q10 30 18 23Q24 17 30 23Q38 30 38 36Q37 43 29 40Q24 38 19 40Q10 43 10 36"/></svg>';
  // Gemaltes Vorhängeschloss statt 🔒: Beim Aufschließen klappt der Bügel hoch
  const SCHLOSS = '<svg viewBox="0 0 60 70"><g class="buegel"><path d="M17 36V21a13 13 0 0 1 26 0v15" fill="none" stroke="#4A2A14" stroke-width="13" stroke-linecap="round"/><path d="M17 36V21a13 13 0 0 1 26 0v15" fill="none" stroke="#D9DEE6" stroke-width="6.5" stroke-linecap="round"/></g><rect x="7" y="31" width="46" height="35" rx="9" fill="#F2B33D" stroke="#4A2A14" stroke-width="4"/><path d="M12 41q0-6 6-6h24" fill="none" stroke="#FFE7A3" stroke-width="3.500" stroke-linecap="round"/><g fill="#4A2A14"><ellipse cx="30" cy="53" rx="6" ry="5"/><circle cx="21.500" cy="48" r="2.600"/><circle cx="27" cy="44" r="2.800"/><circle cx="33" cy="44" r="2.800"/><circle cx="38.500" cy="48" r="2.600"/></g></svg>';
  // Boden: goldene Pfoten zum nächsten Ort, der Stern der fünf Orden, Schatten über der Turnierinsel
  function bodenSvg(jetzt) {
    const da = geschafft, C = ORTE.tor;
    const tapsen = (P, art) => P.slice(1, -1).map((p, i) => { const q = P[i + 2], w = Math.round(Math.atan2(q[1] - P[i][1], q[0] - P[i][0]) * 180 / Math.PI + 90); return `<g class="wk-spurpfote" style="animation-delay:-${r1(1.6 - i % 8 * .2)}s" transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${w})"><use href="#wk-pfote"/></g>`; }).join('').replace(/^/, `<g class="${art}">`) + '</g>';
    let s = '<title>Stern der fünf Orden</title><defs><g id="wk-pfote" stroke="#5A2A06" stroke-width="2.600" paint-order="stroke" fill="#FFC21F"><ellipse rx="9" ry="7" cy="4"/><circle r="3.700" cx="-10" cy="-4"/><circle r="3.700" cx="-4" cy="-10"/><circle r="3.700" cx="4" cy="-10"/><circle r="3.700" cx="10" cy="-4"/></g></defs>';
    if (DAVOR[jetzt] && !OSTEN.includes(jetzt)) s += tapsen(kurve([pfoten(DAVOR[jetzt]), ...STRASSE[jetzt].map(p => px(...p)), pfoten(jetzt)]), 'stadt');
    const spitze = { k5d: [578, 338], k8: [757, 452], k9: [712, 628], k7: [405, 640], k5t: [402, 462] }, S = STERN.map(id => px(...spitze[id])), innen = S.map((p, i) => p.map((v, j) => r1(C[j] + .3 * (v + S[(i + 1) % 5][j] - 2 * C[j]))));
    s += '<g class="osten">' + STERN.map((id, i) => `<polygon points="${[innen[(i + 4) % 5], S[i], innen[i], C].join(' ')}" fill="${da(id) ? '#F2B33D' : '#FFF2C1'}" fill-opacity="${da(id) ? .97 : .42}" stroke="${da(id) ? '#AE742E' : '#FFF9CD'}" stroke-width="3" stroke-linejoin="round"/>`).join('')
      + (torOffen() ? '' : `<ellipse class="wk-schatten" cx="${px(1348, 0)[0]}" cy="${px(0, 345)[1]}" rx="255" ry="172"/>`) + '</g>';
    if (torOffen()) s += tapsen(kurve([C, ...STRASSE.kl.map(p => px(...p)), pfoten('kl')]), 'osten') + (da('kl') ? tapsen(kurve([pfoten('kl'), ...STRASSE.k10.map(p => px(...p)), pfoten('k10')]), 'osten') : '');
    return s;
  }
  // Der Knopf zur anderen Insel leuchtet, wenn es dort weitergeht
  const weiterDrueben = ziel => !zuNoch.length && !!CA.naechsteStation() && seite(hier()) === (ziel === 'stern' ? 'osten' : 'stadt');
  const boot = (n, x, y, b, art) => { const [a, c] = px(x, y); return `<i class="wk-boot ${art}" style="left:${r1(a - b / 2)}px;top:${r1(c - b * .858)}px;width:${b}px;height:${r1(b * .858)}px;background-position:${n * 50}% 0"></i>`; };
  function karteHtml() {
    const K = CA.KAPITEL, n = CA.naechsteStation(), [hat, alle] = ordenZahl(), offen = torOffen(), dunst = nebel(), turm = turmId(), markt = geschafft('k5b');
    const jetzt = hier();
    const bauten = K.map((ch, ci) => ({ id: ch.id, ch, ci, y: ORTE[ch.id] && ORTE[ch.id][1] })).filter(b => b.y && b.id !== (turm === 'k5' ? 'k5b' : 'k5')).concat({ id: 'heim', y: ORTE.heim[1] }, { id: 'tor', y: ORTE.tor[1] }).sort((a, b) => a.y - b.y);
    // Die Bauwerke sind gemalt. Hier liegt darüber, was sich mit dem Spielstand ändert
    const bau = bauten.map(({ id, ci }) => {
      const [x, y, g] = KASTEN[id], O = ci === undefined ? { offen: true } : ortStand(ci), lx = r1(x - g / 2), ly = r1(y - g / 2), lage = `left:${lx}px;top:${ly}px;width:${r1(g)}px;height:${r1(g)}px`;
      const cls = ['wk-bau', id === 'heim' ? 'wk-heim-bau' : id === 'tor' ? 'tor' + (offen ? ' offen' : '') : '', O.offen ? '' : 'zu', O.jetzt ? 'jetzt' : '', O.fertig ? 'fertig' : '', seite(id)].join(' ').replace(/ +/g, ' ').trim();
      const unten = id === 'k5' || id === 'k5b', noch = unten ? (geschafft('k5') ? '' : NOCH.k5()) + (markt && !zuNoch.includes('k6') ? '' : NOCH.k5b()) : id === 'k6' && !markt ? NOCH.kiste() : '';
      const da = [id, ...(id === 'k5b' ? ['k5'] : [])].filter(i => SPUR[i] && geschafft(i)), innen = noch + da.map(i => SPUR[i]()).join('');
      return `<div class="${cls}" data-bau="${id}" style="${lage}">${O.jetzt && !zuNoch.length ? '<i class="wk-glanz"></i>' : ''}${innen ? `<svg class="wk-spur" viewBox="0 0 ${L.w} ${L.h}" style="left:${-lx}px;top:${-ly}px">${innen}</svg>` : ''}</div>`;
    }).join('');
    let s = `<div class="wk-land"><img class="stadt" src="bilder/katzmattdu-stadt.webp?v=3" alt="" draggable="false"><img class="osten" src="bilder/katzmattdu-stern.webp?v=4" alt="" draggable="false"></div>
      <svg width="0" height="0" class="wk-farben" aria-hidden="true"><defs><radialGradient id="wk-sonne"><stop stop-color="#FFFDD5"/><stop offset=".23" stop-color="#FFEB72" stop-opacity=".96"/><stop offset=".63" stop-color="#FFC018" stop-opacity=".58"/><stop offset="1" stop-color="#FFB309" stop-opacity="0"/></radialGradient><linearGradient id="wk-strahl"><stop stop-color="#FFF5A8" stop-opacity="0"/><stop offset="1" stop-color="#FFF8B4" stop-opacity=".85"/></linearGradient><linearGradient id="wk-saal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7A3D1C"/><stop offset=".55" stop-color="#F3A93F"/><stop offset="1" stop-color="#FFDF8E"/></linearGradient></defs></svg>
      <svg class="wk-boden" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true">${bodenSvg(zuNoch.length ? '' : jetzt)}</svg>
      <div class="wk-meer" aria-hidden="true">${geschafft('k2') ? boot(0, ...BOOT.stadt, 'stadt wiegt faehrt') + boot(1, 1540, 640, 66, 'stadt segelt') : ''}${boot(0, ...BOOT[inselVon(standort()) === 'turnier' ? 'turnier' : 'stern'], 'osten wiegt faehrt')}</div>
      <div class="wk-bauten" aria-hidden="true"><svg class="wk-spur stadt" viewBox="0 0 ${L.w} ${L.h}">${DEKO()}</svg><svg class="wk-spur wk-lichter stadt" viewBox="0 0 ${L.w} ${L.h}">${LICHTER()}</svg><svg class="wk-spur wk-lichter osten" viewBox="0 0 ${L.w} ${L.h}">${LICHTER_STERN()}</svg>${bau}</div>${leben()}`;
    K.forEach((ch, ci) => {
      if (!ORTE[ch.id]) return;
      const id = ch.id, [x, y, g] = KASTEN[id], O = ortStand(ci), weg = id === (turm === 'k5' ? 'k5b' : 'k5') ? ' zweit' : '', b = Math.max(110, Math.min(g, 170)), [sx, sy] = schildOrt(id);
      const cls = ['wk-ort', ch.stern ? 'stern' : '', O.fertig ? 'fertig' : '', O.offen ? '' : 'zu', O.jetzt ? 'jetzt' : '', O.gold ? 'gold' : '', seite(id)].join(' ').replace(/ +/g, ' ').trim() + weg;
      const orden = (window.ORDEN || []).some(o => o.kap === id);
      s += `<button type="button" class="${cls}" data-ort="${ci}" data-id="${id}" aria-label="${esc(ch.titel + ': ' + ch.name + ', ' + O.zeile.replace(/^[^A-Za-zÄÖÜäöüß]+/, ''))}" style="left:${r1(x - b / 2)}px;top:${r1(y - b / 2)}px;width:${r1(b)}px;height:${r1(b)}px"${dunst && OSTEN.includes(id) ? ' tabindex="-1"' : ''}>${O.offen ? '' : `<span class="wk-wappen schloss" aria-hidden="true">${SCHLOSS}</span>`}${O.fertig ? `<span class="wk-marke${orden || id === 'k10' ? ' mit-orden' : ''}" aria-hidden="true">${orden || id === 'k10' ? '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8Z" fill="#FFF6D0" stroke="#7A3F0E" stroke-width="1.600" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 5L19 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'}</span>` : ''}</button>
        <span class="wk-schild${O.offen ? '' : ' zu'}${O.fertig ? ' fertig' : ''}${O.gold ? ' gold' : ''}${O.jetzt ? ' jetzt' : ''} ${seite(id)}${weg}" style="left:${sx}px;top:${sy}px"><b>${esc(id === 'k5b' ? 'Bootshaus' : kurzName(ch.name))}</b><small class="${O.fertig ? 'ok' : O.jetzt ? 'weiter' : ''}">${O.zeile}</small></span>`;
    });
    { const [x, y, g] = KASTEN.heim, [sx, sy] = schildOrt('heim'), n1 = heimName(); s += `<button type="button" class="wk-heim stadt" aria-label="${esc(n1)}: zurück ins Zimmer" style="left:${r1(x - g / 2)}px;top:${r1(y - g / 2)}px;width:${r1(g)}px;height:${r1(g)}px"></button><span class="wk-heim-schild stadt" style="left:${sx}px;top:${sy}px"><b>${esc(n1)}</b></span>`; }
    { const [x, y, g] = KASTEN.tor; s += `<button type="button" class="wk-tor osten${offen ? ' offen' : ''}" id="wk-tor" aria-label="Turniertor: ${offen ? 'offen' : 'zu'}, ${hat} von ${alle} Orden" style="left:${r1(x - g / 2)}px;top:${r1(y - g / 2)}px;width:${r1(g)}px;height:${r1(g)}px"${dunst ? ' tabindex="-1"' : ''}><small>${hat}/${alle}</small></button>`; }
    { const da = standort(); if (!(dunst && seite(da) === 'osten')) { const [x, y] = punkt(da); s += `<span class="wk-katze ${seite(da)}" data-an="${da}" aria-hidden="true" style="left:${r1(x - 34)}px;top:${r1(y - 96)}px">${KATZE()}</span>`; } }
    if (jetzt && KASTEN[jetzt] && n && !zuNoch.length) { const [x, y] = { k1: px(800, 556), k5: px(196, 96), k5b: px(214, 318), k4: px(824, 196), k10: px(1378, 176), kl: px(1222, 296) }[jetzt] || [KASTEN[jetzt][0], KASTEN[jetzt][1] - KASTEN[jetzt][2] * .3];
      s += `<span class="wk-pin ${seite(jetzt)}" aria-hidden="true" style="left:${x}px;top:${y}px">${PFOTE}</span>`; }
    // Fähre zwischen den Szenen; davor schimmert draußen im Nebel der Pokal
    const faehre = (art, ziel, name, x, y) => { const [a, b] = px(x, y); return `<button type="button" class="wk-faehre ${art}${weiterDrueben(ziel) ? ' weiter' : ''}" data-szene="${ziel}" style="left:${a}px;top:${b}px"><b>${name}</b></button>`; };
    s += (dunst ? '' : faehre('stadt', 'stern', 'Zur Sterninsel ›', 1476, 846)) + faehre('osten', 'stadt', '‹ Zur Hafenstadt', 1330, 650);
    { const [x, y] = POKAL; s += `<div class="wk-nebel stadt" aria-hidden="true">${[1, 2, 3].map(i => `<img class="bank${i}" src="bilder/insel-nebel${i}.webp?v=2" alt="" draggable="false">`).join('')}</div><button type="button" class="wk-ziel stadt" aria-label="Etwas Goldenes im Nebel" style="left:${r1(x - 55)}px;top:${r1(y - 55)}px"${dunst ? '' : ' tabindex="-1"'}><img src="bilder/orden-pokal.webp" alt="" draggable="false"></button>`; }
    return s;
  }

  // ---------- Ausschnitt ----------
  // Tablet quer und Computer: die ganze Szene. Hochkant (Handy): in der Stadt nah dran, man wischt zur Seite; auf der Sterninsel passen alle fünf Lernorte ins Bild, zur Turnierinsel wischt man.
  // Wenn sich der Nebel lichtet, zeigt auch das Handy die ganze Stadt. Der Pokal steht hochkant immer oben im Kopf (Mike 31.12.).
  let ganz = null, masse = { s: 1, nah: false };
  const rolle = () => $('#weltkarte .wk-rolle');
  function hinrollen(id, sanft) {
    const R = rolle(); if (!R || !masse.nah) return;
    const insel = $('#weltkarte').dataset.szene === 'stern' && !['kl', 'k10'].includes(id), o = (insel ? px(590, 0) : ORTE[id] || (KNOTEN[id] ? punkt(id) : ORTE.k1))[0] * masse.s, x = !insel && o + 60 < R.clientWidth ? 0 : Math.max(0, o - R.clientWidth / 2); // Westen und Sterninsel passen ganz aufs Handy
    if (sanft && R.scrollTo) R.scrollTo({ left: x, behavior: 'smooth' }); else R.scrollLeft = x;
  }
  // Handy nah dran: beim Kätzchen; ist es gerade auf der anderen Insel, dort, wo es weitergeht
  const mitte = () => { const O = $('#weltkarte').dataset.szene === 'stern' ? 'osten' : 'stadt'; return [standort(), hier()].find(id => seite(id) === O) || (O === 'osten' ? 'k7' : 'k1'); };
  // in den Platzhalter #weltkarte der Landkarte zeichnen (von showHome aufgerufen)
  function zeichne(opts = {}) {
    const el = $('#weltkarte'); if (!el) return;
    if (opts.welt) { zuNoch = opts.welt.nach.slice(); katzeBei = opts.welt.von; } else if (!opts.bleib) { zuNoch = []; katzeBei = ''; }
    if (!opts.bleib) { ganz = null; nebelProbe = false; szene = null; gelichtet = false; }
    if (zuNoch.some(id => STERN.includes(id)) && !gelichtet) ganz = true;
    const dunst = nebel(), wo = dunst ? 'stadt' : szene || (seite(standort()) === 'osten' ? 'stern' : 'stadt'), stern = wo === 'stern';
    const alt = opts.bleib && !opts.neu && rolle() ? rolle().scrollLeft / masse.s : null;
    const probe = !geschafft('k6') && (nebel() || nebelProbe) && CA.kapitelOffen(kapNr('k7')); // nur im Testmodus
    const B = el.clientWidth || 1180, quer = (window.innerWidth || 1180) > (window.innerHeight || 820), H = Math.max(quer ? 230 : 420, (probe ? -66 : 0) + (window.innerHeight || 820) - (el.getBoundingClientRect ? Math.max(0, el.getBoundingClientRect().top + (window.scrollY || 0)) : 64) - 8);
    // Quer darf oben und unten etwas Meer wegfallen, dafür wird die Insel größer; links und rechts geht das Meer weiter (Johannes 30.12.)
    const klein = Math.min(B / L.w, H / (H < 460 ? 905 : 872)), hoch = B / H < 0.85, nah = hoch ? Math.min(B / (stern ? 930 : 600), H * .94 / L.h) : klein;
    const wahl = hoch && nah > klein * 1.25, zeigGanz = !wahl || !!ganz, s = zeigGanz ? klein : nah, hoehe = Math.min(L.h * s, wahl ? L.h * s : H), oben = -Math.min(8 * s, (L.h * s - hoehe) / 2);
    masse = { s, nah: !zeigGanz };
    el.className = 'weltkarte insel' + (dunst ? ' neblig' : '') + (wahl && zeigGanz ? ' ueberblick' : '') + (masse.nah ? ' nah' : '') + (!stern && !zeigGanz && s < .52 ? ' eng' : '');
    el.dataset.szene = wo;
    el.style.height = ''; el.style.setProperty('--k', r1(Math.min(s < .5 && !hoch ? 2.4 : 1.9, Math.max(1, 1 / s)) * 100) / 100);
    el.innerHTML = `<div class="wk-rolle"><div class="wk-weite" style="width:${Math.round(L.w * s)}px;height:${Math.round(hoehe)}px"><div class="wk-flaeche${opts.zoom ? ' wk-zoom' : ''}" style="width:${L.w}px;height:${L.h}px;top:${r1(oben)}px;transform:scale(${s})">${karteHtml()}</div></div></div>`
      + (wahl || probe ? `<div class="wk-leiste">${wahl ? `<button type="button" class="btn" id="wk-ganz">${zeigGanz ? 'Näher heran' : 'Übersicht'}</button>${dunst ? '' : `<button type="button" class="btn${weiterDrueben(stern ? 'stadt' : 'stern') ? ' weiter' : ''}" data-szene="${stern ? 'stadt' : 'stern'}">${stern ? 'Hafenstadt' : 'Sterninsel'}</button>`}` : ''}${probe ? `<button type="button" class="btn" id="wk-lichten">${nebelProbe ? 'Test: Nebel zurück' : 'Test: Zur Sterninsel'}</button>` : ''}</div>` : '')
      + '<div class="wk-hinweis" id="wk-hinweis" aria-live="polite" hidden></div>';
    if (CA.fenster) el.dataset.zeit = CA.fenster.zeit(); // draußen ist dieselbe Tageszeit wie im Fenster
    el.dataset.lage = hoch ? 'hoch' : 'quer';
    el.querySelectorAll('.wk-ort').forEach(b => b.addEventListener('click', () => tippen(b.dataset.id, b)));
    el.querySelector('.wk-heim').addEventListener('click', heimgehen);
    el.querySelectorAll('[data-szene]').forEach(b => b.addEventListener('click', () => uebersetzen(b.dataset.szene)));
    const tor = el.querySelector('#wk-tor'); tor.addEventListener('click', () => torTippen(tor));
    const ziel = el.querySelector('.wk-ziel'); ziel.addEventListener('click', () => hinweis('Draußen auf dem Meer glänzt etwas Goldenes. Hol dir die Orden, dann lichtet sich der Nebel!', 4200));
    // Kinderfinger: Ein Tipp daneben wählt den nächstgelegenen Ort (Mike 30.12.). Tastatur und Vorlesehilfe treffen die Knöpfe selbst (detail 0).
    el.querySelector('.wk-flaeche').addEventListener('click', e => {
      if (!e.detail || !e.isTrusted) return;
      const r = el.querySelector('.wk-flaeche').getBoundingClientRect(), x = (e.clientX - r.left) / masse.s, y = (e.clientY - r.top) / masse.s;
      let best = null, d = Math.max(34 / masse.s, 100);
      const faehre = e.target.closest('.wk-faehre'); if (faehre) { e.stopPropagation(); return faehre.click(); }
      [...el.querySelectorAll('.wk-ort:not(.zweit), .wk-heim, .wk-tor, .wk-ziel')].forEach(b => {
        const id = b.dataset.id || (b.classList.contains('wk-heim') ? 'heim' : b.id === 'wk-tor' ? 'tor' : 'ziel');
        if (id === 'ziel' ? !nebel() || stern : OSTEN.includes(id) !== stern) return;
        const M = id === 'ziel' ? [POKAL] : id === 'k5' || id === 'k5b' ? [KASTEN.k5, KASTEN.k5b] : [KASTEN[id]]; // Turm und Bootshaus gehören zusammen
        M.forEach(([mx, my]) => { const w = Math.hypot(x - mx, y - my); if (w < d) { d = w; best = b; } });
      });
      e.stopPropagation(); e.preventDefault(); if (best) best.click();
    }, true);
    const knopf = el.querySelector('#wk-ganz'); if (knopf) knopf.addEventListener('click', () => { ganz = !zeigGanz; zeichne({ bleib: true }); if (!ganz) hinrollen(mitte()); });
    const test = el.querySelector('#wk-lichten'); if (test) test.addEventListener('click', () => { nebelProbe = !nebelProbe; szene = nebelProbe ? 'stern' : null; zeichne({ bleib: true, neu: true }); });
    if (alt !== null && masse.nah) rolle().scrollLeft = alt * masse.s; else hinrollen(mitte());
  }
  // Das Kätzchen hüpft eine Punktfolge entlang
  function huepfen(k, P, dauer) {
    const A = P[0], F = [], l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const G = l[l.length - 1] || 1;
    P.forEach((p, i) => { const x = p[0] - A[0], y = p[1] - A[1]; F.push({ transform: `translate(${r1(x)}px, ${r1(y)}px) scale(1.05, .95)`, offset: l[i] / G }); if (i < P.length - 1) { const q = P[i + 1]; F.push({ transform: `translate(${r1((x + q[0] - A[0]) / 2)}px, ${r1((y + q[1] - A[1]) / 2 - 22)}px) rotate(${i % 2 ? 3 : -3}deg)`, offset: (l[i] + l[i + 1]) / 2 / G }); } });
    k.style.zIndex = 9; return k.animate(F, { duration: dauer, easing: 'linear', fill: 'forwards' });
  }
  function heimgehen() {
    const weiter = () => CA.showZimmer(), k = $('#weltkarte .wk-katze'), h = $('#weltkarte .wk-heim'), ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!k || !h || !k.animate || ruhig || h.dataset.los || k.classList.contains('osten') || h.closest('.weltkarte').dataset.szene === 'stern') { if (!h || !h.dataset.los) weiter(); return; }
    h.dataset.los = 1; const a = punkt(standort()), b = ORTE.heim, n = Math.min(6, Math.max(2, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 130))), D = 170 * n + 260;
    huepfen(k, Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] + 20 - a[1]) * i / n]), D); hinrollen('heim', true); setTimeout(() => { if (h.isConnected) weiter(); }, D + 60);
  }
  // Pfotenabdrücke und leises Tappen hinter dem Kätzchen
  function tapsen(P, D, F, da, uhren) {
    for (let i = 0; i < P.length - 1; i++) uhren.push(setTimeout(() => { if (!da()) return; const [a, b] = [P[i], P[i + 1]], t = document.createElement('i'); t.className = 'wk-tapse'; t.style.cssText = `left:${a[0]}px;top:${a[1]}px;rotate:${Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 90)}deg`; t.innerHTML = TAPSE; F.appendChild(t); if (i % 2 === 0) klang('tapp'); }, D * (i + .5) / P.length));
  }
  // ---------- Unterwegs (Johannes 1.1.) ----------
  const ruhe = () => !Element.prototype.animate || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const steht = (k, [x, y], klein) => { k.getAnimations().forEach(a => a.cancel()); k.style.left = r1(x - 34) + 'px'; k.style.top = r1(y - 96) + 'px'; k.style.transformOrigin = '50% 88%'; k.style.transform = klein ? 'scale(.52)' : ''; };
  const anBord = B => { const [x, y] = px(B[0], B[1]); return [x + B[2] * .1, y - B[2] * .2]; }; // Pfoten im Boot
  // Eine Reise in Etappen: laufen, einsteigen, fahren, aussteigen. R = { k, F, da, uhren }; nach jeder Etappe prüft da(), ob noch jemand zuschaut
  const pause = (R, ms) => new Promise(r => R.uhren.push(setTimeout(r, ms)));
  async function laufen(R, P, max) { if (P.length < 2 || Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 4) return; const D = Math.min(max, 300 + 105 * P.length); steht(R.k, P[0]); huepfen(R.k, P, D); tapsen(P, D, R.F, R.da, R.uhren); await pause(R, D + 30); if (R.da()) steht(R.k, P[P.length - 1]); }
  async function steigen(R, a, b, hinein) {
    steht(R.k, a, !hinein); R.k.style.zIndex = 9; klang('tapp');
    const dx = r1(b[0] - a[0]), dy = r1(b[1] - a[1]); R.k.animate([{ transform: `scale(${hinein ? 1 : .52})` }, { transform: `translate(${dx / 2}px, ${dy / 2 - 46}px) scale(.8)` }, { transform: `translate(${dx}px, ${dy}px) scale(${hinein ? .52 : 1})` }], { duration: 420, easing: 'ease-in-out', fill: 'forwards' });
    await pause(R, 440); if (R.da()) steht(R.k, b, hinein);
  }
  async function fahren(R, P, D) { // P = Bootsplätze in Bildpunkten der Vorlage; Boot und Kätzchen fahren zusammen
    const b = R.F.querySelector(`.wk-boot.faehrt.${R.seite}`), K = P.map(p => px(...p)), F = f => K.map(p => ({ transform: `translate(${r1(p[0] - K[0][0])}px, ${r1(p[1] - K[0][1])}px)${f}` })), wie = { duration: D, easing: 'ease-in-out', fill: 'forwards' };
    R.k.style.transform = ''; if (b) b.animate(F(''), wie); R.k.animate(F(' scale(.52)'), wie); klang('wasser'); await pause(R, D + 20);
  }
  const FAHRT = [[655, 838], [800, 884], [1060, 850], [1190, 690], [1268, 532]], HINAUS = { stadt: [[58, 500], [0, 520], [-130, 530]], stern: [[655, 838], [740, 880], [900, 1040]] };
  async function reisen(R, von, nach, max) {
    const A = inselVon(von), B = inselVon(nach);
    if (A === B || seite(von) !== seite(nach)) return laufen(R, lauflinie(von, nach), max);
    await laufen(R, lauflinie(von, ANLEGER[A]), max * .55); if (!R.da()) return;
    await steigen(R, punkt(ANLEGER[A]), anBord(BOOT[A]), true); if (!R.da()) return;
    await fahren(R, A === 'stern' ? FAHRT : FAHRT.slice().reverse(), 1150); if (!R.da()) return;
    await steigen(R, anBord(BOOT[B]), punkt(ANLEGER[B]), false); if (!R.da()) return;
    await laufen(R, lauflinie(ANLEGER[B], nach), max * .55);
  }
  async function ablegen(R, von) { // zum Boot laufen, einsteigen und aus dem Bild fahren
    const A = inselVon(von); if (A === 'turnier') { await reisen(R, von, 'landung', 1500); if (!R.da()) return; } else { await laufen(R, lauflinie(von, ANLEGER[A]), 1700); if (!R.da()) return; }
    const H = A === 'stadt' ? 'stadt' : 'stern'; await steigen(R, punkt(ANLEGER[H]), anBord(BOOT[H]), true); if (!R.da()) return; await fahren(R, HINAUS[H], 750);
  }
  async function anlegen(R, O) { // ins Bild fahren und an Land springen; O = stadt oder stern
    const H = HINAUS[O].slice().reverse(), b = R.F.querySelector(`.wk-boot.faehrt.${R.seite}`), [vx, vy] = [px(...H[0]), px(...H[2])].reduce((p, q) => [p[0] - q[0], p[1] - q[1]]), E = anBord(BOOT[O]), wie = { duration: 800, easing: 'ease-out', fill: 'forwards' };
    steht(R.k, E, true); R.k.style.transform = ''; if (b) b.animate([{ transform: `translate(${vx}px, ${vy}px)` }, { transform: 'none' }], { ...wie, fill: 'none' }); R.k.animate([{ transform: `translate(${vx}px, ${vy}px) scale(.52)` }, { transform: 'scale(.52)' }], wie); klang('wasser');
    await pause(R, 820); if (!R.da()) return; await steigen(R, E, punkt(ANLEGER[O]), false);
  }
  // Startet eine Reise, bei der die Karte mitwandert (Handy nah dran). Ein Tipp auf die Karte überspringt sie, ein Knopf außerhalb bricht sie ab.
  let unterwegs = null;
  function aufbruch(schluss) {
    const el = $('#weltkarte'), R = { uhren: [], zu: false };
    R.neu = () => { R.F = el.querySelector('.wk-flaeche'); R.k = el.querySelector('.wk-katze'); R.seite = el.dataset.szene === 'stern' ? 'osten' : 'stadt'; const k = R.k, W = rolle(), folgen = () => { if (R.zu || !k.isConnected) return; const a = k.getBoundingClientRect(), b = W.getBoundingClientRect(); W.scrollLeft += (a.left + a.width / 2 - b.left - b.width / 2) * .14; requestAnimationFrame(folgen); }; if (masse.nah) folgen(); };
    R.da = () => !R.zu && R.F.isConnected; R.neu();
    R.ende = weiter => { if (R.zu) return; R.zu = true; unterwegs = null; R.uhren.forEach(clearTimeout); document.removeEventListener('click', tipp, true); if (weiter && el.isConnected) schluss(); };
    const tipp = e => { const T = e.target; if (T.closest && (T.closest('#weltkarte') || !T.closest('button, a, summary'))) { e.preventDefault(); e.stopPropagation(); R.ende(true); } else R.ende(false); };
    R.uhren.push(setTimeout(() => document.addEventListener('click', tipp, true), 0)); return (unterwegs = R);
  }
  // Erst läuft das Kätzchen zur angetippten Welt, dann geht sie auf
  function hingehen(id, dann) {
    if (unterwegs) return;
    const el = $('#weltkarte'), von = standort(), los = () => { CA.amOrt(kapNr(id)); dann(); };
    if (!el || !el.querySelector('.wk-katze') || von === id || ruhe() || el.dataset.szene !== (OSTEN.includes(id) ? 'stern' : 'stadt') || seite(von) !== seite(id)) return los();
    const R = aufbruch(los); reisen(R, von, id, 1900).then(() => { if (R.da()) R.uhren.push(setTimeout(() => R.ende(true), 90)); });
  }
  // Inselwechsel: Das Kätzchen geht zu Flosses Boot, fährt los, dann wechselt das Bild und es springt drüben an Land
  function uebersetzen(ziel) {
    if (unterwegs) return;
    const el = $('#weltkarte'), von = standort(), mit = seite(von) === (el.dataset.szene === 'stern' ? 'osten' : 'stadt') && !!el.querySelector('.wk-katze');
    const drueben = () => { if (mit) CA.amOrt(ANLEGER[ziel]); szene = ziel; ganz = null; zeichne({ bleib: true, neu: true }); };
    if (!mit || ruhe()) return drueben();
    const R = aufbruch(() => { if ($('#weltkarte').dataset.szene !== ziel) drueben(); else { zeichne({ bleib: true }); hinrollen(mitte(), true); } });
    ablegen(R, von).then(async () => {
      if (!R.da()) return; drueben(); R.neu(); R.F.classList.add('wk-ankunft'); await anlegen(R, ziel); if (R.da()) R.ende(true);
    });
  }
  // Übergang: Schloss springt auf, der Ort wird farbig, das Kätzchen läuft hin. Nach dem Fischmarkt zieht stattdessen der Nebel ab. Ein Tipp überspringt alles.
  let lauf = 0;
  function aufschliessen() {
    const w = CA.weltNeu && CA.weltNeu(), el = $('#weltkarte'); if (!w || !el || !zuNoch.length) return Promise.resolve();
    if (gelichtet) { gelichtet = false; szene = null; zeichne({ bleib: true }); }
    let F = el.querySelector('.wk-flaeche'); const nr = ++lauf, start = standort(), ids = zuNoch.slice(), ziel = ids[0], K = CA.KAPITEL, q = s => el.querySelector(s), osten = ids.some(id => STERN.includes(id));
    const ruhig = !Element.prototype.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let zu = false, uhren = []; const warte = ms => new Promise(r => uhren.push(setTimeout(r, ms))), da = () => !zu && nr === lauf && F.isConnected;
    const fertig = () => {
      if (zu) return; zu = true; uhren.forEach(clearTimeout); document.removeEventListener('click', tipp, true); if (!F.isConnected || nr !== lauf) return;
      CA.weltGezeigt(); CA.amOrt(kapNr(ziel)); zuNoch = []; katzeBei = ziel; szene = null; if (osten) ganz = null; zeichne({ bleib: true, neu: osten }); $('#weltkarte').classList.add('wk-ruhig');
      if (!osten) hinrollen(ziel);
      const s = $(`#weltkarte .wk-ort[data-ort="${kapNr(ziel)}"]`); if (s) s.classList.add('eben-auf');
      hinweis(ids.length > 1 ? 'Neue Welten sind offen! Such dir eine aus.' : ziel === 'k5b' ? 'Das Bootstor klemmt! Tippe auf das Bootshaus.' : `${K[kapNr(ziel)].name} ist jetzt offen! Tippe darauf.`, 5200);
    };
    const tipp = e => { if (e.target.closest && e.target.closest('.overlay, #z-zimmer')) return; e.preventDefault(); e.stopPropagation(); fertig(); };
    if (ruhig) { fertig(); return Promise.resolve(); }
    setTimeout(() => { if (!zu) document.addEventListener('click', tipp, true); }, 0);
    return (async () => {
      await warte(650); if (!da()) return;
      // Nach dem Fischmarkt zieht draußen der Nebel ab, dann geht es hinüber zur Sterninsel
      if (osten) { el.classList.remove('neblig'); klang('farbe'); await warte(2300); if (!da()) return; if (q('.wk-katze') && seite(start) === 'stadt') { await ablegen({ k: q('.wk-katze'), F, da, uhren, seite: 'stadt' }, start); if (!da()) return; } gelichtet = true; szene = 'stern'; ganz = null; zeichne({ bleib: true, neu: true }); F = el.querySelector('.wk-flaeche'); F.classList.add('wk-ankunft'); { const k = q('.wk-katze'); if (k && seite(start) === 'stadt') { k.classList.remove('stadt'); k.classList.add('osten'); await anlegen({ k, F, da, uhren, seite: 'osten' }, 'stern'); } else await warte(700); } if (!da()) return; }
      else hinrollen(ziel, true);
      const knopf = ids.map(id => q(`.wk-ort[data-id="${id}"]`)), schloss = knopf.map(b => b.querySelector('.schloss')).filter(Boolean);
      await warte(osten ? 100 : 650); if (!da()) return;
      schloss.forEach(s => s.classList.add('ruettelt')); klang('ruetteln'); await warte(700); if (!da()) return;
      schloss.forEach(s => s.classList.add('auf')); klang('auf'); await warte(620); if (!da()) return;
      ids.forEach((id, i) => { const g = q(`[data-bau="${id}"]`); if (g) { g.classList.add('erwacht'); g.classList.remove('zu'); } knopf[i].classList.remove('zu'); const sch = knopf[i].nextElementSibling; sch.querySelector('small').textContent = ''; sch.classList.remove('zu'); funken(id, F); });
      klang('farbe'); await warte(1050); if (!da()) return;
      const k = q('.wk-katze'); if (k && ORTE[katzeBei]) {
        await reisen({ k, F, da, uhren, seite: osten || seite(start) === 'osten' ? 'osten' : 'stadt' }, osten && seite(start) === 'stadt' ? 'landung' : start, ziel, 2600); if (!da()) return; await warte(250); if (!da()) return;
      }
      fertig();
    })();
  }
  const TAPSE = '<svg viewBox="0 0 24 24"><g fill="#8A4A14"><ellipse cx="12" cy="16" rx="5.500" ry="4.500"/><circle cx="4.500" cy="10.500" r="2.200"/><circle cx="9.200" cy="6.500" r="2.400"/><circle cx="14.800" cy="6.500" r="2.400"/><circle cx="19.500" cy="10.500" r="2.200"/></g></svg>';
  function funken(id, F) { const [x, y] = KASTEN[id]; for (let i = 0; i < 14; i++) { const f = document.createElement('i'), w = i * 25.7 * Math.PI / 180; f.className = 'wk-funke'; f.style.cssText = `left:${x}px;top:${y}px`; F.appendChild(f); f.animate([{ transform: 'translate(-50%, -50%) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(w) * 92}px), calc(-50% + ${Math.sin(w) * 72}px)) scale(1.1) rotate(120deg)`, opacity: 1, offset: .6 }, { transform: `translate(calc(-50% + ${Math.cos(w) * 118}px), calc(-50% + ${Math.sin(w) * 92}px)) scale(0) rotate(220deg)`, opacity: 0 }], { duration: 850 + i % 4 * 110, easing: 'ease-out', fill: 'forwards' }).onfinish = () => f.remove(); } }
  // Leise Klänge ohne Dateien, über die gemeinsame Tonquelle (js/ton.js)
  function klang(was) {
    if (window.K1Klang && !window.K1Klang.an()) return;
    try {
      const ac = window.TON.kontext(), t0 = ac.currentTime + .02, ton = (f, w, d, laut, art = 'triangle') => { const o = ac.createOscillator(), g = ac.createGain(), t = t0 + w; o.type = art; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(laut, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .03); };
      if (was === 'ruetteln') [0, .14, .28, .42].forEach((w, i) => { ton(i % 2 ? 1150 : 980, w, .06, .05, 'square'); ton(210, w, .05, .08); });
      else if (was === 'auf') { ton(170, 0, .12, .2); ton(1400, 0, .09, .07, 'square'); ton(2100, .06, .25, .05, 'sine'); }
      else if (was === 'farbe') [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, i * .09, .5, .075, 'sine'));
      else if (was === 'wasser') [0, .3, .62].forEach((w, i) => { ton(392 + i * 70, w, .3, .03, 'sine'); ton(196, w + .1, .25, .035, 'sine'); });
      else ton(300, 0, .05, .045);
    } catch (e) { /* geht auch ohne Ton */ }
  }
  let hinweisUhr = null;
  function hinweis(text, ms = 2800) {
    const h = $('#wk-hinweis'); if (!h) return;
    h.textContent = text; h.hidden = false; clearTimeout(hinweisUhr); hinweisUhr = setTimeout(() => { h.hidden = true; }, ms);
  }
  // Der Mattturm hat zwei Besuche: Sind beide offen, wählt das Kind, ob es hinauf oder hinunter geht
  function tippen(id, b) {
    if ((id === 'k5' || id === 'k5b') && CA.kapitelOffen(kapNr('k5b'))) return turmWahl();
    ortTippen(kapNr(id), b);
  }
  function turmWahl() {
    const el = $('#weltkarte'), alt = el.querySelector('.wk-wahl'); if (alt) alt.remove();
    const n = CA.naechsteStation(), dran = n ? CA.KAPITEL[n.ci].id : '', K = id => CA.KAPITEL[kapNr(id)], w = document.createElement('div');
    const zeile = (id, wohin) => `<button type="button" class="btn${dran === id ? ' primary' : ''}" data-wohin="${id}"><b>${wohin}</b><small>${K(id).titel} · ${esc(K(id).untertitel)}${CA.kapitelGeschafft(K(id)) ? ' · geschafft' : ''}</small></button>`;
    w.className = 'wk-wahl'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Mattturm: Wohin?');
    w.innerHTML = `<div class="wk-wahl-karte"><h2>Der Mattturm</h2>${zeile('k5', 'Hinauf zur Laterne')}${zeile('k5b', 'Hinunter zum Bootstor')}<button type="button" class="linkbtn" data-wohin="">Zurück zur Karte</button></div>`;
    el.appendChild(w); w.addEventListener('click', e => { const b = e.target.closest('[data-wohin]'); if (b && b.dataset.wohin) ortTippen(kapNr(b.dataset.wohin)); else if (b || e.target === w) w.remove(); });
    (w.querySelector('.primary') || w.querySelector('button')).focus({ preventScroll: true });
  }
  function ortTippen(ci, b) {
    if (!CA.kapitelOffen(ci)) {
      if (b) { b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln'); }
      return hinweis(`${CA.KAPITEL[ci].name} ist noch zu. ${CA.sperrText ? CA.sperrText(ci) + '!' : ''}`);
    }
    const W = $('#weltkarte .wk-wahl'); if (W) W.remove();
    hingehen(CA.KAPITEL[ci].id, () => (CA.karten && CA.karten[ci] ? CA.karten[ci].dorf() : kapitel(ci))); // Lehrkraft 22.12.: Katzendorf und Mäusehafen haben eigene Karten
  }
  // Das Turniertor: zu → Hinweis mit der Zahl der Orden, offen → ins Turnierlager
  function torTippen(b) {
    const [hat, alle] = ordenZahl(), kl = CA.KAPITEL.findIndex(c => c.id === 'kl');
    if (torOffen() && kl >= 0) return hingehen('kl', () => kapitel(kl));
    if (b) { b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln'); }
    hinweis(`Das Turniertor öffnet sich mit allen ${alle} Orden. Du hast ${hat}. Hol dir die Orden in den fünf Sternorten!`);
  }

  // ---------- Kapitelseite: der Lernpfad eines Kapitels ----------
  function kapitel(ci) {
    const ch = CA.KAPITEL[ci], app = $('#app'); CA.amOrt(ci);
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
  let uhr = null, breite = window.innerWidth;
  window.addEventListener('resize', () => { clearTimeout(uhr); uhr = setTimeout(() => { if (!$('#weltkarte')) return; if (zuNoch.length && CA.weltNeu && CA.weltNeu()) { zeichne({ bleib: true }); if (!document.querySelector('.vorspann, .vorspann-titel')) aufschliessen(); } else if (window.innerWidth !== breite || window.innerWidth > 700) zeichne({ bleib: true }); breite = window.innerWidth; }, 150); });

  const vorab = () => BILDER.vorrat([...BILDER.adressen(karteHtml(), () => 0), ...BILDER.stil(/\.wk-boot/)]); // js/vorladen.js
  CA.weltkarte = { lauflinie, vorab, aufschliessen, zeichne, kapitel, ortTippen, torTippen, SYMBOL };
})();

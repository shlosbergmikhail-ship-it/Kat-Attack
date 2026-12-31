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
    k7: [282, 650, 200, 282, 762, 430, 748], k5t: [285, 370, 190, 285, 480, 404, 508], k5d: [565, 190, 220, 565, 298, 462, 330], k8: [853, 350, 190, 853, 462, 752, 484], k9: [832, 640, 190, 832, 740, 690, 716], kl: [1218, 365, 145, 1178, 400, 1142, 408], k10: [1375, 300, 190, 1396, 458, 1522, 398]
  };
  const STERN = ['k5d', 'k8', 'k9', 'k7', 'k5t'], OSTEN = [...STERN, 'kl', 'k10', 'tor']; // Stern im Uhrzeigersinn, oben beginnend; OSTEN = alles auf der Sterninsel
  const ORTE = Object.fromEntries(Object.entries(PLATZ).map(([id, p]) => [id, px(p[0], p[1])]));
  const KASTEN = Object.fromEntries(Object.entries(PLATZ).map(([id, p]) => [id, [...px(p[0], p[1]), r1(p[2] * L.w / 1600)]]));
  const schildOrt = id => px(PLATZ[id][3], PLATZ[id][4]), pfoten = id => px(PLATZ[id][5], PLATZ[id][6]);
  const LANDUNG = px(575, 790), POKAL = px(1548, 50), seite = id => (OSTEN.includes(id) ? 'osten' : 'stadt');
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
  const nebel = () => !nebelProbe && !gelichtet && (zuNoch.some(id => OSTEN.includes(id)) || (!geschafft('k6') && !CA.KAPITEL.some(c => OSTEN.includes(c.id) && c.stationen.some(s => CA.starsOf(s.id) > 0))));
  // Ein Turm, zwei Besuche: ab dem Schachcafé geht es unten weiter
  const turmId = () => (geschafft('k5c') || geschafft('k5b') || katzeBei === 'k5b' ? 'k5b' : 'k5');
  // Wo das Kätzchen steht: beim nächsten Ort. Geht es nicht weiter (alles geschafft oder „Fortsetzung folgt“), beim letzten geschafften
  const hier = () => { const n = CA.naechsteStation(), fertig = CA.KAPITEL.filter(c => ORTE[c.id] && CA.kapitelGeschafft(c)); return katzeBei || (n ? CA.KAPITEL[n.ci].id : fertig.length ? fertig[fertig.length - 1].id : 'k1'); };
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
  // Weg des Kätzchens von einem Ort zum nächsten als Punktfolge. Auf der Sterninsel kommt es mit dem Boot am Strand an.
  function lauflinie(von, nach) {
    const A = STERN.includes(nach) && !OSTEN.includes(von) ? LANDUNG : pfoten(von), M = DAVOR[nach] === von || nach === 'kl' ? (STRASSE[nach] || []).map(p => px(...p)) : [];
    return kurve([A, ...M, pfoten(nach)]);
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
  // Was vor einem Kapitel noch fehlt: der Turm ist dunkel, das Bootstor zu, die Kiste auf dem Fischmarkt leer
  const latte = (a, b) => vieleck([a, b, [b[0], b[1] + 6], [a[0], a[1] + 6]], 'fill="#8B8172" stroke="#3A2110" stroke-width="1.5"');
  const BOOTSTOR = vieleck([[113, 353], [113, 318], [119, 304], [130, 297], [146, 294], [162, 297], [174, 307], [182, 322], [184, 356], [168, 364], [140, 361]], 'fill="#6D3F1E" stroke="#3A2110" stroke-width="3" stroke-linejoin="round"')
    + [[127, 300, 357], [141, 296, 361], [155, 297, 362], [170, 305, 362]].map(([x, a, b]) => `<path d="M${P2(x, a)}L${P2(x, b)}" stroke="#4B2A13" stroke-width="2"/>`).join('') + latte([114, 316], [181, 320]) + latte([114, 341], [183, 345]);
  const LEERE_KISTE = vieleck([[326, 466], [327, 446], [338, 438], [351, 431], [375, 431], [389, 437], [394, 445]], 'fill="#43260F"') + vieleck([[326, 466], [327, 458], [393, 439], [394, 445]], 'fill="#5C361A"');
  const NOCH = { k5: () => { const [x, y] = px(70, 40); return `<image href="bilder/katzmattdu-lampe.webp?v=1" x="${x}" y="${y}" width="112.900" height="87.800"/>`; }, k5b: () => `<g class="wk-bootstor${zuNoch.includes('k6') ? ' geht-auf' : ''}">${BOOTSTOR}</g>`, kiste: () => LEERE_KISTE };
  const PFOTE = '<svg viewBox="0 0 48 48" fill="#FF9A11" stroke="#FFF9CF" stroke-width="2.5"><ellipse cx="7" cy="21" rx="5" ry="7"/><ellipse cx="17" cy="11" rx="5" ry="7"/><ellipse cx="31" cy="11" rx="5" ry="7"/><ellipse cx="41" cy="21" rx="5" ry="7"/><path d="M10 36Q10 30 18 23Q24 17 30 23Q38 30 38 36Q37 43 29 40Q24 38 19 40Q10 43 10 36"/></svg>';
  // Gemaltes Vorhängeschloss statt 🔒: Beim Aufschließen klappt der Bügel hoch
  const SCHLOSS = '<svg viewBox="0 0 60 70"><g class="buegel"><path d="M17 36V21a13 13 0 0 1 26 0v15" fill="none" stroke="#4A2A14" stroke-width="13" stroke-linecap="round"/><path d="M17 36V21a13 13 0 0 1 26 0v15" fill="none" stroke="#D9DEE6" stroke-width="6.5" stroke-linecap="round"/></g><rect x="7" y="31" width="46" height="35" rx="9" fill="#F2B33D" stroke="#4A2A14" stroke-width="4"/><path d="M12 41q0-6 6-6h24" fill="none" stroke="#FFE7A3" stroke-width="3.500" stroke-linecap="round"/><g fill="#4A2A14"><ellipse cx="30" cy="53" rx="6" ry="5"/><circle cx="21.500" cy="48" r="2.600"/><circle cx="27" cy="44" r="2.800"/><circle cx="33" cy="44" r="2.800"/><circle cx="38.500" cy="48" r="2.600"/></g></svg>';
  // Boden: goldene Pfoten zum nächsten Ort, der Stern der fünf Orden, Schatten über der Turnierinsel
  function bodenSvg(jetzt) {
    const da = geschafft, C = ORTE.tor;
    const tapsen = (P, art) => P.slice(1, -1).map((p, i) => { const q = P[i + 2], w = Math.round(Math.atan2(q[1] - P[i][1], q[0] - P[i][0]) * 180 / Math.PI + 90); return `<g class="wk-spurpfote" style="animation-delay:-${r1(1.6 - i % 8 * .2)}s" transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${w})"><use href="#wk-pfote"/></g>`; }).join('').replace(/^/, `<g class="${art}">`) + '</g>';
    let s = '<title>Stern der fünf Orden</title><defs><g id="wk-pfote" stroke="#82470F" stroke-width="1.5" fill="#FFDC58"><ellipse rx="9" ry="7" cy="4"/><circle r="3.700" cx="-10" cy="-4"/><circle r="3.700" cx="-4" cy="-10"/><circle r="3.700" cx="4" cy="-10"/><circle r="3.700" cx="10" cy="-4"/></g></defs>';
    if (DAVOR[jetzt] && !OSTEN.includes(jetzt)) s += tapsen(kurve([pfoten(DAVOR[jetzt]), ...STRASSE[jetzt].map(p => px(...p)), pfoten(jetzt)]), 'stadt');
    const spitze = { k5d: [578, 338], k8: [757, 452], k9: [712, 628], k7: [405, 640], k5t: [402, 462] }, S = STERN.map(id => px(...spitze[id])), innen = S.map((p, i) => p.map((v, j) => r1(C[j] + .3 * (v + S[(i + 1) % 5][j] - 2 * C[j]))));
    s += '<g class="osten">' + STERN.map((id, i) => `<polygon points="${[innen[(i + 4) % 5], S[i], innen[i], C].join(' ')}" fill="${da(id) ? '#F2B33D' : '#FFF2C1'}" fill-opacity="${da(id) ? .97 : .42}" stroke="${da(id) ? '#AE742E' : '#FFF9CD'}" stroke-width="3" stroke-linejoin="round"/>`).join('')
      + (torOffen() ? '' : `<ellipse class="wk-schatten" cx="${px(1348, 0)[0]}" cy="${px(0, 345)[1]}" rx="255" ry="172"/>`) + '</g>';
    if (torOffen()) s += tapsen(kurve([C, ...STRASSE.kl.map(p => px(...p)), pfoten('kl')]), 'osten') + (da('kl') ? tapsen(kurve([pfoten('kl'), ...STRASSE.k10.map(p => px(...p)), pfoten('k10')]), 'osten') : '');
    return s;
  }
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
    let s = `<div class="wk-land"><img class="stadt" src="bilder/katzmattdu-stadt.webp?v=1" alt="" draggable="false"><img class="osten" src="bilder/katzmattdu-stern.webp?v=1" alt="" draggable="false"></div>
      <svg width="0" height="0" class="wk-farben" aria-hidden="true"><defs><radialGradient id="wk-sonne"><stop stop-color="#FFFDD5"/><stop offset=".23" stop-color="#FFEB72" stop-opacity=".96"/><stop offset=".63" stop-color="#FFC018" stop-opacity=".58"/><stop offset="1" stop-color="#FFB309" stop-opacity="0"/></radialGradient><linearGradient id="wk-strahl"><stop stop-color="#FFF5A8" stop-opacity="0"/><stop offset="1" stop-color="#FFF8B4" stop-opacity=".85"/></linearGradient><linearGradient id="wk-saal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7A3D1C"/><stop offset=".55" stop-color="#F3A93F"/><stop offset="1" stop-color="#FFDF8E"/></linearGradient></defs></svg>
      <svg class="wk-boden" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true">${bodenSvg(zuNoch.length ? '' : jetzt)}</svg>
      <div class="wk-meer" aria-hidden="true">${geschafft('k2') ? boot(0, 58, 500, 92, 'stadt wiegt') + boot(1, 1540, 640, 66, 'stadt segelt') : ''}${boot(0, 655, 838, 104, 'osten wiegt')}</div>
      <div class="wk-bauten" aria-hidden="true">${bau}</div>`;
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
    if (jetzt && ORTE[jetzt] && !(dunst && OSTEN.includes(jetzt))) { const [x, y] = pfoten(jetzt); s += `<span class="wk-katze ${seite(jetzt)}" aria-hidden="true" style="left:${r1(x - 34)}px;top:${r1(y - 96)}px">${KATZE()}</span>`; }
    if (jetzt && KASTEN[jetzt] && n && !zuNoch.length) { const [x, y] = { k1: px(800, 556), k5: px(196, 96), k5b: px(214, 318), k4: px(824, 196), k10: px(1378, 176), kl: px(1222, 296) }[jetzt] || [KASTEN[jetzt][0], KASTEN[jetzt][1] - KASTEN[jetzt][2] * .3];
      s += `<span class="wk-pin ${seite(jetzt)}" aria-hidden="true" style="left:${x}px;top:${y}px">${PFOTE}</span>`; }
    // Fähre zwischen den Szenen; davor schimmert draußen im Nebel der Pokal
    const faehre = (art, ziel, name, x, y) => { const [a, b] = px(x, y); return `<button type="button" class="wk-faehre ${art}" data-szene="${ziel}" style="left:${a}px;top:${b}px"><b>${name}</b></button>`; };
    s += (dunst ? '' : faehre('stadt', 'stern', 'Zur Sterninsel ›', 1476, 846)) + faehre('osten', 'stadt', '‹ Zur Hafenstadt', 1330, 650);
    { const [x, y] = POKAL; s += `<div class="wk-nebel stadt" aria-hidden="true">${[1, 2, 3].map(i => `<img class="bank${i}" src="bilder/insel-nebel${i}.webp?v=2" alt="" draggable="false">`).join('')}</div><button type="button" class="wk-ziel stadt" aria-label="Etwas Goldenes im Nebel" style="left:${r1(x - 55)}px;top:${r1(y - 55)}px"${dunst ? '' : ' tabindex="-1"'}><img src="bilder/orden-pokal.webp" alt="" draggable="false"></button>`; }
    return s;
  }

  // ---------- Ausschnitt ----------
  // Tablet quer und Computer: die ganze Szene. Hochkant (Handy): in der Stadt nah dran, man wischt zur Seite; auf der Sterninsel passt der ganze Stern ins Bild.
  // Wenn sich der Nebel lichtet, zeigt auch das Handy die ganze Stadt. Der Pokal steht hochkant immer oben im Kopf (Mike 31.12.).
  let ganz = null, masse = { s: 1, nah: false };
  const rolle = () => $('#weltkarte .wk-rolle');
  function hinrollen(id, sanft) {
    const R = rolle(); if (!R || !masse.nah) return;
    const o = (ORTE[id] || ORTE.k1)[0] * masse.s, x = o + 60 < R.clientWidth ? 0 : o - R.clientWidth / 2; // der Westen passt ganz aufs Handy
    if (sanft && R.scrollTo) R.scrollTo({ left: x, behavior: 'smooth' }); else R.scrollLeft = x;
  }
  // in den Platzhalter #weltkarte der Landkarte zeichnen (von showHome aufgerufen)
  function zeichne(opts = {}) {
    const el = $('#weltkarte'); if (!el) return;
    if (opts.welt) { zuNoch = opts.welt.nach.slice(); katzeBei = opts.welt.von; } else if (!opts.bleib) { zuNoch = []; katzeBei = ''; }
    if (!opts.bleib) { ganz = null; nebelProbe = false; szene = null; gelichtet = false; }
    if (zuNoch.some(id => STERN.includes(id)) && !gelichtet) ganz = true;
    const dunst = nebel(), wo = dunst ? 'stadt' : szene || (OSTEN.includes(hier()) ? 'stern' : 'stadt'), stern = wo === 'stern';
    const alt = opts.bleib && !opts.neu && rolle() ? rolle().scrollLeft / masse.s : null;
    const probe = !geschafft('k6') && (nebel() || nebelProbe) && CA.kapitelOffen(kapNr('k7')); // nur im Testmodus
    const B = el.clientWidth || 1180, H = Math.max(420, (probe ? -66 : 0) + (window.innerHeight || 820) - (el.getBoundingClientRect ? Math.max(0, el.getBoundingClientRect().top + (window.scrollY || 0)) : 64) - 8);
    // Quer darf oben und unten etwas Meer wegfallen, dafür wird die Insel größer; links und rechts geht das Meer weiter (Johannes 30.12.)
    const klein = Math.min(B / L.w, H / 872), hoch = B / H < 0.85, nah = hoch ? (stern ? B / 1140 : Math.min(B / 600, H * .94 / L.h)) : klein;
    const wahl = hoch && nah > klein * 1.25, zeigGanz = !wahl || !!ganz, s = zeigGanz ? klein : nah, hoehe = Math.min(L.h * s, wahl ? L.h * s : H), oben = -Math.min(8 * s, (L.h * s - hoehe) / 2);
    masse = { s, nah: !zeigGanz };
    el.className = 'weltkarte insel' + (dunst ? ' neblig' : '') + (wahl && zeigGanz ? ' ueberblick' : '') + (masse.nah ? ' nah' : '') + (!stern && !zeigGanz && s < .52 ? ' eng' : '');
    el.dataset.szene = wo;
    el.style.height = ''; el.style.setProperty('--k', r1(Math.min(stern && hoch ? 2.5 : 1.9, Math.max(1, 1 / s)) * 100) / 100);
    el.innerHTML = `<div class="wk-rolle"><div class="wk-weite" style="width:${Math.round(L.w * s)}px;height:${Math.round(hoehe)}px"><div class="wk-flaeche${opts.zoom ? ' wk-zoom' : ''}" style="width:${L.w}px;height:${L.h}px;top:${r1(oben)}px;transform:scale(${s})">${karteHtml()}</div></div></div>`
      + (wahl || probe ? `<div class="wk-leiste">${wahl ? `<button type="button" class="btn" id="wk-ganz">${zeigGanz ? 'Näher heran' : 'Übersicht'}</button>${dunst ? '' : `<button type="button" class="btn" data-szene="${stern ? 'stadt' : 'stern'}">${stern ? 'Hafenstadt' : 'Sterninsel'}</button>`}` : ''}${probe ? `<button type="button" class="btn" id="wk-lichten">${nebelProbe ? 'Test: Nebel zurück' : 'Test: Zur Sterninsel'}</button>` : ''}</div>` : '')
      + '<div class="wk-hinweis" id="wk-hinweis" aria-live="polite" hidden></div>';
    if (CA.fenster) el.dataset.zeit = CA.fenster.zeit(); // draußen ist dieselbe Tageszeit wie im Fenster
    el.dataset.lage = hoch ? 'hoch' : 'quer';
    el.querySelectorAll('.wk-ort').forEach(b => b.addEventListener('click', () => tippen(b.dataset.id, b)));
    el.querySelector('.wk-heim').addEventListener('click', heimgehen);
    el.querySelectorAll('[data-szene]').forEach(b => b.addEventListener('click', () => { szene = b.dataset.szene; ganz = null; zeichne({ bleib: true, neu: true }); }));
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
    const knopf = el.querySelector('#wk-ganz'); if (knopf) knopf.addEventListener('click', () => { ganz = !zeigGanz; zeichne({ bleib: true }); if (!ganz) hinrollen(hier()); });
    const test = el.querySelector('#wk-lichten'); if (test) test.addEventListener('click', () => { nebelProbe = !nebelProbe; szene = nebelProbe ? 'stern' : null; zeichne({ bleib: true, neu: true }); });
    if (alt !== null && masse.nah) rolle().scrollLeft = alt * masse.s; else hinrollen(hier());
  }
  // Das Kätzchen hüpft eine Punktfolge entlang
  function huepfen(k, P, dauer) {
    const A = P[0], F = [], l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const G = l[l.length - 1] || 1;
    P.forEach((p, i) => { const x = p[0] - A[0], y = p[1] - A[1]; F.push({ transform: `translate(${r1(x)}px, ${r1(y)}px) scale(1.05, .95)`, offset: l[i] / G }); if (i < P.length - 1) { const q = P[i + 1]; F.push({ transform: `translate(${r1((x + q[0] - A[0]) / 2)}px, ${r1((y + q[1] - A[1]) / 2 - 22)}px) rotate(${i % 2 ? 3 : -3}deg)`, offset: (l[i] + l[i + 1]) / 2 / G }); } });
    k.style.zIndex = 9; return k.animate(F, { duration: dauer, easing: 'linear', fill: 'forwards' });
  }
  function heimgehen() {
    const weiter = () => CA.showZimmer(), k = $('#weltkarte .wk-katze'), h = $('#weltkarte .wk-heim'), ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!k || !h || !k.animate || ruhig || h.dataset.los || k.classList.contains('osten')) { if (!h || !h.dataset.los) weiter(); return; }
    h.dataset.los = 1; const a = pfoten(hier()), b = ORTE.heim, n = Math.min(6, Math.max(2, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 130))), D = 170 * n + 260;
    huepfen(k, Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] + 20 - a[1]) * i / n]), D); hinrollen('heim', true); setTimeout(() => { if (h.isConnected) weiter(); }, D + 60);
  }
  // Übergang: Schloss springt auf, der Ort wird farbig, das Kätzchen läuft hin. Nach dem Fischmarkt zieht stattdessen der Nebel ab. Ein Tipp überspringt alles.
  let lauf = 0;
  function aufschliessen() {
    const w = CA.weltNeu && CA.weltNeu(), el = $('#weltkarte'); if (!w || !el || !zuNoch.length) return Promise.resolve();
    if (gelichtet) { gelichtet = false; szene = null; zeichne({ bleib: true }); }
    let F = el.querySelector('.wk-flaeche'); const nr = ++lauf, ids = zuNoch.slice(), ziel = ids[0], K = CA.KAPITEL, q = s => el.querySelector(s), osten = ids.some(id => STERN.includes(id));
    const ruhig = !Element.prototype.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let zu = false, uhren = []; const warte = ms => new Promise(r => uhren.push(setTimeout(r, ms))), da = () => !zu && nr === lauf && F.isConnected;
    const fertig = () => {
      if (zu) return; zu = true; uhren.forEach(clearTimeout); document.removeEventListener('click', tipp, true); if (!F.isConnected || nr !== lauf) return;
      CA.weltGezeigt(); zuNoch = []; katzeBei = ziel; szene = null; if (osten) ganz = null; zeichne({ bleib: true, neu: osten }); $('#weltkarte').classList.add('wk-ruhig');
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
      if (osten) { el.classList.remove('neblig'); klang('farbe'); await warte(2300); if (!da()) return; gelichtet = true; szene = 'stern'; ganz = null; zeichne({ bleib: true, neu: true }); F = el.querySelector('.wk-flaeche'); F.classList.add('wk-ankunft'); await warte(700); if (!da()) return; }
      else hinrollen(ziel, true);
      const knopf = ids.map(id => q(`.wk-ort[data-id="${id}"]`)), schloss = knopf.map(b => b.querySelector('.schloss')).filter(Boolean);
      await warte(osten ? 100 : 650); if (!da()) return;
      schloss.forEach(s => s.classList.add('ruettelt')); klang('ruetteln'); await warte(700); if (!da()) return;
      schloss.forEach(s => s.classList.add('auf')); klang('auf'); await warte(620); if (!da()) return;
      ids.forEach((id, i) => { const g = q(`[data-bau="${id}"]`); if (g) { g.classList.add('erwacht'); g.classList.remove('zu'); } knopf[i].classList.remove('zu'); const sch = knopf[i].nextElementSibling; sch.querySelector('small').textContent = ''; sch.classList.remove('zu'); funken(id, F); });
      klang('farbe'); await warte(1050); if (!da()) return;
      const k = q('.wk-katze'); if (k && ORTE[katzeBei]) {
        if (osten) { k.classList.replace('stadt', 'osten'); k.style.left = LANDUNG[0] - 34 + 'px'; k.style.top = LANDUNG[1] - 96 + 'px'; }
        const P = lauflinie(katzeBei, ziel), D = Math.min(3400, 130 * P.length + 500), A = huepfen(k, P, D);
        for (let i = 0; i < P.length - 1; i++) uhren.push(setTimeout(() => { if (!da()) return; const [a, b] = [P[i], P[i + 1]], t = document.createElement('i'); t.className = 'wk-tapse'; t.style.cssText = `left:${a[0]}px;top:${a[1]}px;rotate:${Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 90)}deg`; t.innerHTML = TAPSE; F.appendChild(t); if (i % 2 === 0) klang('tapp'); }, D * (i + .5) / P.length));
        await warte(D + 250); if (!da()) return; A.cancel();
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
  let uhr = null, breite = window.innerWidth;
  window.addEventListener('resize', () => { clearTimeout(uhr); uhr = setTimeout(() => { if (!$('#weltkarte')) return; if (zuNoch.length && CA.weltNeu && CA.weltNeu()) { zeichne({ bleib: true }); if (!document.querySelector('.vorspann, .vorspann-titel')) aufschliessen(); } else if (window.innerWidth !== breite || window.innerWidth > 700) zeichne({ bleib: true }); breite = window.innerWidth; }, 150); });

  const vorab = () => BILDER.vorrat([...BILDER.adressen(karteHtml(), () => 0), ...BILDER.stil(/\.wk-boot/)]); // js/vorladen.js
  CA.weltkarte = { vorab, aufschliessen, zeichne, kapitel, ortTippen, torTippen, SYMBOL };
})();

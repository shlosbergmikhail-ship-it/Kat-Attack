// Landkarte über den ganzen Bildschirm (Lehrkraft 18.12.2026, Skizze + Sprachnachricht + Prototyp „Weltkarte“):
// Im Zimmer auf die Landkarte an der Wand tippen → die Karte geht über den ganzen Bildschirm auf. Man sieht, wo welches
// Kapitel liegt: links das Katzendorf, oben am Meer der Mäusehafen, rechts die Katzenarena, dann weiter in Schleifen bis
// zum Großen Katzenturnier. Tipp auf einen Ort → direkt der Lernpfad dieses Kapitels (Katzendorf: die Dorfkarte).
// Die Kapitelseite zeigt die Pflichtstationen als Steine auf einem Weg, die freiwilligen am Seitenweg.
// Seit 19.12. (Stern der fünf Orden): Pflichtweg, Stern mit Turniertor, dahinter Turnierlager und Turnier.
// Seit 30.12.2026 (Mike und Johannes): Katzmandu, eine Insel als Schachbrett. Jeder Ort steht auf einem Feld, a1 das Zimmer, h8 das Turnier.
// Bis zum Fischmarkt liegt der Osten im Nebel. Es gibt nur einen Mattturm (a6) für zwei Besuche (k5 oben, k5b unten).
// Freischaltung, Sterne und Orden kommen unverändert aus der App. Bilder: tools/weltkarte/insel.py
(function () {
  const CA = window.CatAttack;
  if (!CA || !CA.intern) return;
  const I = CA.intern, $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const SYMBOL = CA.ORT_SYMBOL || {};
  const kurzName = n => (n === 'Das Große Katzenturnier' ? 'Großes Katzenturnier' : n.replace(/^(Das|Der|Die) /, ''));

  // ---------- Die Insel ----------
  // Fläche 1672 × 941. Das Schachbrett läuft nach hinten leicht zusammen (wie im Bild bilder/insel.webp).
  const L = { w: 1672, h: 941 }, r1 = v => Math.round(v * 10) / 10;
  const FELD = { heim: 'a1', k1: 'b2', k2: 'a4', k3: 'c4', k4: 'c6', k5: 'a6', k5c: 'a2', k5b: 'a6', k6: 'b4', k5t: 'd5', k5d: 'f6', k8: 'h5', k7: 'e2', k9: 'g2', kl: 'g7', k10: 'h8', tor: 'f4' };
  const STERN = ['k5d', 'k8', 'k9', 'k7', 'k5t'], OSTEN = [...STERN, 'kl', 'k10', 'tor']; // Stern im Uhrzeigersinn, oben beginnend
  const punkt = (a, b) => { const y = 117 + 688 * b / (10 - 2 * b / 8), l = 224 - 165 * (y - 117) / 688; return [r1(l + (1672 - 2 * l) * a / 8), r1(y)]; };
  const ORTE = Object.fromEntries(Object.entries(FELD).map(([id, f]) => [id, punkt('abcdefgh'.indexOf(f[0]) + .5, 8.5 - f[1])]));
  // Bildbogen bilder/insel-orte.webp, 6 × 3 Zellen
  const BILD = { heim: 0, k1: 1, k2: 2, k3: 3, k4: 4, k5: 5, k5b: 5, k5c: 6, k6: 7, k6voll: 8, k5t: 9, k5d: 10, k8: 11, k7: 12, k9: 13, kl: 14, k10: 15 };
  // Kasten eines Bauwerks: Mitte und Breite. Der Turm steht auf der Klippe und ragt höher auf
  const KASTEN = Object.fromEntries(Object.entries(ORTE).map(([id, [x, y]]) => {
    const g = (id === 'k5c' ? 7.6 : id === 'heim' ? 7.6 : id === 'tor' ? 6.6 : id === 'k6' ? 7.8 : (id === 'k10' ? 10 : 8.6) + y / 475) * 16.72;
    return [id, id === 'k5' || id === 'k5b' ? [x - 26, y - 62, 218] : [x, y - (id === 'tor' ? 0 : id === 'k5c' ? 36 : id === 'heim' ? 2 : 20), g]];
  }));
  const bild = n => `background-position:${n % 6 * 20}% ${Math.floor(n / 6) * 50}%`;
  // Wo das Kätzchen neben einem Ort steht (Pfoten)
  const KATZE_BEI = { k2: [104, 44], k3: [92, 34], k4: [88, 34], k5: [106, 40], k5b: [106, 40], k6: [84, 34], k9: [-96, 30], k8: [-100, 30], kl: [-94, 34], k10: [108, 44], k5c: [98, 34] };
  const pfoten = id => { const [x, y] = ORTE[id], [dx, dy] = KATZE_BEI[id] || [92, 30]; return [x + dx, y + dy]; };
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

  const geschafft = id => { const c = CA.KAPITEL.find(k => k.id === id); return !!c && CA.kapitelGeschafft(c); };
  const kapNr = id => CA.KAPITEL.findIndex(c => c.id === id);
  // Der Osten bleibt im Nebel, bis der Fischmarkt geschafft ist. Alte Spielstände mit Sternen im Osten sehen ihn gleich frei.
  let nebelProbe = false; // nur wenn im Testmodus alles offen ist: Nebel von Hand lichten
  const nebel = () => !nebelProbe && (zuNoch.some(id => OSTEN.includes(id)) || (!geschafft('k6') && !CA.KAPITEL.some(c => OSTEN.includes(c.id) && c.stationen.some(s => CA.starsOf(s.id) > 0))));
  // Ein Turm, zwei Besuche: ab dem Schachcafé geht es unten weiter
  const turmId = () => (geschafft('k5c') || geschafft('k5b') || katzeBei === 'k5b' ? 'k5b' : 'k5');
  // Wo das Kätzchen steht: beim nächsten Ort. Geht es nicht weiter (alles geschafft oder „Fortsetzung folgt“), beim letzten geschafften
  const hier = () => { const n = CA.naechsteStation(), fertig = CA.KAPITEL.filter(c => ORTE[c.id] && CA.kapitelGeschafft(c)); return katzeBei || (n ? CA.KAPITEL[n.ci].id : fertig.length ? fertig[fertig.length - 1].id : 'k1'); };
  const heimName = () => { const k = CA.progress().kaetzchen, n = (k && k.name || '').trim(); return n ? (/[sßxz]$/i.test(n) ? n + '’' : n + 's') + ' Zuhause' : 'Mein Zimmer'; };
  const ordenZahl = () => { const O = window.ORDEN || []; return [O.filter(o => geschafft(o.kap)).length, O.length]; };
  const torOffen = () => (CA.turniertorOffen ? CA.turniertorOffen() : false);

  // ---------- Wege ----------
  const ZIEHT = { k3: 'Q303 538 401 538 Q498 538 575 466', k5: 'Q435 260 262 300', k5c: 'C150 340 108 368 84 398 Q116 394 134 446 Q150 512 172 558' };
  const strecke = (a, b, mitte = '') => `M${ORTE[a].join(' ')} ${mitte} L${ORTE[b].join(' ')}`;
  const WEGE = { k1: strecke('heim', 'k1'), k2: strecke('k1', 'k2'), k3: strecke('k2', 'k3', ZIEHT.k3), k4: strecke('k3', 'k4'), k5: strecke('k4', 'k5', ZIEHT.k5), k5c: strecke('k5', 'k5c', ZIEHT.k5c) };
  const KUESTENWEG = `M${ORTE.k5.join(' ')} C150 340 112 362 88 392`; // bis zur Bogenbrücke (tools/weltkarte/bruecke.py), sie endet am Schachcafé
  const MARKTWEG = strecke('k5', 'k6', 'Q325 394 401 466'), OSTWEG = strecke('k6', 'tor', 'L401 538 C480 627 737 552 910 493'), LAGERWEG = strecke('tor', 'kl', 'Q1218 375 1235 224'), ZIELWEG = strecke('kl', 'k10');
  const weg = (d, hell) => `<path d="${d}" stroke="#925323" stroke-opacity=".44" stroke-width="19" fill="none"/><path d="${d}" stroke="${hell ? '#FFE074' : '#FFF1C7'}" stroke-opacity="${hell ? 1 : .86}" stroke-width="13" stroke-linecap="round" stroke-dasharray="4 16" fill="none"/>`;
  // Weg des Kätzchens von einem Ort zum nächsten als Punktfolge
  function lauflinie(von, nach) {
    const zurueck = von === 'k5c' && nach === 'k5b', d = zurueck ? WEGE.k5c : nach === 'k6' ? MARKTWEG : STERN.includes(nach) && von === 'k6' ? OSTWEG : nach === 'kl' ? LAGERWEG : nach === 'k10' ? ZIELWEG : WEGE[nach];
    const A = pfoten(von), B = pfoten(nach), P = [A];
    if (d) try { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const l = p.getTotalLength(), n = Math.max(3, Math.round(l / 40)); for (let i = 1; i < n; i++) { const q = p.getPointAtLength(l * (zurueck ? n - i : i) / n); P.push([q.x, q.y + 24]); } } catch (e) { /* dann geradeaus */ }
    P.push(B); return P;
  }

  // ---------- Was nach einem Kapitel auf der Insel bleibt (Zeichnungen aus der Kartenprobe von Mike) ----------
  const reihe = n => Array.from({ length: n }, (_, i) => i);
  const licht = (x, y, r) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="url(#wk-sonne)" class="wk-schein"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * .135)}" fill="#FFFADA"/>`;
  const funkel = (x, y, r, t) => `<g transform="translate(${x} ${y}) scale(${r / 10})"><path class="wk-schein" style="animation-delay:-${t}s" d="M0 -13L2 -3L10 0L2 3L0 13L-2 3L-10 0L-2 -3Z" fill="#FFFFDA" stroke="#FDAD19" stroke-width="1.5"/></g>`;
  const rauch = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${reihe(5).map(i => `<g class="wk-rauch" style="animation-delay:-${i * 1.35}s"><path d="M-12 0Q-16 -9 -6 -10Q-3 -18 6 -12Q17 -13 14 -4Q20 5 9 6Q-4 12 -12 0" fill="#FFF5DF" stroke="#D7C6BB" stroke-width="1.4"/></g>`).join('')}</g>`;
  // Zuschauer auf den Rängen: dieselben gemalten Katzen wie auf der Tribüne im Kapitel (Lage in Bildpunkten der Arena, Pfoten)
  const TRIBUENE = [['creme', 250, 196], ['weiss', 322, 186], ['sw', 440, 186], ['rot', 512, 196], ['plauder', 140, 268], ['grau', 628, 268], ['rot', 292, 262], ['creme', 474, 262], ['sw', 180, 340], ['weiss', 588, 340]];
  const SPUR = {
    k1: () => rauch(-43, -91, .91), k5c: () => rauch(20, -100, .57),
    k3: () => TRIBUENE.map(([wer, x, y], i) => { const g = KASTEN.k3[2], h = g * .165, b = h * .6; return `<image class="wk-fan" style="animation-delay:-${r1(i * 1.7 % 5)}s" href="bilder/rang-${wer}.webp?v=2" x="${r1((x / 768 - .5) * g - b / 2)}" y="${r1((y / 768 - .5) * g - 20 - h)}" width="${r1(b)}" height="${r1(h)}"/>`; }).join(''),
    k4: () => licht(-51, -14, 13) + licht(51, -14, 13) + licht(-22, -42, 11) + licht(22, -42, 11) + funkel(2, -84, 12, 1), // Licht in den Fenstern, Glanz auf dem goldenen König
    k5: () => `<g transform="translate(-27 -136)"><path class="wk-strahl" d="M0 -6L-218 -55V24L0 6Z" fill="url(#wk-strahl)"/>${licht(0, 0, 46)}</g>`,
    k6: () => funkel(48, -45, 10, 1) + funkel(-44, -36, 8, 2),
    k5t: () => reihe(10).map(j => `<circle cx="${(j % 2 ? 1 : -1) * (33 + j % 4 * 6)}" cy="${22 - j * 4}" r="5" stroke="#FFD04C" stroke-width="3" fill="#FFF9DE"/>`).join(''),
    k5d: () => '<path d="M-16 -74L-20 -95L-7 -85L0 -103L8 -85L20 -95L15 -74Z" fill="#FFCE39" stroke="#8A5123" stroke-width="2"/>' + funkel(13, -91, 13, 1),
    k8: () => funkel(50, -77, 14, 0) + funkel(19, -96, 8, 2) + funkel(-22, -81, 11, 1),
    k7: () => reihe(9).map(j => licht((j - 4) * 15, -15 + 8 * Math.cos((j - 4) * .5), 12)).join(''),
    k9: () => reihe(12).map(j => `<g style="animation-delay:-${r1(j * .57)}s" class="wk-gluehwurm">${licht(Math.sin(j * 13) * 70, Math.cos(j * 16) * 36 - 11, 10)}</g>`).join(''),
    kl: () => `<g transform="translate(0 20) scale(.64)">${licht(0, -12, 56)}<g class="wk-flamme"><path d="M-13 0Q-23 -7 -10 -28L-7 -16Q4 -24 0 -43Q29 -15 12 0Z" fill="#FF8718" stroke="#CC511B" stroke-width="2"/><path d="M-7 0Q-12 -7 4 -24Q5 -13 11 -9L8 0Z" fill="#FFF5A2"/></g></g>`,
    k10: () => licht(0, -60, 32) + funkel(-44, -80, 15, 0) + funkel(34, -97, 11, 1)
  };
  const segel = k => `<g class="wk-segelt boot${k}"><g transform="scale(${k ? .68 : .88})"><path d="M-64 4Q-20 1 36 2M-58 10L18 9" stroke="#D9FFF6" fill="none" stroke-width="3" stroke-linecap="round"/><g class="wk-wiegt"><path d="M-32 -11Q0 -7 34 -15L22 -1Q0 5 -23 -1Z" fill="#B14E23" stroke="#5B311B" stroke-width="3"/><path d="M-31 -11Q2 -6 33 -15" fill="none" stroke="#FFC660" stroke-width="3"/><path d="M0 -11V-61" stroke="#683120" stroke-width="3"/><path d="M-3 -54L-28 -18Q-19 -13 -3 -17Z M4 -51Q16 -39 26 -20L4 -16Z" fill="#FFF4CC" stroke="#C68B4B" stroke-width="1.6"/><path d="M0 -62L-20 -58L0 -53Z" fill="${k ? '#43BFFF' : '#EA4938'}"/></g></g></g>`;
  const PFOTE = '<svg viewBox="0 0 48 48" fill="#FF9A11" stroke="#FFF9CF" stroke-width="2.5"><ellipse cx="7" cy="21" rx="5" ry="7"/><ellipse cx="17" cy="11" rx="5" ry="7"/><ellipse cx="31" cy="11" rx="5" ry="7"/><ellipse cx="41" cy="21" rx="5" ry="7"/><path d="M10 36Q10 30 18 23Q24 17 30 23Q38 30 38 36Q37 43 29 40Q24 38 19 40Q10 43 10 36"/></svg>';
  const torBild = offen => `<svg viewBox="0 0 100 100"><path d="M12 91V45A38 38 0 0 1 88 45V91H70V45A20 20 0 0 0 30 45V91Z" fill="#FFCF64" stroke="#884317" stroke-width="4"/><path d="M5 89h30m30 0h30M8 46h24m36 0h24" stroke="#A8642A" stroke-width="8"/><path d="M50 0l6 10 12 2-9 9 2 12-11-6-11 6 2-12-9-9 12-2Z" fill="#FFEC74" stroke="#945320" stroke-width="3"/>${offen ? '<path d="M30 46L7 58v31l23-8M70 46l23 12v31l-23-8" fill="#B46B33" stroke="#784121" stroke-width="3"/>' : '<path d="M30 88V46A20 20 0 0 1 70 46V88Z" fill="#995329" stroke="#542F1D" stroke-width="3"/><path d="M50 31V88M30 46H70M30 80H70" stroke="#64311C" stroke-width="4"/><rect x="38" y="55" width="24" height="19" rx="4" fill="#FFCD53"/><circle cx="50" cy="64" r="4" fill="#724015"/>'}</svg>`;
  // Gemaltes Vorhängeschloss statt 🔒: Beim Aufschließen klappt der Bügel hoch
  const SCHLOSS = '<svg viewBox="0 0 60 70"><g class="buegel"><path d="M17 36V21a13 13 0 0 1 26 0v15" fill="none" stroke="#4A2A14" stroke-width="13" stroke-linecap="round"/><path d="M17 36V21a13 13 0 0 1 26 0v15" fill="none" stroke="#D9DEE6" stroke-width="6.5" stroke-linecap="round"/></g><rect x="7" y="31" width="46" height="35" rx="9" fill="#F2B33D" stroke="#4A2A14" stroke-width="4"/><path d="M12 41q0-6 6-6h24" fill="none" stroke="#FFE7A3" stroke-width="3.500" stroke-linecap="round"/><g fill="#4A2A14"><ellipse cx="30" cy="53" rx="6" ry="5"/><circle cx="21.500" cy="48" r="2.600"/><circle cx="27" cy="44" r="2.800"/><circle cx="33" cy="44" r="2.800"/><circle cx="38.500" cy="48" r="2.600"/></g></svg>';
  // Boden: Wege, Steg, Stern
  function bodenSvg(jetzt) {
    const da = geschafft, frei = da('k6') && !zuNoch.some(id => OSTEN.includes(id)), [cx, cy] = ORTE.tor;
    let s = '<title>Stern der fünf Orden</title>' + Object.keys(WEGE).map(id => weg(id === 'k5c' ? KUESTENWEG : WEGE[id], da(id) || id === jetzt)).join('') + (da('k5c') ? weg(strecke('k5c', 'k1'), true) : '');
    // Wegweiser aus Holz auf den Klippen neben der Brücke: hinunter zum Café, danach zurück zum Turm
    if (jetzt === 'k5c' || jetzt === 'k5b') s += `<g transform="translate(143 388) scale(.8)"><path d="M0 -6V30" stroke="#4A2A14" stroke-width="10" stroke-linecap="round"/><path d="M0 -6V29" stroke="#9A6330" stroke-width="6" stroke-linecap="round"/><g transform="${jetzt === 'k5b' ? 'scale(1 -1) translate(0 20)' : 'translate(0 -20)'}"><path d="M-10 -21H10V-1H20L0 21L-20 -1H-10Z" fill="#E2A65A" stroke="#4A2A14" stroke-width="3.500" stroke-linejoin="round"/><path d="M-6 -17H6V2H11L0 14L-11 2H-6Z" fill="#FFE3A6"/></g></g>`;
    if (da('k5b')) s += weg(MARKTWEG, true);
    if (torOffen()) s += weg(ZIELWEG, da('kl'));
    const spitze = STERN.map(id => ORTE[id]), innen = spitze.map((p, i) => p.map((v, j) => r1([cx, cy][j] + .29 * (v + spitze[(i + 1) % 5][j] - 2 * [cx, cy][j]))));
    s += STERN.map((id, i) => `<polygon points="${[innen[(i + 4) % 5], spitze[i], innen[i], [cx, cy]].join(' ')}" fill="${da(id) ? '#F2B33D' : '#FFF2C1'}" fill-opacity="${da(id) ? .97 : .72}" stroke="#AE742E" stroke-width="3"/>`).join('');
    if (frei || nebelProbe) s += weg(OSTWEG, frei);
    if (torOffen()) s += weg(LAGERWEG, true);
    return s;
  }
  function karteHtml() {
    const K = CA.KAPITEL, n = CA.naechsteStation(), [hat, alle] = ordenZahl(), offen = torOffen(), dunst = nebel(), turm = turmId(), markt = geschafft('k5b');
    const jetzt = hier();
    const bauten = K.map((ch, ci) => ({ id: ch.id, ch, ci, y: ORTE[ch.id] && ORTE[ch.id][1] })).filter(b => b.y && b.id !== (turm === 'k5' ? 'k5b' : 'k5')).concat({ id: 'heim', y: ORTE.heim[1] }, { id: 'tor', y: ORTE.tor[1] }).sort((a, b) => a.y - b.y);
    // Bauwerke von hinten nach vorn
    const bau = bauten.map(({ id, ci }) => {
      const [x, y, g] = KASTEN[id], [px, py] = ORTE[id], O = ci === undefined ? { offen: true } : ortStand(ci), lage = `left:${r1(x - g / 2)}px;top:${r1(y - g / 2)}px;width:${r1(g)}px;height:${r1(g)}px`;
      const cls = ['wk-bau', id === 'heim' ? 'wk-heim-bau' : id === 'tor' ? 'tor' + (offen ? ' offen' : '') : '', O.offen ? '' : 'zu', O.jetzt ? 'jetzt' : '', O.fertig ? 'fertig' : '', OSTEN.includes(id) ? 'osten' : ''].join(' ').replace(/ +/g, ' ').trim();
      // Der Mattturm hat zwei Bilder: Das Bootstor unten ist zu, nach dem zweiten Besuch steht es offen
      const turmBild = id === 'k5' || id === 'k5b', auf = `<i class="wk-turm auf"></i>`, inhalt = id === 'tor' ? torBild(offen) : turmBild ? (markt ? auf + (zuNoch.includes('k6') ? '<i class="wk-turm geht-auf"></i>' : '') : '<i class="wk-turm"></i>') : `<i class="wk-bild" style="${bild(BILD[id === 'k6' && markt ? 'k6voll' : id])}"></i>`;
      const da = [id, ...(id === 'k5b' ? ['k5'] : [])].filter(i => SPUR[i] && geschafft(i));
      const spur = da.length ? `<svg class="wk-spur" viewBox="-300 -300 600 600" style="left:${r1(px - 300 - x + g / 2)}px;top:${r1(py - 300 - y + g / 2)}px">${da.map(i => SPUR[i]()).join('')}</svg>` : '';
      return `<div class="${cls}" data-bau="${id}" style="${lage}">${O.jetzt && !zuNoch.length ? '<i class="wk-glanz"></i>' : ''}${inhalt}${spur}</div>`;
    }).join('');
    let s = `<div class="wk-land"><img src="bilder/insel.webp?v=1" alt="" draggable="false"><img class="meer-l" src="bilder/insel-meer-links.webp?v=1" alt="" draggable="false"><img class="meer-r" src="bilder/insel-meer-rechts.webp?v=1" alt="" draggable="false"></div>
      <svg class="wk-boden" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true">${bodenSvg(zuNoch.length ? '' : jetzt)}</svg>
      ${geschafft('k2') ? `<svg class="wk-meer${geschafft('k5') ? ' heim' : ''}${markt ? ' da' : ''}" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true">${segel(0)}${segel(1)}<g class="wk-kutter">${segel(1).replace('wk-segelt boot1', '')}</g></svg>` : ''}
      <img class="wk-bruecke" src="bilder/insel-bruecke.webp?v=3" alt="" draggable="false">
      <svg width="0" height="0" class="wk-farben" aria-hidden="true"><defs><radialGradient id="wk-sonne"><stop stop-color="#FFFDD5"/><stop offset=".23" stop-color="#FFEB72" stop-opacity=".96"/><stop offset=".63" stop-color="#FFC018" stop-opacity=".58"/><stop offset="1" stop-color="#FFB309" stop-opacity="0"/></radialGradient><linearGradient id="wk-strahl"><stop stop-color="#FFF5A8" stop-opacity="0"/><stop offset="1" stop-color="#FFF8B4" stop-opacity=".85"/></linearGradient></defs></svg>
      <div class="wk-bauten" aria-hidden="true">${bau}</div>`;
    K.forEach((ch, ci) => {
      if (!ORTE[ch.id]) return;
      const id = ch.id, [x, y, g] = KASTEN[id], O = ortStand(ci), weg = id === (turm === 'k5' ? 'k5b' : 'k5') ? ' zweit' : '', b = Math.max(110, Math.min(g, 170));
      const cls = ['wk-ort', ch.stern ? 'stern' : '', O.fertig ? 'fertig' : '', O.offen ? '' : 'zu', O.jetzt ? 'jetzt' : '', O.gold ? 'gold' : '', OSTEN.includes(id) ? 'osten' : ''].join(' ').replace(/ +/g, ' ').trim() + weg;
      const unten = id === 'k5' || id === 'k5b' ? y + 88 : y + g * .36, orden = (window.ORDEN || []).some(o => o.kap === id);
      s += `<button type="button" class="${cls}" data-ort="${ci}" data-id="${id}" aria-label="${esc(ch.titel + ': ' + ch.name + ', ' + O.zeile.replace(/^[^A-Za-zÄÖÜäöüß]+/, ''))}" style="left:${r1(x - b / 2)}px;top:${r1(y - b / 2)}px;width:${r1(b)}px;height:${r1(b)}px"${dunst && OSTEN.includes(id) ? ' tabindex="-1"' : ''}>${O.offen ? '' : `<span class="wk-wappen schloss" aria-hidden="true">${SCHLOSS}</span>`}${O.fertig ? `<span class="wk-marke${orden || id === 'k10' ? ' mit-orden' : ''}" aria-hidden="true">${orden || id === 'k10' ? '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8Z" fill="#FFF6D0" stroke="#7A3F0E" stroke-width="1.600" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 5L19 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'}</span>` : ''}</button>
        <span class="wk-schild${O.offen ? '' : ' zu'}${O.gold ? ' gold' : ''}${O.jetzt ? ' jetzt' : ''}${OSTEN.includes(id) ? ' osten' : ''}${weg}" style="left:${r1(x)}px;top:${r1(unten)}px"><b>${esc(id === 'k5b' ? 'Mattturm' : kurzName(ch.name))}</b><small class="${O.fertig ? 'ok' : O.jetzt ? 'weiter' : ''}">${O.zeile}</small></span>`;
    });
    { const [x, y, g] = KASTEN.heim, n1 = heimName(); s += `<button type="button" class="wk-heim" aria-label="${esc(n1)}: zurück ins Zimmer" style="left:${r1(x - g / 2)}px;top:${r1(y - g / 2)}px;width:${r1(g)}px;height:${r1(g)}px"></button><span class="wk-heim-schild" style="left:${r1(x)}px;top:${r1(y + g * .36)}px"><b>${esc(n1)}</b></span>`; }
    { const [x, y, g] = KASTEN.tor; s += `<button type="button" class="wk-tor osten${offen ? ' offen' : ''}" id="wk-tor" aria-label="Turniertor: ${offen ? 'offen' : 'zu'}, ${hat} von ${alle} Orden" style="left:${r1(x - g / 2)}px;top:${r1(y - g / 2)}px;width:${r1(g)}px;height:${r1(g)}px"${dunst ? ' tabindex="-1"' : ''}><small>${hat}/${alle}</small></button>`; }
    if (jetzt && ORTE[jetzt] && !(dunst && OSTEN.includes(jetzt))) { const [x, y] = pfoten(jetzt); s += `<span class="wk-katze" aria-hidden="true" style="left:${r1(x - 34)}px;top:${r1(y - 96)}px">${KATZE()}</span>`; }
    if (jetzt && KASTEN[jetzt] && n && !zuNoch.length) { const [x, y, g] = KASTEN[jetzt], turmDa = jetzt === 'k5' || jetzt === 'k5b', [dx, dy] = { k1: [-66, 18], k2: [-58, 34], k3: [-78, 30], k5c: [-74, 34] }[jetzt] || [0, 0]; // nicht auf den Schildern dahinter
      s += `<span class="wk-pin${OSTEN.includes(jetzt) ? ' osten' : ''}" aria-hidden="true" style="left:${r1(x + (turmDa ? 74 : dx))}px;top:${r1(turmDa ? y - 74 : y - g * .56 + dy)}px">${PFOTE}</span>`; }
    // Nebel über dem Osten, der Pokal schimmert durch
    { const [x, y] = ORTE.k10; s += `<div class="wk-nebel" aria-hidden="true">${[1, 2, 3].map(i => `<img class="bank${i}" src="bilder/insel-nebel${i}.webp?v=2" alt="" draggable="false">`).join('')}</div><button type="button" class="wk-ziel" aria-label="Etwas Goldenes im Nebel" style="left:${r1(x - 90)}px;top:${r1(y - 110)}px"${dunst ? '' : ' tabindex="-1"'}><i class="wk-bild" style="${bild(16)}"></i></button>`; }
    return s;
  }

  // ---------- Ausschnitt ----------
  // Tablet quer und Computer: die ganze Insel. Hochkant (Handy): nah dran, man wischt zur Seite. Ganz am Anfang und wenn sich der Nebel lichtet,
  // zeigt auch das Handy die ganze Insel, damit man den Pokal im Nebel sieht (Mike 30.12.).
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
    if (!opts.bleib) { ganz = null; nebelProbe = false; }
    if (zuNoch.some(id => STERN.includes(id))) ganz = true;
    const alt = opts.bleib && rolle() ? rolle().scrollLeft / masse.s : null;
    const probe = !geschafft('k6') && (nebel() || nebelProbe) && CA.kapitelOffen(kapNr('k7')); // nur im Testmodus
    const B = el.clientWidth || 1180, H = Math.max(420, (probe ? -66 : 0) + (window.innerHeight || 820) - (el.getBoundingClientRect ? Math.max(0, el.getBoundingClientRect().top + (window.scrollY || 0)) : 64) - 8);
    // Quer darf oben und unten etwas Meer wegfallen, dafür wird die Insel größer; links und rechts geht das Meer weiter (Johannes 30.12.)
    const klein = Math.min(B / L.w, H / 872), hoch = B / H < 0.85, nah = hoch ? Math.min(B / 700, H * .84 / L.h) : klein;
    const wahl = hoch && nah > klein * 1.25, zeigGanz = !wahl || (ganz === null ? !geschafft('k1') && !zuNoch.length : ganz), s = zeigGanz ? klein : nah, dunst = nebel(), hoehe = Math.min(L.h * s, wahl ? L.h * s : H), oben = -Math.min(8 * s, (L.h * s - hoehe) / 2);
    masse = { s, nah: !zeigGanz };
    el.className = 'weltkarte insel' + (dunst ? ' neblig' : '') + (wahl && zeigGanz ? ' ueberblick' : '') + (masse.nah ? ' nah' : '') + (!zeigGanz && s < .52 || !wahl && s < .52 ? ' eng' : '');
    el.style.height = ''; el.style.setProperty('--k', r1(Math.min(1.9, Math.max(1, 1 / s)) * 100) / 100);
    el.innerHTML = `<div class="wk-rolle"><div class="wk-weite" style="width:${Math.round(L.w * s)}px;height:${Math.round(hoehe)}px"><div class="wk-flaeche${opts.zoom ? ' wk-zoom' : ''}" style="width:${L.w}px;height:${L.h}px;top:${r1(oben)}px;transform:scale(${s})">${karteHtml()}</div></div></div>`
      + (wahl || probe ? `<div class="wk-leiste">${wahl ? `<button type="button" class="btn" id="wk-ganz">${zeigGanz ? 'Näher heran' : 'Ganze Insel'}</button>` : ''}${probe ? `<button type="button" class="btn" id="wk-lichten">${nebelProbe ? 'Test: Nebel zurück' : 'Test: Nebel lichten'}</button>` : ''}</div>` : '')
      + '<div class="wk-hinweis" id="wk-hinweis" aria-live="polite" hidden></div>';
    if (CA.fenster) el.dataset.zeit = CA.fenster.zeit(); // draußen ist dieselbe Tageszeit wie im Fenster
    el.dataset.lage = hoch ? 'hoch' : 'quer';
    el.querySelectorAll('.wk-ort').forEach(b => b.addEventListener('click', () => tippen(b.dataset.id, b)));
    el.querySelector('.wk-heim').addEventListener('click', heimgehen);
    const tor = el.querySelector('#wk-tor'); tor.addEventListener('click', () => torTippen(tor));
    const ziel = el.querySelector('.wk-ziel'); ziel.addEventListener('click', () => hinweis('Ganz hinten auf der Insel glänzt etwas Goldenes. Hol dir die Orden, dann lichtet sich der Nebel!', 4200));
    // Kinderfinger: Ein Tipp daneben wählt den nächstgelegenen Ort (Mike 30.12.). Tastatur und Vorlesehilfe treffen die Knöpfe selbst (detail 0).
    el.querySelector('.wk-flaeche').addEventListener('click', e => {
      if (!e.detail || !e.isTrusted) return;
      const r = el.querySelector('.wk-flaeche').getBoundingClientRect(), x = (e.clientX - r.left) / masse.s, y = (e.clientY - r.top) / masse.s;
      let best = null, d = Math.max(34 / masse.s, 100);
      [...el.querySelectorAll('.wk-ort:not(.zweit), .wk-heim, .wk-tor, .wk-ziel')].forEach(b => {
        const id = b.dataset.id || (b.classList.contains('wk-heim') ? 'heim' : b.id === 'wk-tor' ? 'tor' : 'ziel'), zu = nebel();
        if (id === 'ziel' ? !zu : zu && OSTEN.includes(id)) return;
        const [mx, my] = id === 'ziel' ? [ORTE.k10[0], ORTE.k10[1] - 20] : KASTEN[id], w = Math.hypot(x - mx, y - my); if (w < d) { d = w; best = b; }
      });
      e.stopPropagation(); e.preventDefault(); if (best) best.click();
    }, true);
    const knopf = el.querySelector('#wk-ganz'); if (knopf) knopf.addEventListener('click', () => { ganz = !zeigGanz; zeichne({ bleib: true }); if (!ganz) hinrollen(hier()); });
    const test = el.querySelector('#wk-lichten'); if (test) test.addEventListener('click', () => { nebelProbe = !nebelProbe; zeichne({ bleib: true }); });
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
    if (!k || !h || !k.animate || ruhig || h.dataset.los) { if (!h || !h.dataset.los) weiter(); return; }
    h.dataset.los = 1; const a = pfoten(hier()), b = ORTE.heim, n = Math.min(6, Math.max(2, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 130))), D = 170 * n + 260;
    huepfen(k, Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] + 20 - a[1]) * i / n]), D); hinrollen('heim', true); setTimeout(() => { if (h.isConnected) weiter(); }, D + 60);
  }
  // Übergang: Schloss springt auf, der Ort wird farbig, das Kätzchen läuft hin. Nach dem Fischmarkt zieht stattdessen der Nebel ab. Ein Tipp überspringt alles.
  let lauf = 0;
  function aufschliessen() {
    const w = CA.weltNeu && CA.weltNeu(), el = $('#weltkarte'); if (!w || !el || !zuNoch.length) return Promise.resolve();
    const nr = ++lauf, ids = zuNoch.slice(), ziel = ids[0], K = CA.KAPITEL, F = el.querySelector('.wk-flaeche'), q = s => el.querySelector(s), osten = ids.some(id => STERN.includes(id));
    const ruhig = !Element.prototype.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let zu = false, uhren = []; const warte = ms => new Promise(r => uhren.push(setTimeout(r, ms))), da = () => !zu && nr === lauf && F.isConnected;
    const fertig = () => {
      if (zu) return; zu = true; uhren.forEach(clearTimeout); document.removeEventListener('click', tipp, true); if (!F.isConnected || nr !== lauf) return;
      CA.weltGezeigt(); zuNoch = []; katzeBei = ziel; zeichne({ bleib: true }); $('#weltkarte').classList.add('wk-ruhig');
      if (!osten) hinrollen(ziel);
      const s = $(`#weltkarte .wk-ort[data-ort="${kapNr(ziel)}"]`); if (s) s.classList.add('eben-auf');
      hinweis(ids.length > 1 ? 'Neue Welten sind offen! Such dir eine aus.' : ziel === 'k5b' ? 'Das Bootstor klemmt! Tippe auf den Mattturm.' : `${K[kapNr(ziel)].name} ist jetzt offen! Tippe darauf.`, 5200);
    };
    const tipp = e => { if (e.target.closest && e.target.closest('.overlay, #z-zimmer')) return; e.preventDefault(); e.stopPropagation(); fertig(); };
    if (ruhig) { fertig(); return Promise.resolve(); }
    setTimeout(() => { if (!zu) document.addEventListener('click', tipp, true); }, 0);
    return (async () => {
      await warte(650); if (!da()) return;
      const knopf = ids.map(id => q(`.wk-ort[data-id="${id}"]`)), schloss = knopf.map(b => b.querySelector('.schloss')).filter(Boolean);
      if (osten) { el.classList.remove('neblig'); klang('farbe'); await warte(2300); if (!da()) return; }
      else hinrollen(ziel, true);
      await warte(osten ? 100 : 650); if (!da()) return;
      schloss.forEach(s => s.classList.add('ruettelt')); klang('ruetteln'); await warte(700); if (!da()) return;
      schloss.forEach(s => s.classList.add('auf')); klang('auf'); await warte(620); if (!da()) return;
      ids.forEach((id, i) => { const g = q(`[data-bau="${id}"]`); if (g) { g.classList.add('erwacht'); g.classList.remove('zu'); } knopf[i].classList.remove('zu'); const sch = knopf[i].nextElementSibling; sch.querySelector('small').textContent = ''; sch.classList.remove('zu'); funken(id, F); });
      klang('farbe'); await warte(1050); if (!da()) return;
      const k = q('.wk-katze'); if (k && ORTE[katzeBei]) {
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
    w.innerHTML = `<div class="wk-wahl-karte"><h2>Der Mattturm</h2>${zeile('k5', 'Hinauf zur Laterne')}${zeile('k5b', 'Hinunter zum Bootstor')}<button type="button" class="linkbtn" data-wohin="">Zurück zur Insel</button></div>`;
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

  const vorab = () => BILDER.vorrat([...BILDER.adressen(karteHtml(), () => 0), ...BILDER.stil(/\.wk-(bild|turm)/)]); // js/vorladen.js
  CA.weltkarte = { vorab, aufschliessen, zeichne, kapitel, ortTippen, torTippen, SYMBOL };
})();

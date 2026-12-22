// Hafenkarte für Kapitel 2 (Lehrkraft 22.12.2026: „Kapitel 2 identisch wie Kapitel 1 vom Aufbau, im Sinne der Karte“):
// gleiche Länder und Gangart-Wege wie das Katzendorf, je Figur „… schlägt“ und „Der fleißige …“, Hafenplatz mit Prüfung.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window;
  await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, MH = CA.maeusehafen, KD = CA.katzendorf;
  let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const P = CA.progress(); P.kaetzchen = { variante: 'grau', name: '' }; P.seen = { 'prolog-start': 1, 'k1-start': 1, 'k2-start': 1 };
  const weg = () => doc.querySelectorAll('.overlay').forEach(o => o.remove());
  const text = () => (doc.querySelector('#kd-mira') || {}).textContent || '';
  const titel = () => (doc.querySelector('.kd-titel') || {}).textContent || '';
  const stein = id => doc.querySelector(`.kd-stein[data-kd="${id}"]`);
  const ci = CA.KAPITEL.findIndex(c => c.id === 'k2'), K2 = CA.KAPITEL[ci];

  t(!!MH && MH.ci === ci && MH.LAENDER.length === 7 && CA.karten[0] === KD && CA.karten[ci] === MH, 'Hafenkarte da: sieben Länder, Katzendorf und Mäusehafen in CatAttack.karten');
  t(MH.LAENDER.map(L => L.name).join() === 'Turm-Kai,Läufer-Mole,Damen-Werft,Königs-Leuchtturm,Springer-Strand,Bauern-Dock,Hafenplatz', 'Länder: Turm-Kai, Läufer-Mole, Damen-Werft, Königs-Leuchtturm, Springer-Strand, Bauern-Dock, Hafenplatz');
  { const alle = MH.LAENDER.flatMap(L => [...L.teile.map(x => x.id), ...L.abs.map(x => x.id)]).sort(), soll = K2.stationen.map(s => s.id).sort();
    t(JSON.stringify(alle) === JSON.stringify(soll), 'Alle Stationen von Kapitel 2 stehen genau einmal auf der Karte (' + alle.length + ')'); }
  t(MH.LAENDER.every((L, i) => L.tint === KD.LAENDER[i].tint && L.muster === KD.LAENDER[i].muster && JSON.stringify(L.weg) === JSON.stringify(KD.LAENDER[i].weg)),
    'Gleiche Farben, Muster und Gangart-Wege wie im Katzendorf');
  t(MH.LAENDER.every(L => [...L.teile, ...L.abs].every(x => MH.landVon(x.id) === MH.LAENDER.indexOf(L))), 'Jede Station liegt im Land ihrer Gruppe');
  // Lehrkraft 22.12.: jede Stufe ein eigener Stein und eine eigene Station (erste Stufe mit der alten id)
  { const st = id => CA.findStation(id).st, T = MH.LAENDER[0].teile.map(x => x.id).join();
    t(T === 'k2-schlagen,k2-schlagen-2,k2-schlagen-3,k1-turm3,k1-turm3-2,k1-turm3-3,k1-turm3-4,k1-turm3-5', 'Turm-Kai: 3 Stufen „Der Turm schlägt“, 5 Stufen „Der fleißige Turm“, jede ein Stein');
    t(st('k2-schlagen').schwarz.join() === '2' && st('k2-schlagen-3').schwarz.join() === '3' && st('k2-schlagen-2').vorfuehrung === false && st('k2-schlagen').vorfuehrung !== false
      && st('k1-turm3-5').maeuse.join() === '5' && st('k1-turm3-5').rundeAb === 4 && /Stufe 5/.test(st('k1-turm3-5').titel), 'Stufen: je eine Runde, Vorführung nur in Stufe 1, Schwierigkeit wie vorher (rundeAb)');
    t(K2.stationen.length === 49 && MH.LAENDER.map(L => L.teile.length).join() === '8,8,8,3,9,8,4', 'Kapitel 2: 49 Stationen, Steine je Land 8, 8, 8, 3, 9, 8, 4');
    t(MH.LAENDER[0].teile.filter(x => x.name !== false).map(x => x.id).join() === 'k2-schlagen,k1-turm3', 'Nur der erste Stein einer Station trägt ihren Namen'); }
  t(MH.LAENDER.every(L => L.teile.every(x => x.steine.length === 1 && x.steine[0])) && MH.LAENDER.every((L, l) => l === 4 || L.teile.every(x => L.weg.some((q, k) => k && (([a, b], [c, d], [e, f]) => Math.abs((c - a) * (f - b) - (d - b) * (e - a)) < 1 && e >= Math.min(a, c) && e <= Math.max(a, c) && f >= Math.min(b, d) && f <= Math.max(b, d))(L.weg[k - 1], q, x.steine[0])))),
    'Jeder Stein hat einen Platz und liegt genau auf dem Weg');
  t(MH.LAENDER[6].abs.length === 1 && MH.LAENDER[6].abs[0].id === 'k1-zaehlen' && CA.findStation('k1-zaehlen').st.bonus, 'Hafenplatz: „Worauf passt die Figur auf?“ als Extra-Station daneben');

  // Kapitel 2 ist zu: Landkarte, Kapitelort wackelt nur
  CA.KAPITEL[0].stationen.forEach(s => { P.stars[s.id] = 2; });
  t(CA.kapitelOffen(ci), 'Nach Kapitel 1 ist der Mäusehafen offen');
  CA.showHome(); await sleep(50);
  const knopf = doc.querySelector(`.kd-rein[data-karte="${ci}"]`);
  t(!!knopf && /In den Mäusehafen/.test(knopf.textContent) && !!doc.querySelector('#kd-rein'), 'Landkarte (Liste): „⚓ In den Mäusehafen“ neben „🏡 Ins Katzendorf“');
  knopf.click(); await sleep(50);
  t(!!doc.querySelector('.kd-welt') && /Kapitel 2 · Turm-Kai/.test(titel()) && doc.querySelector('#app').classList.contains('kd-view'), 'Knopf öffnet die Hafenkarte direkt am Turm-Kai');
  t(/Kapitän Flosse/.test(doc.querySelector('.kd-blase b').textContent) && /Ahoi, willkommen im Mäusehafen/.test(text()), 'Kapitän Flosse begrüßt im Mäusehafen');
  t(stein('k2-schlagen').classList.contains('jetzt') && stein('k1-turm3').classList.contains('zu') && doc.querySelectorAll('.kd-nebel').length === 6, 'Erster Stein leuchtet, Stein 2 noch zu, sechs Länder im Nebel');
  t(!!stein('k1-turm3').querySelector('svg') && /Der fleißige Turm/.test([...doc.querySelectorAll('.kd-name')].map(e => e.textContent).join()), 'Stein 2 hat das Symbol „fleißig“ und heißt „Der fleißige Turm“');
  t(/Kapitel 3/.test(doc.querySelector('.kd-hafen').textContent) && /Katzenarena/.test(doc.querySelector('.kd-hafen').textContent), 'Am rechten Rand wartet Kapitel 3, die Katzenarena');
  P.stars['k2-schlagen'] = 2; MH.land(0); await sleep(30);
  t(stein('k2-schlagen-2').classList.contains('jetzt') && /Stufe 2/.test(text()) && /2/.test(stein('k2-schlagen-2').textContent), 'Stufe 1 geschafft: Stein „Stufe 2“ leuchtet');
  delete P.stars['k2-schlagen']; MH.land(0); await sleep(30);
  stein('k1-turm3').click(); await sleep(30);
  t(/noch zu/.test(text()), 'Gesperrter Stein: Hinweis statt Station');
  stein('k2-schlagen').click(); await sleep(150); weg();
  t(/Der Turm schlägt/.test(doc.querySelector('.topbar .title').textContent), 'Erster Stein öffnet „Der Turm schlägt“');
  doc.querySelector('.topbar .back').click(); await sleep(50);
  t(/Turm-Kai/.test(titel()), 'Zurück aus der Station: wieder am Turm-Kai');

  K2.stationen.filter(s => s.gruppe === 'Turm').forEach(s => { P.stars[s.id] = 2; }); MH.land(0); await sleep(30);
  P.stars['k2-schlagen'] = 3; MH.land(0); await sleep(30);
  t(doc.querySelector('[data-kdb="0"]').classList.contains('auf') && /Läufer-Mole/.test(text()), 'Alle acht Turm-Steine geschafft: Brücke offen, drüben die Läufer-Mole');
  doc.querySelector('[data-kdb="0"]').click(); await sleep(50);
  t(/Läufer-Mole/.test(titel()) && /Willkommen an der Läufer-Mole! Der Läufer schlägt schräg/.test(text()) && doc.querySelectorAll('.kd-nebel').length === 5, 'Über die Brücke: Läufer-Mole mit Begrüßung, ein Land weniger im Nebel');

  // Springer-Strand mit Pferdeäpfeln als drittem Stein
  K2.stationen.filter(s => ['Läufer', 'Dame', 'König', 'Springer'].includes(s.gruppe) && s.typ !== 'apples2').forEach(s => { P.stars[s.id] = 2; });
  MH.zeige('k2-aepfel'); await sleep(30);
  t(/Springer-Strand/.test(titel()) && stein('k2-aepfel').classList.contains('jetzt') && /Pferdeäpfel mit Schlagen/.test(text()), 'Springer-Strand: Stein 3 „Pferdeäpfel mit Schlagen“ leuchtet');

  // Hafenplatz: Felder zählen, dann Prüfung; Extra-Station freiwillig
  K2.stationen.forEach(s => { if (!s.boss && !s.bonus) P.stars[s.id] = 2; });
  MH.zeige('k2-boss'); await sleep(30);
  t(/Hafenplatz/.test(titel()) && stein('k2-boss').classList.contains('jetzt') && /meine Prüfung/.test(text()) && /freiwillig/.test(doc.querySelector('.kd-abs[data-kd="k1-zaehlen"]').textContent), 'Hafenplatz: Prüfung leuchtet, „Worauf passt die Figur auf?“ freiwillig');
  t(!doc.querySelector('[data-kdb="6"]').classList.contains('auf') && doc.querySelectorAll('.kd-nebel').length === 0, 'Brücke zur Katzenarena noch zu, kein Nebel mehr');
  P.stars['k2-boss'] = 2; MH.zeige('k2-boss'); await sleep(30);
  t(doc.querySelector('[data-kdb="6"]').classList.contains('auf') && /zur Katzenarena/.test(doc.querySelector('.kd-bruecke-zeile:last-of-type, .kd-welt').textContent), 'Prüfung geschafft: Brücke „zur Katzenarena“ offen');

  // Weltkarte: Mäusehafen antippen führt auf die Hafenkarte; Rückweg aus Stationen auch
  CA.openStation(ci, 0); await sleep(120); weg();
  doc.querySelector('.topbar .back').click(); await sleep(40);
  t(!!doc.querySelector('.kd-welt') && /Turm-Kai/.test(titel()), 'Zurück aus einer Kapitel-2-Station: Hafenkarte');
  KD.land(0); await sleep(20);
  t(/Kapitel 1 · Turm-Land/.test(titel()) && /Meisterin Mira/.test(doc.querySelector('.kd-blase b').textContent), 'Katzendorf unverändert: Turm-Land mit Meisterin Mira');
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

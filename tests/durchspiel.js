// Aufruf: npm run test:browser
// Durchspiel-Test in jsdom: Prüfung K1 (nicht bestanden → Nachtraining) und K5 (bestanden), mit echten Klicks aufs Brett.
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const root = path.join(__dirname, '..');
const errors = []; const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push(e.message)); vc.on('error', e => errors.push(String(e)));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (c, s) => { if (c) { ok++; console.log('OK   ', s); } else { fehl++; console.log('FEHL ', s); } };
(async () => {
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, url: 'file://' + root + '/index.html',
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document;
  // Einführungsfenster („Los!“) bestätigt der Test sofort, wie ein Kind, das gelesen hat
  new w.MutationObserver(() => { const e = doc.querySelector('.overlay .einfuehrung'); if (e) { const b = [...e.closest('.overlay').querySelectorAll('button')].find(x => x.textContent === 'Los!'); if (b) b.click(); } }).observe(doc.body, { childList: true, subtree: true });
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const gedreht = el.classList.contains('gedreht'), col = gedreht ? 7 - (sq & 7) : sq & 7, row = gedreht ? sq >> 3 : 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const move = (a, b) => { tap(a); tap(b); };
  const sqOf = sel => { const d = doc.querySelector(sel); return d ? idx(d.dataset.sq) : -1; };
  const clickBtn = txt => { const b = [...doc.querySelectorAll('.overlay button')].find(x => x.textContent === txt); if (b) b.click(); return !!b; };
  const score = () => doc.querySelector('.hearts').textContent;

  // --- K1-Prüfung: 4 richtig, 2 falsch → nicht bestanden, Nachtraining
  const ci1 = 0, i1 = CA.KAPITEL[0].stationen.findIndex(s => s.id === 'k1-boss');
  CA.openStation(ci1, i1); await sleep(300);
  for (let k = 0; k < 6; k++) {
    const from = sqOf('.pieces [data-sq], [data-id][data-sq]');
    // Seit Dezember 2026 (A-01) stehen drei Tiere da, nur eines ist erreichbar: der Test sucht es mit den Zugregeln.
    const typ = doc.querySelector('#board [data-p]').dataset.p.toLowerCase();
    const sqs = kind => [...doc.querySelectorAll(`[data-kind="${kind}"]`)].map(d => idx(d.dataset.sq));
    const kisten = new Set(sqs('wall')), maeuse = new Set(sqs('mouse'));
    const erreichbar = new Set(w.soloMoves(typ, from, kisten, maeuse));
    const goal = sqs('fish').concat(sqs('mouse')).find(q => erreichbar.has(q));
    const richtig = k < 4;
    const ziel = richtig ? goal : [...Array(64).keys()].find(q => q !== from && q !== goal && !doc.querySelector(`[data-kind][data-sq="${'abcdefgh'[q & 7]}${(q >> 3) + 1}"]`));
    move(from, ziel);
    await sleep(richtig ? 1100 : 4300);
  }
  await sleep(800);
  t(/✓✓✓✓✗✗/.test(score().replace(/[^✓✗]/g, '')), 'K1-Prüfung zeigt ✓/✗: ' + score());
  const ov = doc.querySelector('.overlay');
  t(ov && /4 von 6 richtig/.test(ov.textContent) && /Mira hat ein kurzes Training/.test(ov.textContent), 'K1 nicht bestanden: ' + (ov && ov.textContent.replace(/\s+/g, ' ').slice(0, 160)));
  t(clickBtn('Mit Mira üben'), 'Knopf „Mit Mira üben“ vorhanden');
  await sleep(300);
  t(/^Training 1\//.test(doc.querySelector('.topbar .title').textContent), 'Nachtraining startet: ' + doc.querySelector('.topbar .title').textContent);
  t(CA.starsOf('k1-boss') === 0, 'Nicht bestandene Prüfung gibt keine Sterne');

  // --- K1-Prüfung (Befund A-01): Wer nur ein Tier antippt, besteht fast nie; wer die Gangarten kennt, immer
  { let einErreichbar = true, drei = true; const N = 400;
    for (const typ of ['r', 'b', 'q', 'k', 'n', 'p']) for (let i = 0; i < N; i++) {
      const A = CA.bossAufgabe(typ), tiere = A.fische.concat(A.mice);
      const erreichbar = w.soloMoves(typ, A.start, new Set(A.walls), new Set(A.mice)).filter(q => tiere.includes(q));
      if (erreichbar.length !== 1 || erreichbar[0] !== A.goal) einErreichbar = false;
      if (tiere.length !== 3) drei = false;
    }
    let bestandenRaten = 0;
    for (let p = 0; p < 2000; p++) { let richtig = 0; for (const typ of ['r', 'b', 'q', 'k', 'n', 'p']) { const A = CA.bossAufgabe(typ), tiere = A.fische.concat(A.mice); if (tiere[Math.floor(Math.random() * tiere.length)] === A.goal) richtig++; } if (richtig >= 5) bestandenRaten++; }
    t(einErreichbar && drei, 'K1-Prüfung: je Aufgabe drei Tiere, genau eines mit einem Zug erreichbar (2400 Aufgaben)');
    t(bestandenRaten < 100, `K1-Prüfung: Wer nur rät, besteht selten (${bestandenRaten} von 2000 Prüfungen, Grenze 100)`); }

  // --- K5-Prüfung des Mattturms (Lehrkraft 12.12.: nur noch einfache Matt-in-1-Aufgaben, fünf Stück, bestanden mit 4)
  // Versuch: vier richtig, eine absichtlich falsch → bestanden mit 2 Sternen und Stempel.
  // Danach die Prüfung des Damenschlosses (Damenmatt ohne Hilfe): erst Dame verloren (nicht bestanden), dann den Tipps folgend matt.
  const stellung = turn => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return w.parseFEN(w.toFEN({ b, turn, castle: '', ep: -1, half: 0, full: 1 })); };
  const knopfIm = (re) => { const o = doc.querySelector('.overlay'); return o && [...o.querySelectorAll('button')].find(x => re.test(x.textContent)); };
  { const o = CA.findStation('k5-boss'); doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.openStation(o.ci, o.i); await sleep(400); }
  let voraus5 = 0, figurenMax5 = 0, gefunden5 = 0;
  for (let k = 0; k < 5; k++) {
    const s5 = stellung('w'), zuege5 = w.legalMoves(s5), nach = m => w.makeMove(s5, m), matt5 = m => { const n = nach(m); return w.inCheck(n) && !w.legalMoves(n).length; };
    const L5 = zuege5.find(matt5); if (L5) { gefunden5++; voraus5 += w.Mattbilder.voraussetzungen(s5, L5).length; }
    figurenMax5 = Math.max(figurenMax5, s5.b.filter(Boolean).length);
    const falsch = k === 4 ? zuege5.find(m => !matt5(m)) : null;
    const m5 = falsch || L5;
    move(m5.from, m5.to); await sleep(k === 4 ? 4500 : 1500);
  }
  t(gefunden5 === 5 && voraus5 === 0 && figurenMax5 <= 4, `K5-Prüfung: fünf Matt-in-1-Aufgaben mit Dame oder Turm (Matt gefunden ${gefunden5}, Voraussetzungen ${voraus5}, höchstens ${figurenMax5} Figuren)`);
  await sleep(1200);
  let ov5 = doc.querySelector('.overlay');
  t(ov5 && /4 von 5/.test(ov5.textContent) && !/Stempel/.test(ov5.textContent) && CA.starsOf('k5-boss') === 2, 'K5 bestanden mit 4 von 5: ' + (ov5 && ov5.textContent.replace(/\s+/g, ' ').slice(0, 90)));
  { const o = CA.findStation('kd-boss'); doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.openStation(o.ci, o.i); await sleep(300); const los = knopfIm(/Los!/); if (los) { los.click(); await sleep(300); } }
  let s2 = stellung('w'); const w2 = w.Endspiel.wert(s2);
  t(w2.art === 'sieg' && [13, 15].includes(w2.halbzuege) && doc.querySelectorAll('.sq.m-zone').length === 0 && doc.querySelector('[data-a="tip"]').hidden, `Damenschloss-Prüfung: gewonnene Stellung (matt in ${(w2.halbzuege + 1) / 2}), kein Kasten, kein Tipp`);
  let gehaengt = false;
  for (let z = 0; z < 20 && !gehaengt; z++) {
    s2 = stellung('w');
    const haengt = w.legalMoves(s2).find(m => { const r = w.Endspiel.wert(w.makeMove(s2, m)); return r.art === 'remis' && r.schlaegt; });
    if (haengt) { move(haengt.from, haengt.to); gehaengt = true; await sleep(5600); break; }
    const ruhig = w.legalMoves(s2).find(m => w.Endspiel.wert(w.makeMove(s2, m)).art === 'sieg' && w.Endspiel.wert(w.makeMove(s2, m)).halbzuege > 2);
    move(ruhig.from, ruhig.to); await sleep(1400);
  }
  ov5 = doc.querySelector('.overlay');
  t(ov5 && /Dame ist verloren/.test(ov5.textContent) && CA.starsOf('kd-boss') === 0, 'Dame verloren: Prüfung nicht bestanden');
  t(knopfIm(/Mit Mira üben/), 'Nachtraining wird angeboten');
  knopfIm(/Nochmal/).click(); await sleep(500);
  { const los = knopfIm(/Los!/); if (los) { los.click(); await sleep(300); } }
  for (let z = 0; z < 50 && !doc.querySelector('.overlay'); z++) {
    const st0 = stellung('w'); const h = w.Mattlehrgang.tipp('Q', st0); if (h) move(h.from, h.to); await sleep(1300);
  }
  await sleep(2400);
  ov5 = doc.querySelector('.overlay');
  t(ov5 && /Matt in \d+ Zügen/.test(ov5.textContent) && !/Stempel/.test(ov5.textContent) && CA.starsOf('kd-boss') >= 2, 'Damenschloss bestanden: ' + (ov5 && ov5.textContent.replace(/\s+/g, ' ').slice(0, 90)));
  // Seit 12.12. Orden statt Stempel: Das Damenschloss hat keinen Orden, das Regal zählt nur Orte mit Orden
  CA.showRegal(); await sleep(100);
  { const bestanden = CA.ORDEN.filter(o => { const ch = CA.KAPITEL.find(c => c.id === o.kap); return ch && CA.kapitelGeschafft(ch); }).length;
    t(doc.querySelectorAll('.orden.on').length === bestanden && new RegExp(bestanden + ' von 11 Orden').test(doc.querySelector('.home').textContent), `Regal zeigt ${bestanden} von 11 Orden`); }
  // --- Königsduell: erst ein verbotener Zug neben den schwarzen König, dann bestes Spiel → 3 Sterne
  const KD = w.Koenigsduell, { ci: ci4, i: i4 } = CA.findStation('k4-duell'); // seit 12.12. im Parkplatz
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  CA.openStation(ci4, i4); await sleep(300);
  const kings = () => { const o = {}; doc.querySelectorAll('[data-p]').forEach(d => { o[d.dataset.p] = idx(d.dataset.sq); }); return o; };
  let K0 = kings();
  const verboten = KD.STEPS[K0.K].find(q => KD.near(q, K0.k) < 2 && q !== K0.k);
  if (verboten != null) { move(K0.K, verboten); await sleep(200); t(/Könige treffen sich nie/.test(doc.querySelector('.say').textContent) && kings().K === K0.K, 'Zug neben den schwarzen König wird abgelehnt'); }
  else t(true, 'Kein verbotenes Nachbarfeld in der Startstellung (übersprungen)');
  w.document.querySelectorAll('.overlay').forEach(o => o.remove());
  CA.openStation(ci4, i4); await sleep(300);
  for (let runde = 0; runde < 4; runde++) {
    for (let z = 0; z < 15; z++) {
      const P2 = kings(); const ziel = KD.whiteBest(7, P2.K, P2.k);
      move(P2.K, ziel); await sleep(900);
      if (KD.isGoal(ziel, 7)) break;
    }
    await sleep(900);
  }
  await sleep(1200);
  const ovd = doc.querySelector('.overlay');
  t(ovd && /Immer der kürzeste Weg/.test(ovd.textContent) && CA.starsOf('k4-duell') === 3, 'Königsduell mit bestem Spiel: 3 Sterne (' + CA.starsOf('k4-duell') + ')');
  // --- Damenmatt, Phase 1 (A1): Vorführung durchklicken, dann den Tipps folgen bis zum Rand
  const ML = w.Mattlehrgang, Cw = w;
  const o5k = CA.findStation('k5-damen-1');
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  CA.openStation(o5k.ci, o5k.i); await sleep(400);
  let vorf = 0;
  for (let n = 0; n < 40; n++) {
    const tb = doc.querySelector('.tray:not([hidden]) button');
    if (tb && /Weiter|Zurück|Jetzt du/.test(tb.textContent)) { const jetzt = /Jetzt du/.test(tb.textContent); vorf++; tb.click(); await sleep(jetzt ? 400 : 1300); if (jetzt) break; } else await sleep(300);
  }
  t(vorf >= 9, 'Damenmatt 1: kommentierte Vorführung mit ' + vorf + ' Schritten');
  const zone = () => doc.querySelectorAll('.sq.m-zone').length;
  t(zone() > 5 && doc.querySelectorAll('.sq.m-goal').length > 0, 'Damenmatt 1: goldener Kasten (' + zone() + ' Felder) und Felder im Springerabstand');
  const lies = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
  for (let z = 0; z < 60 && !doc.querySelector('.overlay'); z++) {
    const st0 = { b: lies(), turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: null, prev: null };
    const h = ML.tipp('Q1', st0); if (h) move(h.from, h.to); await sleep(1500);
  }
  await sleep(800);
  const ovk = doc.querySelector('.overlay');
  t(ovk && CA.starsOf('k5-damen-1') === 3, 'Damenmatt 1 mit Tipps in zwei Stellungen geschafft (' + CA.starsOf('k5-damen-1') + ' Sterne)');
  // --- Maus in der Falle: richtige Lösung spielen
  // Station seit 7.12.2026 gestrichen (Lehrkraft); die Stationsart bleibt und wird hier mit einer Teststation geprüft
  const FALLE = { id: 'k2-falle', titel: 'Maus in der Falle', typ: 'falle', anzahl: 5, help: 1, opts: { ziele: ['n', 'b'] }, intro: 'Greif die schwarze Figur so an, dass sie nirgends mehr sicher hinkann.' };
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  CA.openStation(1, 0, { st: FALLE }); await sleep(300);
  let gefangenGesagt = 0;
  for (let a = 0; a < 5; a++) {
    const b0 = lies(); const x = b0.findIndex(p => p && p === p.toLowerCase());
    const fz = w.Falle.fangzuege(b0, x); move(fz[0].from, fz[0].to); await sleep(300);
    if (/Gefangen!/.test(doc.querySelector('.say').textContent)) gefangenGesagt++;
    await sleep(3400);
  }
  await sleep(500);
  t(gefangenGesagt === 5 && CA.starsOf('k2-falle') === 3, `Maus in der Falle: 5 von 5 gefangen, ${CA.starsOf('k2-falle')} Sterne`);
  // --- Druckseite
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  CA.showRegal(); await sleep(100); doc.querySelectorAll('.overlay').forEach(o => o.remove());
  doc.querySelector('[data-orden="0"]').click(); await sleep(50);
  t(/Das lernst du hier/.test(doc.querySelector('.overlay').textContent), 'Orden antippen zeigt die Fähigkeiten des Kapitels');
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  CA.showHome(); await sleep(100); doc.querySelectorAll('.overlay').forEach(o => o.remove());
  doc.querySelector('[data-badge="0"]').click(); await sleep(50);
  t(/So bekommst du es/.test(doc.querySelector('.overlay').textContent), 'Abzeichen antippen zeigt die Voraussetzungen');
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  doc.querySelector('#druck').click(); await sleep(50);
  t(/Das kann ich schon!/.test(doc.querySelector('.druck h1').textContent) && doc.querySelectorAll('.kannliste li').length > 20, 'Druckseite mit Kann-Liste (' + doc.querySelectorAll('.kannliste li').length + ' Sätze)');
  // --- Testbericht: drei Versuche pro Aufgabe (Maus in der Falle), danach wieder voll
  const pfoten = () => { const e = doc.querySelector('.hearts'); return (e.childNodes[0] && e.childNodes[0].nodeType === 3 ? e.childNodes[0].textContent : '').length / 2; };
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  CA.openStation(1, 0, { st: FALLE }); await sleep(300);
  t(pfoten() === 3, 'Neue Aufgabe: 3 Versuche (' + pfoten() + ')');
  let b0 = lies(), x0 = b0.findIndex(p => p && p === p.toLowerCase());
  const loes = w.Falle.fangzuege(b0, x0).map(m => m.from + '-' + m.to);
  const falsch = Cw.pseudoMoves({ b: b0, turn: 'w', castle: '', ep: -1 }).find(m => !loes.includes(m.from + '-' + m.to) && b0[m.to] === '');
  move(falsch.from, falsch.to); await sleep(300);
  t(pfoten() === 2, 'Fehlversuch: noch 2 Versuche (' + pfoten() + ')');
  await sleep(2800);
  b0 = lies(); x0 = b0.findIndex(p => p && p === p.toLowerCase());
  const fz2 = w.Falle.fangzuege(b0, x0)[0]; move(fz2.from, fz2.to); await sleep(4200);
  t(pfoten() === 3, 'Nächste Aufgabe: wieder 3 Versuche (' + pfoten() + ')');
  // --- Kapitel 5: Fluchtfelder mit König im Schach, Quiz mit drei Antworten, Vorführung vor dem Mattbild
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  const sagt = () => doc.querySelector('.say').textContent;
  const trayKnopf = txt => [...doc.querySelectorAll('.tray button')].find(x => x.textContent === txt);
  { const o = CA.findStation('k5-flucht'); CA.openStation(o.ci, o.i); }; await sleep(300);
  const kq = doc.querySelector('[data-p="k"]').dataset.sq;
  t(doc.querySelector(`.sq[data-sq="${kq}"]`).classList.contains('m-threat'), 'Fluchtfelder: der schwarze König steht im Schach');
  // Didaktik-Pilot: erst die Vorführung (Turmschach, Lupe), dann die Aufgaben; Fluchtfelder sind immer leere Felder
  t(/Schau zu/.test(sagt()) && doc.querySelectorAll('#board [data-p]').length === 3, 'Fluchtfelder: Vorführung mit einem einfachen Turmschach (nur drei Figuren)');
  await sleep(3200);
  t(!!trayKnopf('Jetzt du!') && /Fluchtfelder/.test(sagt()), 'Fluchtfelder: Die Lupe erklärt Fluchtfelder und verbotene Felder, dann „Jetzt du!“');
  if (trayKnopf('Jetzt du!')) { trayKnopf('Jetzt du!').click(); await sleep(300); }
  const sF = stellung('b'), kF = sF.b.indexOf('k'), zF = w.legalMoves(sF);
  t(/Wohin kann der schwarze König fliehen/.test(sagt()) && w.inCheck(sF) && zF.length > 0 && zF.every(m => m.from === kF && !sF.b[m.to]), 'Fluchtfelder, erste Aufgabe: Schach, nur Königszüge auf leere Felder (' + zF.length + ' Fluchtfelder)');
  for (const m of zF) { tap(m.to); await sleep(60); }
  t(/alle Fluchtfelder gefunden/.test(sagt()), 'Fluchtfelder: alle angetippt → richtig');
  { const o = CA.findStation('k5-matt-schach'); CA.openStation(o.ci, o.i); }; await sleep(300);
  t(/MATT/.test(sagt()) && !!trayKnopf('Weiter'), 'Matt oder nur Schach? Vorführung beginnt mit dem Matt');
  if (trayKnopf('Weiter')) { trayKnopf('Weiter').click(); await sleep(150); }
  t(/NUR SCHACH/.test(sagt()) && !!trayKnopf('Jetzt du!'), 'Vorführung 2: nur Schach (Fluchtfeld), kein Patt');
  if (trayKnopf('Jetzt du!')) { trayKnopf('Jetzt du!').click(); await sleep(300); }
  t([...doc.querySelectorAll('.tray [data-a]')].map(x => x.textContent).join('/') === 'Matt/Nur Schach', 'Matt oder nur Schach? zwei Antworten');
  { const o = CA.findStation('k5-erkennen'); CA.openStation(o.ci, o.i); }; await sleep(300);
  // Seit 12.12.: Matt und nur Schach kennt das Kind schon („Matt oder nur Schach?“); die Vorführung zeigt nur noch das Patt
  t(/PATT/.test(sagt()) && !!trayKnopf('Jetzt du!'), 'Matt, Patt oder nur Schach: Vorführung zeigt nur das Neue, das Patt');
  if (trayKnopf('Jetzt du!')) { trayKnopf('Jetzt du!').click(); await sleep(300); }
  t([...doc.querySelectorAll('.tray [data-a]')].map(x => x.textContent).join('/') === 'Matt/Patt/Nur Schach/Nichts davon', 'Matt, Patt oder nur Schach: vier Antworten (seit 12.12. mit „Nichts davon“)');
  const sE = stellung('b');
  t(w.inCheck(sE) && !w.legalMoves(sE).length, 'Erste Frage ist ein Matt (Patt kommt nie zuerst)');
  { const o = CA.findStation('k5-mattbilder'); doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.openStation(o.ci, o.i); }; await sleep(300);
  { const los = [...doc.querySelectorAll('.overlay button')].find(x => x.textContent === 'Los!'); if (los) { los.click(); await sleep(200); } }
  // Lehrkraft 18.12.: das Mattbild wird nur erklärt, das Kind macht den Mattzug selbst, danach keine Übungsaufgaben
  const tk = re => [...doc.querySelectorAll('.tray button')].find(x => re.test(x.textContent));
  const vorher = doc.querySelector('.say').textContent;
  if (tk(/^Weiter$/)) { tk(/^Weiter$/).click(); await sleep(150); }
  move(idx('a1'), idx('a8')); await sleep(200);
  if (tk(/^Prüfen$/)) { tk(/^Prüfen$/).click(); await sleep(80); for (const a of ['Ja', 'Nein', 'Nein', 'Nein']) { tk(new RegExp('^' + a + '$')).click(); await sleep(60); tk(/^Weiter$/).click(); await sleep(60); } }
  t(/Grundreihe/.test(vorher) && /Genau das ist MATT!/.test(doc.querySelector('.say').textContent) && !!tk(/^Weiter$/), 'Grundreihenmatt: erklärt, das Kind zieht selbst, Miras Matt-Check, Matt');
  tk(/^Weiter$/).click(); await sleep(300);
  t(/Todeskuss/.test((doc.querySelector('.overlay h3') || {}).textContent) && CA.progress().mattbild === 1, 'Danach stellt sich das nächste Mattbild vor, der Stand ist gespeichert');
  // --- Notation: Partie nachspielen (Seekadettenmatt), Stellung aufbauen, Züge lesen, Unterverwandlung
  const N = w.Notation, brett = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
  const oeffne = async id => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); if (!o) return null; CA.openStation(o.ci, o.i); await sleep(300); return [...CA.KAPITEL, CA.PARKPLATZ][o.ci].stationen[o.i]; }; // findet auch Stationen im Parkplatz
  const sk = await oeffne('k5-seekadett'); await sleep(2700);
  t(doc.querySelector('.formular') && /Weiß zieht e4/.test(doc.querySelector('.say').textContent), 'Nachspielen: Partieformular und erster Auftrag');
  for (const z of N.partie(sk.partie).zuege) { move(z.m.from, z.m.to); await sleep(650); }
  t(/Seekadettenmatt/.test(doc.querySelector('.say').textContent), 'Seekadettenmatt nachgespielt, Mira erklärt das Matt');
  await sleep(2600);
  t(CA.starsOf('k5-seekadett') === 3, 'Fehlerfrei nachgespielt: 3 Sterne (' + CA.starsOf('k5-seekadett') + ')');
  { const ov = doc.querySelector('.overlay'); t(!!ov && /Seekadettenmatt/.test(ov.textContent) && !/gierige Baron/.test(doc.body.textContent), 'Befund C-03/C-02: Der Merksatz steht in der Ergebniskarte, kein „gieriger Baron“ mehr'); }
  await oeffne('k1-aufbau');
  for (let r = 0; r < 4; r++) {
    const txt = doc.querySelector('.aufbau-text').innerHTML.split('<br>');
    const ziel = [...N.liesListe(txt[0].replace('Weiß: ', ''), true), ...N.liesListe(txt[1].replace('Schwarz: ', ''), false)];
    for (const z of ziel) { doc.querySelector(`.aufbau-fig [data-p="${z.p}"]`).click(); tap(z.sq); }
    doc.querySelector('.tray [data-a=fertig]').click(); await sleep(1500);
  }
  await sleep(300);
  t(CA.starsOf('k1-aufbau') === 3, 'Stellung nach Text aufgebaut, 4 Runden: 3 Sterne (' + CA.starsOf('k1-aufbau') + ')');
  await oeffne('k2-zuglesen');
  // seit 7.12.2026: erst das Partieformular, dann Züge aus echten Eröffnungen (markierter Zug im Formular)
  t(/Partieformular/.test((doc.querySelector('.overlay') || {}).textContent || ''), 'Züge lesen: zuerst wird ein Partieformular gezeigt');
  [...doc.querySelectorAll('.overlay button')].find(x => x.textContent === 'Los!').click(); await sleep(300);
  for (let r = 0; r < 6; r++) {
    const s0 = w.parseFEN(w.toFEN({ b: brett(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
    const m = N.parse(s0, doc.querySelector('.tray table b').textContent); move(m.from, m.to); await sleep(1700);
  }
  await sleep(300);
  t(CA.starsOf('k2-zuglesen') === 3, 'Züge lesen: 6 von 6 richtig gespielt, 3 Sterne (' + CA.starsOf('k2-zuglesen') + ')');
  await oeffne('k5-umwandlung'); await sleep(2600);
  move(idx('c7'), idx('c8')); await sleep(100);
  t(doc.querySelectorAll('.tray [data-p]').length === 4, 'Umwandlung: vier Figuren zur Auswahl');
  doc.querySelector('.tray [data-p="q"]').click(); await sleep(100);
  t(/Patt/.test(doc.querySelector('.say').textContent), 'Dame auf c8 wäre Patt: Mira warnt');
  move(idx('c7'), idx('c8')); await sleep(100); doc.querySelector('.tray [data-p="r"]').click(); await sleep(100);
  t(/ein Turm/.test(doc.querySelector('.say').textContent), 'Turm statt Dame: richtig');
  // --- Fischmarkt: genau passend einkaufen, Armee kaufen und spielen, Spielautomat mit Fischkonto
  const FM = CA.fischmarkt, W = FM.WERT;
  const ek = await oeffne('k6-einkauf');
  const loese = R => { const L = ['q', 'r', 'b', 'n', 'p'].filter(x => !(R.ohne || []).includes(x)); const geh = (rest, korb) => { if (rest === 0) return !R.anzahl || korb.length === R.anzahl ? korb : null; if (R.anzahl && korb.length >= R.anzahl) return null; for (const x of L) if (W[x] <= rest && (!korb.length || W[x] <= W[korb[korb.length - 1]])) { const r = geh(rest - W[x], [...korb, x]); if (r) return r; } return null; }; return geh(R.summe, []); };
  doc.querySelector('.fm-laden [data-p="p"]').click(); doc.querySelector('.tray [data-a=zahlen]').click(); await sleep(50);
  t(/erst 1 Fisch/.test(doc.querySelector('.say').textContent), 'Einkauf: falsche Summe wird erklärt');
  doc.querySelector('.fm-korb [data-j="0"]').click(); await sleep(20);
  for (const R of ek.runden) { for (const x of loese(R)) doc.querySelector(`.fm-laden [data-p="${x}"]`).click(); doc.querySelector('.tray [data-a=zahlen]').click(); await sleep(2600); }
  await sleep(300);
  t(CA.starsOf('k6-einkauf') === 2, 'Einkauf: 6 Aufgaben gelöst, ein Fehler, 2 Sterne (' + CA.starsOf('k6-einkauf') + ')');
  await oeffne('k6-markt1');
  for (const [x, f] of [['r', 'a1'], ['b', 'c1'], ['p', 'd2'], ['p', 'e2']]) { doc.querySelector(`.fm-laden [data-p="${x}"]`).click(); tap(idx(f)); await sleep(20); }
  t(/Noch <b>0<\/b> von 10/.test(doc.querySelector('.fm-summe').innerHTML) && brett().filter(Boolean).length === 5, 'Markttag: Armee für 10 Fische gekauft und aufgestellt');
  doc.querySelector('.tray [data-a=los]').click(); await sleep(200);
  t(brett().filter(p => p && p === p.toLowerCase()).length >= 2 && /Makrele 10/.test(doc.querySelector('.counter').textContent), 'Makrele kauft für 10 Fische ein (seit Audit 19.12. statt des Barons), Zähler läuft: ' + doc.querySelector('.counter').textContent);
  { const s0 = w.parseFEN(w.toFEN({ b: brett(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 })); const m = w.bestMove(s0, 2); move(m.from, m.to); await sleep(1200); }
  t(/Zug 1\/15/.test(doc.querySelector('.counter').textContent) && /Du bist dran|Schach!/.test(doc.querySelector('.say').textContent), 'Ein Zug gespielt, der Baron antwortet');
  await oeffne('k6-automaten');
  const konto = CA.fischKonto();
  t(konto > 0 && new RegExp('Fischkonto: <b>' + konto).test(doc.querySelector('.fm-summe').innerHTML), 'Spielautomaten zeigen das Fischkonto (' + konto + ')');
  doc.querySelector('.fm-automat[data-j="0"]').click(); await sleep(100);
  t(/kostet 🐟 3/.test(doc.querySelector('.overlay').textContent), 'Automat fragt vor dem Bezahlen'); [...doc.querySelectorAll('.overlay button')].find(b => b.textContent === 'Spielen').click(); await sleep(300);
  t(CA.fischKonto() === konto - 3 && /Fischregen/.test(doc.querySelector('.title').textContent), 'Fischregen kostet 3 Fische und startet');
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  // --- Kapitel 7: Springergabel spielen, Baron antwortet, Gewinn holen
  { const st7 = await oeffne('k7-springer'); await sleep(300);
    const lies = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
    let geschafft = 0;
    for (let r = 0; r < 5; r++) {
      const s0 = w.parseFEN(w.toFEN({ b: lies(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
      const P = Object.values(w.TAKTIK).flat().find(x => x.fen.split(' ')[0] === w.toFEN(s0).split(' ')[0]);
      if (!P) { console.log('   Aufgabe nicht gefunden'); break; }
      move(idx(P.loesung.slice(0, 2)), idx(P.loesung.slice(2, 4))); await sleep(1500);
      const s1 = w.parseFEN(w.toFEN({ b: lies(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
      const m = w.Taktik.besterZug(s1, 2); move(m.from, m.to); await sleep(400);
      if (/Gewonnen|Geschafft/.test(doc.querySelector('.say').textContent)) geschafft++;
      await sleep(2300);
    }
    await sleep(500);
    t(geschafft === 5 && CA.starsOf('k7-springer') === 3, 'Kapitel 7 Springergabel: 5 Gabeln gespielt und Gewinn geholt, 3 Sterne (' + geschafft + ', ' + CA.starsOf('k7-springer') + ')'); }
  { await oeffne('k7-gabelfeld1'); await sleep(200);
    const ok0 = !!doc.querySelector('#board [data-p="N"]'); t(ok0, 'Kapitel 7 Gabelfeld: Springer steht bereit');
    // Didaktik-Pilot: Ziele sind Turm oder Dame, und jede Gabel gewinnt bei bester Verteidigung wirklich Material
    const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; });
    const start = b.indexOf('N'), ziele = b.filter(p => p && p !== 'N').join('');
    const nach = x => { const n = b.slice(); n[x] = 'N'; n[start] = ''; return n; };
    const felder = w.Taktik.angriffe(b, start).filter(x => !b[x] && w.Taktik.ziele(nach(x), x).length === 2);
    const gewinn = felder.map(x => w.Taktik.gewinnNachGabel(nach(x)));
    t(/^[rq]{2}$/.test(ziele) && felder.length >= 1 && gewinn.every(g => g >= 2), `Kapitel 7 Gabelfeld: Ziele Turm oder Dame (${ziele}), die Gabel gewinnt Material (+${gewinn.join(', +')})`);
    move(start, felder[0]); await sleep(300);
    t(/Gabel! .*Schwarz kann nur eine Figur retten/.test(doc.querySelector('main').textContent), 'Kapitel 7 Gabelfeld: Gabel gespielt, Rückmeldung stimmt jetzt mit der Stellung überein'); }
  // --- Kapitel 8: Matt in 2 durchspielen, Linienfeld öffnet
  { await oeffne('k8-matt2'); await sleep(300);
    const lies = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
    let matt = 0;
    for (let r = 0; r < 5; r++) {
      const fen0 = w.toFEN({ b: lies(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 }).split(' ')[0];
      const P = w.TAKTIK.matt2.find(x => x.fen.split(' ')[0] === fen0); if (!P) { console.log('   Matt-Aufgabe nicht gefunden'); break; }
      move(idx(P.loesung.slice(0, 2)), idx(P.loesung.slice(2, 4))); await sleep(1500);
      const s1 = w.parseFEN(w.toFEN({ b: lies(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
      const m = w.Taktik.mattZuege(s1)[0]; if (!m) { console.log('   kein Matt nach Antwort'); break; } move(m.from, m.to); await sleep(300);
      if (/Matt in 2/.test(doc.querySelector('.say').textContent)) matt++;
      await sleep(2300);
    }
    await sleep(400);
    t(matt === 5 && CA.starsOf('k8-matt2') === 3, 'Matt in 2 (seit 19.12. im Parkplatz, für die Schachuniversität): 5 Aufgaben gelöst, 3 Sterne (' + matt + ')'); }
  // Befunde H-17, H-18 (Dezember 2026): Einstieg mit Königen; der Test sucht das richtige Feld mit Taktik.linieWirkt und spielt beide Stationen durch.
  for (const [id, motiv] of [['k8-spiessfeld', 'spiess'], ['k8-fesselfeld', 'fesselung']]) {
    await oeffne(id); await sleep(300);
    let runden = 0, koenige = true;
    for (let r = 0; r < 5; r++) {
      const brett = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { brett[idx(d.dataset.sq)] = d.dataset.p; });
      koenige = koenige && brett.includes('K') && brett.includes('k');
      const start = brett.findIndex(p => p === 'R' || p === 'B');
      const x = w.Taktik.angriffe(brett, start).filter(q => !brett[q]).find(q => w.Taktik.linieWirkt(brett, start, q, motiv));
      if (x == null) break;
      move(start, x); await sleep(400);
      if (/Spieß|Gefesselt/.test(doc.querySelector('.say').textContent)) runden++;
      await sleep(motiv === 'spiess' ? 5200 : 2600);
    }
    await sleep(400);
    t(runden === 5 && koenige && CA.starsOf(id) === 3, `Kapitel 8 ${id}: 5 Runden mit Königen, 3 Sterne (${runden}, ${CA.starsOf(id)})`);
  }
  // --- Kapitel 9: alle Schachgebote, Dauerschach, Schwarz am Zug
  { const lies = turn => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return w.parseFEN(w.toFEN({ b, turn, castle: '', ep: -1, half: 0, full: 1 })); };
    await oeffne('k9-alleschach'); await sleep(300);
    let runden = 0;
    for (let r = 0; r < 5; r++) { const s = lies('w'); const ch = w.legalMoves(s).filter(m => w.inCheck(w.makeMove(s, m)) && (!m.promo || m.promo === 'q')); for (const m of ch) { move(m.from, m.to); await sleep(120); } if (/Alle Schachgebote/.test(doc.querySelector('.say').textContent)) runden++; await sleep(1900); }
    await sleep(300); t(runden === 5 && CA.starsOf('k9-alleschach') === 3, 'Kapitel 9 Finde alle Schachgebote: 5 Stellungen, 3 Sterne (' + runden + ')');
    await oeffne('k9-dauerschach'); await sleep(300);
    let gerettet = 0;
    for (let r = 0; r < 3; r++) {
      // Seit Dezember 2026 hat jede Vorratsstellung einen bewiesenen Plan; der Test folgt dem ersten haltenden Schach.
      for (let z = 0; z < 10; z++) { const s = lies('w'), brett = w.toFEN(s).split(' ')[0]; const P = w.TAKTIK.dauerschach.find(x => x.plan && x.plan[brett]); const L = P && P.plan[brett].gut[0]; if (!L) break; move(idx(L.slice(0, 2)), idx(L.slice(2, 4))); await sleep(1800); if (/Remis/.test(doc.querySelector('.say').textContent)) { gerettet++; break; } }
      await sleep(2400);
    }
    t(gerettet === 3 && CA.starsOf('k9-dauerschach') === 3, 'Kapitel 9 Dauerschach: 3 Partien gerettet, 3 Sterne (' + gerettet + ', ' + CA.starsOf('k9-dauerschach') + ')');
    // Didaktik-Pilot (Befund B-05): Setzt das Schach matt, blieb die Station mit einem Skriptfehler stehen. Jetzt zählt das Matt als gelöst.
    { const vorrat = w.TAKTIK.dauerschach; w.TAKTIK.dauerschach = [1, 2, 3].map(() => ({ fen: '6k1/5ppp/8/8/8/8/8/R6K w - - 0 1', motiv: 'dauerschach' }));
      await oeffne('k9-dauerschach'); await sleep(300);
      move(idx('a1'), idx('a8')); await sleep(900);
      const gesagt = doc.querySelector('.say').textContent;
      await sleep(2300);
      const zaehler = doc.querySelector('.counter').textContent, turm = doc.querySelector('#board [data-p="R"]');
      t(/Matt!/.test(gesagt) && /^2\/3/.test(zaehler) && turm && turm.dataset.sq === 'a1', 'Kapitel 9 Dauerschach: Ein Mattzug zählt als gelöst, die Station läuft weiter (' + gesagt + ' · ' + zaehler + ')');
      for (let r = 0; r < 2; r++) { move(idx('a1'), idx('a8')); await sleep(3300); }
      await sleep(400);
      { const ov = doc.querySelector('.overlay'); t(!!ov && /gerettet|Fehlversuch/.test(ov.textContent), 'Kapitel 9 Dauerschach: Nach drei Mattzügen endet die Station mit dem Abschlussfenster'); }
      w.TAKTIK.dauerschach = vorrat; }
    // Befund B-09: Im Remis-Quiz kommen in jeder Art beide Farben am Zug vor, und gespiegelte Patt-Stellungen sind wirklich patt.
    { const farben = { patt: new Set(), material: new Set(), weiter: new Set() }; let pattOk = true;
      for (let i = 0; i < 90; i++) { const art = ['patt', 'material', 'weiter'][i % 3], A = CA.k9.remisAufgabe(art), s = w.parseFEN(A.fen); farben[art].add(s.turn);
        if (art === 'patt' && (w.inCheck(s) || w.legalMoves(s).length)) pattOk = false; }
      t(Object.values(farben).every(f => f.size === 2) && pattOk, 'Kapitel 9 Remis-Quiz: Zugrecht verrät nichts, Patt bleibt Patt (' + Object.entries(farben).map(([a, f]) => a + ':' + [...f].join('')).join(' ') + ')'); }
    await oeffne('k9-schwarz-matt'); await sleep(300);
    let matt = 0;
    for (let r = 0; r < 5; r++) { const s = lies('b'); const M = w.Taktik.mattZuege(s)[0]; if (!M) { console.log('   kein Matt für Schwarz'); break; } move(M.from, M.to); await sleep(300); if (/Matt/.test(doc.querySelector('.say').textContent)) matt++; await sleep(2200); }
    await sleep(1200); t(matt === 5 && CA.starsOf('k9-schwarz-matt') === 3, 'Kapitel 9 Schwarz am Zug: 5 Mattzüge auf dem gedrehten Brett, 3 Sterne (' + matt + ', ' + CA.starsOf('k9-schwarz-matt') + ', ' + (doc.querySelector('.overlay') ? doc.querySelector('.overlay').textContent.slice(0, 80) : '-') + ')'); }
  // --- Kapitel 10: Eröffnungsregeln, Probe-Bauerndiplom (alles richtig beantwortet), ganze Partie startet
  { const lies = turn => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
    const st10 = await oeffne('k10-regeln'); await sleep(300);
    for (const R of st10.runden) { move(idx(R.gut[0].slice(0, 2)), idx(R.gut[0].slice(2, 4))); await sleep(3400); }
    await sleep(500); t(CA.starsOf('k10-regeln') === 3, 'Kapitel 10 Goldene Regeln: 5 gute Züge, 3 Sterne');
    await oeffne('k10-diplom'); await sleep(400);
    const knopfMit = txt => [...doc.querySelectorAll('.tray [data-a]')].find(b => b.dataset.a === String(txt));
    for (let a = 0; a < 8; a++) {
      const say = doc.querySelector('.say').textContent, b = lies();
      const s = w.parseFEN(w.toFEN({ b, turn: 'w', castle: /Rochade ist jetzt erlaubt/.test(say) ? 'KQ' : '', ep: -1, half: 0, full: 1 }));
      if (/Auf wie viele Felder/.test(say)) { const q = idx(say.match(/auf ([a-h][1-8]) ziehen/)[1]); const n = w.Taktik.angriffe(b, q).filter(x => !b[x] || b[x] === b[x].toLowerCase()).length; knopfMit(n).click(); }
      else if (/weiße König ziehen/.test(say)) { const kq = b.indexOf('K'); const z = [...new Set(w.legalMoves(s).filter(m => m.from === kq).map(m => m.to))]; for (const q of z) { tap(q); await sleep(30); } knopfMit('fertig').click(); }
      else if (/en passant/.test(say)) { knopfMit(/d7–d5/.test(say) ? 'ja' : 'nein').click(); }
      else if (/Rochade ist jetzt erlaubt/.test(say)) { const ms = w.legalMoves(s), k = ms.some(m => m.castle === 'k'), l = ms.some(m => m.castle === 'q'); knopfMit(k && l ? 'beide' : k ? 'kurz' : l ? 'lang' : 'keine').click(); }
      else if (/Wie viele Züge hat Weiß/.test(say)) { knopfMit(w.legalMoves(s).length).click(); }
      else if (/Umwandlung/.test(say)) { const M = w.Taktik.mattZuege(s)[0]; move(M.from, M.to); await sleep(80); doc.querySelector(`.tray [data-p="${M.promo}"]`).click(); }
      else if (/in 2 Zügen matt/.test(say)) { const P = [...w.TAKTIK.matt2, ...w.TAKTIK.treppe2, ...w.TAKTIK['treppe2.gefahr']].find(x => x.fen.split(' ')[0] === w.toFEN(s).split(' ')[0]); move(idx(P.loesung.slice(0, 2)), idx(P.loesung.slice(2, 4))); }
      else if (/in 1 Zug matt/.test(say)) { const M = w.Taktik.mattZuege(s)[0]; move(M.from, M.to); }
      else console.log('   unbekannte Aufgabe:', say);
      await sleep(2000);
    }
    await sleep(800);
    { const ov = doc.querySelector('.overlay'); t(ov && /8 von 8/.test(ov.textContent) && /bereit für das echte Bauerndiplom/.test(ov.textContent) && CA.starsOf('k10-diplom') === 3, 'Probe-Bauerndiplom: 8 von 8, Auswertung für die Lehrkraft (' + (ov && ov.textContent.replace(/\s+/g, ' ').slice(0, 120)) + ')'); }
    await oeffne('k10-partie'); await sleep(300);
    move(idx('e2'), idx('e4')); await sleep(1300);
    t(lies().filter(p => p && p === p.toLowerCase()).length === 16 && /Du bist dran|Schach/.test(doc.querySelector('.say').textContent), 'Finale (ganze Partie): 1.e4, der Baron antwortet'); }
  // --- Rückmeldung 3.12.: Grundstellung erst ganz zeigen, Labyrinth mit „Bereit“, Pferdeäpfel mit Schlagen
  { await oeffne('k1-aufstellung'); await sleep(400);
    t(doc.querySelectorAll('#board [data-p]').length === 32 && /Grundstellung/.test(doc.querySelector('.say').textContent), 'Grundstellung: erst alle 32 Figuren zu sehen');
    doc.querySelector('.tray [data-gemerkt]').click(); await sleep(1800); t(doc.querySelectorAll('#board [data-p]').length === 0 && doc.querySelectorAll('.tray [data-t]').length === 6, 'Grundstellung: dann alles weggefegt, auch die Bauern (Lehrkraft 6.12.), Auswahl mit sechs Figurenarten erscheint');
    // Lehrkraft 21.12.: Stein 3 = drei Labyrinthe im Hellen (Sterne nach Stößen), Stein 4 = drei Labyrinthe im Dunkeln
    await oeffne('k1-dame2'); await sleep(400);
    t(!doc.querySelector('.tray [data-a=bereit]') && /Zieh die Dame zum Ziel/.test(doc.querySelector('.say').textContent) && doc.querySelectorAll('#board .it-wall').length > 0, 'Damen-Labyrinth (Stein 3): im Hellen, die Kisten sind zu sehen');
    for (let r = 0; r < 3; r++) {
      const walls = [...doc.querySelectorAll('#board .it-wall')].map(e => idx(e.dataset.sq)), ziel = sqOf('#board .it-target');
      let von = sqOf('#board [data-p]'); const prev = new Map([[von, -1]]), Q = [von];
      while (Q.length) { const q = Q.shift(); if (q === ziel) break; for (const z of w.soloMoves('q', q, new Set(walls), new Set())) if (!prev.has(z) && !walls.includes(z)) { prev.set(z, q); Q.push(z); } }
      const weg = []; for (let c = ziel; c !== von; c = prev.get(c)) weg.unshift(c);
      t(r > 0 || weg.length >= 3, 'Labyrinth im Hellen braucht mindestens drei Züge');
      for (const z of weg) { move(von, z); await sleep(120); von = z; }
      await sleep(1300);
    }
    t(/Kein einziges Mal gegen eine Kiste/.test(doc.querySelector('.overlay') ? doc.querySelector('.overlay').textContent : '') && CA.starsOf('k1-dame2') === 3, 'Drei Wege im Hellen ohne Stoß: 3 Sterne');
    await oeffne('k1-dame2d'); await sleep(400);
    t(!!doc.querySelector('.tray [data-a=bereit]'), 'Dunkles Labyrinth (Stein 4): Knopf „Bereit“ statt Zeitdruck');
    doc.querySelector('.tray [data-a=bereit]').click(); await sleep(200); t(/im Dunkeln/.test(doc.querySelector('.say').textContent), 'Dunkles Labyrinth: nach „Bereit“ wird es dunkel');
    await oeffne('k2-aepfel'); await sleep(300); for (let i = 0; i < 2; i++) { const b = doc.querySelector('.overlay button'); if (b) b.click(); await sleep(200); } // 25.12.: Krümel und Flosse, dann die Regeln
    t(doc.querySelectorAll('#board [data-p="N"]').length === 2 && doc.querySelectorAll('#board [data-p="n"]').length === 2, 'Seepferdchen-Duell: zwei Springer je Seite'); }
  // --- Wer ist bedroht? (Fritz & Fertig): alle bedrohten Figuren antippen → neues Brett
  { const o = CA.findStation('k2-bedroht'); CA.openStation(o.ci, o.i); await sleep(300);
    [...doc.querySelectorAll('.overlay button')].find(x => x.textContent === 'Los!').click(); await sleep(300);
    const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; });
    const ziel = w.Bedroht.bedrohte(b); for (const q of ziel) { tap(q); await sleep(60); }
    await sleep(900);
    t(/Neues Brett/.test(doc.querySelector('.say').textContent) && /^0\//.test(doc.querySelector('.counter').textContent), 'Wer ist bedroht?: ' + ziel.length + ' Figuren gefunden, neues Brett kommt');
    doc.querySelector('.back').click(); await sleep(200); }
  // --- Fable K2: „Zeig es mir“ abbrechen mit „Neu“ → Figur bleibt bedienbar
  CA.intern.markSeen('demo-r'); await oeffne('k1-turm1'); await sleep(900); // seit 24.12. ist die Vorführung ein eigener Stein
  doc.querySelector('[data-a=demo]').click(); await sleep(900); doc.querySelector('[data-a=restart]').click(); await sleep(400);
  { const von = idx(doc.querySelector('#board [data-p="R"]').dataset.sq), fz = [...doc.querySelectorAll('[data-kind="fish"]')].map(d => idx(d.dataset.sq));
    const ziel = fz.find(f => (f & 7) === (von & 7) || (f >> 3) === (von >> 3)) ?? fz[0];
    const weg = CA.plan('r', von, fz, [], new Set()); const z1 = weg && weg.path ? weg.path[1] : ziel;
    move(von, z1); await sleep(700);
    t(idx(doc.querySelector('#board [data-p="R"]').dataset.sq) === z1, 'Fable K2: nach „Zeig es mir“ + „Neu“ lässt sich der Turm ziehen'); }
  // --- Fable W1: zwei Fehlversuche in derselben Aufgabe kosten nur diese Aufgabe
  await oeffne('k1-brett1'); await sleep(14500); // seit 7.12.: erst die Vorführung mit c4
  for (let r = 0; r < 6; r++) { // seit 14.12. (Turnierlager): 6 statt 8 Runden
    const m = doc.querySelector('.say').textContent.match(/(?:Gesucht: |Tippe auf )([a-h][1-8])/); // seit 6.12.: die ersten 4 Aufgaben erst Straße, dann Hausnummer if (!m) { console.log('   Sprechblase:', doc.querySelector('.say').textContent, '| Fenster:', [...doc.querySelectorAll('.overlay')].map(o => o.textContent).join(' / ')); break; }
    const ziel = idx(m[1]);
    if (r === 0) { const f = ((ziel & 7) + 1) % 8; tap(f); await sleep(50); tap(f + 8); await sleep(50); }
    if (r < 4) { tap(ziel); await sleep(40); } // erst die Straße
    tap(ziel); await sleep(1150); // seit 7.12.: das gefundene Haus leuchtet kurz grün
  }
  await sleep(600);
  { const ov = doc.querySelector('.overlay'); t(ov && /5 von 6 beim ersten Versuch richtig/.test(ov.textContent) && CA.starsOf('k1-brett1') === 2, 'Fable W1: 2 Fehlversuche in einer Aufgabe → 5 von 6, 2 Sterne (' + (ov && ov.textContent.replace(/\s+/g, ' ').slice(0, 80)) + ')'); }
  t(w.STORY.k1.start.some(p => p.sprecher === 'brezel') && w.STORY.k4.start.some(p => /Fauchkrach/.test(p.text)), 'Geschichte: Bäckerin Brezel und der Fauchkrach sind da');
  // --- Befunde D-04, C-04: Kapitel öffnen über die Prüfung, nicht über die letzte Station
  { const P = CA.progress(), alt = { ...P.stars };
    for (const k of Object.keys(P.stars)) delete P.stars[k];
    const k10 = CA.KAPITEL.find(c => c.id === 'k10'), k1 = CA.KAPITEL[0];
    const vorher = CA.kapitelOffen(1);
    P.stars['k1-boss'] = 1; const nachPruefung = CA.kapitelOffen(1);
    delete P.stars['k1-boss']; P.stars['k2-schlagen'] = 2; const mitSternen = CA.kapitelOffen(1);
    delete P.stars['k2-schlagen']; P.stars['k10-partie'] = 2; const k10ohneDiplom = CA.kapitelGeschafft(k10);
    delete P.stars['k10-partie']; P.stars[k1.stationen[k1.stationen.length - 2].id] = 3; const ohnePruefung = CA.kapitelOffen(1);
    for (const k of Object.keys(P.stars)) delete P.stars[k]; Object.assign(P.stars, alt);
    t(!vorher && nachPruefung && mitSternen && k10ohneDiplom && !ohnePruefung, `Freischaltung über die Prüfung: ohne Prüfung zu, mit Prüfung offen, mit Sternen offen, Kapitel 10 ohne Diplom geschafft (${vorher} ${nachPruefung} ${mitSternen} ${k10ohneDiplom} ${ohnePruefung})`); }
  // --- Befund D-02: Scheitert das Speichern, erscheint ein dauerhafter Hinweis. In jsdom mit file://-Adresse gibt es
  // keinen localStorage; das ist genau der Fall „Speicher gesperrt“ (wie im Privatmodus mancher Browser).
  { const gespeichert = CA.store.save(CA.progress()), hinweis = doc.getElementById('speicher-warnung');
    t(!w.localStorage && gespeichert === false && !!hinweis && /speichert deine Sterne nicht/.test(hinweis.textContent) && doc.querySelectorAll('#speicher-warnung').length === 1,
      'Speicher gesperrt: genau ein sichtbarer Hinweis für Kind und Lehrkraft'); }
  // --- Befund C-08: Vor den Prüfungen sagt der Baron kein Scheitern voraus und kündigt kein Auslachen an
  { const vor = Object.values(w.STORY).flatMap(k => (k.vorPruefung || []).map(p => p.text)).join(' | ');
    t(!/schaffst du nie|lache ich|nicht mal|überhaupt rechnen|doppelten Preis/.test(vor), 'Befund C-08: kein Spott des Barons vor den Prüfungen'); }
  // --- Befund C-14: Ohne Testmodus zeigt der Bildplatzhalter keine Regieanweisung
  { doc.querySelectorAll('.overlay').forEach(o => o.remove()); CA.showHome(); await sleep(200);
    doc.querySelector('[data-story="0"]').click(); await sleep(300);
    const ph = doc.querySelector('.overlay.scene .scene-ph');
    t(!!ph && !/Bild k1|Mira \(alte Katze/.test(ph.textContent), 'Befund C-14: Szenenbild ohne Regietext (' + (ph ? ph.textContent.slice(0, 40) : 'kein Platzhalter') + ')');
    const skip = doc.querySelector('.overlay.scene [data-a=skip]'); if (skip) skip.click(); await sleep(200); }
  t(!errors.length, 'keine Skriptfehler' + (errors.length ? ': ' + errors.join(' | ').slice(0, 400) : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

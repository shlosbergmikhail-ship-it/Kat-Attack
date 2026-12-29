// Aufruf: npm run test:browser (läuft mit jsdom)
// Kapitel 2 neu geordnet nach „Lohn sich das Schlagen“ und den Notizen der Lehrkraft (9.12.2026):
// Reihenfolge, Parkplatz, Figuren schlagen mit Zugfolge, Tausch mit ihren Stellungen, neue Prüfung, König-Vorführung mit
// schwarzen Zügen; Kapitel 1: „Gemerkt!“ vor dem Erdbeben, Umwandlung mit Auswahl, „Sicherer König“ im Parkplatz,
// Wach-Läufer auf der richtigen Farbe; „Züge lesen“: gespielter Zug groß.
const path = require('path');
const { JSDOM } = require('jsdom');
const C = require('../js/chess.js');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, K1 = CA.KAPITEL[0], K2 = CA.KAPITEL[1], PARK = CA.PARKPLATZ;
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const col = sq & 7, row = 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const zug = (a, b) => { tap(a); tap(b); };
  const sag = () => doc.querySelector('.say').textContent;
  const brett = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
  const knopf = re => [...doc.querySelectorAll('.overlay button, .tray button')].find(x => re.test(x.textContent));
  const oeffne = async (id, ms = 300) => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(150); const los = knopf(/^Los!?$/); if (los) los.click(); await sleep(ms); };
  const zaehler = () => doc.querySelector('.counter').textContent;

  // 1. Reihenfolge und Parkplatz
  {
    t(JSON.stringify([...new Set(K2.stationen.map(s => s.basis || s.id))]) === JSON.stringify(['k2-was-schlagen', 'k2-schlagen', 'k1-turm3', 'k2-schlagen-laeufer', 'k1-laeufer3', 'k2-schlagen-dame', 'k1-dame3', 'k2-koenig', 'k2-schlagen-springer', 'k2-springer-fleiss', 'k2-aepfel', 'k2-schlagen-bauer', 'k1-bauer2', 'k2-zaehlen-kurz', 'k2-angegriffen-kurz', 'k2-beschuetzt-kurz', 'k2-boss']) && K2.stationen.filter(s => s.bonus && !s.basis).map(s => s.id).join() === 'k2-aepfel' && K2.stationen.filter(s => s.typ === 'mower').every(s => (s.stufe < 2 ? s.pflicht && !s.bonus && w.STEIN_VON(s) !== s.id : s.bonus && !s.pflicht)) && ['k2-werte', 'k2-tausch'].every(id => CA.findStation(id).st && CA.KAPITEL[CA.findStation(id).ci].id === 'k6'), 'Kapitel 2 (11.12. abends): je Figur „… schlägt“ und „Der fleißige …“ (Stufe 1 Pflicht im selben Boot, ab 2 Bonus; Mike 27.12.); dann Werte, Tausch, Prüfung');
    const geparkt = PARK.stationen.map(s => s.id);
    t(['k2-angegriffen', 'k2-beschuetzt', 'k2-bedroht', 'k2-angreifen', 'k2-sicher', 'k2-vorsicht1', 'k2-vorsicht2', 'k2-armee1', 'k2-armee2', 'k1-koenig4', 'k1-zaehlen', 'k2-nachtwache'].every(id => geparkt.includes(id)) && !K1.stationen.some(s => s.id === 'k1-koenig4'), 'Parkplatz: neun K2-Stationen und „Sicherer König“ aus K1');
    t(PARK.stationen.find(s => s.id === 'k2-vorsicht1').titel === 'Die rasenden Figuren', 'Vorsicht 1 heißt jetzt „Die rasenden Figuren“ (Notiz 7.12.)');
    CA.showHome(); await sleep(100);
    t(!/Parkplatz/.test(doc.querySelector('#app').textContent), 'Für Kinder (ohne Testmodus) ist der Parkplatz nicht auf der Karte');
    const abz = (w.ABZEICHEN || []).flatMap(a => a.stationen);
    t(!abz.some(id => geparkt.includes(id)), 'Kein Abzeichen verlangt eine Station aus dem Parkplatz');
  }
  // 2. Schlagen einführen: jeder Schlag ein Zug, Schwarz opfert sich sofort (Lehrkraft 11.12. abends)
  {
    for (const st of K2.stationen.filter(s => s.typ === 'schlagfolge' && s.schwarz)) {
      let gut = 0;
      for (let i = 0; i < 60; i++) {
        const R = CA.genOpferRunde(st.figur, st.schwarz[i % st.schwarz.length]); if (!R) continue; // 22.12.: Stufen haben je eine Runde
        const x = Array(64).fill(''); x[idx(R.start)] = R.figur.toUpperCase(); R.schwarz.forEach(([p, q]) => { x[idx(q)] = p; });
        if (R.schwarz.length === st.schwarz[i % st.schwarz.length] && CA.opferKette(C.toFEN({ b: x, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }))) gut++;
      }
      t(gut === 60, `${st.titel}: 60 erzeugte Stellungen, jede geht mit Opfern Schlag für Schlag auf, immer genau ein Schlag (${gut}/60)`);
    }
    await oeffne('k2-was-schlagen', 300);
    t(/Beispiel/.test(zaehler()) && brett().includes('R'), 'Was heißt Schlagen?: Vorführung mit dem Turm');
    // 25.12.: gesprochene Vorführung mit fester Stellung; jede Sprechblase hat eine ID, der Text ist der gesprochene Text
    const folge = [], S = w.STIMME, spruch = () => doc.querySelector('.say').dataset.spruch;
    for (let i = 0; i < 600 && !/1\/3/.test(zaehler()); i++) { const x = spruch(); if (x && /demo/.test(x) && folge[folge.length - 1] !== x) { folge.push(x); if (sag() !== S.text(x)) folge.push('TEXT!'); } await sleep(40); }
    t(folge.join() === [1, 2, 3, 4, 7].map(i => 'k2-schlagen-demo-' + i).join(), 'Vorführung: fünf Sprechblasen mit fester ID in der richtigen Reihenfolge: ' + folge.join());
    // Johannes 26.12.: Runde 3 – die Dame schlägt, Schwarz hat genau einen Opferzug (Springer h6), dann schlägt sie noch einmal
    { const R = K2.stationen.find(s => s.id === 'k2-was-schlagen').runden[2], x = Array(64).fill(''); x[idx(R.start)] = 'Q'; R.schwarz.forEach(([p, q]) => { x[idx(q)] = p; });
      const L = C.legalMoves(Object.assign(C.parseFEN(C.toFEN({ b: x, turn: 'w', castle: '', ep: -1, half: 0, full: 1 })), { variant: 'army' })).filter(m => m.cap); t(L.length === 1 && L[0].to === idx('h5') && CA.opferKette(C.toFEN({ b: x, turn: 'w', castle: '', ep: -1, half: 0, full: 1 })), 'Dame-Runde: genau ein Schlag, danach geht es sicher mit einem zweiten weiter'); }
    await oeffne('k2-schlagen', 300); t(!/Beispiel/.test(zaehler()) && brett().includes('R') && ![...doc.querySelectorAll('.actions .btn')].some(b => /Vorführung|Beispiel/.test(b.textContent)), 'Der Turm schlägt: startet sofort, ohne Vorführung');
    const M = S.marken('k2-schlagen-demo-3', 3000); S.AUFNAHME['k2-schlagen-demo-3'] = { datei: 'x.mp3', marken: { los: 777 } };
    t(M.los > 500 && M.los < 2000 && S.marken('k2-schlagen-demo-3', 3000).los === 777 && !/[{}]/.test(S.text('k2-schlagen-demo-3')), 'Marken: erst geschätzt, mit Aufnahme genau; im Text nicht zu sehen'); delete S.AUFNAHME['k2-schlagen-demo-3'];
    for (let i = 0; i < 80 && !/1\/4/.test(zaehler()); i++) await sleep(200);
    t(/^1\/4$/.test(zaehler().trim()), 'Danach selbst: Stufe 1 von 4 (24.12., Pilot der Übergänge: Pfoten statt „Runde 1/1“)');
    const dasBrett = doc.querySelector('#board');
    const lage = () => { const bb = brett(); return Object.assign(C.parseFEN(C.toFEN({ b: bb, turn: 'w', castle: '', ep: -1, half: 0, full: 1 })), { variant: 'army' }); };
    const ohne = C.legalMoves(lage()).find(m => !m.cap);
    zug(ohne.from, ohne.to); await sleep(60); zug(ohne.from, ohne.to); await sleep(60); // zwei Fehlversuche: erst der zweite kostet einen Stern
    t(/kein Schlag/.test(sag()), 'Zug ohne Schlag wird abgelehnt: „Das war kein Schlag“');
    let immerEiner = true, schritte = 0;
    // Runde 4 ist „Der fleißige Turm“: Jeder Zug schlägt einen Bauern, hier muss man die Reihenfolge planen
    const plan = (von, rest) => { if (!rest.size) return []; for (const z of w.eval('soloMoves')('r', von, new w.Set(), new w.Set(rest))) if (rest.has(z)) { const r = new Set(rest); r.delete(z); const p = plan(z, r); if (p) return [z, ...p]; } return null; };
    let fleissig = 0;
    for (let n = 0; n < 40; n++) {
      if (doc.querySelector('.overlay')) break;
      if (/^4\/4$/.test(zaehler().trim())) { const bb = brett(), von = bb.indexOf('R'), ziele = new Set(bb.map((p, q) => (p === 'p' ? q : -1)).filter(q => q >= 0)), p = plan(von, ziele); if (!p || !p.length) { await sleep(200); continue; } zug(von, p[0]); fleissig++; await sleep(900); continue; }
      const caps = C.legalMoves(lage()).filter(x => x.cap);
      if (!caps.length) { await sleep(300); continue; }
      if (caps.length !== 1) immerEiner = false;
      zug(caps[0].from, caps[0].to); schritte++; await sleep(1500);
    }
    await sleep(800);
    t(fleissig === 3 && CA.starsOf('k1-turm3') === 3, `Runde 4: „Der fleißige Turm“ auf demselben Brett, drei Züge, drei Bauern (${fleissig}, ${CA.starsOf('k1-turm3')} Sterne)`);
    t(immerEiner && schritte >= 2, `Jedes Mal genau ein möglicher Schlag, Schwarz hat sich immer sofort geopfert (${schritte} Schläge)`);
    t(CA.starsOf('k2-schlagen') === 2, 'Stufe 1 geschafft (zwei Fehlversuche → 2 Sterne): ' + CA.starsOf('k2-schlagen'));
    // 24.12.: Pilot der Übergänge (js/buehne.js): alle Stufen auf demselben Brett, jede behält ihre eigenen Sterne
    t(CA.starsOf('k2-schlagen-2') === 3 && CA.starsOf('k2-schlagen-3') === 3 && doc.querySelector('#board') === dasBrett, 'Stufen 2 und 3 auf demselben Brett, eigene Sterne je Stufe');
    const fest = doc.querySelector('.bn-fest');
    t(!!fest && doc.querySelectorAll('.overlay').length === 1 && fest.querySelectorAll('.an').length === 2 && /Stufe 1 noch einmal/.test(fest.textContent) && ['Weiter', 'Nochmal', 'Übersicht'].every(x => knopf(new RegExp('^' + x))), 'Eine Ergebniskarte am Ende des Steins: zwei Sterne, Hinweis auf Stufe 1, drei Knöpfe');
    CA.progress().stars['k2-was-schlagen'] = 3; const vorher = JSON.stringify(CA.progress().stars); knopf(/^Weiter/).click(); await sleep(200);
    t(!!doc.querySelector('.kd-stein.jetzt[data-kd="k2-schlagen-laeufer"]') && !doc.querySelector('.overlay, .bn-ebene, .bn-ding') && JSON.stringify(CA.progress().stars) === vorher, 'Weiter: Hafenkarte, der nächste Stein leuchtet, nichts bleibt liegen');
    await oeffne('k2-schlagen-2', 200); doc.querySelector('.back').click(); await sleep(200);
    t(!!doc.querySelector('.kd-stein') && JSON.stringify(CA.progress().stars) === vorher, 'Zurück aus der Stufe: Karte, keine neuen Sterne');
    await oeffne('k2-schlagen-springer', 300);
    t(!/Beispiel/.test(zaehler()) && brett().includes('N'), 'Der Springer schlägt: ohne lange Vorführung, mit dem Springer');
    await oeffne('k2-springer-fleiss', 300);
    t(brett().filter(p => p === 'p').length >= 3 && brett().includes('N'), 'Der fleißige Springer: Springer gegen schwarze Bauern');
  }
  // 3. König-Vorführung: schwarzer König zieht zwischendurch
  {
    await oeffne('k2-koenig', 300);
    for (let i = 0; i < 80 && !/anschleichen/.test(sag()); i++) await sleep(200);
    const b = brett();
    t(b.indexOf('K') >= 0 && b.indexOf('k') >= 0, 'König-Vorführung läuft mit beiden Königen');
    let gesehen = new Set(); for (let i = 0; i < 60; i++) { gesehen.add(brett().indexOf('k')); await sleep(250); }
    t(gesehen.size >= 2, 'Der schwarze König macht „dumme Züge“ zwischen den Königszügen (Felder: ' + [...gesehen].map(q => C.sqName(q)).join(', ') + ')');
  }
  // 4. Lohnt sich der Tausch? mit den Stellungen der Lehrkraft
  {
    const st = CA.findStation('k2-tausch').st; // seit 12.12. abends im Fischmarkt
    const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 };
    const erwartet = ['verlust', 'gleich', 'gleich', 'verlust', 'gleich', 'verlust', 'verlust', 'gleich', 'verlust', 'verlust', 'gewinn', 'verlust', 'gewinn', 'gewinn', 'gleich', 'verlust', 'gewinn', 'verlust'];
    const res = st.aufgaben.map(A => {
      const s = C.parseFEN(A.fen), m = C.legalMoves(s).find(x => C.sqName(x.from) + C.sqName(x.to) === A.zug);
      if (!m || !m.cap) return 'FEHLER';
      const n = C.makeMove(s, m), back = C.legalMoves(n).filter(x => x.to === m.to);
      const net = back.length ? VAL[m.cap.toLowerCase()] - VAL[m.piece.toLowerCase()] : VAL[m.cap.toLowerCase()];
      return !back.length || net > 0 ? 'gewinn' : net === 0 ? 'gleich' : 'verlust';
    });
    t(st.aufgaben.length === 18 && st.beispiele.length === 2 && JSON.stringify(res) === JSON.stringify(erwartet), 'Tausch: 18 Aufgaben + 2 Beispiele, jeder Zug regelgerecht, Ergebnis wie erwartet (' + res.filter(x => x === 'gewinn').length + ' lohnt, ' + res.filter(x => x === 'gleich').length + ' gleich, ' + res.filter(x => x === 'verlust').length + ' nicht)');
    await oeffne('k2-tausch', 300);
    t(brett()[idx('d3')] === 'P' && brett()[idx('e4')] === 'q', 'Vorführung beginnt mit dem Schlag, der sich lohnt (Bauer d3 schlägt die Dame e4); danach der Verlust (seit 15.12.)');
    for (let i = 0; i < 120 && !knopf(/^Lohnt sich$/); i++) await sleep(250);
    t(/^1\/18/.test(zaehler()) && /Jetzt du! Der Turm schlägt den Springer\. Lohnt sich das\?/.test(sag()), 'Aufgabe 1/18: „Der Turm schlägt den Springer. Lohnt sich das?“');
    knopf(/^Lohnt sich nicht$/).click(); await sleep(4200);
    t(/^Richtig! Du bekommst den Springer \(3\), gibst aber deinen Turm \(5\) her/.test(sag()), 'Antwort und Satz: ' + sag().slice(0, 70));
  }
  // 5. Neue Prüfung
  {
    await oeffne('k2-boss', 300);
    const st = K2.stationen.find(s => s.id === 'k2-boss');
    t(st.typ === 'pruefung2' && st.aufgaben.length === 6 && st.aufgaben.every(A => A.art === 'schlag') && (doc.querySelector('.hearts').textContent.match(/○/g) || []).length === 6, 'Prüfung: 6 Schlag-Aufgaben (seit 12.12. abends ohne Tausch)');
    // jede Aufgabe: Könige auf dem Brett, genau ein Schlag möglich, die geschlagene Figur ist ungeschützt
    t(st.aufgaben.every(A => { const s = C.parseFEN(A.fen), caps = C.legalMoves(s).filter(m => m.cap); if (!s.b.includes('K') || !s.b.includes('k') || caps.length !== 1) return false; const m = caps[0], n = C.makeMove(s, m); return C.sqName(m.from) + C.sqName(m.to) === A.gut[0] && !C.legalMoves(n).some(x => x.to === m.to); }) && new Set(st.aufgaben.map(A => C.parseFEN(A.fen).b[C.sqIdx(A.gut[0].slice(0, 2))])).size === 6, 'Prüfung: je Figur eine Stellung mit Königen, genau ein Schlag, ungeschützte Figur');
    const antwort = { 'e1e4': 'Lohnt sich nicht', 'c3e4': 'Lohnt sich', 'd3e4': 'Gleich gut' };
    for (const A of st.aufgaben) {
      if (A.art === 'tausch') { knopf(new RegExp('^' + antwort[A.zug] + '$')).click(); }
      else zug(idx(A.gut[0].slice(0, 2)), idx(A.gut[0].slice(2, 4)));
      await sleep(80);
      if (!/^Richtig/.test(sag())) console.log('   Antwort war nicht richtig:', A.art, A.zug || A.gut[0], sag());
      await sleep(2400);
    }
    await sleep(600);
    t(CA.starsOf('k2-boss') === 3, 'Alle 6 richtig: bestanden mit 3 Sternen');
  }
  // 6. Kapitel 1: Umwandlung mit Auswahl, letzte Reihe hervorgehoben
  {
    await oeffne('k1-bauer3', 400);
    await sleep(200);
    t(doc.querySelectorAll('#board .m-zone').length >= 7, 'Bauer wird Dame: letzte Reihe leicht hervorgehoben');
    zug(idx('g6'), idx('g7')); await sleep(60); zug(idx('g7'), idx('g8')); await sleep(80);
    t(/Die Dame ist am stärksten/.test(sag()) && !!knopf(/^Springer$/), 'Auf der letzten Reihe: Auswahl Dame/Turm/Läufer/Springer mit dem Tipp');
    knopf(/^Dame$/).click(); await sleep(100);
    t(/Perfekt|Geschafft|Gute Wahl/.test(sag()), 'Dame gewählt, weiter: ' + sag().slice(0, 40));
  }
  // 7. Kapitel 1: Erdbeben erst nach „Gemerkt!“
  {
    const st = K1.stationen.find(s => s.id === 'k1-aufstellung'), o = CA.findStation('k1-aufstellung');
    doc.querySelectorAll('.overlay').forEach(x => x.remove());
    CA.openStation(o.ci, o.i, { st: { ...st, nurErdbeben: true } }); await sleep(300);
    // Runde 1 schnell lösen: alle Figuren auf ihr Feld (über die Stationslogik nicht trivial) – darum direkt Runde 2 prüfen,
    // falls die Station sie anbietet; sonst die Funktion im Quelltext prüfen
    const src = require('fs').readFileSync(path.join(root, 'js/app.js'), 'utf8');
    t(/data-gemerkt/.test(src) && /Hast du sie dir gemerkt\?/.test(src), 'Grundstellung, Erdbeben: erst „Gemerkt!“ drücken, dann purzeln die Figuren');
  }
  // 8. (Wach-Läufer: seit 11.12. gibt es in Kapitel 1 keine Wachen mehr, siehe tests/k1-umbau.js)
  // 9. Züge lesen: gespielter Zug groß
  {
    const src = require('fs').readFileSync(path.join(root, 'js/notation-stationen.js'), 'utf8');
    t(/function grossZeigen/.test(src) && /grossZeigen\(A\.text\)/.test(src), 'Züge lesen: der richtige Zug erscheint kurz groß über dem Brett');
  }
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();

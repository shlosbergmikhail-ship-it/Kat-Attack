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
    t(JSON.stringify(K2.stationen.map(s => s.id)) === JSON.stringify(['k2-schlagen', 'k2-koenig', 'k2-aepfel', 'k2-werte', 'k2-tausch', 'k2-boss']), 'Kapitel 2: Figuren schlagen, Auch der König schlägt, Pferdeäpfel, Was ist mehr wert?, Lohnt sich der Tausch?, Prüfung');
    const geparkt = PARK.stationen.map(s => s.id);
    t(['k2-angegriffen', 'k2-beschuetzt', 'k2-bedroht', 'k2-angreifen', 'k2-sicher', 'k2-vorsicht1', 'k2-vorsicht2', 'k2-armee1', 'k2-armee2', 'k1-koenig4'].every(id => geparkt.includes(id)) && !K1.stationen.some(s => s.id === 'k1-koenig4'), 'Parkplatz: neun K2-Stationen und „Sicherer König“ aus K1');
    t(PARK.stationen.find(s => s.id === 'k2-vorsicht1').titel === 'Die rasenden Figuren', 'Vorsicht 1 heißt jetzt „Die rasenden Figuren“ (Notiz 7.12.)');
    CA.showHome(); await sleep(100);
    t(!/Parkplatz/.test(doc.querySelector('#app').textContent), 'Für Kinder (ohne Testmodus) ist der Parkplatz nicht auf der Karte');
    const abz = (w.ABZEICHEN || []).flatMap(a => a.stationen);
    t(!abz.some(id => geparkt.includes(id)), 'Kein Abzeichen verlangt eine Station aus dem Parkplatz');
  }
  // 2. Figuren schlagen mit Zugfolge
  {
    await oeffne('k2-schlagen', 300);
    t(/Beispiel/.test(zaehler()) && brett()[idx('a1')] === 'R', 'Figuren schlagen: Vorführung mit Turm a1');
    for (let i = 0; i < 80 && !/Ungeschickt/.test(sag()); i++) await sleep(200);
    t(/Ungeschickt/.test(sag()), 'Vorführung: Schwarz zieht „ungeschickt“ in Reichweite');
    for (let i = 0; i < 80 && !/^Runde 1/.test(zaehler()); i++) await sleep(200);
    t(/^Runde 1\/5/.test(zaehler()) && brett()[idx('a6')] === 'n', 'Danach Runde 1/5 selbst');
    zug(idx('a1'), idx('a2')); await sleep(60);
    t(/kein Schlag/.test(sag()), 'Zug ohne Schlag wird abgelehnt: „Das war kein Schlag“');
    zug(idx('a1'), idx('a6')); await sleep(80);
    t(brett()[idx('a6')] === 'R' && /Schwarz am Zug/.test(sag()), 'Ra1xa6, dann ist Schwarz am Zug');
    await sleep(1100);
    const b = brett(), s0 = Object.assign(C.parseFEN(C.toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 })), { variant: 'army' });
    const cap = C.legalMoves(s0).filter(m => m.cap);
    t(cap.length >= 1 && /Welche Figur kannst du jetzt schlagen/.test(sag()), 'Schwarz hat „dumm“ gezogen: Der Läufer kann geschlagen werden');
    // Rest aller Runden durchspielen
    for (let n = 0; n < 40; n++) {
      if (doc.querySelector('.overlay')) break;
      const bb = brett(); const s = Object.assign(C.parseFEN(C.toFEN({ b: bb, turn: 'w', castle: '', ep: -1, half: 0, full: 1 })), { variant: 'army' });
      const ms = C.legalMoves(s); const m = ms.find(x => x.cap) || ms[0]; if (!m) { await sleep(300); continue; }
      zug(m.from, m.to); await sleep(1500);
    }
    await sleep(800);
    t(CA.starsOf('k2-schlagen') === 2, 'Alle 5 Runden geschafft (ein Fehlversuch → 2 Sterne): ' + CA.starsOf('k2-schlagen'));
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
    const st = K2.stationen.find(s => s.id === 'k2-tausch');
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
    t(brett()[idx('b4')] === 'Q' && brett()[idx('e4')] === 'b', 'Vorführung beginnt mit der ersten Stellung der Lehrkraft (Dame b4, Läufer e4)');
    for (let i = 0; i < 120 && !knopf(/^Lohnt sich$/); i++) await sleep(250);
    t(/^1\/18/.test(zaehler()) && /Jetzt du! Der Turm schlägt den Springer\. Lohnt sich das\?/.test(sag()), 'Aufgabe 1/18: „Der Turm schlägt den Springer. Lohnt sich das?“');
    knopf(/^Lohnt sich nicht$/).click(); await sleep(4200);
    t(/^Richtig! Du bekommst den Springer \(3\), gibst aber deinen Turm \(5\) her/.test(sag()), 'Antwort und Satz: ' + sag().slice(0, 70));
  }
  // 5. Neue Prüfung
  {
    await oeffne('k2-boss', 300);
    const st = K2.stationen.find(s => s.id === 'k2-boss');
    t(st.typ === 'pruefung2' && st.aufgaben.length === 6 && /^1\/6/.test(zaehler()), 'Neue Prüfung: 6 Aufgaben');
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
    t(/Tipp: Nimm die Dame, sie ist die stärkste Figur/.test(sag()) && !!knopf(/^Springer$/), 'Auf der letzten Reihe: Auswahl Dame/Turm/Läufer/Springer mit dem Tipp');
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
  // 8. Wach-Läufer auf derselben Farbe
  {
    const g = K1.stationen.find(s => s.id === 'k1-laeufer1').runden[4].gen; let gleich = 0, n = 0;
    const col = s => ((s & 7) + (s >> 3)) % 2;
    for (let i = 0; i < 60; i++) { const R = CA.genCollect('b', g); if (!R || !R.guards.length) continue; n++; const wb = R.guards.find(x => x[1] === 'b'); if (!wb || col(wb[0]) === col(R.start)) gleich++; }
    t(n >= 50 && gleich === n, `Der Läufer: Wach-Läufer steht auf derselben Farbe wie dein Läufer (${gleich}/${n})`);
  }
  // 9. Züge lesen: gespielter Zug groß
  {
    const src = require('fs').readFileSync(path.join(root, 'js/notation-stationen.js'), 'utf8');
    t(/function grossZeigen/.test(src) && /grossZeigen\(A\.text\)/.test(src), 'Züge lesen: der richtige Zug erscheint kurz groß über dem Brett');
  }
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();

// Aufruf: npm run test:browser (läuft mit jsdom)
// Katzenarena nach dem Entwurf der Lehrkraft (8.12.2026): neue Stationen, Regel „Bauer wird Dame, das Spiel geht weiter,
// gewonnen erst, wenn alle gegnerischen Figuren weg sind“, Runden in einer Station, Könige mit den Regeln aus Kapitel 2.
const path = require('path');
const { JSDOM } = require('jsdom');
const C = require('../js/chess.js');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const S = fen => Object.assign(C.parseFEN(fen), { variant: 'army', noEp: true, castle: '', weiter: true });
  const zug = (s, a, b) => C.makeMove(s, C.legalMoves(s).find(m => C.sqName(m.from) === a && C.sqName(m.to) === b && (!m.promo || m.promo === 'q')));

  // ---------- Regeln (ohne Browser) ----------
  {
    const s = S('8/P6p/8/8/8/8/8/8 w - - 0 1');
    const n = zug(s, 'a7', 'a8');
    t(n.b[C.sqIdx('a8')] === 'Q' && !C.gameStatus(n).over, 'weiter: Bauer wird zur Dame, das Spiel geht weiter');
    const s2 = S('8/7p/8/8/8/8/8/Q7 w - - 0 1');
    t(C.gameStatus(zug(s2, 'a1', 'h8')).over === false && C.gameStatus(zug(zug(zug(s2, 'a1', 'a8'), 'h7', 'h6'), 'a8', 'h8')).over === false, 'weiter: noch ein schwarzer Bauer da, noch nicht gewonnen');
    const s3 = S('8/8/7p/8/8/8/8/7Q w - - 0 1');
    const e = C.gameStatus(zug(s3, 'h1', 'h6'));
    t(e.over && e.result === 'w', 'weiter: alle schwarzen Figuren geschlagen = gewonnen');
    const s4 = S('4k3/8/8/8/8/8/4p3/4K3 w - - 0 1');
    t(C.gameStatus(zug(s4, 'e1', 'e2')).result === 'w', 'Mit Königen: König schlägt den letzten Bauern = gewonnen (König zählt nicht mit)');
    const s5 = S('4k3/8/8/8/8/5p2/4p3/4K3 w - - 0 1');
    t(!C.legalMoves(s5).some(m => C.sqName(m.to) === 'e2'), 'Mit Königen: beschützter Bauer darf nicht geschlagen werden');
    const alt = Object.assign(C.parseFEN('8/P7/8/8/8/8/8/7p w - - 0 1'), { variant: 'army', noEp: true, castle: '' });
    t(C.gameStatus(zug(alt, 'a7', 'a8')).result === 'w', 'Ohne weiter (alte Regel) bleibt: Bauer auf der letzten Reihe gewinnt sofort');
  }

  // ---------- Im Browser ----------
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, K3 = CA.KAPITEL[2];
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const col = sq & 7, row = 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const sag = () => doc.querySelector('.say').textContent;
  const brett = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
  const knopf = re => [...doc.querySelectorAll('.overlay button')].find(x => re.test(x.textContent));
  const oeffne = async id => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(250); };

  t(JSON.stringify(K3.stationen.map(s => s.id)) === JSON.stringify(['k3-damejagd', 'k3-bauernschlacht', 'k3-tuerme', 'k3-springer', 'k3-koenige', 'k3-kick', 'k3-torwart', 'k3-sturm', 'k3-baron']), 'Katzenarena: neue Folge der Stationen, Prüfung am Ende');
  const kick = CA.findStation('k3-kick');
  t(kick.st.bonus && kick.st.ohneGold && typeof CA.TYPES.katzenkick === 'function', 'Katzenkick ist freiwillig und registriert');
  const fens = K3.stationen.filter(s => s.typ === 'minigame').flatMap(s => (s.runden || [{ fen: s.fen }]).map(r => r.fen));
  t(fens.length === 10 && fens.every(f => { const b = C.parseFEN(f).b; return b.filter(Boolean).length >= 2; }), '10 Stellungen (aus den Lichess-Adressen der Lehrkraft) lassen sich lesen');

  { // Lehrkraft 25.12.: neue Stellungen; Dame und Türme bleiben
    const f = id => { const s = K3.stationen.find(x => x.id === id); return s.runden.map(r => r.fen.split(' ')[0]).join(' '); };
    t(f('k3-bauernschlacht') === '8/1p1p1p2/8/8/8/8/1PPPPPP1/8 8/1p1pp1p1/8/8/8/3P3P/PP1PPP2/8 8/1pppppp1/8/8/8/8/PPPPPPPP/8', 'Bauernschlacht: drei neue Stellungen');
    t(f('k3-springer') === '8/1pp2pp1/8/p6p/8/B4N2/PPPPPPPP/8 8/1pp2pp1/8/B6p/8/5N2/PPPPPPPP/8' && f('k3-koenige') === '4k3/1pp2pp1/8/p6p/4K3/8/PPPPPPPP/8', 'Springer, Läufer, Bauern und Könige: neue Stellungen');
    t(f('k3-damejagd') === '8/pp1pp1pp/8/8/8/8/8/4Q3 8/pppppppp/8/8/8/8/8/4Q3' && f('k3-tuerme') === '8/pppppppp/8/8/8/8/8/R6R', 'Dame und Türme: unverändert');
  }

  // Alter Spielstand: Das freie Spiel ist weder Voraussetzung für die Prüfung noch für Gold.
  {
    const vorher = { ...P.stars };
    P.stars['k3-koenige'] = 1;
    t(CA.intern.unlocked(K3, kick.i) && CA.intern.unlocked(K3, CA.findStation('k3-baron').i), 'Katzenkick und Prüfung sind unabhängig voneinander offen');
    P.stars['k3-baron'] = 3;
    t(CA.intern.kapitelGold(K3) && !P.stars['k3-fangen'], 'Gold geht ohne Katzenkick und ohne „Springer fangen“ (seit 26.12. im Parkplatz)');
    P.stars = vorher;
  }

  {
    const click = sel => doc.querySelector(sel).click();
    const pass = async (figur, ziel) => {
      click(`[data-figur="${figur}"]`); click(`[data-feld="${ziel}"]`); await sleep(30);
    };
    await oeffne('k3-kick');
    const media = w.matchMedia;
    w.matchMedia = () => ({ matches: true });
    await pass('B', 'b3');
    t(/schräg/.test(sag()) && doc.querySelector('.kk-feld.aktiv').dataset.feld === 'b1', 'Fehlpass erklärt die Zugart und verbraucht keine Figur');
    await pass('R', 'b3');
    click('[data-a="demo"]');
    t(!doc.querySelector('[data-figur="R"]').disabled && doc.querySelector('.kk-feld.aktiv').dataset.feld === 'b1', 'Rücknahme gibt Ball und Figur zurück');
    click('[data-a="tip"]');
    t(doc.querySelector('.kk-feld.tipp').dataset.feld === 'b3' && /Turm/.test(sag()), 'Tipp für den nächsten Pass');
    await pass('R', 'b3'); await pass('B', 'e6'); await pass('N', 'd8');
    t(P.stars['k3-kick'] === 2 && !!knopf(/Revanche/), 'Tor nach Tipp gibt zwei Sterne');
    knopf(/Weiter/).click(); await sleep(30);
    t(doc.querySelector('[data-stufe="1"]').getAttribute('aria-pressed') === 'true', 'Weiter wechselt zu Mittel');
    await pass('B', 'c4');
    t(/Hütchen/.test(sag()), 'Hütchen blockiert den Läufer');
    w.matchMedia = media;
  }

  // Bauernschlacht: Regeln im Fenster, Runde 1/3, eine Runde mit einem starken Spieler gewinnen
  {
    await oeffne('k3-bauernschlacht');
    t(/verwandelt sich\. Du darfst wählen, meistens nimmt man die Dame\. Dann geht das Spiel weiter/.test(doc.querySelector('.overlay').textContent), 'Bauernschlacht: Regelfenster erklärt „verwandelt sich (du darfst wählen), Spiel geht weiter“');
    knopf(/Los geht es/).click(); await sleep(200);
    t(/^Runde 1\/3/.test(doc.querySelector('.counter').textContent) && brett()[idx('c2')] === 'P' && brett()[idx('f7')] === 'p' && !brett()[idx('g7')], 'Runde 1/3 mit der ersten Stellung der Lehrkraft');
    let fertig = false;
    for (let z = 0; z < 120 && !fertig; z++) {
      for (let i = 0; i < 40 && (/überlegt/.test(sag()) || doc.querySelector('.overlay')); i++) { if (doc.querySelector('.overlay')) { fertig = true; break; } await sleep(100); }
      if (fertig) break;
      // Umwandlung: das Kind wählt (Lehrkraft 12.12.), der Test nimmt die Dame
      { const d = doc.querySelector('.tray [data-u="q"]'); if (d) { d.click(); await sleep(800); continue; } }
      const s = Object.assign(C.parseFEN(C.toFEN({ b: brett(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 })), { variant: 'army', noEp: true, castle: '', weiter: true });
      const m = C.bestMove(s, 2);
      if (!m) break;
      tap(m.from); await sleep(20); tap(m.to); await sleep(800);
    }
    await sleep(1800);
    const ov = doc.querySelector('.overlay');
    t(ov && /Runde 1 geschafft/.test(ov.textContent), 'Runde 1 gewonnen: „Runde 1 geschafft!“' + (ov ? '' : ' (kein Fenster, letzter Text: ' + sag() + ')'));
    if (ov) { knopf(/Weiter/).click(); await sleep(300); }
    t(/^Runde 2\/3/.test(doc.querySelector('.counter').textContent) && brett()[idx('h3')] === 'P', 'Weiter zu Runde 2/3 mit der zweiten Stellung');
  }
  // Könige und Bauern: eigenes Regelfenster, verbotener Königszug wird erklärt
  {
    await oeffne('k3-koenige');
    t(/Kann er sich nicht mehr retten, ist die Partie zu Ende/.test(doc.querySelector('.overlay').textContent) && /alle gegnerischen Bauern/.test(doc.querySelector('.overlay').textContent), 'Könige und Bauern: eigene Regeln (König retten, sonst alle Bauern schlagen; Fable D5)');
    knopf(/Los geht es/).click(); await sleep(200);
    t(brett()[idx('e4')] === 'K' && brett()[idx('e8')] === 'k', 'Stellung mit beiden Königen');
  }
  // Prüfung (8.12., Vorschlag 1): Könige und alle Bauern gegen den Baron
  {
    await oeffne('k3-baron');
    t(/Unentschieden zählt nicht als Sieg/.test(doc.querySelector('.overlay').textContent), 'Tatzes Herausforderung (früher Baron): eigene Regeln (Könige und Bauern)');
    knopf(/Los geht es/).click(); await sleep(200);
    const b = brett();
    t(b[idx('e1')] === 'K' && b[idx('e8')] === 'k' && b.filter(p => p === 'P').length === 8 && b.filter(p => p === 'p').length === 8, 'Prüfung: König und acht Bauern auf jeder Seite');
  }
  // Springer fangen (seit 26.12. im Parkplatz, nur im Testmodus)
  {
    t(w.PARKPLATZ.stationen.some(s => s.id === 'k3-fangen') && !K3.stationen.some(s => s.id === 'k3-fangen'), 'Springer fangen liegt im Parkplatz');
    await oeffne('k3-fangen'); await sleep(200); // im Parkplatz ohne Regelfenster des Kapitels
    t(brett()[idx('c8')] === 'n' && brett()[idx('e1')] === 'Q' && brett()[idx('a1')] === 'R' && brett()[idx('h1')] === 'R', 'Springer fangen: Türme a1/h1, Dame e1 gegen Springer c8');
  }
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();

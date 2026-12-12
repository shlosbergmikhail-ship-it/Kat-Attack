// Regressionstests zu den Funden aus dem Prüfbericht von Claude Fable (3.12.2026, docs/pruefungen/fable-2026-12-03.md).
// Aufruf: node tests/test-fable-funde.js  (der Browser-Teil braucht jsdom: npm install)
const path = require('path');
const C = require('../js/chess.js'); Object.assign(global, C);
let ok = 0, fehl = 0;
const t = (c, s) => { if (c) { ok++; console.log('OK   ', s); } else { fehl++; console.log('FEHL ', s); } };
let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// K1: Maus in der Falle – keine Lösung mit Umwandlung, kein weißer Bauer auf der 7. Reihe
{
  const F = require('../js/falle.js'); let promo = 0, n = 0;
  for (let i = 0; i < 3000; i++) { const P = F.generate(rnd, i % 2 ? {} : { max: 1 }); if (!P) continue; n++; if (P.loesung.some(m => m.promo) || P.b.some((p, q) => p === 'P' && (q >> 3) === 6)) promo++; }
  t(promo === 0 && n === 3000, `K1 Maus in der Falle: ${n} Aufgaben, ${promo} mit Umwandlung`);
}
// W7: Sicheres Schach – danach kann Schwarz nichts schlagen, und es gibt auch ein unsicheres Schach
{
  let fehler = 0, n = 0;
  for (const [p, mx] of [['R', 2], ['B', 2], ['Q', 3], ['RB', 3], ['QN', 3]]) for (let i = 0; i < 60; i++) {
    const P = C.checkPuzzleGenerate(p, mx, rnd, true); if (!P) { fehler++; continue; } n++;
    const s = C.parseFEN(P.fen), alle = C.legalMoves(s).filter(m => C.inCheck(C.makeMove(s, m), 'b'));
    const sicher = alle.filter(m => { const x = C.makeMove(s, m); return !C.legalMoves(x).some(r => x.b[r.to]); });
    if (sicher.length !== P.checks.length || alle.length === sicher.length) fehler++;
  }
  t(fehler === 0, `W7 Sicheres Schach: ${n} Aufgaben geprüft, ${fehler} geschenkt oder mit hängender Figur`);
}
// S4: Bauern-Rasenmäher – schnell, keine Maus auf der letzten Reihe
{
  const t0 = Date.now(); let schlecht = 0;
  for (let i = 0; i < 200; i++) { const P = C.mowerGenerate('p', 4, rnd, 3, 0); if (!P || P.mice.some(m => (m >> 3) === 7)) schlecht++; }
  t(schlecht === 0 && Date.now() - t0 < 3000, `S4 Bauern-Rasenmäher: 200 Aufgaben, ${schlecht} schlecht, ${Date.now() - t0} ms`);
}
// S10: Umwandlung ohne Gleichheitszeichen wird verstanden
{
  const N = require('../js/notation.js'), s = C.parseFEN('7k/3P4/8/8/8/8/8/K7 w - - 0 1');
  t(N.parse(s, 'd8D') && N.parse(s, 'd8D').promo === 'q' && N.parse(s, 'd8=S').promo === 'n', 'S10 Notation: d8D und d8=S werden gelesen');
}
// W11: Baron droht in der Startstellung weder etwas Lohnendes noch Matt
{
  global.window = { CatAttack: { TYPES: {}, shuffle: a => a.slice().sort(() => rnd() - 0.5), pick: a => a[Math.floor(rnd() * a.length)], S: C.sqIdx, DER: {}, NAME: {} }, PIECE_IMG: {} };
  require('../js/fischmarkt.js');
  const F = window.CatAttack.fischmarkt; let droht = 0;
  for (let i = 0; i < 150; i++) {
    const budget = [10, 15, 20, 30][i % 4], w = F.aufstellen(F.armee(budget, rnd), true, rnd), r = F.baronAufstellung(w, budget, rnd);
    const b = Array(64).fill(''); Object.entries({ ...w, ...r.teile }).forEach(([q, p]) => { b[q] = p; });
    const sb = C.parseFEN(C.toFEN({ b, turn: 'b', castle: '', ep: -1, half: 0, full: 1 }));
    if (C.legalMoves(sb).some(m => { const n = C.makeMove(sb, m); if (C.inCheck(n) && !C.legalMoves(n).length) return true; if (!sb.b[m.to]) return false; return F.WERT[sb.b[m.to].toLowerCase()] > F.WERT[sb.b[m.from].toLowerCase()] || !C.attacked(n.b, m.to, 'w'); })) droht++;
  }
  t(droht === 0, `W11 Baron-Aufstellung: 150 Startstellungen, ${droht} mit Drohung`);
  delete global.window;
}

// Neu (3.12.2026): Wer ist bedroht? – Gegenprobe mit den Schlagzügen beider Seiten
{
  const B = require('../js/bedroht.js'); let falsch = 0, n = 0;
  for (let i = 0; i < 400; i++) {
    const P = B.generate(rnd, i % 2 + 1); if (!P) { falsch++; continue; } n++;
    // seit 7.12.2026: nur weiße Figuren zählen, beide Könige stehen ruhig daneben
    const soll = new Set();
    for (const m of C.pseudoMoves({ b: P.b, turn: 'b', castle: '', ep: -1, half: 0, full: 1, noEp: true })) if (P.b[m.to] && P.b[m.to] !== 'K') soll.add(m.to);
    if (soll.size !== P.bedroht.length || P.bedroht.some(q => !soll.has(q)) || !require('../js/koenige.js').ruhig(P.b)) falsch++;
  }
  t(falsch === 0, `Wer ist bedroht?: ${n} Stellungen (nur Weiß, mit Königen), ${falsch} mit falscher Lösung`);
}

// Rückmeldung 3.12.: keine unmöglichen Stellungen (zwei gleichfarbige Läufer, zwei Damen) in Zufallsaufgaben
{
  const B = require('../js/bedroht.js'); let schlecht = 0;
  for (let i = 0; i < 400; i++) { const P = B.generate(rnd, i % 2 + 1); if (P && !C.plausibel(P.b)) schlecht++; }
  t(schlecht === 0 && C.plausibel(C.parseFEN('8/8/8/8/8/8/8/2B2B2 w - - 0 1').b) && !C.plausibel(C.parseFEN('8/8/8/8/8/8/8/2B1B3 w - - 0 1').b), `Wer ist bedroht?: 400 Stellungen, ${schlecht} unmöglich; Läufer-Farben werden erkannt`);
}
// Rückmeldung 3.12.: Pferdeäpfel mit Schlagen – der Baron lässt sich keinen Springer schenken
{
  const P = require('../js/pferdeaepfel.js'); let n = 0, schlaegt = 0;
  for (let i = 0; i < 300; i++) {
    let s = P.start(); for (let z = 0; z < 5 + 2 * (i % 3) && !P.vorbei(s); z++) { const ms = P.zuege(s); s = P.ziehe(s, ms[Math.floor(rnd() * ms.length)]); }
    if (P.vorbei(s) || s.turn !== 'b' || !P.zuege(s).some(m => m.schlag)) continue; n++;
    if (P.besterZug(s, 1, rnd).schlag) schlaegt++;
  }
  t(n > 10 && schlaegt === n, `Pferdeäpfel 2: in ${n} Stellungen mit Schlagmöglichkeit schlägt der Baron ${schlaegt}-mal`);
}

// ---------- Browser-Teil (jsdom) ----------
(async () => {
  let JSDOM; try { ({ JSDOM } = require('jsdom')); } catch (e) { console.log('(Browser-Teil übersprungen: jsdom fehlt)'); return ende(); }
  const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
  async function seite(speicher, query = '?test') {
    const errors = [];
    const dom = await JSDOM.fromFile(path.join(root, 'index.html'), {
      runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + query,
      beforeParse(w) {
        w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {};
        const daten = new Map(speicher != null ? [['catattack-rohbau-v1', speicher]] : []); // file:// hat kein localStorage: kleiner Ersatz
        Object.defineProperty(w, 'localStorage', { value: { getItem: k => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)), removeItem: k => daten.delete(k) } });
        w.addEventListener('error', e => errors.push(e.message));
      }
    });
    await new Promise(r => dom.window.addEventListener('load', r)); await sleep(200);
    return { w: dom.window, doc: dom.window.document, errors };
  }
  // S1: falsche Form im Speicher → trotzdem Startseite
  for (const sp of ['{}', '[]', '5', '"abc"', '{"stars":null}', '{"stars":{"k1-turm1":7,"k1-dame1":-2}}', '{"stars":[]}']) {
    const { doc, errors, w } = await seite(sp);
    t(doc.querySelectorAll('.kz-btn').length === 4 && !errors.length && w.CatAttack.starsOf('k1-turm1') <= 3, `S1 Speicherstand ${sp}: Kätzchenwahl erscheint (seit 12.12. der erste Bildschirm)`);
    w.close();
  }
  // K2 (Vorführung abbrechen) und W1 (Fehlversuche je Aufgabe) prüft tests/durchspiel.js mit seinen Tipp-Helfern.
  ende();
})();
function ende() { console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0); }

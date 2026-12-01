// Fischmarkt (Kapitel 6): Armeen, Aufstellung des Barons, Rechenaufgaben, Einkaufsaufgaben.
// Aufruf: node tests/test-fischmarkt.js
const C = require('../js/chess.js'); Object.assign(global, C);
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
global.window = { CatAttack: { TYPES: {}, shuffle: a => a.slice().sort(() => rnd() - 0.5), pick: a => a[Math.floor(rnd() * a.length)], S: C.sqIdx, DER: {}, NAME: {} }, PIECE_IMG: {} };
require('../js/fischmarkt.js'); require('../js/content-k6.js');
const F = window.CatAttack.fischmarkt, K6 = window.KAPITEL6;
let ok = 0, fehl = 0;
const t = (c, s) => { if (c) { ok++; console.log('OK   ', s); } else { fehl++; console.log('FEHL ', s); } };
const wert = l => l.reduce((a, x) => a + F.WERT[x], 0);
let genau = 0, grenzen = 0;
for (let i = 0; i < 300; i++) {
  const b = 1 + Math.floor(rnd() * 39), a = F.armee(b, rnd);
  if (wert(a) === b) genau++;
  const n = x => a.filter(y => y === x).length;
  if (n('q') <= 1 && n('r') <= 2 && n('b') <= 2 && n('n') <= 2 && n('p') <= 8) grenzen++;
}
t(genau === 300, `Zufallsarmee kostet genau den Betrag (${genau}/300)`);
t(grenzen === 300, `Zufallsarmee hält die Obergrenzen ein (höchstens 1 Dame, je 2 Türme, Läufer, Springer, 8 Bauern) (${grenzen}/300)`);
let fair = 0;
for (let i = 0; i < 100; i++) {
  const budget = [10, 15, 20, 30][i % 4], w = F.aufstellen(F.armee(budget, rnd), true, rnd), r = F.baronAufstellung(w, budget, rnd);
  const b = Array(64).fill(''); Object.entries({ ...w, ...r.teile }).forEach(([q, p]) => { b[q] = p; });
  const s = C.parseFEN(C.toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
  if (!C.positionProblems(s).length && !C.inCheck(s) && !C.legalMoves(s).some(m => s.b[m.to]) && wert(r.liste) === budget && F.summe(s.b, false) === budget) fair++;
}
t(fair === 100, `Baron-Armee: gleicher Wert, legal, Weiß kann im ersten Zug nichts schlagen (${fair}/100)`);
for (const art of ['wer', 'wieviel', 'tausch']) {
  let gut = 0;
  for (let i = 0; i < 100; i++) {
    const A = F.aufgabe(art);
    if (art === 'tausch') { if (A.richtig === (A.wk > A.wg ? 'gut' : A.wk < A.wg ? 'schlecht' : 'gleich')) gut++; continue; }
    const s = C.parseFEN(C.toFEN({ b: A.b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
    const w = F.summe(A.b, true), b = F.summe(A.b, false);
    if (!C.positionProblems(s).length && (art === 'wer' ? A.richtig === (w > b ? 'w' : b > w ? 'b' : '=') : A.richtig === String(Math.abs(w - b)) && w !== b)) gut++;
  }
  t(gut === 100, `Rechenaufgaben „${art}“: ${gut} von 100 stimmen`);
}
// Einkaufsaufgaben: jede ist lösbar
const W = F.WERT, LADEN = Object.keys(W);
const loesbar = R => { const geh = (rest, anz, ab) => { if (rest === 0) return !R.anzahl || anz === R.anzahl; if (R.anzahl && anz >= R.anzahl) return false; for (let j = ab; j < LADEN.length; j++) { const x = LADEN[j]; if (R.ohne && R.ohne.includes(x)) continue; if (W[x] <= rest && geh(rest - W[x], anz + 1, j)) return true; } return false; }; return geh(R.summe, 0, 0); };
const ek = K6.stationen.find(x => x.id === 'k6-einkauf');
t(ek.runden.every(loesbar), `Einkaufsaufgaben: alle ${ek.runden.length} lösbar`);
console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

// Erzeugt js/treppe2-pool.js: Treppenmatt in 2 Zügen mit zwei Türmen (Bauerndiplom, Aufgabe 7), Lehrkraft 19.12.2026.
// Weiß: König und zwei Türme, Schwarz: nur der König, nahe am Rand. Genau ein erster Zug setzt in 2 Zügen matt, kein Matt
// in 1. Der weiße König steht weit weg und hilft nicht: Die Türme schaffen es allein (wie auf dem Diplombogen).
// Zwei Arten: „treppe“ (gewöhnlich) und „gefahr“ (der schwarze König greift einen ungedeckten Turm an; wie Aufgabe 7 des
// Bauerndiploms muss das Kind die Gefahr erkennen).
// Aufruf: node tools/gen-treppe2.js > js/treppe2-pool.js
const C = require('../js/chess.js');
const { parseFEN, toFEN, legalMoves, makeMove, inCheck, positionProblems } = C;
let seed = 20261219; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = n => Math.floor(rnd() * n);
const istMatt = s => inCheck(s) && !legalMoves(s).length;
const uci = m => 'abcdefgh'[m.from & 7] + (1 + (m.from >> 3)) + 'abcdefgh'[m.to & 7] + (1 + (m.to >> 3)) + (m.promo || '');
function mattIn2(s) { // erste Züge, nach denen jede Antwort ein Matt erlaubt
  const gut = [];
  for (const m of legalMoves(s)) {
    const n = makeMove(s, m);
    if (!legalMoves(n).length) continue; // Matt in 1 oder Patt
    if (legalMoves(n).every(r => { const n2 = makeMove(n, r); return legalMoves(n2).some(z => istMatt(makeMove(n2, z))); })) gut.push(m);
  }
  return gut;
}
const nah = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
function versuch() {
  const b = Array(64).fill('');
  const bk = 48 + R(16); // schwarzer König auf Reihe 7 oder 8
  b[bk] = 'k';
  let wk; do wk = R(24); while (b[wk]); b[wk] = 'K'; // weißer König auf Reihe 1–3, weit weg
  if (nah(wk, bk) < 4) return null;
  for (let i = 0; i < 2; i++) { let q; do q = 24 + R(40); while (b[q]); b[q] = 'R'; } // Türme auf Reihe 4–8
  const s = parseFEN(toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
  if (positionProblems(s).length || inCheck(s) || inCheck({ ...s, turn: 'b' })) return null;
  if (legalMoves(s).some(m => istMatt(makeMove(s, m)))) return null; // kein Matt in 1
  const gut = mattIn2(s); if (gut.length !== 1) return null;
  // Der weiße König darf nicht mithelfen: Matt in 2 muss auch ohne ihn gehen (König in die Ecke weit weg gestellt)
  const ohne = b.slice(); ohne[wk] = ''; const ecke = [0, 7].find(q => !ohne[q] && nah(q, bk) >= 5); if (ecke == null) return null; ohne[ecke] = 'K';
  const s2 = parseFEN(toFEN({ b: ohne, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
  if (positionProblems(s2).length || inCheck({ ...s2, turn: 'b' })) return null;
  if (!mattIn2(s2).some(m => uci(m) === uci(gut[0]))) return null;
  const tuerme = [...b.keys()].filter(q => b[q] === 'R');
  const bedroht = tuerme.filter(q => nah(q, bk) === 1 && !tuerme.some(t => t !== q && ((t >> 3) === (q >> 3) || (t & 7) === (q & 7))));
  return { fen: toFEN(s), loesung: uci(gut[0]), motiv: 'matt2', art: bedroht.length ? 'gefahr' : 'treppe' };
}
const ziel = { treppe: 14, gefahr: 10 }, liste = { treppe: [], gefahr: [] }, gesehen = new Set();
for (let t = 0; t < 4e6 && (liste.treppe.length < ziel.treppe || liste.gefahr.length < ziel.gefahr); t++) {
  const P = versuch(); if (!P || gesehen.has(P.fen)) continue;
  if (liste[P.art].length >= ziel[P.art]) continue;
  gesehen.add(P.fen); liste[P.art].push(P);
}
const mitId = (L, n) => L.map((P, i) => ({ id: n + '-' + String(i + 1).padStart(2, '0'), ...P }));
console.log('// Erzeugt mit node tools/gen-treppe2.js (nicht von Hand ändern). Treppenmatt in 2 mit zwei Türmen, Bauerndiplom Aufgabe 7.');
console.log('// treppe2.gefahr: Der schwarze König greift einen ungedeckten Turm an (wie auf dem Diplombogen).');
console.log('window.TAKTIK = window.TAKTIK || {};');
console.log('window.TAKTIK.treppe2 = ' + JSON.stringify(mitId(liste.treppe, 'treppe2')) + ';');
console.log("window.TAKTIK['treppe2.gefahr'] = " + JSON.stringify(mitId(liste.gefahr, 'treppe2.gefahr')) + ';');
console.error(`treppe ${liste.treppe.length}, gefahr ${liste.gefahr.length}`);

// Erzeugt js/taktik-pools.js: geprüfte Taktikaufgaben für Kapitel 7 und 8.
// Aufruf: node tools/gen-taktik.js > js/taktik-pools.js
// Jede Aufgabe: genau ein Zug gewinnt Material (auch 4 Halbzüge tief gerechnet), das Motiv ist erkannt;
// Matt in 2: genau ein erster Zug, kein Matt in 1.
const T = require('../js/taktik.js'), C = require('../js/chess.js');
let seed = 20261203; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const PLAN = {
  'gabel.n': [40, () => T.genGabel(rnd, 'n')], 'gabel.familie': [20, () => T.genGabel(rnd, 'n', 'familie')],
  'gabel.p': [25, () => T.genGabel(rnd, 'p')], 'gabel.q': [25, () => T.genGabel(rnd, 'q')], 'gabel.b': [15, () => T.genGabel(rnd, 'b')], 'gabel.r': [15, () => T.genGabel(rnd, 'r')],
  'spiess.b': [20, () => T.genLinie(rnd, 'spiess', 'b')], 'spiess.r': [20, () => T.genLinie(rnd, 'spiess', 'r')], 'spiess.q': [15, () => T.genLinie(rnd, 'spiess', 'q')],
  'fesselung.b': [25, () => T.genLinie(rnd, 'fesselung', 'b')], 'fesselung.r': [20, () => T.genLinie(rnd, 'fesselung', 'r')], 'fesselung.q': [10, () => T.genLinie(rnd, 'fesselung', 'q')],
  'abzug': [35, () => T.genAbzug(rnd)], 'matt2': [50, () => T.genMatt2(rnd)],
  // Kapitel 9: Matt in 1 (wird dort für Schwarz gespiegelt) und Dauerschach
  'matt1': [40, () => { const P = C.matePuzzleGenerate(['Q', 'R', 'RR', 'QN', 'RB'][Math.floor(rnd() * 5)], 2, 1, rnd, true); return P && P.mates.length === 1 ? { fen: P.fen, loesung: P.mates[0], motiv: 'matt1' } : null; }],
  'dauerschach': [12, () => T.genDauerschach(rnd)]
};
const out = {}, fens = new Set();
for (const [k, [n, gen]] of Object.entries(PLAN)) {
  out[k] = [];
  let tries = 0;
  while (out[k].length < n && tries++ < n * 6) {
    const P = gen(); if (!P) continue;
    const key = P.fen.split(' ')[0]; if (fens.has(key)) continue; fens.add(key);
    out[k].push(P);
  }
  process.stderr.write(`${k}: ${out[k].length}\n`);
}
console.log('// Erzeugt mit tools/gen-taktik.js (nicht von Hand ändern). Geprüfte Taktikaufgaben für Kapitel 7 und 8.');
console.log('window.TAKTIK = ' + JSON.stringify(out) + ';');

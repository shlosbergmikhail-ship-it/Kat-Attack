// Mattbilder: Erkennen an festen Beispielen, Erzeugen für jedes Motiv.
// Aufruf: node tests/test-mattbilder.js      Ende mit Fehlercode 1, sobald ein Test FEHL meldet.
const M = require('../js/mattbilder.js');
const C = require('../js/chess.js');
let ok = 0, fehl = 0;
const t = (cond, text) => { if (cond) { ok++; console.log('OK   ', text); } else { fehl++; console.log('FEHL ', text); } };
const BEISPIELE = [
  ['7k/6pp/3R4/8/8/8/6K1/8 w - - 0 1', 'd6d8', 'grundreihe'],
  ['8/8/8/8/4K3/2R5/R7/5k2 w - - 0 1', 'c3c1', 'treppe'],
  ['2k1N3/3p4/8/K7/8/8/7Q/8 w - - 0 1', 'h2c7', 'kuss'],
  ['8/4K3/8/8/8/8/pp1N4/kr6 w - - 0 1', 'd2b3', 'erstickt'],
  ['7N/8/5K1k/6pp/4B3/8/8/8 w - - 0 1', 'h8f7', 'leicht']
];
for (const [fen, zug, soll] of BEISPIELE) t(M.classify(fen, zug) === soll, `${soll}: ${fen} ${zug}`);
t(M.classify('7k/6pp/3R4/8/8/8/6K1/8 w - - 0 1', 'd6d7') === null, 'kein Matt wird nicht eingeordnet');
for (const motiv of ['grundreihe', 'treppe', 'kuss', 'erstickt', 'leicht']) {
  let gut = 0;
  for (let i = 0; i < 20; i++) {
    const P = M.generate(motiv); if (!P) continue;
    const s = C.parseFEN(P.fen);
    const matts = C.legalMoves(s).filter(m => { const n = C.makeMove(s, m); return C.inCheck(n, 'b') && !C.legalMoves(n).length; });
    if (C.positionProblems && C.positionProblems(s).length) continue;
    if (matts.length === P.matts.length && P.matts.every(u => M.classify(s, u) === motiv)) gut++;
  }
  t(gut === 20, `${motiv}: 20 von 20 erzeugten Aufgaben gültig und eindeutig (${gut})`);
}
console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

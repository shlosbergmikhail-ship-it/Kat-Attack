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
// Vom Lehrer gestrichen (Durchsicht Zirkuswiese 3.12.2026, alle 140 Gabel-Aufgaben angesehen).
// Erst nach dem Erzeugen herausgefiltert, damit alle anderen Aufgaben genau gleich bleiben.
const GESTRICHEN = new Set([
  '8/1p3B2/8/7K/4r3/5k2/8/8', // gabel.b-11
  '8/4Pk1n/8/6P1/8/K7/8/8',   // gabel.p-02
  '8/2n1kP2/8/3P4/K7/7p/8/8'  // gabel.p-24
]);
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
for (const k in out) out[k] = out[k].filter(P => !GESTRICHEN.has(P.fen.split(' ')[0]));

// Kapitel 9 (Befunde B-01 bis B-04, Dezember 2026): „acht Schachs in Folge“ war kein Beweis; 6 der 12 Stellungen waren
// kein Dauerschach. Es bleiben nur Stellungen mit bewiesenem ewigem Schach (T.ewig). Dazu bekommt jede Stellung ihren
// Plan für die Station: zu jeder Stellung, die beim Pendeln entstehen kann, die haltenden Schachgebote (gut) und für jedes
// andere Schach eine Antwort, mit der der König entkommt (raus). So rechnet der Browser nichts Schweres.
const brettKey = s => C.toFEN(s).split(' ')[0];
const uci = m => C.sqName(m.from) + C.sqName(m.to);
function mitPlan(P) {
  const s0 = C.parseFEN(P.fen), E = T.ewig(10);
  if (!E.haelt(s0)) return null;
  const plan = {}, warte = [s0];
  while (warte.length) {
    const s = warte.shift(), key = brettKey(s); if (plan[key]) continue;
    const gut = [], raus = {};
    for (const m of C.legalMoves(s)) {
      const n = C.makeMove(s, m); if (!C.inCheck(n)) continue;
      const z = E.pruefeZug(s, m);
      if (z.haelt) { gut.push(uci(m)); for (const r of C.legalMoves(n)) { const f = C.makeMove(n, r); if (!plan[brettKey(f)]) warte.push(f); } }
      else raus[uci(m)] = uci(z.raus);
    }
    plan[key] = { gut, raus };
  }
  return { ...P, plan };
}
out.dauerschach = out.dauerschach.map(mitPlan).filter(Boolean);
process.stderr.write(`dauerschach (bewiesen): ${out.dauerschach.length}\n`);
console.log('// Erzeugt mit tools/gen-taktik.js (nicht von Hand ändern). Geprüfte Taktikaufgaben für Kapitel 7 und 8.');
console.log('window.TAKTIK = ' + JSON.stringify(out) + ';');

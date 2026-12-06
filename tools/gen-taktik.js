// Erzeugt js/taktik-pools.js: geprüfte Taktikaufgaben für Kapitel 7 bis 10.
// Aufruf: node tools/gen-taktik.js > js/taktik-pools.js          (Gabel, Spieß, Fesselung, Abzug neu; Rest bleibt)
//         node tools/gen-taktik.js --alles > js/taktik-pools.js  (auch Matt in 1, Matt in 2 und Dauerschach neu, dauert lange)
// Gabel, Spieß, Fesselung, Abzug (Paket F8, Dezember 2026): Jede Aufgabe besteht T.pruefeAufgabe UND T.strengePruefung:
// Lösung schlägt nichts, Angreifer nicht schlagbar, Gewinn hält 6 Halbzüge tief, kein anderer Zug gewinnt 4 Halbzüge tief
// auch nur einen Bauern, der Gewinn kommt durch Schlagen eines Motiv-Ziels. Jede Aufgabe trägt eine Kennung und ihre Stufe.
// Matt in 2: genau ein erster Zug, kein Matt in 1.
const T = require('../js/taktik.js'), C = require('../js/chess.js');
const fs = require('fs'), vm = require('vm'), path = require('path');
const ALLES = process.argv.includes('--alles');
let seed = 20261205; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const MATERIAL = new Set(['gabel.n', 'gabel.familie', 'gabel.p', 'gabel.q', 'gabel.b', 'gabel.r', 'spiess.b', 'spiess.r', 'spiess.q', 'fesselung.b', 'fesselung.r', 'fesselung.q', 'abzug']);
const alt = (() => { const ctx = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/taktik-pools.js'), 'utf8'), ctx); } catch (e) { /* noch keine Datei */ } return ctx.window.TAKTIK || {}; })();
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
const out = {}, fens = new Set(), gruende = {};
for (const [k, [n, gen]] of Object.entries(PLAN)) {
  if (!ALLES && !MATERIAL.has(k) && alt[k]) { out[k] = alt[k]; out[k].forEach(P => fens.add(P.fen.split(' ')[0])); process.stderr.write(`${k}: ${out[k].length} (unverändert)\n`); continue; }
  out[k] = [];
  let tries = 0;
  const grenze = MATERIAL.has(k) ? n * 200 : n * 6;
  while (out[k].length < n && tries++ < grenze) {
    let P = gen(); if (!P) continue;
    const key = P.fen.split(' ')[0]; if (fens.has(key) || GESTRICHEN.has(key)) continue;
    if (MATERIAL.has(k)) {
      const s = C.parseFEN(P.fen), m = C.legalMoves(s).find(x => C.sqName(x.from) + C.sqName(x.to) === P.loesung.slice(0, 4));
      const R = m && T.strengePruefung(s, m, 2);
      if (!R || !R.ok) { const g = R ? R.grund : 'Lösung fehlt'; gruende[k] = gruende[k] || {}; gruende[k][g] = (gruende[k][g] || 0) + 1; continue; }
      P = { id: `${k}-${String(out[k].length + 1).padStart(2, '0')}`, ...P, gewinn: R.gewinn, stufe: R.stufe };
    }
    fens.add(key);
    out[k].push(P);
  }
  process.stderr.write(`${k}: ${out[k].length}${gruende[k] ? '  verworfen: ' + JSON.stringify(gruende[k]) : ''}\n`);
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
if (ALLES || !alt.dauerschach) out.dauerschach = out.dauerschach.map(mitPlan).filter(Boolean);
process.stderr.write(`dauerschach (bewiesen): ${out.dauerschach.length}\n`);
console.log('// Erzeugt mit tools/gen-taktik.js (nicht von Hand ändern). Geprüfte Taktikaufgaben für Kapitel 7 bis 10.');
console.log('window.TAKTIK = ' + JSON.stringify(out) + ';');

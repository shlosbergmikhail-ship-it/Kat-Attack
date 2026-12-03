// Taktikaufgaben (Kapitel 7 und 8): jede Aufgabe im Vorrat wird neu nachgerechnet.
// Aufruf: node tests/test-taktik.js   (mit --schnell nur jede vierte Aufgabe)
const C = require('../js/chess.js'), T = require('../js/taktik.js');
global.window = {}; require('../js/taktik-pools.js');
const schnell = process.argv.includes('--schnell');
let ok = 0, fehl = 0;
const t = (c, s) => { if (c) { ok++; console.log('OK   ', s); } else { fehl++; console.log('FEHL ', s); } };
const t0 = Date.now();
for (const [k, liste] of Object.entries(window.TAKTIK)) {
  let gut = 0, n = 0;
  liste.forEach((P, i) => {
    if (schnell && i % 4) return; n++;
    const s = C.parseFEN(P.fen);
    if (P.motiv === 'matt1') { const M = T.mattZuege(s); if (M.length === 1 && C.sqName(M[0].from) + C.sqName(M[0].to) === P.loesung.slice(0, 4)) gut++; else console.log('   ', k, P.fen); return; }
    if (P.motiv === 'dauerschach') { if (T.dauerschach(s, 8) && !T.mattIn2(s).length && !T.mattZuege(s).length && T.material(s) <= -8) gut++; else console.log('   ', k, P.fen); return; }
    if (P.motiv === 'matt2') { const L = T.mattIn2(s); if (L.length === 1 && C.sqName(L[0].from) + C.sqName(L[0].to) === P.loesung.slice(0, 4) && !T.mattZuege(s).length) gut++; else console.log('   ', k, P.fen); return; }
    const A = T.pruefeAufgabe(s);
    const motiv = P.motiv === 'familie' ? 'gabel' : P.motiv;
    if (A && C.sqName(A.m.from) + C.sqName(A.m.to) === P.loesung && A.motive.includes(motiv)) gut++; else console.log('   ', k, P.fen, P.loesung, A && A.motive);
  });
  t(gut === n, `${k}: ${gut} von ${n} Aufgaben nachgerechnet`);
}
// Familienschach: der Springer greift wirklich König, Dame und Turm an
{
  let gut = 0; for (const P of window.TAKTIK['gabel.familie']) { const s = C.parseFEN(P.fen), m = C.legalMoves(s).find(x => C.sqName(x.from) + C.sqName(x.to) === P.loesung), n = C.makeMove(s, m); const z = T.ziele(n.b, m.to).map(q => n.b[q]).join(''); if (/k/.test(z) && /q/.test(z) && /r/.test(z)) gut++; }
  t(gut === window.TAKTIK['gabel.familie'].length, `Familienschach: ${gut} Aufgaben mit König, Dame und Turm`);
}
console.log(`\n${ok} OK, ${fehl} FEHL (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
process.exit(fehl ? 1 : 0);

// Gegenprobe für den Pilot: Taktik.genGabelfeld (neuer Erzeuger) mit der unabhängigen Materialsuche (6 Halbzüge + Ruhesuche).
// Aufruf: node pruefe-k7-gabelfeld-pilot.js <repo-mit-pilot> [anzahl]
'use strict';
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const N = +(process.argv[3] || 3000);
const K = require('./lade.js')(repo);
const { C, Taktik: T } = K;
const M = require('./material.js')(C);
const NAME = { q: 'D', r: 'T', b: 'L', n: 'S', p: 'B' };
let seed = 20261204; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
console.log(`# Gegenprobe Gabelfeld-Erzeuger des Pilots (${N} Stellungen je Station, eigene Materialsuche, 6 Halbzüge + Ruhesuche)`);
for (const [titel, figur, ziele] of [['K7 „Zwei auf einmal“ (Springer)', 'n', ['r', 'q', 'r']], ['K7 „Wohin mit der Dame?“', 'q', ['r', 'b', 'n', 'r', 'n']]]) {
  let n = 0, kein = 0; const hist = {}, paar = {}; const t0 = Date.now(); let maxMs = 0;
  for (let i = 0; i < N; i++) {
    const a = Date.now(); const P = T.genGabelfeld(rnd, figur, ziele); maxMs = Math.max(maxMs, Date.now() - a); if (!P) continue; n++;
    const s = { b: P.brett, turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: null, prev: null };
    let g = 99; for (const to of P.gabel) { const m = C.legalMoves(s).find(x => x.from === P.start && x.to === to); g = Math.min(g, M.gewinn(s, m, 6)); }
    hist[g] = (hist[g] || 0) + 1; if (g <= 0) kein++;
    const k = P.ziele.map(q => NAME[P.brett[q]]).sort().join('+'); paar[k] = (paar[k] || 0) + 1;
  }
  console.log(`\n## ${titel}: ${n} Stellungen`);
  console.log(`- ohne Materialgewinn: ${kein} (${(100 * kein / n).toFixed(1)} %)`);
  console.log(`- Nettogewinn (schlechtestes Gabelfeld der Stellung): ${Object.keys(hist).map(Number).sort((a, b) => a - b).map(k => `+${k}: ${(100 * hist[k] / n).toFixed(1)} %`).join(' | ')}`);
  console.log(`- Zielpaare: ${Object.entries(paar).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / n).toFixed(0)} %`).join(', ')}`);
  console.log(`- Erzeugungszeit: im Mittel ${((Date.now() - t0) / n).toFixed(2)} ms je Stellung einschließlich Prüfung, längste Erzeugung ${maxMs} ms`);
}

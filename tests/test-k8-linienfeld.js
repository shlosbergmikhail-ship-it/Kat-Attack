// Kapitel 8, Einstieg Spieß und Fesselung (k8-spiessfeld, k8-fesselfeld): Befunde H-17, H-18, H-20 (Dezember 2026).
// Der Erzeuger (T.genLinienfeld) rechnet mit der Taktik-Suche. Dieser Test rechnet unabhängig davon mit einer eigenen
// Suche (eigener Code; nur die Zugregeln aus js/chess.js sind gemeinsam):
//  Spieß: Nach dem richtigen Zug gewinnt Weiß bei bester Verteidigung mindestens 2 Bauerneinheiten (4 Halbzüge plus Schlagfolgen).
//  Fesselung an den König: Die vordere Figur hat keinen legalen Zug.
//  Fesselung an Dame oder Turm: Nach jedem Zug der vorderen Figur gewinnt Weiß mindestens 2 (3 Halbzüge plus Schlagfolgen).
//  Immer: Die angreifende Figur kann nicht geschlagen werden; vom Startfeld aus weder Schach noch Angriff.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('../js/chess.js'), T = require('../js/taktik.js');
let ok = 0, fehl = 0;
const t = (bed, text) => { if (bed) ok++; else { fehl++; console.log('FEHL  ' + text); } };
const W = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const matWeiss = s => s.b.reduce((n, p) => n + (!p ? 0 : p === p.toUpperCase() ? W[p.toLowerCase()] : -W[p]), 0);
// eigene Alpha-Beta-Suche mit Schlagfolgen am Ende (sonst hätte immer die Seite den letzten Schlag, bei der die Suche
// aufhört); Wert aus Sicht der Seite am Zug, Matt zählt 100
function ab(s, d, a, b) {
  const ms = C.legalMoves(s), schach = C.inCheck(s);
  if (!ms.length) return schach ? -100 : 0;
  const stand = (s.turn === 'w' ? 1 : -1) * matWeiss(s);
  let kand = ms;
  if (d <= 0) {
    if (!schach) { if (stand >= b) return stand; if (stand > a) a = stand; kand = ms.filter(m => s.b[m.to] || m.promo); }
    if (d < -6) return stand;
  }
  for (const m of kand) { const v = -ab(C.makeMove(s, m), d - 1, -b, -a); if (v >= b) return v; if (v > a) a = v; }
  return a;
}
const mm = (s, d) => (s.turn === 'w' ? 1 : -1) * ab(s, d, -1e9, 1e9); // Weiß-Sicht
const fen = (b, turn) => C.parseFEN(C.toFEN({ b, turn, castle: '', ep: -1, half: 0, full: 1 }));
let seed = 20261205; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

for (const motiv of ['spiess', 'fesselung']) {
  const N = 200; let erzeugt = 0, falsch = 0, arten = {};
  for (let i = 0; i < N; i++) {
    const P = T.genLinienfeld(rnd, motiv, ['r', 'b']); if (!P) continue; erzeugt++;
    const s0 = fen(P.brett, 'w');
    let gut = !C.inCheck(s0) && !C.positionProblems(s0).length && P.felder.length >= 1 && P.felder.length <= 2;
    for (const x of P.felder) {
      const n = P.brett.slice(); n[x] = n[P.start]; n[P.start] = '';
      const s = fen(n, 'b'), L = T.linieWirkt(P.brett, P.start, x, motiv);
      if (!L || C.legalMoves(s).some(m => m.to === x)) { gut = false; continue; }
      const art = motiv + ':' + n[L.vorn] + n[L.hinten]; arten[art] = (arten[art] || 0) + 1;
      if (motiv === 'spiess') { if (mm(s, 4) - matWeiss(s) < 2) gut = false; }
      else if (n[L.hinten] === 'k') { if (C.legalMoves(s).some(m => m.from === L.vorn)) gut = false; }
      else for (const m of C.legalMoves(s).filter(m => m.from === L.vorn)) { const s2 = C.makeMove(s, m); if (mm(s2, 3) - matWeiss(s2) < 2) gut = false; }
    }
    if (!gut) { falsch++; if (falsch <= 3) console.log(`   ${motiv}: ${C.toFEN(s0)} Felder ${P.felder.map(C.sqName)}`); }
  }
  t(erzeugt === N, `${motiv}: ${N} Aufgaben erzeugt (${erzeugt})`);
  t(falsch === 0, `${motiv}: jede Aussage stimmt auf dem Brett (${erzeugt - falsch} von ${erzeugt})`);
  console.log(`   Bauarten ${motiv}: ${JSON.stringify(arten)}`);
}
const text = fs.readFileSync(path.join(__dirname, '..', 'js', 'content-k8.js'), 'utf8');
t(!/darf sie gar nicht ziehen/.test(text), 'Einführung Fesselung: kein falscher Satz „darf sie gar nicht ziehen“ (H-20)');
console.log(`${ok} OK, ${fehl} FEHL`);
if (fehl) process.exit(1);

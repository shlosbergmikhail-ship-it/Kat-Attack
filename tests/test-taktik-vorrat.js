// Paket F8 (Befunde H-12 bis H-16, D-15): Jede feste Taktikaufgabe für Gabel, Spieß, Fesselung und Abzug wird mit
// einer EIGENEN Materialsuche (tools/pruefung/material.js, unabhängig von js/taktik.js) nachgerechnet:
//  - Kennung vorhanden und eindeutig, Stufe eingetragen
//  - Lösung legal, schlägt nichts, Angreifer danach nicht schlagbar
//  - Gewinn hält 6 Halbzüge tief (mindestens 2, kein Matt)
//  - kein anderer Zug gewinnt 4 Halbzüge tief auch nur 1 (sonst wäre „Das gewinnt nichts“ falsch)
//  - nach der besten Antwort schlägt Weiß ein Ziel des Motivs
//  - das Motiv passt zum Vorrat
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const C = require('../js/chess.js'), T = require('../js/taktik.js');
const M = require('../tools/pruefung/material.js')(C);
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/taktik-pools.js'), 'utf8'), ctx);
const P = ctx.window.TAKTIK;
const MATERIAL = ['gabel.n', 'gabel.familie', 'gabel.p', 'gabel.q', 'gabel.b', 'gabel.r', 'spiess.b', 'spiess.r', 'spiess.q', 'fesselung.b', 'fesselung.r', 'fesselung.q', 'abzug'];
const uci = m => C.sqName(m.from) + C.sqName(m.to);
let ok = 0; const fehler = [], ids = new Set();
for (const pool of MATERIAL) {
  const liste = P[pool] || [];
  if (liste.length < 10) fehler.push(`${pool}: nur ${liste.length} Aufgaben`);
  liste.forEach((a, i) => {
    const wo = `${pool} Nr. ${i + 1} (${a.fen.split(' ')[0]})`, f = [];
    if (!a.id || ids.has(a.id)) f.push('Kennung fehlt oder doppelt'); ids.add(a.id);
    if (!a.stufe || typeof a.stufe.figuren !== 'number') f.push('Stufe fehlt');
    const s = C.parseFEN(a.fen), ms = C.legalMoves(s), L = ms.find(m => uci(m) === a.loesung.slice(0, 4));
    if (!L) { fehler.push(`${wo}: Lösung nicht legal`); return; }
    if (s.b[L.to] || L.ep) f.push('Lösung schlägt');
    const n = C.makeMove(s, L);
    if (C.legalMoves(n).some(r => r.to === L.to)) f.push('Angreifer schlagbar');
    const g6 = M.gewinn(s, L, 6); if (g6 < 2 || g6 >= 50) f.push(`Gewinn Tiefe 6: ${g6}`);
    const andere = ms.filter(m => m !== L && M.gewinn(s, m, 4) >= 1).map(uci); if (andere.length) f.push('auch: ' + andere.join(','));
    const Z = T.motivZiele(s, L), r = M.besterZug(n, 3);
    if (r) { const n2 = C.makeMove(n, r), w = M.besterZug(n2, 2), zn = new Set([...Z].map(q => (q === r.from ? r.to : q)));
      if (!w || !n2.b[w.to] || !zn.has(w.to)) f.push('Gewinn nicht durch Motiv-Ziel'); }
    const motiv = pool.startsWith('gabel') ? 'gabel' : pool.split('.')[0];
    if (!T.motive(s, L).includes(motiv)) f.push('Motiv fehlt: ' + motiv);
    if (f.length) fehler.push(`${wo}: ${f.join(' · ')}`); else ok++;
  });
}
console.log(`Taktikvorräte (F8): ${ok} Aufgaben bestehen alle Kriterien, ${fehler.length} Fehler.`);
if (fehler.length) { fehler.slice(0, 30).forEach(x => console.log('  ✗ ' + x)); process.exit(1); }

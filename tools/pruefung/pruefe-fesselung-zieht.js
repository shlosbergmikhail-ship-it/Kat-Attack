// Zum Satz in k8-fessel: „Ist eine Figur an den König gefesselt, darf sie gar nicht ziehen."
// Zählt in den Fesselungs-Vorräten, wie oft eine an den König gefesselte schwarze Figur nach dem Lösungszug
// trotzdem regelgerechte Züge hat (auf der Fesselungslinie, auch Schlagen der fesselnden Figur).
// Aufruf: node pruefe-fesselung-zieht.js <repo>
'use strict';
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const K = require('./lade.js')(repo);
const { C } = K;
const NAME = { k: 'K', q: 'D', r: 'T', b: 'L', n: 'S', p: 'B' };
const DIRS = [[1, 0, 'rq'], [-1, 0, 'rq'], [0, 1, 'rq'], [0, -1, 'rq'], [1, 1, 'bq'], [1, -1, 'bq'], [-1, 1, 'bq'], [-1, -1, 'bq']];
function gefesselte(s) { // schwarze Figuren, die zwischen ihrem König und einer weißen Linienfigur stehen
  const k = s.b.indexOf('k'), kr = k >> 3, kf = k & 7, out = [];
  for (const [dr, df, wer] of DIRS) {
    let r = kr + dr, f = kf + df, erste = -1;
    while (r >= 0 && r < 8 && f >= 0 && f < 8) {
      const p = s.b[r * 8 + f];
      if (p) {
        if (erste < 0) { if (p === p.toLowerCase()) erste = r * 8 + f; else break; }
        else { if (p === p.toUpperCase() && wer.includes(p.toLowerCase())) out.push({ feld: erste, von: r * 8 + f }); break; }
      }
      r += dr; f += df;
    }
  }
  return out;
}
let gesamt = 0, mitFessel = 0, ziehtDoch = 0, schlaegtFessler = 0; const bsp = [];
for (const name of ['fesselung.b', 'fesselung.r', 'fesselung.q']) {
  (K.win.TAKTIK[name] || []).forEach((a, i) => {
    gesamt++;
    const s = C.parseFEN(a.fen);
    const L = C.legalMoves(s).find(m => C.sqName(m.from) + C.sqName(m.to) === a.loesung.slice(0, 4));
    if (!L) return;
    const n = C.makeMove(s, L), g = gefesselte(n);
    if (!g.length) return; mitFessel++;
    const zuege = C.legalMoves(n);
    let zieht = false, schlaegt = false;
    for (const { feld, von } of g) {
      const z = zuege.filter(m => m.from === feld);
      if (z.length) { zieht = true; if (z.some(m => m.to === von)) schlaegt = true;
        if (bsp.length < 6) bsp.push(`- ${name} Nr. ${i + 1}: \`${a.fen.split(' ')[0]}\` nach ${a.loesung}: gefesselte Figur ${NAME[n.b[feld]]}${C.sqName(feld)} hat ${z.length} Zug/Züge (${z.map(m => C.sqName(m.from) + C.sqName(m.to)).join(', ')})`); }
    }
    if (zieht) ziehtDoch++; if (schlaegt) schlaegtFessler++;
  });
}
console.log('# Fesselungs-Vorräte: Kann eine an den König gefesselte Figur ziehen?\n');
console.log(`Aufgaben: ${gesamt}. Nach dem Lösungszug ist in ${mitFessel} Aufgaben eine schwarze Figur an den König gefesselt.`);
console.log(`In ${ziehtDoch} davon hat die gefesselte Figur trotzdem mindestens einen regelgerechten Zug (auf der Linie); in ${schlaegtFessler} kann sie die fesselnde Figur schlagen.\n`);
console.log(bsp.join('\n'));

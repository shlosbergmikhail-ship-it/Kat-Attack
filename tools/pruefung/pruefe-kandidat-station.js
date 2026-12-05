// Ergänzung zu pruefe-kandidat.js: Wie würde die vorhandene Station „dauerschach“ (js/remis-stationen.js) den Kandidaten
// behandeln? Benutzt die Prüffunktionen des Spiels selbst (Taktik.dauerschach, Taktik.dauerschachZuege).
// Aufruf: node pruefe-kandidat-station.js <repo> "<FEN>" "<Zugfolge, z. B. h4g5 g8h8 g5f6 h8g8>"
'use strict';
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const K = require('./lade.js')(repo); const { C, Taktik: T } = K;
const nm = m => C.sqName(m.from) + C.sqName(m.to);
let s = C.parseFEN(process.argv[3]);
const zeige = (titel, s) => console.log(`- ${titel}: die Station nimmt an: ${T.dauerschachZuege(s, 5).map(nm).join(', ') || '–'} · alle Schachgebote: ${C.legalMoves(s).filter(m => C.inCheck(C.makeMove(s, m))).map(nm).join(', ')}`);
console.log(`Vorratskriterium des Spiels, Taktik.dauerschach(Stellung, 8): ${T.dauerschach(s, 8) ? 'erfüllt' : 'NICHT erfüllt'}`);
const m1 = s => C.legalMoves(s).some(m => { const n = C.makeMove(s, m); return C.inCheck(n) && !C.legalMoves(n).length; });
const m2 = C.legalMoves(s).some(m => { const n = C.makeMove(s, m); const a = C.legalMoves(n); return a.length && a.every(r => m1(C.makeMove(n, r))); });
console.log(`Matt in 1 für Weiß: ${m1(s) ? 'ja' : 'nein'} · Matt in 2 für Weiß: ${m2 ? 'ja' : 'nein'}`);
zeige('Ausgangsstellung', s);
const zuege = (process.argv[4] || '').split(/\s+/).filter(Boolean);
for (let i = 0; i < zuege.length; i++) {
  const m = C.legalMoves(s).find(x => nm(x) === zuege[i]); if (!m) { console.log('Zug nicht möglich: ' + zuege[i]); break; }
  s = C.makeMove(s, m); if (i % 2 === 1) zeige(`nach ${zuege.slice(0, i + 1).join(' ')}`, s);
}

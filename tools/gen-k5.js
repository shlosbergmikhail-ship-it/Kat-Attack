// Erzeugt js/k5-daten.js: Matt-in-1-Aufgaben aus den Schachpfad-Stationen 01–03 (Kern + Bonus).
// Stellungen mit Schwarz am Zug werden gespiegelt (Farben tauschen, Brett umdrehen), damit immer Weiß zieht.
// Jede Aufgabe wird geprüft: Lösungszug legal und matt; alle Mattzüge werden mitgeliefert.
// Aufruf: node gen-k5.js <kern.json> <aufgaben.json> > ../js/k5-daten.js
const fs = require('fs');
const C = require('../js/chess.js');
const kern = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const alle = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const byKey = new Map(alle.map(a => [a.schluessel, a]));
const uci = m => C.sqName(m.from) + C.sqName(m.to) + (m.promo || '');
const swap = p => (p ? (p === p.toUpperCase() ? p.toLowerCase() : p.toUpperCase()) : '');
function mirror(fen) {
  const s = C.parseFEN(fen), b = Array(64).fill('');
  for (let i = 0; i < 64; i++) b[(7 - (i >> 3)) * 8 + (i & 7)] = swap(s.b[i]);
  const castle = s.castle.split('').map(swap).sort((x, y) => 'KQkq'.indexOf(x) - 'KQkq'.indexOf(y)).join('');
  const ep = s.ep >= 0 ? (7 - (s.ep >> 3)) * 8 + (s.ep & 7) : -1;
  return C.toFEN({ ...s, b, turn: s.turn === 'w' ? 'b' : 'w', castle, ep });
}
const mirrorMove = u => u[0] + (9 - +u[1]) + u[2] + (9 - +u[3]) + (u[4] || '');
const fehler = [];
function prep(t, quelle) {
  let fen = t.fen, mv = t.loesung[0], gespiegelt = false;
  if (C.parseFEN(fen).turn === 'b') { fen = mirror(fen); mv = mirrorMove(mv); gespiegelt = true; }
  const s = C.parseFEN(fen);
  const probs = C.positionProblems(s);
  const mates = C.legalMoves(s).filter(m => { const n = C.makeMove(s, m); return C.inCheck(n) && !C.legalMoves(n).length; }).map(uci);
  if (!mates.includes(mv)) { fehler.push([quelle, fen, mv, 'Lösung ist kein Matt']); return null; }
  if (probs.length) { fehler.push([quelle, fen, probs.join(';')]); return null; }
  return { fen, loesung: mv, matts: mates, quelle, gespiegelt };
}
const out = { pfad: [], bonus: [] };
// Alle 45 Kernaufgaben nach Übersichtlichkeit sortieren (Figurenzahl, dann bisherige Schwierigkeit) und in drei Pfade zu 15 teilen.
// Umwandlungsmatts kommen ans Ende von Pfad 3.
const pieces = fen => fen.split(' ')[0].replace(/[^a-zA-Z]/g, '').length;
const alleKern = [];
for (const st of kern.slice(0, 3)) {
  st.kern.forEach(t => { const p = prep(t, t.schluessel); if (p) alleKern.push({ ...p, figuren: pieces(p.fen), schwierigkeit: t.schwierigkeit || 0 }); });
  for (const key of st.bonus) { const t = byKey.get(key); if (t && t.loesung && t.loesung.length === 1) { const p = prep(t, key); if (p) out.bonus.push(p); } }
}
alleKern.sort((a, b) => (a.loesung.length > 4) - (b.loesung.length > 4) || a.figuren - b.figuren || a.schwierigkeit - b.schwierigkeit);
for (let i = 0; i < 3; i++) out.pfad.push({ station: 'Pfad ' + (i + 1), aufgaben: alleKern.slice(i * 15, i * 15 + 15) });
console.error('Figuren je Pfad:', out.pfad.map(p => p.aufgaben.map(a => a.figuren).join(',')).join(' | '));
console.error('Pfad:', out.pfad.map(p => p.aufgaben.length).join('/'), 'Bonus:', out.bonus.length, 'gespiegelt:', [...out.pfad.flatMap(p => p.aufgaben), ...out.bonus].filter(x => x.gespiegelt).length,
  'mehrere Mattzüge:', [...out.pfad.flatMap(p => p.aufgaben), ...out.bonus].filter(x => x.matts.length > 1).length, 'Fehler:', JSON.stringify(fehler));
console.log('// Erzeugt mit tools/gen-k5.js aus den geprüften Schachpfad-Aufgaben (Stationen 01–03). Nicht von Hand ändern.\nwindow.K5DATEN = ' + JSON.stringify(out) + ';');

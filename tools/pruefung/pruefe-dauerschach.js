// Eigene Gegenprobe zum Dauerschach-Vorrat von Kapitel 9 (TAKTIK.dauerschach, 12 Stellungen), unabhängig vom
// Rechenweg des Teilberichts B: Wie viele Schachgebote hintereinander kann Weiß gegen die beste Verteidigung ERZWINGEN?
// g(s, d) = größte Zahl von Schachs (höchstens d), die Weiß sicher geben kann: Weiß wählt ein Schach, Schwarz die Antwort,
// die Weiß am wenigsten weitere Schachs lässt (Matt zählt als voller Erfolg). Ist g(s, d) < d, gibt es KEIN ewiges Schach.
// Schrittweise d = 1, 2, 3 … bis zur Zeitgrenze je Stellung. Hält eine Stellung bis zur Grenze, ist das KEIN Beweis.
// Aufruf: node pruefe-dauerschach.js <repo> [Sekunden je Stellung] [größtes d] [Nummern, z. B. 6,7,9,10]
'use strict';
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const SEK = +(process.argv[3] || 60), DMAX = +(process.argv[4] || 16);
const K = require('./lade.js')(repo);
const { C } = K;
const liste = K.win.TAKTIK.dauerschach;
const NUR = process.argv[5] ? process.argv[5].split(',').map(Number) : null;
// Schlüssel MIT leeren Feldern (ein früherer Lauf ohne sie ließ verschiedene Stellungen zusammenfallen und war falsch)
const key = s => s.b.map(p => p || '.').join('') + s.turn;
let ende = 0;
function g(s, d, memo) {
  if (d === 0) return 0;
  const k = key(s) + d; if (memo.has(k)) return memo.get(k);
  if (Date.now() > ende) throw new Error('ZEIT');
  let best = 0;
  for (const m of C.legalMoves(s)) {
    const n = C.makeMove(s, m); if (!C.inCheck(n)) continue;
    const antw = C.legalMoves(n);
    if (!antw.length) { best = d; break; } // Matt
    let schlecht = Infinity;
    for (const r of antw) { const v = g(C.makeMove(n, r), d - 1, memo); if (v < schlecht) schlecht = v; if (schlecht + 1 <= best) break; }
    if (1 + schlecht > best) best = 1 + schlecht;
    if (best === d) break;
  }
  memo.set(k, best); return best;
}
console.log(`# Gegenprobe Dauerschach-Vorrat (eigene Rechnung, höchstens ${SEK} s je Stellung, bis d = ${DMAX})`);
let widerlegt = 0, haelt = 0;
liste.forEach((P, i) => {
  if (NUR && !NUR.includes(i + 1)) return;
  const s = C.parseFEN(P.fen), memo = new Map(), t0 = Date.now(); ende = t0 + SEK * 1000;
  let text = '', d = 1;
  try {
    for (; d <= DMAX; d++) { const v = g(s, d, memo); if (v < d) { text = `KEIN ewiges Schach: höchstens ${v} Schachgebote erzwingbar`; widerlegt++; break; } }
    if (!text) { text = `hält bis d = ${DMAX} (kein Beweis für ewiges Schach)`; haelt++; }
  } catch (e) { text = `Zeitgrenze: hält mindestens ${d - 1} erzwungene Schachgebote, weiter nicht gerechnet`; haelt++; }
  console.log(`- Nr. ${i + 1}: ${P.fen.split(' ')[0]} · ${text} · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
});
console.log(`\nErgebnis: ${widerlegt} von ${NUR ? NUR.length : liste.length} Stellungen sind nachweislich kein ewiges Schach; ${haelt} halten bis zur Rechengrenze.`);

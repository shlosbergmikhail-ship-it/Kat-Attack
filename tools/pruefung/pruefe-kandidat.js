// Prüft einen KANDIDATEN für „Miras Stellung“ (Rettung durch Dauerschach). Der Kandidat wird NICHT ins Spiel eingebaut.
// Geprüft wird mit den Regeln des Spiels (js/chess.js), ohne fremde Schach-Engine:
//  1. Stellung zulässig, Weiß am Zug und nicht im Schach; Materialstand.
//  2. Droht Schwarz Matt? Welche stillen Züge wehren das Matt in 1 ab?
//  3. Beweis des ewigen Schachs: ein Plan (Stellung → Schachgebot), bei dem JEDE schwarze Antwort wieder
//     in eine Stellung des Plans führt. Dann kann Weiß beliebig lange Schach geben.
//  4. Hat Weiß mehr als Remis? Suche nach einem erzwungenen Matt nur mit Schachgeboten (bis zur angegebenen Tiefe).
//  5. Jedes erste Schachgebot: Hält es? Wenn nein: Wie viele Schachgebote kann Weiß danach höchstens noch erzwingen?
// Aufruf: node pruefe-kandidat.js <repo> "<FEN>" [Tiefe für Schritt 4, Standard 10]
'use strict';
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const FEN = process.argv[3], MT = +(process.argv[4] || 10);
if (!FEN) { console.log('Aufruf: node pruefe-kandidat.js <repo> "<FEN>" [Tiefe]'); process.exit(1); }
const K = require('./lade.js')(repo);
const { C } = K;
const NAME = { k: 'K', q: 'D', r: 'T', b: 'L', n: 'S', p: '' }, WERT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const zt = (s, m) => NAME[s.b[m.from].toLowerCase()] + C.sqName(m.from) + (s.b[m.to] ? 'x' : '-') + C.sqName(m.to) + (m.promo ? '=' + NAME[m.promo] : '');
const key = s => s.b.map(p => p || '.').join('') + s.turn;
const s0 = C.parseFEN(FEN);
console.log(`# Kandidat: \`${FEN}\`\n`);

// 1. Zulässigkeit und Material
let w = 0, b = 0; for (const p of s0.b) if (p) { if (p === p.toUpperCase()) w += WERT[p.toLowerCase()]; else b += WERT[p]; }
const gegner = { ...s0, turn: s0.turn === 'w' ? 'b' : 'w' };
console.log(`1. Stellung: am Zug ${s0.turn === 'w' ? 'Weiß' : 'Schwarz'}; Weiß im Schach: ${C.inCheck(s0) ? 'JA' : 'nein'}; Schwarz im Schach (wäre unzulässig): ${C.inCheck(gegner) ? 'JA' : 'nein'}; Figuren: ${s0.b.filter(Boolean).length}; Material Weiß ${w}, Schwarz ${b} (Schwarz ${b - w >= 0 ? '+' : ''}${b - w}).`);

// 2. Mattdrohung
const zuege = C.legalMoves(s0);
const schachs = zuege.filter(m => C.inCheck(C.makeMove(s0, m)));
const still = zuege.filter(m => !C.inCheck(C.makeMove(s0, m)));
const mattIn1 = s => C.legalMoves(s).filter(m => { const n = C.makeMove(s, m); return C.inCheck(n) && !C.legalMoves(n).length; });
const droh = mattIn1(gegner).map(m => zt(gegner, m));
const abwehr = still.filter(m => !mattIn1(C.makeMove(s0, m)).length);
console.log(`2. Mattdrohung: Wäre Schwarz am Zug, gäbe es ${droh.length} Mattzüge in 1 (${droh.join(', ') || '–'}). Von ${still.length} weißen Zügen ohne Schach lassen ${still.length - abwehr.length} ein Matt in 1 zu; ${abwehr.length} wehren es ab (${abwehr.map(m => zt(s0, m)).join(', ') || '–'}).`);

// 3. Beweis durch einen Plan. Erfolg auf einem Ast heißt: Die Stellung kam auf diesem Ast schon vor (Wiederholung)
// oder ist schon fertig geprüfter Teil des Plans. Scheitert ein Versuch, wird alles verworfen, was er eingetragen hat.
const plan = new Map(); const stapelPlan = [];
function haelt(s, pfad, tiefe) {
  const k = key(s);
  if (pfad.has(k) || plan.has(k)) return true;
  if (tiefe === 0) return false;
  pfad.add(k);
  const kandidaten = C.legalMoves(s).filter(m => C.inCheck(C.makeMove(s, m)));
  for (const m of kandidaten) {
    const n = C.makeMove(s, m), antw = C.legalMoves(n);
    if (!antw.length) continue; // Matt ist kein Dauerschach (wird in Schritt 4 und 5 gemeldet)
    const marke = stapelPlan.length;
    plan.set(k, { s, m, antw: antw.map(a => zt(n, a)) }); stapelPlan.push(k);
    if (antw.every(a => haelt(C.makeMove(n, a), pfad, tiefe - 1))) { pfad.delete(k); return true; }
    while (stapelPlan.length > marke) plan.delete(stapelPlan.pop());
  }
  pfad.delete(k); return false;
}
const bewiesen = haelt(s0, new Set(), 10);
console.log(`3. Ewiges Schach: ${bewiesen ? `BEWIESEN. Der Plan umfasst ${plan.size} Stellungen; aus jeder gibt Weiß ein Schach, und jede schwarze Antwort führt wieder in den Plan:` : 'NICHT bewiesen (kein geschlossener Plan mit höchstens 10 Zügen Tiefe gefunden).'}`);
if (bewiesen) for (const [, e] of plan) console.log(`   - Weiß D${C.sqName(e.s.b.indexOf('Q'))}, Schwarz K${C.sqName(e.s.b.indexOf('k'))}: ${zt(e.s, e.m)}+ → Schwarz kann nur: ${e.antw.join(', ')}`);

// 4. Erzwungenes Matt nur mit Schachgeboten?
const memoM = new Map();
function matt(s, d) {
  if (d === 0) return false; const k = key(s) + d; if (memoM.has(k)) return memoM.get(k);
  let r = false;
  for (const m of C.legalMoves(s)) { const n = C.makeMove(s, m); if (!C.inCheck(n)) continue; const antw = C.legalMoves(n); if (!antw.length || antw.every(a => matt(C.makeMove(n, a), d - 1))) { r = true; break; } }
  memoM.set(k, r); return r;
}
console.log(`4. Mehr als Remis? Erzwungenes Matt für Weiß nur mit Schachgeboten in höchstens ${MT} Zügen: ${matt(s0, MT) ? 'JA (ungeeignet, wenn das Remis die Lehre sein soll)' : 'nein'}.`);

// 5. Erste Schachgebote. erzwingbar(s, d): Kann Weiß (am Zug) noch d Schachgebote hintereinander erzwingen?
const memoE = new Map();
function erzwingbar(s, d) {
  if (d === 0) return true; const k = key(s) + d; if (memoE.has(k)) return memoE.get(k);
  let r = false;
  for (const m of C.legalMoves(s)) { const n = C.makeMove(s, m); if (!C.inCheck(n)) continue; const antw = C.legalMoves(n); if (!antw.length || antw.every(a => erzwingbar(C.makeMove(n, a), d - 1))) { r = true; break; } }
  memoE.set(k, r); return r;
}
const hoechstens = s => { let d = 0; while (d < 12 && erzwingbar(s, d + 1)) d++; return d; };
console.log(`5. Erste Schachgebote (${schachs.length}):`);
for (const m of schachs) {
  const n = C.makeMove(s0, m), antw = C.legalMoves(n);
  if (!antw.length) { console.log(`   - ${zt(s0, m)}+: MATT`); continue; }
  const gut = antw.every(a => haelt(C.makeMove(n, a), new Set(), 10));
  if (gut) { console.log(`   - ${zt(s0, m)}+: hält das ewige Schach (Antworten: ${antw.map(a => zt(n, a)).join(', ')})`); continue; }
  let schlecht = null, min = 99;
  for (const a of antw) { const h = hoechstens(C.makeMove(n, a)); if (h < min) { min = h; schlecht = a; } }
  console.log(`   - ${zt(s0, m)}+: hält NICHT. Nach ${zt(n, schlecht)} kann Weiß höchstens noch ${min} Schachgebot(e) erzwingen${min >= 12 ? ' (Rechengrenze erreicht, nicht widerlegt)' : ''}.`);
}

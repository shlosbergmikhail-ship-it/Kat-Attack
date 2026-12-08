// Ruhige Stellungen für „Wer wird angegriffen?“ (Lehrkraft 8.12.2026: „Wir brauchen ruhige Positionen“).
// Quelle: die zwölf echten Eröffnungen aus js/eroeffnungen.js. Genommen werden Stellungen mit Weiß am Zug, ab dem 8. Halbzug,
// ohne Schach, nicht mitten in einem Abtausch (letzter Zug kein Schlag, Material gleich), in denen 1–3 weiße Figuren (König ausgenommen) von Schwarz angegriffen werden. Höchstens zwei je Eröffnung.
// Aufruf: node tools/gen-k2-stellungen.js  → druckt die FEN-Liste für js/content-k2.js
const C = require('../js/chess.js'), N = require('../js/notation.js'), E = require('../js/eroeffnungen.js');
const W = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const material = (b, w) => b.reduce((a, p) => a + (p && (p === p.toUpperCase()) === w ? W[p.toLowerCase()] : 0), 0);
// wie im Spiel (js/k2.js attackersOn): Schwarz könnte die Figur mit einem regelgerechten Zug schlagen
const K = require('../js/koenige.js');
const angegriffen = b => { const z = new Set(K.zuege(b, 'b').filter(m => m.cap).map(m => m.to)); return b.map((p, q) => (p && p !== 'K' && p === p.toUpperCase() && z.has(q) ? q : -1)).filter(q => q >= 0); };
const out = [];
for (const e of E) {
  const P = N.partie(e.zuege); let n = 0;
  const kand = P.zuege.map((z, i) => ({ s: z.vorher, i })).filter(z => z.i >= 8 && z.s.turn === 'w' && !C.inCheck(z.s, 'w')
    && !P.zuege[z.i - 1].vorher.b[P.zuege[z.i - 1].m.to] && material(z.s.b, true) === material(z.s.b, false));
  // verteilt über die Partie: von hinten nach vorn, damit die Stellungen voller und ruhiger sind
  for (const z of kand.reverse()) {
    const a = angegriffen(z.s.b);
    if (a.length < 1 || a.length > 3) continue;
    out.push({ fen: C.toFEN(z.s).replace(/ \d+ \d+$/, ' 0 1'), eroeffnung: e.name, angegriffen: a.map(C.sqName) });
    if (++n === 2) break;
  }
}
console.log(JSON.stringify(out, null, 1));

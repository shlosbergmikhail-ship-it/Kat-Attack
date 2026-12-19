// Erzeugt js/gefesselt-pool.js: Stellungen für „Achtung, gefesselt!“ (Sternwarte, Lehrkraft 19.12.2026).
// Genau eine weiße Figur ist an den eigenen König gefesselt: Zöge sie weg, stünde der König im Schach. Sie kann den Fessler
// nicht schlagen und nicht auf der Linie bleiben (sonst wäre die Frage „darf sie ziehen?“ nicht eindeutig). Kein König im
// Schach, dazu ein bis zwei weitere weiße Figuren und eine schwarze Figur als Ablenkung.
// Aufruf: node tools/gen-gefesselt.js > js/gefesselt-pool.js
const C = require('../js/chess.js');
const { parseFEN, toFEN, inCheck, positionProblems, legalMoves } = C;
let seed = 20261219; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = n => Math.floor(rnd() * n), pick = a => a[R(a.length)];
const RICHT = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const sq = (f, r) => r * 8 + f;
function gefesselte(s) { // weiße Figuren (außer König), ohne die der weiße König im Schach stünde
  const out = [];
  for (let q = 0; q < 64; q++) {
    const p = s.b[q]; if (!p || p === 'K' || p !== p.toUpperCase()) continue;
    const b = s.b.slice(); b[q] = '';
    if (inCheck({ ...s, b, turn: 'w' })) out.push(q);
  }
  return out;
}
function versuch() {
  const b = Array(64).fill('');
  const wk = R(64); b[wk] = 'K';
  const [df, dr] = pick(RICHT), diag = df && dr;
  const fesseler = pick(diag ? ['b', 'q'] : ['r', 'q']);
  // Abstand König–gefesselte Figur 1–3, Figur–Fessler 1–3
  const a = 1 + R(3), c = 1 + R(3);
  const f0 = wk & 7, r0 = wk >> 3, fp = f0 + df * a, rp = r0 + dr * a, ff = fp + df * c, rf = rp + dr * c;
  if ([fp, rp, ff, rf].some(x => x < 0 || x > 7)) return null;
  // die gefesselte Figur darf nicht auf der Linie ziehen können (also nicht eindeutig „darf nicht ziehen“): Springer, oder
  // Läufer bei gerader Linie, Turm bei schräger Linie, Bauer bei schräger oder waagrechter Linie
  const typ = pick(diag ? ['N', 'R', 'P'] : dr === 0 ? ['N', 'B', 'P'] : ['N', 'B']);
  if (typ === 'P' && (rp < 1 || rp > 6)) return null;
  b[sq(fp, rp)] = typ; b[sq(ff, rf)] = fesseler;
  // Bauer schräg gefesselt: darf den Fessler nicht schlagen können
  if (typ === 'P' && diag && rf === rp + 1) return null;
  const frei = () => { let q, n = 0; do { q = R(64); n++; } while (b[q] && n < 100); return b[q] ? -1 : q; };
  const bk = frei(); if (bk < 0) return null; b[bk] = 'k';
  for (const p of [pick(['N', 'B', 'R', 'P']), ...(rnd() < 0.5 ? [pick(['N', 'B', 'P'])] : []), pick(['n', 'p', 'b'])]) {
    const q = frei(); if (q < 0) return null; if (p.toLowerCase() === 'p' && [0, 7].includes(q >> 3)) continue; b[q] = p;
  }
  const s = parseFEN(toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
  if (positionProblems(s).length || inCheck(s) || inCheck({ ...s, turn: 'b' })) return null;
  const g = gefesselte(s); if (g.length !== 1 || g[0] !== sq(fp, rp)) return null;
  // eindeutig: Die gefesselte Figur hat keinen einzigen erlaubten Zug
  if (legalMoves(s).some(m => m.from === g[0])) return null;
  return { fen: toFEN(s), figur: g[0], fessler: sq(ff, rf), koenig: wk };
}
const liste = [], gesehen = new Set(), zahl = { N: 0, B: 0, R: 0, P: 0 };
for (let t = 0; t < 5e6 && liste.length < 24; t++) {
  const P = versuch(); if (!P || gesehen.has(P.fen)) continue;
  const typ = parseFEN(P.fen).b[P.figur]; if (zahl[typ] >= 7) continue;
  zahl[typ]++; gesehen.add(P.fen); liste.push({ id: 'gefesselt-' + String(liste.length + 1).padStart(2, '0'), ...P });
}
console.log('// Erzeugt mit node tools/gen-gefesselt.js (nicht von Hand ändern). Genau eine weiße Figur ist an den eigenen König gefesselt.');
console.log('// figur/fessler/koenig: Feldnummern 0 (a1) bis 63 (h8).');
console.log('window.GEFESSELT = ' + JSON.stringify(liste) + ';');
console.error(liste.length, JSON.stringify(zahl));

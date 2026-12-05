// Kapitel 7, Einstieg ohne Könige („Zwei auf einmal“, „Wohin mit der Dame?“):
// Die Station sagt nach der Gabel „Schwarz kann nur eine Figur retten“. Das muss in jeder erzeugten Stellung stimmen.
// Geprüft wird mit einer eigenen, vollständigen Rechnung (alle Züge beider Seiten, nicht nur Schlagzüge),
// unabhängig von Taktik.gewinnNachGabel.   Aufruf: node tests/test-k7-gabelfeld.js
const T = require('../js/taktik.js');
global.window = {}; require('../js/content-k7.js');
let ok = 0, fehl = 0;
const t = (c, s) => { if (c) { ok++; console.log('OK   ', s); } else { fehl++; console.log('FEHL ', s); } };
const WERT = { q: 9, r: 5, b: 3, n: 3, p: 1 }, isW = p => p === p.toUpperCase();
const NAME = { q: 'D', r: 'T', b: 'L', n: 'S', p: 'B' };
const sq = n => (n.charCodeAt(0) - 97) + (n.charCodeAt(1) - 49) * 8;
function brett(fen) { const b = Array(64).fill(''); fen.split(' ')[0].split('/').forEach((zeile, i) => { let f = 0; for (const c of zeile) { if (c >= '1' && c <= '8') f += +c; else { b[(7 - i) * 8 + f] = c; f++; } } }); return b; }
let seed = 4711; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- Eigene Rechnung: Material nach bestem Spiel beider Seiten, alle Züge, feste Tiefe ----------
const stand = b => b.reduce((n, p) => n + (p ? (isW(p) ? 1 : -1) * WERT[p.toLowerCase()] : 0), 0);
function zuege(b, weiss) {
  const out = [];
  for (let q = 0; q < 64; q++) { const p = b[q]; if (!p || isW(p) !== weiss) continue; for (const z of T.angriffe(b, q)) if (!b[z] || isW(b[z]) !== weiss) out.push([q, z]); }
  return out;
}
const zieh = (b, z) => { const n = b.slice(); n[z[1]] = n[z[0]]; n[z[0]] = ''; return n; };
function minimax(b, weiss, tiefe) { // Wert aus weißer Sicht
  const zs = zuege(b, weiss); if (!tiefe || !zs.length) return stand(b);
  let best = weiss ? -99 : 99;
  for (const z of zs) { const v = minimax(zieh(b, z), !weiss, tiefe - 1); best = weiss ? Math.max(best, v) : Math.min(best, v); }
  return best;
}
// Gewinn der Gabel: Die Figur zieht von „von“ nach „nach“, dann Schwarz, Weiß, Schwarz (danach kann nichts mehr geschlagen werden)
const gabelGewinn = (b, von, nach) => { const n = zieh(b, [von, nach]); return minimax(n, false, 3) - stand(b); };

// ---------- 1. Feste Beispiele: die Stellungen aus der Lehrerdurchsicht (Bild 38–41, 45–47) ----------
const BILDER = [
  [38, '8/8/8/8/8/3r3b/8/7N', 'h1f2', 0], [39, '8/8/8/2r3N1/8/2b5/8/8', 'g5e4', 0], [40, '8/2b3N1/3q4/8/8/8/8/8', 'g7e8', 0],
  [41, '8/8/8/8/5r2/2N5/8/2q5', 'c3e2', 2],
  [45, '8/8/8/8/3r1b2/8/2Q5/8', 'c2f2', 0], [46, '8/8/3n2r1/8/8/8/4Q3/8', 'e2d3', 0], [47, '8/8/2r5/5Q2/8/8/8/4n3', 'f5e4', 0]
];
for (const [bild, fen, zug, soll] of BILDER) {
  const b = brett(fen), von = sq(zug.slice(0, 2)), nach = sq(zug.slice(2, 4));
  const g = gabelGewinn(b, von, nach), mini = T.gewinnNachGabel(zieh(b, [von, nach]));
  t(g === soll && mini === soll, `Bild ${bild}: Gabel ${zug} gewinnt ${soll === 0 ? 'nichts' : '+' + soll} (eigene Rechnung ${g}, Taktik.gewinnNachGabel ${mini})`);
}

// ---------- 2. Die beiden Stationen: jede erzeugte Gabel gewinnt wirklich ----------
const N = 1500;
for (const id of ['k7-gabelfeld1', 'k7-gabelfeld2']) {
  const st = window.KAPITEL7.stationen.find(x => x.id === id);
  let n = 0, gewinnt = 0, sauber = 0, gleich = 0; const paare = {};
  for (let i = 0; i < N; i++) {
    const P = T.genGabelfeld(rnd, st.figur, st.ziele); if (!P) continue; n++;
    const gs = P.gabel.map(x => gabelGewinn(P.brett, P.start, x));
    if (gs.every(g => g >= 2)) gewinnt++;
    if (P.gabel.every(x => T.gewinnNachGabel(zieh(P.brett, [P.start, x])) === gabelGewinn(P.brett, P.start, x))) gleich++;
    // Bauregeln: vom Startfeld noch kein Angriff, ein oder zwei Gabelfelder, die Gabelfigur ist dort nicht angegriffen
    const frei = P.gabel.every(x => { const m = zieh(P.brett, [P.start, x]); return T.ziele(m, x).length === 2 && !P.ziele.some(y => T.angriffe(m, y).includes(x)); });
    if (!T.ziele(P.brett, P.start).length && P.gabel.length >= 1 && P.gabel.length <= 2 && frei) sauber++;
    const k = P.ziele.map(q => NAME[P.brett[q]]).sort().join('+'); paare[k] = (paare[k] || 0) + 1;
  }
  const liste = Object.entries(paare).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ');
  t(n === N, `${st.titel}: ${n} von ${N} Stellungen erzeugt`);
  t(gewinnt === n, `${st.titel}: In ${gewinnt} von ${n} Stellungen gewinnt jede Gabel mindestens 2 Bauerneinheiten`);
  t(gleich === n, `${st.titel}: Taktik.gewinnNachGabel stimmt in ${gleich} von ${n} Stellungen mit der eigenen Rechnung überein`);
  t(sauber === n, `${st.titel}: Bauregeln eingehalten (kein Angriff vom Startfeld, höchstens zwei Gabelfelder, Gabelfigur nicht angegriffen)`);
  t(Object.keys(paare).length >= 2, `${st.titel}: verschiedene Zielpaare (${liste})`);
}

// Der Springer gabelt nur Türme und Damen: Dann bleibt der Gewinn auch bestehen, wenn Schwarz den Springer danach schlägt.
{
  const st = window.KAPITEL7.stationen.find(x => x.id === 'k7-gabelfeld1');
  t(st.ziele.every(z => z === 'r' || z === 'q'), 'Zwei auf einmal: Ziele des Springers sind nur Turm und Dame');
}

// ---------- 3. Zum Vergleich: der Erzeuger ohne die neue Bedingung, mit den Ziellisten vor dem Pilot ----------
for (const [titel, figur, ziele] of [['Zwei auf einmal', 'n', ['r', 'q', 'b', 'r', 'n']], ['Wohin mit der Dame?', 'q', ['r', 'b', 'n', 'r', 'n']]]) {
  let n = 0, ohne = 0;
  for (let i = 0; i < N; i++) { const P = T.genGabelfeld(rnd, figur, ziele, false); if (!P) continue; n++; if (Math.max(...P.gabel.map(x => gabelGewinn(P.brett, P.start, x))) <= 0) ohne++; }
  t(ohne / n > 0.3, `Vergleich ${titel}: ohne die Bedingung gewann die Gabel in ${ohne} von ${n} Stellungen (${(100 * ohne / n).toFixed(1)} %) nichts`);
}

console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

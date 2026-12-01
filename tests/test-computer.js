// Wie stark ist der Computergegner, und wie lange rechnet er?
// Aufruf: node test-computer.js [Partien je Paarung, Standard 30]
// Modell-Spieler statt echter Kinder: "zufall" zieht zufällig. "gierig" setzt matt, wenn es in einem Zug geht,
// schlägt sonst die wertvollste Figur und zieht sonst zufällig. "vorsichtig" stellt zusätzlich keine Figur
// auf ein Feld, auf dem sie sofort geschlagen werden kann.
const { C, rng } = require('./hilfen.js');
const { parseFEN, toFEN, legalMoves, makeMove, inCheck, gameStatus, bestMove } = C;
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const matt1 = (s, ms) => ms.find(m => { const n = makeMove(s, m); return inCheck(n) && !legalMoves(n).length; });
const wahl = (a, rnd) => a[Math.floor(rnd() * a.length)];
const bots = {
  zufall: (s, rnd) => wahl(legalMoves(s), rnd),
  gierig: (s, rnd) => { const ms = legalMoves(s); const m = matt1(s, ms); if (m) return m;
    const caps = ms.filter(x => x.cap); if (!caps.length) return wahl(ms, rnd);
    const best = Math.max(...caps.map(x => VAL[x.cap.toLowerCase()])); return wahl(caps.filter(x => VAL[x.cap.toLowerCase()] === best), rnd); },
  vorsichtig: (s, rnd) => { const ms = legalMoves(s); const m = matt1(s, ms); if (m) return m;
    const sicher = x => !legalMoves(makeMove(s, x)).some(r => r.to === x.to);
    const caps = ms.filter(x => x.cap && (sicher(x) || VAL[x.cap.toLowerCase()] >= VAL[x.piece.toLowerCase()]));
    if (caps.length) { const best = Math.max(...caps.map(x => VAL[x.cap.toLowerCase()])); return wahl(caps.filter(x => VAL[x.cap.toLowerCase()] === best), rnd); }
    const ruhig = ms.filter(sicher); return wahl(ruhig.length ? ruhig : ms, rnd); },
};
// gegner(s, rnd) liefert den Zug des Computers
function partie(bot, gegner, farbe, seed) {
  const rnd = rng(seed), orig = Math.random; Math.random = rnd; // bestMove nutzt Math.random
  let s = parseFEN(START), st, n = 0; const gesehen = new Map();
  while (!(st = gameStatus(s)).over && n < 300) {
    const key = toFEN(s).split(' ').slice(0, 4).join(' '); gesehen.set(key, (gesehen.get(key) || 0) + 1);
    if (gesehen.get(key) >= 3) { st = { result: 'draw' }; break; }
    s = makeMove(s, s.turn === farbe ? bots[bot](s, rnd) : gegner(s, rnd)); n++;
  }
  Math.random = orig;
  return !st.over && st.result === undefined ? 'remis' : st.result === 'draw' ? 'remis' : st.result === farbe ? 'kind' : 'computer';
}
const N = +process.argv[2] || 30;
const gegnerListe = [
  ['Stufe 1 (heute die schwächste)', s => bestMove(s, 1)],
  ['Vorschlag: jeder zweite Zug zufällig, sonst Stufe 1', (s, rnd) => (rnd() < 0.5 ? wahl(legalMoves(s), rnd) : bestMove(s, 1))],
  ['Vorschlag: drei von vier Zügen zufällig, sonst Stufe 1', (s, rnd) => (rnd() < 0.75 ? wahl(legalMoves(s), rnd) : bestMove(s, 1))],
];
console.log(`Je Paarung ${N} Partien (abwechselnd Weiß und Schwarz). Ergebnis aus Sicht des Modell-Kindes: Sieg / Remis / Niederlage`);
for (const [gname, g] of gegnerListe) for (const bot of ['zufall', 'gierig', 'vorsichtig']) {
  const r = { kind: 0, remis: 0, computer: 0 };
  for (let i = 0; i < N; i++) r[partie(bot, g, i % 2 ? 'b' : 'w', 1000 + i)]++;
  console.log(`${gname.padEnd(54)} gegen ${bot.padEnd(10)}: ${r.kind} / ${r.remis} / ${r.computer}`);
}
console.log('\nRechenzeit je Zug in Millisekunden auf diesem Rechner (auf den Schulgeräten nachmessen):');
for (const [name, fen] of [['Grundstellung', START], ['Mittelspiel A', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'], ['Mittelspiel B', 'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10']]) {
  const s = parseFEN(fen);
  const ms = [1, 2, 3].map(stufe => { let best = Infinity; for (let i = 0; i < 3; i++) { const t = process.hrtime.bigint(); bestMove(s, stufe); best = Math.min(best, Number(process.hrtime.bigint() - t) / 1e6); } return Math.round(best); });
  console.log(`${name.padEnd(14)} Stufe 1: ${ms[0]}   Stufe 2: ${ms[1]}   Stufe 3: ${ms[2]}`);
}

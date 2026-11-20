// Tests für die Schach-Logik. Ausführen mit: npm test
const test = require('node:test');
const assert = require('node:assert');
const C = require('../src/chess.js');

// Zählt alle Stellungen bis zur Tiefe d (Standardtest für Zuggeneratoren)
function perft(s, d) {
  if (d === 0) return 1;
  let n = 0;
  for (const m of C.legalMoves(s)) n += perft(C.makeMove(s, m), d - 1);
  return n;
}

// Zufallsgenerator mit festem Startwert, damit Tests immer gleich laufen
function seeded(seed) {
  return () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
}

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

test('Grundstellung: Perft bis Tiefe 3', () => {
  const s = C.parseFEN(START);
  assert.strictEqual(perft(s, 1), 20);
  assert.strictEqual(perft(s, 2), 400);
  assert.strictEqual(perft(s, 3), 8902);
});

test('Kiwipete (Rochade, en passant, Umwandlung): Perft bis Tiefe 2', () => {
  const s = C.parseFEN('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
  assert.strictEqual(perft(s, 1), 48);
  assert.strictEqual(perft(s, 2), 2039);
});

test('FEN hin und zurück bleibt gleich', () => {
  assert.strictEqual(C.toFEN(C.parseFEN(START)), START);
});

test('Matt und Patt werden erkannt', () => {
  const mate = C.parseFEN('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1');
  assert.deepStrictEqual(C.gameStatus(mate), { over: true, result: 'w', reason: 'mate' });
  const stale = C.parseFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  assert.deepStrictEqual(C.gameStatus(stale), { over: true, result: 'draw', reason: 'stalemate' });
});

test('Computergegner findet Matt in 1', () => {
  const s = C.parseFEN('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1');
  const m = C.bestMove(s, 3);
  assert.strictEqual(C.sqName(m.from) + C.sqName(m.to), 'a1a8');
});

test('Sammelspiel: Turm sammelt zwei Fische in 2 Zügen', () => {
  assert.strictEqual(C.soloOptimal('r', C.sqIdx('a1'), [C.sqIdx('a5'), C.sqIdx('h5')], [], new Set()), 2);
});

test('Generatoren liefern gültige Aufgaben', () => {
  const rnd = seeded(42);
  const mower = C.mowerGenerate('r', 4, rnd);
  assert.ok(mower && mower.solutions >= 1);
  const maze = C.mazeGenerate('n', 10, 3, 5, rnd);
  assert.ok(maze && maze.moves >= 3 && maze.moves <= 5);
  const check = C.checkPuzzleGenerate('R', 2, rnd);
  assert.ok(check && check.checks.length >= 1);
  const mate = C.matePuzzleGenerate('R', 2, 1, rnd);
  assert.ok(mate && mate.mates.length === 1);
  const esc = C.escapePuzzleGenerate('R', 'R', 3, rnd);
  assert.ok(esc && esc.solutions.length >= 1);
});

test('Pferdeäpfel: verlassene Felder sind gesperrt', () => {
  let st = C.applesStart('b1', 'g8');
  st = C.applesMove(st, C.sqIdx('c3'));
  assert.ok(st.apples.includes(C.sqIdx('b1')));
  st = C.applesMove(st, C.sqIdx('f6'));
  assert.ok(!C.applesMoves(st).includes(C.sqIdx('b1')));
});

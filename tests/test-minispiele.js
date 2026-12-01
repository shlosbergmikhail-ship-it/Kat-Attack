// Mini-Spiele ohne König und Aufgaben-Generatoren, geprüft gegen chess.js.
// Aufruf: node test-minispiele.js      Ende mit Fehlercode 1, sobald ein Test FEHL meldet.
const { C, uci, play, rng, reporter, attacks } = require('./hilfen.js');
const { parseFEN, legalMoves, makeMove, inCheck, gameStatus, bestMove, sqName } = C;
const R = reporter();
const st = (fen, variant) => { const s = parseFEN(fen); s.variant = variant; return s; };

R.kopf('Bauernkloppen (variant = pawns)');
R.t('Start läuft, keine Schach-Logik', [gameStatus(st('8/pppppppp/8/8/8/8/PPPPPPPP/8 w - - 0 1', 'pawns')).over, inCheck(st('8/pppppppp/8/8/8/8/PPPPPPPP/8 w - - 0 1', 'pawns'))], [false, false]);
R.t('Bauer am Ziel (Dame): Weiß gewinnt', gameStatus(play(st('8/4P3/8/8/8/p7/8/8 w - - 0 1', 'pawns'), 'e7e8q')).result, 'w');
R.t('Bauer am Ziel (Springer gewählt, letzter Bauer): Weiß gewinnt', gameStatus(play(st('8/4P3/8/8/8/p7/8/8 w - - 0 1', 'pawns'), 'e7e8n')).result, 'w');
R.t('Bauer am Ziel (Turm gewählt, Weiß hat noch Bauern): Partie ist zu Ende', gameStatus(play(st('8/4P3/8/8/8/p7/1P6/8 w - - 0 1', 'pawns'), 'e7e8r')).over, true);
R.t('letzten Bauern geschlagen: Weiß gewinnt', gameStatus(play(st('8/8/8/3p4/4P3/8/8/8 w - - 0 1', 'pawns'), 'e4d5')).result, 'w');
R.t('kein Zug möglich: wer am Zug ist, verliert', gameStatus(st('8/8/8/3p4/3P4/8/8/8 w - - 0 1', 'pawns')), { over: true, result: 'b', reason: 'stuck' });
{ // Schlägt der Computer en passant, bevor die Kinder die Regel kennen (Kapitel 4)?
  const rnd = rng(12345), orig = Math.random; Math.random = rnd; let ep = 0;
  for (let g = 0; g < 300; g++) { let p = st('8/pppppppp/8/8/8/8/PPPPPPPP/8 w - - 0 1', 'pawns');
    for (let i = 0; i < 80 && !gameStatus(p).over; i++) { let m; if (p.turn === 'w') { const ms = legalMoves(p); m = ms[Math.floor(rnd() * ms.length)]; } else { m = bestMove(p, 1); if (m.ep) ep++; } p = makeMove(p, m); } }
  Math.random = orig;
  R.info('300 Partien Bauernkloppen: so oft schlägt der Computer (Stufe 1) en passant', ep); }

R.kopf('Armee gegen Armee (variant = army)');
R.t('letzte Figur geschlagen: Weiß gewinnt', gameStatus(play(st('8/8/8/8/8/8/b7/R7 w - - 0 1', 'army'), 'a1a2')).result, 'w');
R.t('kein Zug möglich: wer am Zug ist, verliert', gameStatus(st('8/8/8/8/8/p7/P7/8 w - - 0 1', 'army')).result, 'b');
R.t('Bauer wird Dame: Weiß gewinnt', gameStatus(play(st('8/4P3/8/8/8/8/b7/8 w - - 0 1', 'army'), 'e7e8q')).result, 'w');
R.info('Bauer wird Springer: Partie zu Ende? (Regel im Konzept noch offen)', gameStatus(play(st('8/4P3/8/8/8/8/b7/8 w - - 0 1', 'army'), 'e7e8n')).over);
R.info('Dame gegen 8 Bauern als "pawns" gestartet (muss "army" sein)', gameStatus(st('8/pppppppp/8/8/8/8/8/3Q4 w - - 0 1', 'pawns')));
R.info('Variante mit Königen: Patt zählt als verloren', gameStatus(st('k7/8/1Q6/8/8/8/8/7K b - - 0 1', 'army')));

R.kopf('Generator "Schach geben"');
for (const [pieces, soll] of [['R', true], ['Q', true], ['RP', true], ['PP', true]]) {
  const rnd = rng(7); let fehlt = 0, unsicher = 0, falsch = 0; const N = 300;
  for (let i = 0; i < N; i++) { const p = C.checkPuzzleGenerate(pieces, 2, rnd); const s = parseFEN(p.fen);
    if (s.b.filter(x => x && x !== 'K' && x !== 'k').sort().join('') !== pieces.split('').sort().join('')) fehlt++;
    const alle = legalMoves(s).filter(m => inCheck(makeMove(s, m), 'b')).map(uci);
    if (alle.length > p.checks.length) unsicher++;
    if (!p.checks.every(mv => alle.includes(mv))) falsch++; }
  R.t(`'${pieces}': alle bestellten Figuren stehen auf dem Brett (${N} Aufgaben)`, fehlt, 0);
  R.t(`'${pieces}': jede gemeldete Lösung ist wirklich Schach`, falsch, 0);
  R.info(`'${pieces}': Aufgaben mit einem weiteren Schach, das nicht als Lösung gilt (Figur kann geschlagen werden)`, `${unsicher} von ${N}`); }
{ const rnd = rng(3); let rand = 0; const N = 300;
  for (let i = 0; i < N; i++) { const rows = C.checkPuzzleGenerate('Rpp', 2, rnd).fen.split(' ')[0].split('/'); if (/p/.test(rows[0]) || /p/.test(rows[7])) rand++; }
  R.t(`'Rpp' (schwarze Bauern, wie im Konzept): kein Bauer auf Reihe 1 oder 8 (${N} Aufgaben)`, rand, 0); }

R.kopf('Generator "Matt in 1"');
for (const [pieces, blockers, mitKoenig] of [['R', 2, true], ['Q', 2, true], ['RR', 0, false], ['N', 3, true], ['QN', 2, true]]) {
  const rnd = rng(11); let schlecht = 0; const N = 100;
  for (let i = 0; i < N; i++) { const p = C.matePuzzleGenerate(pieces, blockers, 1, rnd, mitKoenig); const s = parseFEN(p.fen);
    const m = legalMoves(s).filter(x => { const a = makeMove(s, x); return inCheck(a, 'b') && !legalMoves(a).length; }).map(uci);
    if (m.length !== 1 || m[0] !== p.mates[0]) schlecht++; }
  R.t(`'${pieces}', ${blockers} Blocker${mitKoenig ? '' : ', ohne weißen König'}: genau ein Mattzug, richtig gemeldet (${N} Aufgaben)`, schlecht, 0); }
{ const rnd = rng(11); const t0 = Date.now(); for (let i = 0; i < 10; i++) C.matePuzzleGenerate('P', 2, 1, rnd, true);
  R.info('Matt in 1 nur mit Bauer: Zeit je Aufgabe (ms, dieser Rechner)', Math.round((Date.now() - t0) / 10)); }

R.kopf('Generator "Aus dem Schach heraus"');
for (const [w, b] of [['R', 'R'], ['R', 'RN'], ['B', 'QB']]) {
  const rnd = rng(5); let falsch = 0, alle = 0; const N = 500;
  for (let i = 0; i < N; i++) { const p = C.escapePuzzleGenerate(w, b, 3, rnd, null); const s = parseFEN(p.fen); const k = s.b.indexOf('K');
    const schachgeber = []; s.b.forEach((pc, sq) => { if (pc && pc !== 'k' && pc === pc.toLowerCase() && attacks(s.b, sq, k)) schachgeber.push(sq); });
    for (const sol of p.solutions) if (sol.kind === 'schlagen') { alle++; const m = legalMoves(s).find(x => uci(x) === sol.move); if (!schachgeber.includes(m.to)) falsch++; } }
  R.t(`Weiß '${w}', Schwarz '${b}': "schlagen" heißt, der Schachgeber wird geschlagen (${alle} Lösungen)`, falsch, 0); }

R.kopf('Rasenmäher, Labyrinth, Ziel angreifen');
for (const [type, n, maxSol, traps] of [['r', 6, 1, 1], ['q', 8, 1, 2], ['n', 8, 1, 2], ['k', 6, 1, 1], ['b', 6, 1, 1]]) {
  const rnd = rng(9); let schlecht = 0;
  for (let i = 0; i < 20; i++) { const p = C.mowerGenerate(type, n, rnd, maxSol, traps); if (!p) { schlecht++; continue; }
    let pos = p.start, rest = p.mice.slice(), gut = new Set(p.mice).size === n && !p.mice.includes(p.start);
    for (const to of p.path) { if (!C.mowerMoves(type, pos, rest).includes(to)) gut = false; rest = rest.filter(x => x !== to); pos = to; }
    if (!gut || rest.length) schlecht++; }
  R.t(`Rasenmäher ${type}, ${n} Mäuse: 20 Aufgaben lösbar, Lösung stimmt`, schlecht, 0); }
for (const type of ['r', 'b', 'q', 'n', 'k']) {
  const rnd = rng(4); let schlecht = 0;
  for (let i = 0; i < 50; i++) { const p = C.mazeGenerate(type, 10, 3, 5, rnd); if (!p) { schlecht++; continue; }
    for (let j = 1; j < p.path.length; j++) if (!C.mazeMoveOk(type, p.path[j - 1], p.path[j], p.walls)) { schlecht++; break; } }
  R.t(`Labyrinth ${type}: 50 Aufgaben, Weg stimmt`, schlecht, 0);
  const rnd2 = rng(8); let daneben = 0;
  for (let i = 0; i < 200; i++) { const p = C.attackTargetGenerate(type, 3, 1, 2, rnd2); if (!p) { daneben++; continue; }
    const brett = new Array(64).fill(''); for (const w of p.walls) brett[w] = 'x'; const end = p.path[p.path.length - 1]; brett[end] = type.toUpperCase();
    if (!attacks(brett, end, p.target)) daneben++; }
  R.t(`Ziel angreifen ${type}: 200 Aufgaben, das Endfeld greift das Ziel an`, daneben, 0); }
R.info('Labyrinth und Ziel angreifen mit Bauer liefern null (Aufrufer muss das abfangen)', [C.mazeGenerate('p', 10, 3, 5, rng(1)), C.attackTargetGenerate('p', 3, 1, 2, rng(1))]);
R.t('Springer g1 nach b6 braucht 4 Züge (Konzept)', C.shortestPath('n', C.sqIdx('g1'), C.sqIdx('b6')).length - 1, 4);
R.ende();

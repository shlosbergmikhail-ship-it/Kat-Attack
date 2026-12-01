// Sonderfälle der Schachregeln, geprüft direkt gegen chess.js (nicht gegen die Kopie rules.js).
// Aufruf: node test-regeln.js      Ende mit Fehlercode 1, sobald ein Test FEHL meldet.
const { C, uci, play, reporter } = require('./hilfen.js');
const { parseFEN, toFEN, legalMoves, inCheck, gameStatus } = C;
const R = reporter();
const has = (fen, mv) => legalMoves(parseFEN(fen)).some(m => uci(m) === mv);
const BASE = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';

R.kopf('Rochade');
R.t('kurz und lang erlaubt', [has(BASE, 'e1g1'), has(BASE, 'e1c1')], [true, true]);
R.t('verboten aus dem Schach', [has('r3k2r/8/8/8/4r3/8/8/R3K2R w KQkq - 0 1', 'e1g1'), has('r3k2r/8/8/8/4r3/8/8/R3K2R w KQkq - 0 1', 'e1c1')], [false, false]);
R.t('verboten über das angegriffene Feld f1', has('r3k2r/8/8/8/5r2/8/8/R3K2R w KQkq - 0 1', 'e1g1'), false);
R.t('verboten auf das angegriffene Feld g1', has('r3k2r/8/8/8/6r1/8/8/R3K2R w KQkq - 0 1', 'e1g1'), false);
R.t('verboten über das angegriffene Feld d1 (lang)', has('r3k2r/8/8/8/3r4/8/8/R3K2R w KQkq - 0 1', 'e1c1'), false);
R.t('erlaubt, wenn nur b1 angegriffen ist (lang)', has('r3k2r/8/8/8/1r6/8/8/R3K2R w KQkq - 0 1', 'e1c1'), true);
R.t('erlaubt, wenn nur der Turm a1 angegriffen ist', has('r3k3/8/8/8/8/8/8/R3K3 w Q - 0 1', 'e1c1'), true);
R.t('erlaubt, wenn nur der Turm h1 angegriffen ist', has('4k2r/8/8/8/8/8/8/4K2R w K - 0 1', 'e1g1'), true);
R.t('verboten, wenn b1 besetzt ist (lang)', has('4k3/8/8/8/8/8/8/RN2K3 w Q - 0 1', 'e1c1'), false);
R.t('FEN nennt Rochaderecht, aber der Turm fehlt', has('4k3/8/8/8/8/8/8/4K3 w KQ - 0 1', 'e1g1'), false);
{ let s = parseFEN(BASE);
  for (const mv of ['e1e2', 'a8b8', 'e2e1', 'b8a8']) s = play(s, mv);
  R.t('nach Königszug (hin und zurück) nie mehr', legalMoves(s).filter(m => m.castle).length, 0);
  R.t('Schwarz: nach Zug des Turms a8 nur noch kurz', toFEN(s).split(' ')[2], 'k'); }
R.t('Turm h1 geschlagen: Recht K ist weg', toFEN(play(parseFEN('4k3/8/8/8/8/6n1/8/R3K2R b KQ - 0 1'), 'g3h1')).split(' ')[2], 'Q');
R.t('kurze Rochade: Turm landet auf f1', toFEN(play(parseFEN(BASE), 'e1g1')).split(' ')[0], 'r3k2r/8/8/8/8/8/8/R4RK1');
R.t('lange Rochade: Turm landet auf d1', toFEN(play(parseFEN(BASE), 'e1c1')).split(' ')[0], 'r3k2r/8/8/8/8/8/8/2KR3R');
R.t('schwarze lange Rochade', toFEN(play(play(parseFEN(BASE), 'e1g1'), 'e8c8')).split(' ')[0], '2kr3r/8/8/8/8/8/8/R4RK1');
R.t('Rochade mit Schach wird als Schach erkannt', inCheck(play(parseFEN('3k4/8/8/8/8/8/8/R3K3 w Q - 0 1'), 'e1c1')), true);

R.kopf('en passant');
{ const s = play(parseFEN('4k3/8/8/8/5p2/8/4P3/4K3 w - - 0 1'), 'e2e4');
  R.t('direkt danach erlaubt', legalMoves(s).some(m => m.ep && uci(m) === 'f4e3'), true);
  R.t('der geschlagene Bauer ist weg', toFEN(play(s, 'f4e3')).split(' ')[0], '4k3/8/8/8/8/4p3/8/4K3');
  R.t('einen Zug später verboten', legalMoves(play(play(s, 'e8d8'), 'e1d1')).some(m => uci(m) === 'f4e3'), false); }
R.t('verboten: beide Bauern verlassen die Reihe, König stünde im Schach', has('8/8/8/K2pP2r/8/8/8/4k3 w - d6 0 1', 'e5d6'), false);
R.t('verboten: der schlagende Bauer ist auf der Linie gefesselt', has('4r1k1/8/8/3pP3/8/8/8/4K3 w - d6 0 1', 'e5d6'), false);
R.t('erlaubt: e. p. schlägt den Bauern, der Schach gibt', has('8/8/8/2k5/3Pp3/8/8/4K3 b - d3 0 1', 'e4d3'), true);
R.t('Abzugsschach durch e. p. wird erkannt', inCheck(play(parseFEN('k7/8/8/3pP3/8/8/8/K6B w - d6 0 1'), 'e5d6')), true);

R.kopf('Umwandlung');
R.t('vier Figuren zur Wahl', legalMoves(parseFEN('8/P7/8/8/8/8/8/k6K w - - 0 1')).filter(m => m.promo).map(m => m.promo).sort().join(''), 'bnqr');
R.t('auch beim Schlagen', legalMoves(parseFEN('1n6/P7/8/8/8/8/8/k6K w - - 0 1')).filter(m => m.promo && m.cap).length, 4);
R.t('Schach direkt nach der Umwandlung', inCheck(play(parseFEN('8/P7/8/8/8/8/8/k6K w - - 0 1'), 'a7a8q')), true);
R.t('Matt direkt nach der Umwandlung', gameStatus(play(parseFEN('6k1/P4ppp/8/8/8/8/8/K7 w - - 0 1'), 'a7a8q')).reason, 'mate');
R.t('Unterverwandlung mit Springerschach', inCheck(play(parseFEN('8/5P1k/8/8/8/8/8/K7 w - - 0 1'), 'f7f8n')), true);
R.t('Schwarz wandelt um', toFEN(play(parseFEN('7k/8/8/8/8/8/p7/7K b - - 0 1'), 'a2a1r')).split(' ')[0], '7k/8/8/8/8/8/8/r6K');

R.kopf('Schach und Partieende');
R.t('Patt', gameStatus(parseFEN('k7/8/1Q6/8/8/8/8/7K b - - 0 1')).reason, 'stalemate');
R.t('Doppelschach: nur der König zieht', legalMoves(parseFEN('4k3/8/5N2/8/8/8/8/4R2K b - - 0 1')).every(m => m.piece === 'k'), true);
R.t('gefesselter Turm deckt trotzdem Felder gegen den König', ['g3g2', 'g3f2', 'g3h2'].map(mv => has('2r5/8/8/8/8/6k1/2R5/2K5 b - - 0 1', mv)), [false, false, false]);
R.t('K gegen K = Remis', gameStatus(parseFEN('8/8/8/4k3/8/8/8/4K3 w - - 0 1')).reason, 'material');
R.t('K+S gegen K = Remis', gameStatus(parseFEN('8/8/8/4k3/8/8/8/4KN2 w - - 0 1')).reason, 'material');
R.t('K+S+S gegen K läuft weiter', gameStatus(parseFEN('8/8/8/4k3/8/8/8/1NN1K3 w - - 0 1')).over, false);
R.t('50-Züge-Regel bei 100 Halbzügen', gameStatus(parseFEN('8/8/8/4k3/8/8/8/R3K3 w - - 100 80')).reason, 'fifty');
R.t('Matt geht vor 50-Züge-Regel', gameStatus(parseFEN('k7/1Q6/1K6/8/8/8/8/8 b - - 100 90')).reason, 'mate');
R.offen('K+L gegen K+L auf gleicher Feldfarbe = Remis', gameStatus(parseFEN('8/8/8/2b1k3/8/8/8/2B1K3 w - - 0 1')).reason || null, 'material');
{ let s = parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'), ende = false;
  for (let i = 0; i < 4; i++) for (const mv of ['g1f3', 'g8f6', 'f3g1', 'f6g8']) { s = play(s, mv); if (gameStatus(s).over) ende = true; }
  R.offen('dreifache Stellungswiederholung beendet die Partie', ende, true); }

R.kopf('Eingaben prüfen (heute wird nichts geprüft)');
const wirft = fen => { try { parseFEN(fen); return false; } catch (e) { return true; } };
R.t('FEN mit 9 Feldern in einer Reihe wird abgelehnt', wirft('rnbqkbnrr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'), true);
R.t('FEN mit unbekanntem Zeichen wird abgelehnt', wirft('4k3/8/8/3x4/8/8/8/4K3 w - - 0 1'), true);
R.t('falsches e.-p.-Feld erzeugt keinen Zug', legalMoves(parseFEN('4k3/8/8/8/3p4/8/4N3/4K3 b - e3 0 1')).some(m => m.ep), false);
R.info('FEN mit zwei weißen Königen wird angenommen', !wirft('4k3/8/8/8/8/8/8/K3K3 w - - 0 1'));
R.info('FEN, in der die Seite im Schach steht, die nicht am Zug ist, wird angenommen', !wirft('4k3/8/8/8/8/8/8/4RK2 w - - 0 1'));
R.ende();

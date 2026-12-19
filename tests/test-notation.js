// Notation (deutsche Kurznotation), die beiden Partien des Barons und die Stellungen der Sonderregel-Stationen.
// Aufruf: node tests/test-notation.js
const C = require('../js/chess.js'), N = require('../js/notation.js');
global.window = global.window || {};
require('../js/content-k2.js'); require('../js/content-k4.js'); require('../js/content-k5.js'); require('../js/content-k6.js'); require('../js/content-kl.js'); require('../js/content-k5d.js'); // seit 19.12.: Unterverwandlung im Damenschloss
const finde = id => [window.KAPITEL5, window.KAPITEL6, window.KAPITEL_LAGER, window.KAPITEL_DAME, window.PARKPLATZ].flatMap(c => c.stationen).find(x => x.id === id); // Partien und Unterverwandlung seit 12.12. im Parkplatz
let ok = 0, fehl = 0;
const t = (cond, text) => { if (cond) { ok++; console.log('OK   ', text); } else { fehl++; console.log('FEHL ', text); } };
const matt = s => C.inCheck(s) && !C.legalMoves(s).length, patt = s => !C.inCheck(s) && !C.legalMoves(s).length;

// Partien: jeder Zug passt, Ende ist matt, und selbst geschriebene Notation stimmt Zeichen für Zeichen
for (const id of ['k5-seekadett', 'k5-oper']) {
  const st = finde(id);
  let P = null; try { P = N.partie(st.partie); } catch (e) { console.log('   ', e.message); }
  t(P && matt(P.ende), `${st.titel}: alle ${st.partie.length} Halbzüge legal, Schluss ist matt`);
  t(P && P.zuege.every(z => N.san(z.vorher, z.m) === z.zug), `${st.titel}: Notation wird genau so geschrieben wie im Formular`);
  t(Object.keys(st.kommentare).every(k => +k < st.partie.length), `${st.titel}: Kommentare passen zu Zugnummern`);
  if (P) { const v = P.zuege[P.zuege.length - 1].vorher; t(C.legalMoves(v).filter(m => matt(C.makeMove(v, m))).length === 1, `${st.titel}: Der letzte Zug ist das einzige Matt (Kind findet es selbst)`); }
}

// Sonderfälle der Schreibweise
const s1 = C.parseFEN('R7/8/8/8/8/8/8/R3K2k w - - 0 1');
t(C.legalMoves(s1).filter(m => C.sqName(m.to) === 'a4').map(m => N.san(s1, m)).sort().join(' ') === 'T1a4 T8a4', 'Zwei Türme auf einer Linie: T1a4 und T8a4');
const s2 = C.parseFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
const roch = C.legalMoves(s2).filter(m => m.castle).map(m => N.san(s2, m)).sort();
t(roch.join(' ') === '0-0 0-0-0', 'Rochaden: 0-0 und 0-0-0');
t(N.parse(s2, 'O-O') && N.parse(s2, 'O-O').castle === 'k', 'O-O mit Buchstabe O wird auch verstanden');
const s3 = C.parseFEN('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1'), ep = C.legalMoves(s3).find(m => m.ep);
t(ep && N.san(s3, ep) === 'exd6 e.p.', 'En passant: exd6 e.p.');
t(N.parse(s3, 'exd6') && N.parse(s3, 'exd6').ep, 'exd6 ohne e.p. wird auch verstanden');
const s4 = C.parseFEN('4K3/3P4/3pkp2/7R/8/8/8/8 w - - 0 1');
t(C.legalMoves(s4).filter(m => m.promo).map(m => N.san(s4, m)).includes('d8=S#'), 'Unterverwandlung mit Matt: d8=S#');
t(N.parse(s4, 'd8=D') && N.parse(s4, 'd8=D').promo === 'q', 'd8=D liest die Dame');

// Stellung als Text und zurück (alle Stellungen der Opernpartie)
let rund = 0, gesamt = 0;
const P = N.partie(finde('k5-oper').partie);
for (const z of P.zuege) {
  gesamt++;
  const T = N.stellungText(z.vorher), b = Array(64).fill('');
  N.liesListe(T.weiss, true).forEach(x => b[x.sq] = x.p); N.liesListe(T.schwarz, false).forEach(x => b[x.sq] = x.p);
  if (b.join(',') === z.vorher.b.join(',')) rund++;
}
t(rund === gesamt, `Stellung → Text → Stellung: ${rund} von ${gesamt} gleich`);
t(N.stellungText(C.parseFEN('4k3/8/8/8/8/8/5PPP/5RK1 w - - 0 1')).weiss === 'Kg1, Tf1, Bauern f2, g2, h2', 'Text wie im Diplom: „Kg1, Tf1, Bauern f2, g2, h2“');

// Sonderregel-Stationen: Zielzug ist legal; Fragen stimmen mit den Regeln überein
for (const id of ['k4-rochade', 'k4-rochade2', 'k4-ep']) {
  const st = window.KAPITEL_LAGER.stationen.find(x => x.id === id); // seit 14.12. im Turnierlager
  let gut = 0;
  for (const R of st.runden) {
    let s = C.parseFEN(R.fen);
    if (R.vorzug) s = C.makeMove(s, C.legalMoves(s).find(m => C.sqName(m.from) + C.sqName(m.to) === R.vorzug));
    const ms = C.legalMoves(s);
    if (R.frage) {
      const art = id !== 'k4-ep' ? (/lang/.test(R.text) ? 'q' : 'k') : null;
      const geht = id !== 'k4-ep' ? ms.some(m => m.castle === art) : ms.some(m => m.ep);
      if (geht === R.antwort) gut++; else console.log('    falsch:', R.text);
    } else if (ms.some(m => C.sqName(m.from) + C.sqName(m.to) === R.ziel)) gut++; else console.log('    Ziel fehlt:', R.ziel);
  }
  t(gut === st.runden.length, `${st.titel}: ${gut} von ${st.runden.length} Runden stimmen`);
}
const um = finde('k5-umwandlung');
let umOk = 0;
for (const R of um.runden) {
  const s = C.parseFEN(R.fen), ms = C.legalMoves(s), z = ms.find(m => C.sqName(m.from) + C.sqName(m.to) + (m.promo || '') === R.ziel);
  if (!z) { console.log('    Ziel fehlt:', R.ziel); continue; }
  if (z.promo === 'n') { if (ms.filter(m => matt(C.makeMove(s, m))).length === 1 && matt(C.makeMove(s, z))) umOk++; else console.log('    Springer nicht einziges Matt:', R.fen); }
  else { const q = ms.find(m => m.from === z.from && m.to === z.to && m.promo === 'q'); if (patt(C.makeMove(s, q)) && !patt(C.makeMove(s, z))) umOk++; else console.log('    Dame nicht patt:', R.fen); }
}
t(umOk === um.runden.length, `Springer statt Dame: ${umOk} von ${um.runden.length} Runden stimmen (Springer einziges Matt bzw. Dame wäre Patt)`);

console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

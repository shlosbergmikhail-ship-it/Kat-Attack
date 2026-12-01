// Einkasten, Patt und Maus in der Falle: Generatoren und Tipps.
// Aufruf: node tests/test-fritz-fertig.js
const C = require('../js/chess.js'), E = require('../js/einkasten.js'), F = require('../js/falle.js');
let ok = 0, fehl = 0;
const t = (cond, text) => { if (cond) { ok++; console.log('OK   ', text); } else { fehl++; console.log('FEHL ', text); } };
// Einkasten: Tipps setzen gegen den Verteidiger matt (nie Patt, nie Figur verlieren)
for (const [fig, mindest] of [['Q', 20], ['R', 17]]) {
  let matt = 0, schlecht = 0;
  for (let i = 0; i < 20; i++) {
    let s = C.parseFEN(E.generate(fig)), n = 0, ende = '';
    while (!ende) {
      s = C.makeMove(s, E.whiteHint(s)); n++;
      const st = C.gameStatus(s);
      if (st.over) { ende = st.reason; break; }
      if (n >= 50) { ende = 'lang'; break; }
      s = C.makeMove(s, E.blackMove(s));
      if (!s.b.includes(fig)) ende = 'verloren';
    }
    if (ende === 'mate') matt++; else if (ende !== 'lang') schlecht++;
  }
  t(matt >= mindest && schlecht === 0, `Einkasten mit ${fig === 'Q' ? 'Dame' : 'Turm'}: Tipps setzen ${matt}/20 matt, ${schlecht} Mal Patt oder Figur verloren`);
}
const k = E.kasten(C.parseFEN('8/8/8/3k4/8/8/R7/4K3 w - - 0 1').b);
t(k.size === 43 && k.has(8) && !k.has(1) && !k.has(40), 'Kasten: Turm auf a2 sperrt 2. Reihe und a-Linie; der ungedeckte Turm selbst zählt mit, dahinter nichts (43 Felder)');
// Patt
for (const a of ['matt', 'patt', 'keins']) {
  let gut = 0;
  for (let i = 0; i < 20; i++) { const P = E.pattQuiz(a); if (P && E.art(C.parseFEN(P.fen)) === a) gut++; }
  t(gut === 20, `Patt-Quiz „${a}“: 20 von 20 Stellungen stimmen`);
}
let fallen = 0;
for (let i = 0; i < 20; i++) {
  const P = E.pattFalle(); if (!P) continue; const s = C.parseFEN(P.fen);
  if (P.matts.every(m => E.art(C.makeMove(s, m)) === 'matt') && P.patts.every(m => E.art(C.makeMove(s, m)) === 'patt')) fallen++;
}
t(fallen === 20, 'Vorsicht Patt: 20 von 20 Stellungen haben Matt und Patt-Falle');
// Maus in der Falle
let gut = 0;
for (let i = 0; i < 30; i++) {
  const P = F.generate(Math.random, { ziele: ['n', 'b'] }); if (!P) continue;
  const vorher = !F.gefangen(P.b, P.x) && !C.attacked(P.b, P.x, 'w');
  const nachher = P.loesung.every(m => { const n = P.b.slice(); n[m.to] = n[m.from]; n[m.from] = ''; return F.gefangen(n, P.x); });
  if (vorher && nachher && P.loesung.length <= 2) gut++;
}
t(gut === 30, 'Maus in der Falle: 30 von 30 Aufgaben – vorher frei, nach dem Fangzug gefangen');
const klassisch = C.parseFEN('3n4/8/8/7Q/8/8/6P1/8 w - - 0 1').b;
t(F.fangzuege(klassisch, C.sqIdx('d8')).some(m => C.sqName(m.to) === 'd5'), 'Springer auf d8: Dame d5 fängt ihn');
console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

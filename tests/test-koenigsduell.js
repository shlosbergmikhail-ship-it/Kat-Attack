// Königsduell: Berechnung, Erzeugung und Durchspielen bei bestem Spiel beider Seiten.
// Aufruf: node tests/test-koenigsduell.js
const K = require('../js/koenigsduell.js');
let ok = 0, fehl = 0;
const t = (cond, text) => { if (cond) { ok++; console.log('OK   ', text); } else { fehl++; console.log('FEHL ', text); } };
const n = s => (s.charCodeAt(1) - 49) * 8 + (s.charCodeAt(0) - 97);
const z = K.solve(7).zugW;
t(z[n('e7')][n('a1')] === 1, 'König auf der 7. Reihe, Gegner weit weg: 1 Zug');
t(z[n('e1')][n('a1')] === 7, 'Ohne Störung von e1: 7 Züge');
t(K.movesW(n('e4'), n('e6')).every(q => K.near(q, n('e6')) >= 2), 'Weiß zieht nie neben den schwarzen König');
t(K.movesS(n('e4'), n('e6')).every(q => K.near(q, n('e4')) >= 2), 'Schwarz zieht nie neben den weißen König');
for (const [min, max, ex] of [[3, 4, 1], [3, 5, 1], [4, 6, 2], [5, 7, 2]]) {
  let gut = 0;
  for (let i = 0; i < 50; i++) {
    const P = K.generate(Math.random, min, max, ex); if (!P) continue;
    let w = P.w, s = P.s, m = 0, legal = true;
    while (m < 30) {
      const nw = K.whiteBest(P.goal, w, s); if (K.near(nw, s) < 2) legal = false; w = nw; m++;
      if (K.isGoal(w, P.goal)) break;
      const ns = K.blackMove(P.goal, w, s); if (K.near(ns, w) < 2) legal = false; s = ns;
    }
    if (legal && K.isGoal(w, P.goal) && m === P.opt && P.opt >= min && P.opt <= max && P.opt - Math.abs((P.w >> 3) - 7) >= ex) gut++;
  }
  t(gut === 50, `Stufe ${min}–${max} Züge, Gegner kostet mind. ${ex}: 50 von 50 Aufgaben gehen genau auf (${gut})`);
}
console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

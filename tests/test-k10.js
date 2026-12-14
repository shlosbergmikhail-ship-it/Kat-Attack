// Kapitel 10 und Probe-Bauerndiplom: feste Züge, Quadratregel, Rochade- und Königsaufgaben.
// Aufruf: node tests/test-k10.js
const C = require('../js/chess.js'); Object.assign(global, C);
const T = require('../js/taktik.js');
global.window = { Taktik: T, CatAttack: { TYPES: {}, shuffle: a => a.slice().sort(() => Math.random() - 0.5), pick: a => a[Math.floor(Math.random() * a.length)], DER: {}, NAME: {}, k4: {} }, PIECE_IMG: {} };
require('../js/content-k10.js'); require('../js/content-kl.js'); require('../js/k10.js');
const K = window.CatAttack.k10, K10 = { stationen: [...window.KAPITEL10.stationen, ...window.KAPITEL_LAGER.stationen] }; // seit 14.12.: Eröffnung und Diplom im Turnierlager
let ok = 0, fehl = 0;
const t = (c, s) => { if (c) { ok++; console.log('OK   ', s); } else { fehl++; console.log('FEHL ', s); } };
const uci = m => C.sqName(m.from) + C.sqName(m.to);
// Zugwahl: alle „guten“ und „falschen“ Züge sind erlaubt, und kein guter Zug stellt etwas ein
for (const id of ['k10-regeln', 'k10-schaefer']) {
  const st = K10.stationen.find(x => x.id === id); let gut = 0;
  for (const R of st.runden) {
    const s = C.parseFEN(R.fen), ms = C.legalMoves(s).map(uci);
    const alle = [...R.gut, ...Object.keys(R.falsch || {})].every(u => ms.includes(u));
    const keinVerlust = R.gut.every(u => { const m = C.legalMoves(s).find(x => uci(x) === u); return T.gewinn(s, m, 3) >= -0.5; });
    if (alle && keinVerlust) gut++; else console.log('   ', R.fen, alle, keinVerlust);
  }
  t(gut === st.runden.length, `${st.titel}: ${gut} von ${st.runden.length} Runden stimmen`);
}
// Schäfermatt: die falschen Züge verlieren wirklich (Matt bzw. Bauer), Dxf7 ist matt
{
  const st = K10.stationen.find(x => x.id === 'k10-schaefer');
  const R2 = st.runden[1], s2 = C.parseFEN(R2.fen), m2 = C.legalMoves(s2).find(x => uci(x) === 'g8f6'), n2 = C.makeMove(s2, m2);
  t(T.mattZuege(n2).some(m => uci(m) === 'h5f7'), 'Schäfermatt: Nach Sf6 ist Dxf7 matt');
  const R4 = st.runden[3], s4 = C.parseFEN(R4.fen); t(T.mattZuege(s4).map(uci).join() === 'h5f7', 'Schäfermatt erkennen: Dxf7 ist das einzige Matt');
  for (const R of st.runden.slice(1, 3)) { const s = C.parseFEN(R.fen); t(R.gut.every(u => { const n = C.makeMove(s, C.legalMoves(s).find(x => uci(x) === u)); return !T.mattZuege(n).length; }), 'Verteidigung verhindert das Matt: ' + R.gut.join(', ')); }
}
// Quadratregel: genau nachgerechnet (Weiß zieht nur den Bauern, der schwarze König sucht den besten Weg)
{
  const nah = (a, b) => Math.abs((a & 7) - (b & 7)) <= 1 && Math.abs((a >> 3) - (b >> 3)) <= 1;
  const memo = new Map();
  function faengt(k, p, weiss) { // true = König fängt den Bauern
    const key = k + ',' + p + ',' + weiss; if (memo.has(key)) return memo.get(key);
    memo.set(key, true); let r;
    if (weiss) {
      const opts = [p + 8]; if ((p >> 3) === 1 && p + 16 !== k && p + 8 !== k) opts.push(p + 16);
      r = opts.every(q => q === k || (q >> 3) === 7 ? (q === k || nah(k, q)) : faengt(k, q, false));
    } else {
      if (nah(k, p)) r = true; // König schlägt den Bauern
      else {
        const zuege = [-9, -8, -7, -1, 1, 7, 8, 9].map(d => k + d).filter(q => q >= 0 && q < 64 && nah(q, k) && q !== p && !(((q >> 3) === (p >> 3) + 1) && Math.abs((q & 7) - (p & 7)) === 1));
        r = zuege.some(q => faengt(q, p, true));
      }
    }
    memo.set(key, r); return r;
  }
  let gut = 0, n = 0;
  for (let i = 0; i < 60; i++) {
    const A = K.quadratAufgabe(); if (!A) continue; n++;
    if (faengt(A.kq, A.bauer, true) === !A.durch) gut++; else console.log('   ', A.fen, 'durch:', A.durch);
  }
  t(gut === n && n === 60, `Quadratregel: ${gut} von ${n} Aufgaben stimmen mit der genauen Rechnung überein`);
}
// Rochade- und Königsaufgaben, en passant, Umwandlung
{
  let gut = 0; for (let i = 0; i < 100; i++) { const A = K.rochadeAufgabe(), s = C.parseFEN(A.fen), ms = C.legalMoves(s); const k = ms.some(m => m.castle === 'k'), l = ms.some(m => m.castle === 'q'); if (A.antwort === (k && l ? 'beide' : k ? 'kurz' : l ? 'lang' : 'keine')) gut++; }
  t(gut === 100, `Rochade: 100 Aufgaben, ${gut} richtig gewertet`);
  let kg = 0; for (let i = 0; i < 100; i++) { const A = K.koenigAufgabe(), s = C.parseFEN(A.fen); const z = new Set(C.legalMoves(s).filter(m => m.from === A.kq).map(m => m.to)); if (z.size === A.ziele.length && A.ziele.every(x => z.has(x))) kg++; }
  t(kg === 100, `Königszüge: 100 Aufgaben, ${kg} richtig`);
  t(K.EP.every(E => { let s = C.parseFEN(E.fen); s = C.makeMove(s, C.legalMoves(s).find(m => uci(m) === E.vorzug)); return C.legalMoves(s).some(m => m.ep) === E.ja; }), 'En passant: alle vier Fragen stimmen');
  t(K.UMWANDLUNG.every(U => { const s = C.parseFEN(U.fen); const M = T.mattZuege(s); return M.length === 1 && uci(M[0]) + M[0].promo === U.loesung; }), 'Umwandlung: Springer ist jeweils das einzige Matt');
}
console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

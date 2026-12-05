// Eigene, einfache Materialsuche für Prüfzwecke – unabhängig von js/taktik.js.
// Unterschied zur Suche des Spiels: Stellungen OHNE Könige werden richtig bewertet (hat eine Seite keinen Zug
// mehr, zählt das Material und nicht „0 = Patt“). Für Stellungen mit Königen gelten Matt und Patt normal.
'use strict';
module.exports = function (C) {
  const { legalMoves, makeMove, inCheck } = C;
  const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const isW = p => p === p.toUpperCase();
  const MATT = 1000;
  function material(s) { let n = 0; for (const p of s.b) if (p) n += isW(p) ? WERT[p.toLowerCase()] : -WERT[p]; return s.turn === 'w' ? n : -n; }
  const hatKoenig = s => s.b.includes('K') && s.b.includes('k');
  const beute = (s, m) => (s.b[m.to] ? WERT[s.b[m.to].toLowerCase()] : m.ep ? 1 : 0) + (m.promo ? WERT[m.promo] - 1 : 0);
  const ordne = (s, ms) => ms.map(m => [m, beute(s, m) * 10 - WERT[s.b[m.from].toLowerCase()]]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  function ruhe(s, alpha, beta, tiefe) {
    const ms = legalMoves(s), mk = hatKoenig(s), schach = mk && inCheck(s);
    if (!ms.length) return mk ? (schach ? -MATT : 0) : material(s);
    if (!schach) { const stand = material(s); if (stand >= beta) return stand; if (stand > alpha) alpha = stand; }
    if (tiefe > 10) return material(s);
    const kand = schach ? ordne(s, ms) : ordne(s, ms.filter(m => s.b[m.to] || m.ep || m.promo));
    for (const m of kand) { const v = -ruhe(makeMove(s, m), -beta, -alpha, tiefe + 1); if (v >= beta) return v; if (v > alpha) alpha = v; }
    return alpha;
  }
  function suche(s, d, alpha = -1e9, beta = 1e9) {
    if (d <= 0) return ruhe(s, alpha, beta, 0);
    const ms = legalMoves(s), mk = hatKoenig(s);
    if (!ms.length) return mk ? (inCheck(s) ? -MATT - d : 0) : material(s);
    for (const m of ordne(s, ms)) { const v = -suche(makeMove(s, m), d - 1, -beta, -alpha); if (v >= beta) return v; if (v > alpha) alpha = v; }
    return alpha;
  }
  // Materialgewinn des Zuges m für die Seite am Zug, d Halbzüge tief (danach Ruhesuche)
  const gewinn = (s, m, d = 4) => -suche(makeMove(s, m), d - 1) - material(s);
  function besterZug(s, d = 4) { let best = null, bv = -1e9; for (const m of ordne(s, legalMoves(s))) { const v = -suche(makeMove(s, m), d - 1); if (v > bv) { bv = v; best = m; } } return best; }
  function variante(s, erster, laenge = 4, d = 4) {
    const out = [erster]; let n = makeMove(s, erster);
    for (let i = 0; i < laenge; i++) { if (!legalMoves(n).length) break; const m = besterZug(n, d); if (!m) break; out.push(m); n = makeMove(n, m); }
    return out;
  }
  return { WERT, material, suche, ruhe, gewinn, besterZug, variante, MATT };
};

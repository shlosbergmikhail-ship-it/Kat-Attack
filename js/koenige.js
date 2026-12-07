// ===== Könige in Übungsstellungen (Kapitel 2, Lehrkraft 7.12.2026) =====
// „Lieber eine einfache Stellung, aber mit König! Die Kinder sollen gleich die richtigen Stellungen einprägen.“
// Beide Könige stehen auf natürlichen Feldern (meist rochiert oder auf dem Grundfeld) und greifen ins Geschehen
// nicht ein: Kein König steht im Schach, kein König hat eine Figur neben sich, keine Figur ist an ihren König gefesselt.
// Läuft im Browser (window.Koenige) und in Node (require).
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./chess.js') : root;
  // Gewichtete Felder: g1/g8 (kurz rochiert) am häufigsten, dann Grundfeld, dann lang rochiert
  const WK = ['g1', 'g1', 'g1', 'e1', 'e1', 'c1', 'h1', 'b1', 'f1'], BK = ['g8', 'g8', 'g8', 'e8', 'e8', 'c8', 'h8', 'b8', 'f8'];
  const nachbarn = q => { const out = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { if (!df && !dr) continue; const f = (q & 7) + df, r = (q >> 3) + dr; if (f >= 0 && f < 8 && r >= 0 && r < 8) out.push(r * 8 + f); } return out; };
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97); // chess.js: sqIdx ist im Browser kein window-Wert
  const st = (b, turn) => ({ b, turn, castle: '', ep: -1, half: 0, full: 1, variant: 'army', noEp: true, prev: null });

  // Leeres Brett mit zwei Königen; dazu die Felder, auf die keine Figur darf (König und seine Nachbarn)
  function brettMitKoenigen(rnd = Math.random) {
    const b = Array(64).fill('');
    const wk = idx(WK[Math.floor(rnd() * WK.length)]), bk = idx(BK[Math.floor(rnd() * BK.length)]);
    b[wk] = 'K'; b[bk] = 'k';
    const tabu = new Set([wk, bk, ...nachbarn(wk), ...nachbarn(bk)]);
    return { b, tabu };
  }
  // Freies Feld außerhalb der Königszonen; Bauern nicht auf Reihe 1/8 (wBauer: Reihe 2–6, sBauer: Reihe 3–7, wenn bauernReihen)
  function freiesFeld(b, tabu, p, rnd = Math.random, bauernReihen = false) {
    for (let t = 0; t < 500; t++) {
      const q = Math.floor(rnd() * 64), r = q >> 3;
      if (b[q] || tabu.has(q)) continue;
      if (p === 'P' && (r < 1 || r > (bauernReihen ? 5 : 6))) continue;
      if (p === 'p' && (r > 6 || r < (bauernReihen ? 2 : 1))) continue;
      return q;
    }
    return -1;
  }
  // Ist die Stellung „ruhig“? Beide Könige da, keiner im Schach, keine Figur neben einem König, keine Fesselung.
  function ruhig(b) {
    const wk = b.indexOf('K'), bk = b.indexOf('k');
    if (wk < 0 || bk < 0) return false;
    if (C.attacked(b, wk, 'b') || C.attacked(b, bk, 'w')) return false;
    for (const k of [wk, bk]) if (nachbarn(k).some(q => b[q])) return false;
    for (const farbe of ['w', 'b']) {
      const s = st(b, farbe);
      const ohneKoenig = ms => ms.filter(m => m.piece.toLowerCase() !== 'k').length;
      if (ohneKoenig(C.pseudoMoves(s)) !== ohneKoenig(C.legalMoves(s))) return false;
    }
    return true;
  }
  // Stellung mit Königen: weiße und schwarze Figuren (Buchstabenfolgen wie 'RBN' / 'rbn')
  function stellung(weiss, schwarz, rnd = Math.random, opts = {}) {
    for (let t = 0; t < 400; t++) {
      const { b, tabu } = brettMitKoenigen(rnd);
      let ok = true;
      for (const p of [...weiss, ...schwarz]) { const q = freiesFeld(b, tabu, p, rnd, opts.bauernReihen); if (q < 0) { ok = false; break; } b[q] = p; }
      if (ok && ruhig(b)) return b;
    }
    return null;
  }
  const istKoenig = p => p === 'K' || p === 'k';
  // Züge einer Seite ohne „König schlagen“ (der König wird nie geschlagen)
  const zuege = (b, farbe) => C.legalMoves(st(b, farbe)).filter(m => !istKoenig(m.cap));
  const schach = (b, farbe) => C.inCheck(st(b, farbe), farbe);

  const API = { brettMitKoenigen, freiesFeld, ruhig, stellung, zuege, schach, nachbarn, istKoenig, SCHACH_TEXT: 'Schach! Du greifst den König an. Was das genau heißt, lernst du in Kapitel 4.' };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Koenige = API;
})(typeof window !== 'undefined' ? window : globalThis);

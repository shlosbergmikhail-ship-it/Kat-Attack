// ===== Notation: deutsche Kurznotation lesen und schreiben =====
// K König, D Dame, T Turm, L Läufer, S Springer, Bauern ohne Buchstaben. x = schlägt, + = Schach, # = matt,
// 0-0 / 0-0-0 = kurze / lange Rochade, e.p. = en passant, =D/=T/=L/=S = Umwandlung.
// Stellungen als Text wie im DSB-Diplom: „Weiß: Kg1, Tf1, Bauern f2, g2 – Schwarz: Ke8, Th8“.
// Läuft im Browser und in Node.
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./chess.js') : root;
  const { parseFEN, legalMoves, makeMove, inCheck, toFEN } = C;
  const sqName = i => 'abcdefgh'[i & 7] + ((i >> 3) + 1);
  const sqIdx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const BUCHSTABE = { k: 'K', q: 'D', r: 'T', b: 'L', n: 'S', p: '' };
  const VON_BUCHSTABE = { K: 'k', D: 'q', T: 'r', L: 'b', S: 'n' };
  const NAME = { k: 'König', q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer', p: 'Bauer' };

  // Zug in deutscher Kurznotation (mit Mehrdeutigkeit wie im echten Schach: Sbd2, T1e2)
  function san(s, m, opts = {}) {
    let t;
    const p = s.b[m.from].toLowerCase();
    if (m.castle) t = m.castle === 'k' ? '0-0' : '0-0-0';
    else {
      const cap = !!(s.b[m.to] || m.ep);
      if (p === 'p') {
        t = (cap ? sqName(m.from)[0] + 'x' : '') + sqName(m.to);
        if (m.promo) t += '=' + BUCHSTABE[m.promo];
        if (m.ep) t += (opts.ep === false ? '' : ' e.p.');
      } else {
        let dis = '';
        const andere = legalMoves(s).filter(x => x.to === m.to && x.from !== m.from && s.b[x.from] === s.b[m.from]);
        if (andere.length) {
          const gleicheLinie = andere.some(x => (x.from & 7) === (m.from & 7)), gleicheReihe = andere.some(x => (x.from >> 3) === (m.from >> 3));
          dis = !gleicheLinie ? sqName(m.from)[0] : !gleicheReihe ? sqName(m.from)[1] : sqName(m.from);
        }
        t = BUCHSTABE[p] + dis + (cap ? 'x' : '') + sqName(m.to);
      }
    }
    if (opts.schach !== false) {
      const n = makeMove(s, m);
      if (inCheck(n)) t += legalMoves(n).length ? '+' : '#';
    }
    return t;
  }
  // Zug aus Notation finden (verzeiht fehlende +, #, x und e.p.; 0 und O bei der Rochade)
  const norm = t => t.replace(/[+#!?=]|e\.p\./g, '').replace(/x/g, '').replace(/O/g, '0').replace(/\s/g, '');
  function parse(s, text) {
    const ziel = norm(text);
    return legalMoves(s).find(m => norm(san(s, m)) === ziel) || null;
  }

  // Stellung als Text (wie im Diplom) und zurück
  function stellungText(s) {
    const teil = farbe => {
      const fig = [], bauern = [];
      const ord = { k: 0, q: 1, r: 2, b: 3, n: 4 };
      s.b.forEach((p, q) => { if (!p || (farbe === 'w') !== (p === p.toUpperCase())) return; const t = p.toLowerCase(); if (t === 'p') bauern.push(sqName(q)); else fig.push([ord[t], BUCHSTABE[t] + sqName(q)]); });
      fig.sort((a, b) => a[0] - b[0]);
      const out = fig.map(x => x[1]);
      if (bauern.length) out.push((bauern.length === 1 ? 'Bauer ' : 'Bauern ') + bauern.sort().join(', '));
      return out.join(', ');
    };
    return { weiss: teil('w'), schwarz: teil('b') };
  }
  // „Kg1, Tf1, Bauern f2, g2“ → [{p:'K', sq}] (Großbuchstaben = Weiß)
  function liesListe(text, weiss) {
    const out = []; let bauern = false;
    for (const roh of text.split(',')) {
      let t = roh.trim(); if (!t) continue;
      if (/^Bauer/.test(t)) { bauern = true; t = t.replace(/^Bauern?\s*/, ''); }
      const m = t.match(/^([KDTLS])?([a-h][1-8])$/); if (!m) continue;
      const typ = m[1] ? VON_BUCHSTABE[m[1]] : (bauern ? 'p' : 'p');
      out.push({ p: weiss ? typ.toUpperCase() : typ, sq: sqIdx(m[2]) });
    }
    return out;
  }

  // Partie aus Notation: Liste von Zügen in Kurznotation → Stellungen. Wirft einen Fehler, wenn ein Zug nicht passt.
  function partie(zuege, fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1') {
    let s = parseFEN(fen); const out = [];
    for (const z of zuege) { const m = parse(s, z); if (!m) throw new Error('Zug passt nicht: ' + z + ' in ' + toFEN(s)); out.push({ zug: z, m, vorher: s }); s = makeMove(s, m); }
    return { zuege: out, ende: s };
  }

  const API = { san, parse, stellungText, liesListe, partie, BUCHSTABE, VON_BUCHSTABE, NAME, sqName, sqIdx };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Notation = API;
})(typeof window !== 'undefined' ? window : globalThis);

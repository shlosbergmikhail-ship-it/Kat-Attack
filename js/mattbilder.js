// ===== Mattbilder: erkennen und erzeugen =====
// Ordnet ein Matt einem Mattbild zu (Grundreihenmatt, Treppenmatt, Kussmatt, ersticktes Matt …)
// und erzeugt Matt-in-1-Aufgaben zu einem bestimmten Mattbild. Läuft im Browser und in Node.
// Braucht chess.js (im Browser global, in Node per require).
(function (root) {
  'use strict';
  // Im Browser sind die Funktionen aus chess.js global; mit const definierte (sqName) hängen aber nicht an window.
  const C = (typeof module !== 'undefined' && module.exports) ? require('./chess.js') : root;
  const { parseFEN, legalMoves, makeMove, inCheck, matePuzzleGenerate, pseudoMoves } = C;
  const sqName = i => 'abcdefgh'[i & 7] + ((i >> 3) + 1);

  const MOTIVE = {
    grundreihe: { name: 'Grundreihenmatt', kurz: 'Grundreihe', erklaerung: 'Der König steht hinter seinen eigenen Figuren am Rand gefangen. Ein Turm oder die Dame setzt ihn auf der Randreihe matt.' },
    treppe: { name: 'Treppenmatt', kurz: 'Treppe', erklaerung: 'Eine Figur sperrt die Reihe vor dem König, die andere setzt auf der Randreihe matt – wie zwei Stufen einer Treppe.' },
    kuss: { name: 'Kussmatt', kurz: 'Kuss', erklaerung: 'Die Dame steht direkt neben dem König und ist beschützt. Er kann sie nicht schlagen und kommt nicht weg.' },
    erstickt: { name: 'Ersticktes Matt', kurz: 'Erstickt', erklaerung: 'Der König ist von seinen eigenen Figuren eingesperrt. Der Springer springt hinein und setzt matt.' },
    leicht: { name: 'Matt mit Springer oder Läufer', kurz: 'Leichtfigur', erklaerung: 'Auch ein Springer oder Läufer kann matt setzen, wenn der König keinen Platz mehr hat.' },
    andere: { name: 'Matt', kurz: 'Anderes', erklaerung: 'Der König steht im Schach und kann sich nicht retten.' }
  };

  const on = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
  const isWhite = p => p && p === p.toUpperCase();
  const isBlack = p => p && p === p.toLowerCase();
  function neighbours(q) { const o = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { if (!df && !dr) continue; const f = (q & 7) + df, r = (q >> 3) + dr; if (on(f, r)) o.push(r * 8 + f); } return o; }
  // Greift Weiß das Feld q an (Stellung nach dem Zug)?
  function whiteAttacks(s, q) {
    const b = s.b.slice(); b[q] = b[q] && isWhite(b[q]) ? 'p' : b[q]; // eigene Figur auf q: als schlagbar markieren, damit „beschützt“ erkannt wird
    const t = { ...s, b, turn: 'w', ep: -1 };
    return pseudoMoves(t).some(m => m.to === q);
  }

  // Mattbild zu einem Matt bestimmen. s = Stellung vor dem Zug (Weiß am Zug), m = Zug (Objekt aus legalMoves oder UCI-Text).
  function classify(s, m) {
    if (typeof s === 'string') s = parseFEN(s);
    if (typeof m === 'string') m = legalMoves(s).find(x => sqName(x.from) + sqName(x.to) + (x.promo || '') === m);
    if (!m) return 'andere';
    const n = makeMove(s, m);
    if (!inCheck(n, 'b') || legalMoves(n).length) return null; // kein Matt
    const piece = (m.promo || s.b[m.from]).toLowerCase();
    const kq = n.b.indexOf('k'), kf = kq & 7, kr = kq >> 3, to = m.to, tf = to & 7, tr = to >> 3;
    const nb = neighbours(kq);
    if (piece === 'n' && nb.every(q => isBlack(n.b[q]))) return 'erstickt';
    if (piece === 'q' && Math.max(Math.abs(tf - kf), Math.abs(tr - kr)) === 1 && whiteAttacks(n, to)) return 'kuss';
    if (piece === 'r' || piece === 'q') {
      // Schach entlang der Randlinie, auf der der König steht
      let inner = null;
      if ((kr === 0 || kr === 7) && tr === kr) inner = kr === 7 ? 6 : 1;
      if (inner === null && (kf === 0 || kf === 7) && tf === kf) inner = kf === 7 ? -6 : -1; // negativ: Linie statt Reihe
      if (inner !== null) {
        const front = nb.filter(q => inner >= 0 ? (q >> 3) === inner : (q & 7) === -inner);
        if (front.length && front.every(q => isBlack(n.b[q]))) return 'grundreihe';
        // Treppe: eine zweite weiße Schwerfigur kontrolliert die Linie davor
        const heavy = [];
        n.b.forEach((p, q) => { if (q !== to && (p === 'R' || p === 'Q')) heavy.push(q); });
        if (heavy.some(h => inner >= 0 ? (h >> 3) === inner : (h & 7) === -inner)) return 'treppe';
      }
    }
    if (piece === 'n' || piece === 'b') return 'leicht';
    return 'andere';
  }

  // Erzeugen: passende Grundstellung aus matePuzzleGenerate, dann nach Mattbild filtern.
  // Alle Mattzüge der Aufgabe müssen dasselbe Mattbild zeigen.
  const PLAN = {
    grundreihe: [['R', 3], ['Q', 3], ['R', 2]],
    treppe: [['RR', 0], ['QR', 0], ['RR', 1]],
    kuss: [['Q', 1], ['Q', 2], ['QN', 1]],
    erstickt: [['N', 3], ['N', 4], ['NR', 3]],
    leicht: [['N', 3], ['B', 3], ['NB', 2]]
  };
  // klassisch: wie im Lehrbuch (Fable S5): schwarzer König auf der 8. Reihe, kein schwarzer Bauer auf der 2. Reihe, keine Doppelbauern
  function klassischOk(s) {
    const k = s.b.indexOf('k'); if ((k >> 3) !== 7) return false;
    const linien = new Set();
    for (let q = 0; q < 64; q++) if (s.b[q] === 'p') { if ((q >> 3) === 1 || linien.has(q & 7)) return false; linien.add(q & 7); }
    return true;
  }
  function generate(motiv, rnd = Math.random, tries = 400, opts = {}) {
    const plan = PLAN[motiv]; if (!plan) return null;
    for (let t = 0; t < tries; t++) {
      const [pc, bl] = plan[Math.floor(rnd() * plan.length)];
      const P = matePuzzleGenerate(pc, bl, 1, rnd, true);
      if (!P) continue;
      const s = parseFEN(P.fen);
      if (opts.klassisch && !klassischOk(s)) continue;
      if (P.mates.every(u => classify(s, u) === motiv)) return { fen: P.fen, loesung: P.mates[0], matts: P.mates, motiv };
    }
    return null;
  }

  const API = { MOTIVE, classify, generate };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Mattbilder = API;
})(typeof window !== 'undefined' ? window : globalThis);

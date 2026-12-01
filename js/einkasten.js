// ===== Einkasten: Matt mit König und Dame bzw. König und Turm =====
// Der „Kasten“ sind alle Felder, die der schwarze König noch erreichen kann, ohne ein angegriffenes Feld zu betreten.
// Gutes Spiel macht den Kasten Zug für Zug kleiner, bis der König matt ist.
// Schwarz verteidigt mit einer einfachen, aber zähen Regel: möglichst großer Kasten, möglichst weit weg vom Rand,
// und eine ungeschützte Dame oder ein ungeschützter Turm wird sofort geschlagen.
// Läuft im Browser und in Node.
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./chess.js') : root;
  const { parseFEN, legalMoves, makeMove, inCheck, attacked, toFEN, positionProblems } = C;
  const NB = [];
  for (let q = 0; q < 64; q++) {
    NB[q] = [];
    for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
      if (!df && !dr) continue;
      const f = (q & 7) + df, r = (q >> 3) + dr;
      if (f >= 0 && f < 8 && r >= 0 && r < 8) NB[q].push(r * 8 + f);
    }
  }
  const isWhite = p => p && p === p.toUpperCase();
  const dist = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
  const edge = q => Math.min(q & 7, 7 - (q & 7), q >> 3, 7 - (q >> 3));

  // Kasten des schwarzen Königs (Menge von Feldern, inklusive seines eigenen)
  function kasten(b) {
    const k = b.indexOf('k'); if (k < 0) return new Set();
    const bb = b.slice(); bb[k] = ''; // Linien gehen durch das Königsfeld hindurch
    const seen = new Set([k]), qu = [k];
    while (qu.length) {
      const x = qu.shift();
      for (const t of NB[x]) {
        if (seen.has(t) || attacked(bb, t, 'w')) continue;
        seen.add(t);
        if (!(bb[t] && isWhite(bb[t]))) qu.push(t); // ein ungeschütztes weißes Stück zählt dazu (der König könnte es schlagen), dahinter geht es nicht weiter
      }
    }
    return seen;
  }

  // Zug für Schwarz
  function blackMove(s, rnd = Math.random) {
    const ms = legalMoves(s); if (!ms.length) return null;
    const cap = ms.find(m => s.b[m.to] && isWhite(s.b[m.to]));
    if (cap) return cap;
    let best = -Infinity, kand = [];
    for (const m of ms) {
      const n = makeMove(s, m);
      const v = kasten(n.b).size * 10 + edge(m.to) * 4 + rnd();
      if (v > best) { best = v; kand = [m]; } else if (v === best) kand.push(m);
    }
    return kand[0];
  }

  // Tipp für Weiß: Matt in 1, sonst ein sicherer Zug ohne Patt, der den Kasten auch nach der besten schwarzen Antwort
  // möglichst klein hält und den eigenen König heranführt (zwei Halbzüge Vorausschau, Wiederholungen werden gemieden)
  const { repetitions } = C;
  function bewertung(n) {
    const wk = n.b.indexOf('K'), bk = n.b.indexOf('k');
    return kasten(n.b).size * 100 + dist(wk, bk) * 30 + edge(bk) * 3 + legalMoves({ ...n, turn: 'b' }).length * 2;
  }
  // Sicherer weißer Zug? (kein Patt, keine hängende Figur) – gibt die Stellung danach oder null zurück; matt = -1
  function sicher(s, m) {
    const n = makeMove(s, m), replies = legalMoves(n);
    if (!replies.length) return inCheck(n) ? -1 : null;
    if (replies.some(r => n.b[r.to] && isWhite(n.b[r.to]))) return null;
    return { n, replies };
  }
  // Drei Halbzüge Vorausschau: mein Zug, beste schwarze Antwort, mein bester nächster Zug
  function whiteHint(s) {
    const ms = legalMoves(s);
    let best = null, bv = Infinity;
    for (const m of ms) {
      const x = sicher(s, m);
      if (x === -1) return m; // Matt sofort
      if (!x) continue;
      let worst = -Infinity;
      for (const r of x.replies) {
        const n2 = makeMove(x.n, r);
        let bestNext = Infinity;
        for (const m2 of legalMoves(n2)) {
          const y = sicher(n2, m2);
          if (y === -1) { bestNext = -100000; break; }
          if (!y) continue;
          const v = bewertung(y.n); if (v < bestNext) bestNext = v;
        }
        if (bestNext > worst) worst = bestNext;
        if (worst >= bv) break; // schlechter als der bisher beste Zug
      }
      const v = worst + (repetitions && repetitions(x.n) >= 2 ? 1000 : 0);
      if (v < bv) { bv = v; best = m; }
    }
    return best || ms[0];
  }

  // Startstellung: Weiß am Zug, König + Dame/Turm gegen König; der schwarze König steht in der Mitte und nicht im Schach
  function generate(figur = 'R', rnd = Math.random, minBox = 16) {
    for (let t = 0; t < 2000; t++) {
      const b = Array(64).fill('');
      const sq = () => Math.floor(rnd() * 64);
      const bk = sq(); if (edge(bk) < 2) continue;
      const wk = sq(), wp = sq();
      if (new Set([bk, wk, wp]).size < 3 || dist(bk, wk) < 3) continue;
      b[bk] = 'k'; b[wk] = 'K'; b[wp] = figur;
      const s = { b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 };
      const fen = toFEN(s), p = parseFEN(fen);
      if (positionProblems(p).length || inCheck({ ...p, turn: 'b' })) continue;
      if (!legalMoves({ ...p, turn: 'b' }).length) continue;
      if (dist(bk, wp) < 2) continue; // nicht gleich neben dem schwarzen König
      if (kasten(p.b).size < minBox) continue;
      return fen;
    }
    return figur === 'Q' ? '8/8/8/3k4/8/8/8/Q3K3 w - - 0 1' : '8/8/8/3k4/8/8/8/R3K3 w - - 0 1';
  }

  // ---------- Patt ----------
  // Zufällige Endspielstellung (Weiß am Zug), schwarzer König am Rand: dort entstehen Matt und Patt
  function randomEdge(rnd, figur) {
    for (let t = 0; t < 500; t++) {
      const b = Array(64).fill(''), sq = () => Math.floor(rnd() * 64);
      const bk = sq(); if (edge(bk) > 1) continue;
      const wk = sq(), wp = sq(); if (new Set([bk, wk, wp]).size < 3 || dist(bk, wk) < 2) continue;
      b[bk] = 'k'; b[wk] = 'K'; b[wp] = figur;
      const p = parseFEN(toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
      if (positionProblems(p).length || inCheck({ ...p, turn: 'b' })) continue;
      return p;
    }
    return null;
  }
  const art = n => { const ms = legalMoves(n); return !ms.length ? (inCheck(n) ? 'matt' : 'patt') : inCheck(n) ? 'schach' : 'keins'; };
  // Stellung mit Schwarz am Zug, die genau die gewünschte Art zeigt (matt, patt, schach oder keins)
  function pattQuiz(soll, rnd = Math.random) {
    for (let t = 0; t < 3000; t++) {
      const s = randomEdge(rnd, rnd() < 0.6 ? 'Q' : 'R'); if (!s) continue;
      const ms = legalMoves(s).filter(m => art(makeMove(s, m)) === soll);
      if (!ms.length) continue;
      const m = ms[Math.floor(rnd() * ms.length)];
      if (soll === 'keins' && dist(m.to, s.b.indexOf('k')) > 2) continue; // knapp daneben, damit man genau hinsehen muss
      const n = makeMove(s, m); n.prev = null;
      return { fen: toFEN(n), art: soll, zug: m };
    }
    return null;
  }
  // Weiß am Zug: es gibt ein Matt in 1 und mindestens einen Zug, der patt setzt (die Falle)
  function pattFalle(rnd = Math.random) {
    for (let t = 0; t < 4000; t++) {
      const s = randomEdge(rnd, rnd() < 0.7 ? 'Q' : 'R'); if (!s) continue;
      const ms = legalMoves(s), matts = [], patts = [];
      for (const m of ms) { const a = art(makeMove(s, m)); if (a === 'matt') matts.push(m); else if (a === 'patt') patts.push(m); }
      if (matts.length && matts.length <= 2 && patts.length) return { fen: toFEN(s), matts, patts };
    }
    return null;
  }

  const API = { kasten, blackMove, whiteHint, generate, dist, edge, pattQuiz, pattFalle, art };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Einkasten = API;
})(typeof window !== 'undefined' ? window : globalThis);

// ===== Schach-Logik (eigene, kompakte Implementierung) =====
// Felder: Index 0..63, Index = reihe*8 + linie, Reihe 0 = Reihe "1" (weiße Seite)
const FILES = 'abcdefgh';
const sqName = i => FILES[i & 7] + ((i >> 3) + 1);
const sqIdx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
const colorOf = p => (p ? (p === p.toUpperCase() ? 'w' : 'b') : null);
const other = c => (c === 'w' ? 'b' : 'w');

function parseFEN(fen) {
  const [pos, turn = 'w', castle = '-', ep = '-', half = '0', full = '1'] = fen.trim().split(/\s+/);
  const b = new Array(64).fill('');
  const rows = pos.split('/');
  for (let r = 0; r < 8; r++) {
    let f = 0;
    for (const ch of rows[r]) {
      if (/\d/.test(ch)) f += +ch;
      else { b[(7 - r) * 8 + f] = ch; f++; }
    }
  }
  return { b, turn, castle: castle === '-' ? '' : castle, ep: ep === '-' ? -1 : sqIdx(ep), half: +half, full: +full, variant: null };
}

function toFEN(s) {
  let out = '';
  for (let r = 7; r >= 0; r--) {
    let e = 0;
    for (let f = 0; f < 8; f++) {
      const p = s.b[r * 8 + f];
      if (!p) e++; else { if (e) out += e; e = 0; out += p; }
    }
    if (e) out += e;
    if (r) out += '/';
  }
  return `${out} ${s.turn} ${s.castle || '-'} ${s.ep < 0 ? '-' : sqName(s.ep)} ${s.half} ${s.full}`;
}

const N_D = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const K_D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const R_D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const B_D = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const on = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;

// Ist Feld sq von Farbe c angegriffen?
function attacked(b, sq, c) {
  const f0 = sq & 7, r0 = sq >> 3;
  const up = c === 'w' ? 1 : -1; // Bauern von c greifen "nach vorn" an
  for (const df of [-1, 1]) {
    const f = f0 + df, r = r0 - up;
    if (on(f, r) && b[r * 8 + f] === (c === 'w' ? 'P' : 'p')) return true;
  }
  const N = c === 'w' ? 'N' : 'n', K = c === 'w' ? 'K' : 'k';
  for (const [df, dr] of N_D) { const f = f0 + df, r = r0 + dr; if (on(f, r) && b[r * 8 + f] === N) return true; }
  for (const [df, dr] of K_D) { const f = f0 + df, r = r0 + dr; if (on(f, r) && b[r * 8 + f] === K) return true; }
  const RQ = c === 'w' ? 'RQ' : 'rq', BQ = c === 'w' ? 'BQ' : 'bq';
  for (const [dirs, set] of [[R_D, RQ], [B_D, BQ]]) {
    for (const [df, dr] of dirs) {
      let f = f0 + df, r = r0 + dr;
      while (on(f, r)) {
        const p = b[r * 8 + f];
        if (p) { if (set.includes(p)) return true; break; }
        f += df; r += dr;
      }
    }
  }
  return false;
}

const kingSq = (b, c) => b.indexOf(c === 'w' ? 'K' : 'k');
function inCheck(s, c = s.turn) {
  const k = kingSq(s.b, c);
  return k >= 0 && attacked(s.b, k, other(c));
}

function pseudoMoves(s) {
  const { b, turn: c } = s, moves = [];
  const add = (from, to, extra = {}) => moves.push({ from, to, piece: b[from], cap: b[to] || '', ...extra });
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p || colorOf(p) !== c) continue;
    const t = p.toLowerCase(), f0 = i & 7, r0 = i >> 3;
    if (t === 'p') {
      const up = c === 'w' ? 1 : -1, start = c === 'w' ? 1 : 6, last = c === 'w' ? 7 : 0;
      const pushTo = (from, to, extra) => {
        if ((to >> 3) === last) for (const pr of 'qrbn') add(from, to, { ...extra, promo: pr });
        else add(from, to, extra);
      };
      const one = i + 8 * up;
      if (on(f0, r0 + up) && !b[one]) {
        pushTo(i, one);
        const two = i + 16 * up;
        if (r0 === start && !b[two]) add(i, two, { double: true });
      }
      for (const df of [-1, 1]) {
        const f = f0 + df, r = r0 + up;
        if (!on(f, r)) continue;
        const to = r * 8 + f;
        if (b[to] && colorOf(b[to]) !== c) pushTo(i, to);
        else if (to === s.ep) add(i, to, { ep: true, cap: c === 'w' ? 'p' : 'P' });
      }
    } else if (t === 'n' || t === 'k') {
      for (const [df, dr] of t === 'n' ? N_D : K_D) {
        const f = f0 + df, r = r0 + dr;
        if (!on(f, r)) continue;
        const to = r * 8 + f;
        if (!b[to] || colorOf(b[to]) !== c) add(i, to);
      }
      if (t === 'k' && !s.variant) {
        const home = c === 'w' ? 4 : 60;
        if (i === home && !attacked(b, i, other(c))) {
          const [kk, qq] = c === 'w' ? ['K', 'Q'] : ['k', 'q'];
          if (s.castle.includes(kk) && !b[i + 1] && !b[i + 2] && b[i + 3] === (c === 'w' ? 'R' : 'r') &&
            !attacked(b, i + 1, other(c)) && !attacked(b, i + 2, other(c))) add(i, i + 2, { castle: 'k' });
          if (s.castle.includes(qq) && !b[i - 1] && !b[i - 2] && !b[i - 3] && b[i - 4] === (c === 'w' ? 'R' : 'r') &&
            !attacked(b, i - 1, other(c)) && !attacked(b, i - 2, other(c))) add(i, i - 2, { castle: 'q' });
        }
      }
    } else {
      const dirs = t === 'r' ? R_D : t === 'b' ? B_D : R_D.concat(B_D);
      for (const [df, dr] of dirs) {
        let f = f0 + df, r = r0 + dr;
        while (on(f, r)) {
          const to = r * 8 + f;
          if (b[to]) { if (colorOf(b[to]) !== c) add(i, to); break; }
          add(i, to);
          f += df; r += dr;
        }
      }
    }
  }
  return moves;
}

function makeMove(s, m) {
  const b = s.b.slice();
  const c = s.turn;
  b[m.to] = m.promo ? (c === 'w' ? m.promo.toUpperCase() : m.promo) : b[m.from];
  b[m.from] = '';
  if (m.ep) b[m.to + (c === 'w' ? -8 : 8)] = '';
  if (m.castle === 'k') { b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = ''; }
  if (m.castle === 'q') { b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = ''; }
  let castle = s.castle;
  const strip = chars => { for (const ch of chars) castle = castle.replace(ch, ''); };
  if (m.piece === 'K') strip('KQ');
  if (m.piece === 'k') strip('kq');
  for (const sq of [m.from, m.to]) {
    if (sq === 0) strip('Q'); if (sq === 7) strip('K');
    if (sq === 56) strip('q'); if (sq === 63) strip('k');
  }
  return {
    b, turn: other(c), castle,
    ep: m.double ? (m.from + m.to) / 2 : -1,
    half: m.cap || m.piece.toLowerCase() === 'p' ? 0 : s.half + 1,
    full: s.full + (c === 'b' ? 1 : 0),
    variant: s.variant,
    promoWin: s.promoWin || s.variant === 'army',
    lastPromo: m.promo ? c : null
  };
}

function legalMoves(s) {
  return pseudoMoves(s).filter(m => !inCheck(makeMove(s, m), s.turn));
}

// Bauernkampf: Wer zuerst die letzte Reihe erreicht (oder alle Bauern schlägt), gewinnt.
function pawnWinner(s) {
  for (let f = 0; f < 8; f++) {
    if (s.b[56 + f] === 'P' || s.b[56 + f] === 'Q') return 'w';
    if (s.b[f] === 'p' || s.b[f] === 'q') return 'b';
  }
  if (!s.b.some(p => p === 'P')) return 'b';
  if (!s.b.some(p => p === 'p')) return 'w';
  return null;
}

// Armee gegen Armee / Mini-Schach ohne König:
// Gewonnen hat, wer alle gegnerischen Figuren schlägt oder einen Bauern auf die letzte Reihe bringt.
function armyWinner(s) {
  for (let f = 0; f < 8; f++) {
    if (s.b[56 + f] === 'P' || (s.promoWin && s.b[56 + f] === 'Q' && s.lastPromo === 'w')) return 'w';
    if (s.b[f] === 'p' || (s.promoWin && s.b[f] === 'q' && s.lastPromo === 'b')) return 'b';
  }
  if (!s.b.some(p => p && colorOf(p) === 'b')) return 'w';
  if (!s.b.some(p => p && colorOf(p) === 'w')) return 'b';
  return null;
}

// Spielstand: {over, result:'w'|'b'|'draw', reason}
function gameStatus(s) {
  if (s.variant === 'pawns' || s.variant === 'army') {
    const w = s.variant === 'pawns' ? pawnWinner(s) : armyWinner(s);
    if (w) return { over: true, result: w, reason: s.variant };
    if (!legalMoves(s).length) return { over: true, result: other(s.turn), reason: 'stuck' };
    return { over: false };
  }
  const moves = legalMoves(s);
  if (!moves.length) return inCheck(s) ? { over: true, result: other(s.turn), reason: 'mate' } : { over: true, result: 'draw', reason: 'stalemate' };
  const rest = s.b.filter(p => p && p.toLowerCase() !== 'k');
  if (!rest.length || (rest.length === 1 && 'nbNB'.includes(rest[0]))) return { over: true, result: 'draw', reason: 'material' };
  if (s.half >= 100) return { over: true, result: 'draw', reason: 'fifty' };
  return { over: false };
}

// ===== Computergegner =====
const VAL = { p: 100, n: 310, b: 320, r: 500, q: 900, k: 0 };
// einfache Positionsboni: Zentrum gut, Bauern vorwärts gut
function centerBonus(i) { const f = i & 7, r = i >> 3; return 14 - 2 * (Math.abs(3.5 - f) + Math.abs(3.5 - r)); }
function evaluate(s) { // aus Sicht von s.turn
  let sc = 0;
  if (s.variant === 'pawns' || s.variant === 'army') {
    const w = s.variant === 'pawns' ? pawnWinner(s) : armyWinner(s);
    if (w) return w === s.turn ? 100000 : -100000;
  }
  let pieces = 0;
  for (let i = 0; i < 64; i++) { const p = s.b[i]; if (p && p.toLowerCase() !== 'p' && p.toLowerCase() !== 'k') pieces++; }
  const endgame = pieces <= 3;
  for (let i = 0; i < 64; i++) {
    const p = s.b[i];
    if (!p) continue;
    const t = p.toLowerCase(), sign = colorOf(p) === 'w' ? 1 : -1;
    let v = VAL[t];
    const adv = colorOf(p) === 'w' ? (i >> 3) : 7 - (i >> 3);
    if (t === 'p') v += adv * adv * (s.variant === 'pawns' ? 12 : 3);
    else if (t === 'k') v += endgame ? centerBonus(i) * 2 : -centerBonus(i);
    else if (t !== 'q') v += centerBonus(i);
    sc += sign * v;
  }
  // Im Endspiel: gegnerischen König an den Rand drängen (hilft beim Mattsetzen)
  if (endgame) {
    for (const c of ['w', 'b']) {
      const k = kingSq(s.b, other(c));
      const mine = s.b.reduce((a, p) => a + (p && colorOf(p) === c && p.toLowerCase() !== 'k' ? VAL[p.toLowerCase()] : 0), 0);
      const theirs = s.b.reduce((a, p) => a + (p && colorOf(p) !== c && p.toLowerCase() !== 'k' ? VAL[p.toLowerCase()] : 0), 0);
      if (k >= 0 && mine - theirs >= 400) {
        const edge = 3 * -centerBonus(k);
        const myK = kingSq(s.b, c);
        const dist = myK >= 0 ? Math.abs((k & 7) - (myK & 7)) + Math.abs((k >> 3) - (myK >> 3)) : 0;
        sc += (c === 'w' ? 1 : -1) * (edge - dist * 4);
      }
    }
  }
  return s.turn === 'w' ? sc : -sc;
}

function orderMoves(ms) {
  return ms.sort((a, b) => (b.cap ? VAL[b.cap.toLowerCase()] * 10 - VAL[b.piece.toLowerCase()] : 0) + (b.promo ? 800 : 0)
    - ((a.cap ? VAL[a.cap.toLowerCase()] * 10 - VAL[a.piece.toLowerCase()] : 0) + (a.promo ? 800 : 0)));
}

const MATE = 100000;
function quiesce(s, alpha, beta, depth) {
  const stand = evaluate(s);
  if (stand >= beta) return beta;
  if (alpha < stand) alpha = stand;
  if (depth <= 0) return alpha;
  const caps = orderMoves(legalMoves(s).filter(m => m.cap || m.promo));
  for (const m of caps) {
    const sc = -quiesce(makeMove(s, m), -beta, -alpha, depth - 1);
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}

function search(s, depth, alpha, beta, ply) {
  if ((s.variant === 'pawns' && pawnWinner(s)) || (s.variant === 'army' && armyWinner(s))) return evaluate(s) > 0 ? MATE - ply : -MATE + ply;
  const moves = legalMoves(s);
  if (!moves.length) {
    if (s.variant === 'pawns' || s.variant === 'army') return -MATE + ply;
    return inCheck(s) ? -MATE + ply : 0;
  }
  if (depth <= 0) return quiesce(s, alpha, beta, 4);
  for (const m of orderMoves(moves)) {
    const sc = -search(makeMove(s, m), depth - 1, -beta, -alpha, ply + 1);
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}

// level: 1 = sehr leicht (macht oft Fehler), 2 = leicht, 3 = mittel
function bestMove(s, level = 2) {
  const moves = orderMoves(legalMoves(s));
  if (!moves.length) return null;
  const depth = level >= 3 ? 3 : 2;
  const scored = moves.map(m => ({ m, sc: -search(makeMove(s, m), depth - 1, -MATE - 1, MATE + 1, 1) }));
  scored.sort((a, b) => b.sc - a.sc);
  const best = scored[0].sc;
  // Gewinnzüge immer nehmen; sonst je nach Stufe etwas Zufall
  if (best > MATE - 100) return scored[0].m;
  const margin = level === 1 ? 250 : level === 2 ? 60 : 15;
  let pool = scored.filter(x => x.sc >= best - margin);
  if (level === 1 && Math.random() < 0.3) pool = scored.slice(0, Math.max(3, Math.ceil(scored.length / 2)));
  return pool[Math.floor(Math.random() * pool.length)].m;
}

// ===== Sammelspiele (eine Figur, Fische, Mäuse, Hunde) =====
// mice: Mäuse blockieren Wege und werden durch Schlagen gefangen; fish: blockieren nicht
function soloMoves(type, from, dogs, mice) {
  const f0 = from & 7, r0 = from >> 3, out = [];
  if (type === 'p') {
    const one = from + 8;
    if (r0 < 7 && !dogs.has(one) && !mice.has(one)) {
      out.push(one);
      if (r0 === 1 && !dogs.has(one + 8) && !mice.has(one + 8)) out.push(one + 8);
    }
    for (const df of [-1, 1]) { const f = f0 + df; if (on(f, r0 + 1) && mice.has((r0 + 1) * 8 + f)) out.push((r0 + 1) * 8 + f); }
    return out;
  }
  if (type === 'n' || type === 'k') {
    for (const [df, dr] of type === 'n' ? N_D : K_D) {
      const f = f0 + df, r = r0 + dr;
      if (on(f, r) && !dogs.has(r * 8 + f)) out.push(r * 8 + f);
    }
    return out;
  }
  const dirs = type === 'r' ? R_D : type === 'b' ? B_D : R_D.concat(B_D);
  for (const [df, dr] of dirs) {
    let f = f0 + df, r = r0 + dr;
    while (on(f, r)) {
      const to = r * 8 + f;
      if (dogs.has(to)) break;
      out.push(to);
      if (mice.has(to)) break;
      f += df; r += dr;
    }
  }
  return out;
}

// Kürzeste Zugzahl, um alle Ziele einzusammeln (Breitensuche)
function soloOptimal(type, start, fish, mice, dogs) {
  const targets = [...fish, ...mice];
  const allMask = (1 << targets.length) - 1;
  const key = (t, p, m) => t + p * 4 + m * 256; // t: 0 = Original, 1 = umgewandelt (Dame)
  const seen = new Set([key(0, start, 0)]);
  let frontier = [[0, start, 0]], d = 0;
  while (frontier.length && d < 60) {
    const next = [];
    for (const [t, p, m] of frontier) {
      if (m === allMask) return d;
      const miceLeft = new Set(mice.filter((sq, k) => !(m & (1 << (fish.length + k)))));
      for (const to of soloMoves(t ? 'q' : type, p, dogs, miceLeft)) {
        let nm = m;
        const idx = targets.indexOf(to);
        if (idx >= 0) nm |= 1 << idx;
        const nt = t || (type === 'p' && (to >> 3) === 7 ? 1 : 0);
        const k = key(nt, to, nm);
        if (!seen.has(k)) { seen.add(k); next.push([nt, to, nm]); }
      }
    }
    frontier = next; d++;
  }
  return -1;
}

// ===== Rasenmäher (Pawn Mower) =====
// Eine Figur muss mit JEDEM Zug eine Maus (Bauer) schlagen, bis alle weg sind.
// Gleiten durch eine Maus hindurch ist nicht erlaubt. Die Reihenfolge entscheidet.
function mowerMoves(type, from, mice) {
  const set = new Set(mice);
  if (type === 'p') { // Bauer schlägt nur schräg nach vorn
    const f0 = from & 7, r0 = from >> 3, out = [];
    for (const df of [-1, 1]) { const f = f0 + df, r = r0 + 1; if (on(f, r) && set.has(r * 8 + f)) out.push(r * 8 + f); }
    return out;
  }
  return soloMoves(type, from, new Set(), set).filter(to => set.has(to));
}
// Zählt Lösungen (bis max) und Sackgassen-Züge am Start
function mowerSolve(type, start, mice, max = 1000) {
  let count = 0, first = null;
  const rec = (pos, left, path) => {
    if (count >= max) return;
    if (!left.length) { count++; if (!first) first = path.slice(); return; }
    for (const to of mowerMoves(type, pos, left)) rec(to, left.filter(x => x !== to), path.concat(to));
  };
  rec(start, mice, []);
  return { solutions: count, path: first };
}
// Erzeugt eine lösbare Aufgabe mit n Mäusen. Weniger Lösungen = schwerer.
// minTraps: wie viele "Fallen" (Schläge, nach denen es nicht mehr aufgeht) es am Start mindestens geben soll.
function mowerGenerate(type, n, rnd = Math.random, maxSolutions = 3, minTraps = 0) {
  for (let tries = 0; tries < 20000; tries++) {
    const start = type === 'p' ? 8 + Math.floor(rnd() * 40) : Math.floor(rnd() * 64); // Bauer nie auf Reihe 1
    let pos = start;
    const mice = [];
    let ok = true;
    for (let k = 0; k < n; k++) {
      // nächstes Ziel: ein erreichbares freies Feld, Weg dorthin ohne Mäuse
      const cand = soloMoves(type === 'p' ? 'b' : type, pos, new Set(), new Set(mice))
        .filter(to => to !== start && !mice.includes(to) && (type !== 'p' || ((to >> 3) === (pos >> 3) + 1 && Math.abs((to & 7) - (pos & 7)) === 1)));
      if (!cand.length) { ok = false; break; }
      pos = cand[Math.floor(rnd() * cand.length)];
      mice.push(pos);
    }
    if (!ok) continue;
    const res = mowerSolve(type, start, mice, maxSolutions + 1);
    if (res.solutions < 1 || res.solutions > maxSolutions) continue;
    const traps = mowerMoves(type, start, mice).filter(to => mowerSolve(type, to, mice.filter(x => x !== to), 1).solutions === 0).length;
    if (traps >= minTraps) return { piece: type, start, mice, solutions: res.solutions, traps, path: res.path };
  }
  return null;
}

// ===== Zielfeld-Rennen =====
// Ein Feld wird angesagt (z. B. "b6"), die Figur muss es so schnell wie möglich erreichen.
// Kürzeste Zugzahl als Maßstab für Sterne; Hindernisse optional.
function shortestPath(type, from, to, dogs = new Set()) {
  if (from === to) return [from];
  const prev = new Map([[from, -1]]);
  let q = [from];
  while (q.length) {
    const nq = [];
    for (const p of q) for (const t of soloMoves(type, p, dogs, new Set())) {
      if (prev.has(t)) continue;
      prev.set(t, p);
      if (t === to) { const path = [t]; let c = p; while (c !== -1) { path.unshift(c); c = prev.get(c); } return path; }
      nq.push(t);
    }
    q = nq;
  }
  return null;
}
// Nächstes Zielfeld mit gewünschter Entfernung (in Zügen)
function nextTarget(type, from, minMoves = 2, maxMoves = 3, rnd = Math.random) {
  const cand = [];
  for (let sq = 0; sq < 64; sq++) { const p = shortestPath(type, from, sq); if (p && p.length - 1 >= minMoves && p.length - 1 <= maxMoves) cand.push(sq); }
  return cand.length ? cand[Math.floor(rnd() * cand.length)] : null;
}

// ===== Dunkles Labyrinth =====
// Das Labyrinth wird kurz gezeigt, dann wird das Brett dunkel. Die Figur muss das Ziel aus dem Gedächtnis erreichen.
// Ein Zug durch oder auf eine unsichtbare Kiste ist ungültig (Kiste blitzt auf, ein Herz weg).
function mazeGenerate(type, walls = 10, minMoves = 3, maxMoves = 5, rnd = Math.random) {
  for (let tries = 0; tries < 20000; tries++) {
    const start = Math.floor(rnd() * 64), goal = Math.floor(rnd() * 64);
    if (start === goal) continue;
    const dogs = new Set();
    while (dogs.size < walls) { const w = Math.floor(rnd() * 64); if (w !== start && w !== goal) dogs.add(w); }
    const path = shortestPath(type, start, goal, dogs);
    const free = shortestPath(type, start, goal);
    // Die Kisten müssen den direkten Weg wirklich verlängern, sonst ist es kein Labyrinth
    if (path && path.length - 1 >= minMoves && path.length - 1 <= maxMoves && free && path.length > free.length)
      return { piece: type, start, goal, walls: [...dogs], moves: path.length - 1, path };
  }
  return null;
}
function mazeMoveOk(type, from, to, walls) { return soloMoves(type, from, new Set(walls), new Set()).includes(to); }

// ===== Ziel angreifen (Vorstufe zu "Schach geben") =====
// Die Figur soll NICHT auf das Ziel ziehen, sondern auf ein Feld, von dem aus sie das Ziel angreift.
function attackSquares(type, target, dogs = new Set()) {
  // Felder, von denen aus eine Figur dieses Typs das Ziel angreift (für Sprung-/Gleitfiguren symmetrisch)
  return soloMoves(type, target, dogs, new Set());
}
function attackTargetGenerate(type, walls = 3, minMoves = 1, maxMoves = 2, rnd = Math.random) {
  for (let tries = 0; tries < 20000; tries++) {
    const start = Math.floor(rnd() * 64), target = Math.floor(rnd() * 64);
    if (start === target) continue;
    const dogs = new Set();
    while (dogs.size < walls) { const w = Math.floor(rnd() * 64); if (w !== start && w !== target) dogs.add(w); }
    const goals = attackSquares(type, target, dogs).filter(q => q !== start);
    if (attackSquares(type, target, dogs).includes(start)) continue; // greift schon an
    let best = null;
    for (const g of goals) { const p = shortestPath(type, start, g, new Set([...dogs, target])); if (p && (!best || p.length < best.length)) best = p; }
    if (best && best.length - 1 >= minMoves && best.length - 1 <= maxMoves)
      return { piece: type, start, target, walls: [...dogs], moves: best.length - 1, path: best, goals };
  }
  return null;
}

// ===== Schach geben: Aufgaben-Generator =====
// Weiß am Zug, Schwarz steht nicht im Schach, es gibt mindestens einen (höchstens maxChecks) Schachzüge.
// safe = true: Die schachgebende Figur darf danach nicht einfach geschlagen werden können.
function checkPuzzleGenerate(pieces = 'R', maxChecks = 2, rnd = Math.random, safe = true, allowPromo = false) {
  for (let tries = 0; tries < 20000; tries++) {
    const b = new Array(64).fill('');
    const free = () => { let q; do q = Math.floor(rnd() * 64); while (b[q]); return q; };
    const wk = free(); b[wk] = 'K';
    let bk; do bk = free(); while (Math.abs((bk & 7) - (wk & 7)) <= 1 && Math.abs((bk >> 3) - (wk >> 3)) <= 1);
    b[bk] = 'k';
    for (const p of pieces) { const q = free(); if (p === 'P' && ((q >> 3) === 0 || (q >> 3) === 7)) { tries--; b[q] = ''; continue; } b[q] = p; }
    const s = { b, turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: null };
    if (inCheck(s, 'b') || inCheck(s, 'w')) continue;
    let checks = legalMoves(s).filter(m => inCheck(makeMove(s, m), 'b'));
    if (safe) checks = checks.filter(m => { const n = makeMove(s, m); return !legalMoves(n).some(r => r.to === m.to); });
    if (!allowPromo && legalMoves(s).some(m => m.promo)) continue; // Umwandlung kommt später, nicht beim ersten Schachgeben
    const mates = checks.filter(m => !legalMoves(makeMove(s, m)).length);
    if (checks.length >= 1 && checks.length <= maxChecks && !mates.length) return { fen: toFEN(s), checks: checks.map(m => sqName(m.from) + sqName(m.to)) };
  }
  return null;
}

// ===== Matt in 1: Aufgaben-Generator =====
// pieces: weiße Figuren außer König (z. B. 'R', 'Q', 'RB'); blockers: Anzahl schwarzer Bauern/Figuren, die den König einengen.
// Der schwarze König steht bevorzugt am Rand. Genau 1 bis maxMates Mattzüge, vorher kein Schach.
function matePuzzleGenerate(pieces = 'R', blockers = 2, maxMates = 1, rnd = Math.random, withKing = true) {
  for (let tries = 0; tries < 200000; tries++) {
    const b = new Array(64).fill('');
    const free = () => { let q; do q = Math.floor(rnd() * 64); while (b[q]); return q; };
    // schwarzer König am Rand (oder in der Ecke)
    const edge = []; for (let q = 0; q < 64; q++) { const f = q & 7, r = q >> 3; if (f === 0 || f === 7 || r === 0 || r === 7) edge.push(q); }
    const bk = edge[Math.floor(rnd() * edge.length)]; b[bk] = 'k';
    // Blocker nahe am König (schwarze Bauern oder Figuren)
    const near = []; for (const [df, dr] of K_D) { const f = (bk & 7) + df, r = (bk >> 3) + dr; if (on(f, r)) near.push(r * 8 + f); }
    for (let i = 0; i < blockers && near.length; i++) {
      const q = near.splice(Math.floor(rnd() * near.length), 1)[0];
      const r = q >> 3; b[q] = (r === 0 || r === 7) ? 'r' : 'p';
    }
    let wk = -1;
    if (withKing) { do wk = free(); while (Math.abs((bk & 7) - (wk & 7)) <= 1 && Math.abs((bk >> 3) - (wk >> 3)) <= 1); b[wk] = 'K'; }
    let bad = false;
    for (const p of pieces) { const q = free(); if (p === 'P' && ((q >> 3) === 0 || (q >> 3) === 7)) { bad = true; break; } b[q] = p; }
    if (bad) continue;
    const s = { b, turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: null };
    if (!withKing) s.variant = null;
    if (inCheck(s, 'b') || (withKing && inCheck(s, 'w'))) continue;
    // Schwarze Bauern dürfen nicht auf Reihe 1 stehen (ungültig) – schon durch 'r' am Rand verhindert
    const mates = legalMoves(s).filter(m => { const n = makeMove(s, m); return inCheck(n, 'b') && !legalMoves(n).length; });
    if (mates.length >= 1 && mates.length <= maxMates && !legalMoves(s).some(m => m.promo))
      return { fen: toFEN(s), mates: mates.map(m => sqName(m.from) + sqName(m.to)) };
  }
  return null;
}

// ===== Aus dem Schach heraus: Aufgaben-Generator =====
// Weiß steht im Schach (nicht matt) und hat nur wenige rettende Züge.
// Jeder Rettungszug wird eingeordnet: 'weg' (König zieht weg), 'dazwischen' (Figur stellt sich dazwischen), 'schlagen' (Angreifer schlagen).
function escapeKind(s, m) {
  const kq = kingSq(s.b, s.turn);
  if (m.from === kq) return m.cap ? 'schlagen' : 'weg';
  if (m.cap) return 'schlagen';
  return 'dazwischen';
}
function escapePuzzleGenerate(white = 'R', black = 'R', maxSolutions = 3, rnd = Math.random, kind = null) {
  for (let tries = 0; tries < 200000; tries++) {
    const b = new Array(64).fill('');
    const free = () => { let q; do q = Math.floor(rnd() * 64); while (b[q]); return q; };
    // weißer König am Rand, eingeengt von eigenen Bauern (wie in echten Partien nach der Rochade)
    const edge = []; for (let q = 0; q < 64; q++) { const f = q & 7, r = q >> 3; if (f === 0 || f === 7 || r === 0 || r === 7) edge.push(q); }
    const wk = edge[Math.floor(rnd() * edge.length)]; b[wk] = 'K';
    const near = []; for (const [df, dr] of K_D) { const f = (wk & 7) + df, r = (wk >> 3) + dr; if (on(f, r) && r > 0 && r < 7) near.push(r * 8 + f); }
    for (let i = 0; i < 2 && near.length; i++) b[near.splice(Math.floor(rnd() * near.length), 1)[0]] = 'P';
    let bk; do bk = free(); while (Math.abs((bk & 7) - (wk & 7)) <= 1 && Math.abs((bk >> 3) - (wk >> 3)) <= 1);
    b[bk] = 'k';
    let bad = false;
    for (const p of white.toUpperCase() + black.toLowerCase()) { const q = free(); if ('Pp'.includes(p) && ((q >> 3) === 0 || (q >> 3) === 7)) { bad = true; break; } b[q] = p; }
    if (bad) continue;
    const s = { b, turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: null };
    if (!inCheck(s, 'w') || inCheck(s, 'b')) continue;
    const ms = legalMoves(s);
    if (!ms.length || ms.length > maxSolutions || ms.some(m => m.promo)) continue;
    const sol = ms.map(m => ({ move: sqName(m.from) + sqName(m.to), kind: escapeKind(s, m) }));
    if (kind && !sol.some(x => x.kind === kind)) continue;
    return { fen: toFEN(s), solutions: sol };
  }
  return null;
}

// ===== Pferdeäpfel =====
// Je ein Springer pro Seite. Jedes Feld, das ein Springer verlässt, ist danach gesperrt (Pferdeapfel).
// Springer schlagen sich nicht. Wer nicht mehr ziehen kann, verliert.
function applesStart(w = 'b1', b = 'g8') { return { w: sqIdx(w), b: sqIdx(b), apples: [], turn: 'w' }; }
function applesMoves(st) {
  const from = st[st.turn], foe = st[other(st.turn)], f0 = from & 7, r0 = from >> 3, out = [];
  for (const [df, dr] of N_D) {
    const f = f0 + df, r = r0 + dr;
    if (!on(f, r)) continue;
    const to = r * 8 + f;
    if (to !== foe && !st.apples.includes(to)) out.push(to);
  }
  return out;
}
function applesMove(st, to) {
  const n = { ...st, apples: st.apples.concat(st[st.turn]), turn: other(st.turn) };
  n[st.turn] = to;
  return n;
}
function applesStatus(st) { return applesMoves(st).length ? { over: false } : { over: true, result: other(st.turn), reason: 'apples' }; }
function applesSearch(st, depth, alpha, beta) {
  const ms = applesMoves(st);
  if (!ms.length) return -1000 - depth;
  if (depth === 0) return (ms.length - applesMoves({ ...st, turn: other(st.turn) }).length) * 10;
  for (const to of ms) {
    const sc = -applesSearch(applesMove(st, to), depth - 1, -beta, -alpha);
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}
// level 1 = leicht (oft zufällig), 2 = mittel, 3 = stark
function applesBestMove(st, level = 2) {
  const ms = applesMoves(st);
  if (!ms.length) return null;
  if (level === 1 && Math.random() < 0.5) return ms[Math.floor(Math.random() * ms.length)];
  const depth = level === 1 ? 2 : level === 2 ? 4 : 7;
  const sc = ms.map(to => ({ to, sc: -applesSearch(applesMove(st, to), depth - 1, -1e9, 1e9) })).sort((a, b) => b.sc - a.sc);
  const pool = sc.filter(x => x.sc >= sc[0].sc - (level === 3 ? 0 : 10));
  return pool[Math.floor(Math.random() * pool.length)].to;
}

if (typeof module !== 'undefined') module.exports = { parseFEN, toFEN, legalMoves, makeMove, inCheck, gameStatus, bestMove, soloMoves, soloOptimal, sqIdx, sqName, pawnWinner, armyWinner, applesStart, applesMoves, applesMove, applesStatus, applesBestMove, mowerMoves, mowerSolve, mowerGenerate, shortestPath, nextTarget, mazeGenerate, mazeMoveOk, attackSquares, attackTargetGenerate, checkPuzzleGenerate, matePuzzleGenerate, escapePuzzleGenerate };

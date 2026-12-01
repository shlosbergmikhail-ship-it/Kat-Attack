// Erzeugt die Aufgaben-Sammlungen für Kapitel 2 (Schlagen und Beschützen) und prüft sie mit einem Löser.
// Aufruf: node gen-k2.js > ../js/k2-pools.js
// Regel für Schwarz („Schwarz passt auf“): Schwarz schlägt nur, wenn es sich lohnt:
//   die weiße Figur ist nicht beschützt ODER sie ist mehr wert als die schlagende schwarze Figur.
// Kein König auf dem Brett, kein Schach. Schwarz zieht sonst nie.
const C = require('../js/chess.js');
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const val = p => VAL[p.toLowerCase()];
let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const pick = a => a[Math.floor(rnd() * a.length)];

function mk(b, turn) { return { b, turn, castle: '', ep: -1, half: 0, full: 1, variant: 'army', noEp: true, prev: null }; }
function fen(b) { return C.toFEN(mk(b, 'w')).replace(/ .*/, ' w - - 0 1'); }
// Wird eine weiße Figur auf sq von Weiß beschützt (wenn Schwarz dort schlägt)?
function defendedAfter(b, from, to) {
  const n = b.slice(); n[to] = n[from]; n[from] = '';
  const s = mk(n, 'w');
  return C.legalMoves(s).some(m => m.to === to);
}
// Lohnende Schläge für Schwarz
function blackGains(b) {
  const s = mk(b, 'b');
  return C.legalMoves(s).filter(m => m.cap && (!defendedAfter(b, m.from, m.to) || val(m.cap) > val(m.piece)));
}
const blacks = b => b.filter(p => p && p === p.toLowerCase()).length;
const whites = b => b.filter(p => p && p === p.toUpperCase()).length;

// Kürzeste Lösung: alle schwarzen Figuren schlagen, ohne dass Schwarz je lohnend schlagen kann
function solve(b, maxDepth) {
  const memo = new Map();
  function dfs(b, d) {
    if (!blacks(b)) return [];
    if (d === 0) return null;
    const k = b.join(',') + d;
    if (memo.has(k)) return memo.get(k);
    let best = null;
    const ms = C.legalMoves(mk(b, 'w')).sort((x, y) => (y.cap ? 1 : 0) - (x.cap ? 1 : 0));
    for (const m of ms) {
      if (m.promo && m.promo !== 'q') continue;
      const n = C.makeMove(mk(b, 'w'), m).b;
      if (blackGains(n).length) continue;
      const r = dfs(n, d - 1);
      if (r && (!best || r.length + 1 < best.length)) { best = [m.from * 64 + m.to, ...r]; if (best.length === 1) break; }
    }
    memo.set(k, best);
    return best;
  }
  for (let d = blacks(b); d <= maxDepth; d++) { const r = dfs(b, d); if (r) return r; }
  return null;
}

function place(white, black, opt = {}) {
  for (let t = 0; t < 2000; t++) {
    const b = Array(64).fill('');
    const free = () => { for (;;) { const s = Math.floor(rnd() * 64); if (!b[s]) return s; } };
    let ok = true;
    for (const p of white) { const s = free(); if (p === 'P' && ((s >> 3) < 1 || (s >> 3) > 5)) { ok = false; break; } b[s] = p; }
    for (const p of black) { const s = free(); if (p === 'p' && ((s >> 3) < 3 || (s >> 3) > 6)) { ok = false; break; } b[s] = p; }
    if (ok) return b;
  }
  return null;
}

// --- „Vorsicht!“ / „Armee“: alle schwarzen Figuren schlagen, ohne eine eigene zu verlieren ---
function genClear(white, black, n, { minTraps = 1, extra = 2 } = {}) {
  const out = [], seen = new Set();
  let tries = 0;
  while (out.length < n && tries++ < 200000) {
    const b = place(white, black); if (!b) continue;
    if (blackGains(b).length) continue;                  // keine Figur hängt schon am Anfang
    const first = C.legalMoves(mk(b, 'w')).filter(m => m.cap);
    if (!first.length) continue;
    // Fallen: Schläge, nach denen Schwarz lohnend zurückschlägt
    const traps = first.filter(m => blackGains(C.makeMove(mk(b, 'w'), m).b).length).length;
    if (traps < minTraps) continue;
    const sol = solve(b, black.length + extra);
    if (!sol) continue;
    const f = fen(b); if (seen.has(f)) continue; seen.add(f);
    out.push({ fen: f, loesung: sol.map(x => C.sqName(x >> 6) + C.sqName(x & 63)), zuege: sol.length, fallen: traps });
  }
  return out;
}

// --- „In Sicherheit!“: eine weiße Figur hängt; finde einen Zug, nach dem nichts mehr hängt ---
function genSafe(white, black, n) {
  const out = [], seen = new Set();
  let tries = 0;
  while (out.length < n && tries++ < 300000) {
    const b = place(white, black); if (!b) continue;
    const g = blackGains(b);
    if (g.length !== 1) continue;                         // genau eine Bedrohung
    if (C.legalMoves(mk(b, 'w')).some(m => m.cap && m.to === g[0].from)) continue; // Angreifer einfach schlagen wäre zu leicht
    const ms = C.legalMoves(mk(b, 'w'));
    const good = ms.filter(m => !blackGains(C.makeMove(mk(b, 'w'), m).b).length);
    if (!good.length || good.length > ms.length * 0.35) continue;
    const f = fen(b); if (seen.has(f)) continue; seen.add(f);
    const victim = g[0].to;
    const flucht = good.filter(m => m.from === victim).length, schutz = good.filter(m => m.from !== victim).length;
    out.push({ fen: f, droht: C.sqName(g[0].from) + C.sqName(g[0].to), gut: good.map(m => C.sqName(m.from) + C.sqName(m.to)), flucht, schutz });
  }
  return out;
}

// --- „Kann ich das?“: genau ein ungefährlicher Schlag, mindestens eine Falle ---
function genOneCapture(white, black, n) {
  const out = [], seen = new Set();
  let tries = 0;
  while (out.length < n && tries++ < 300000) {
    const b = place(white, black); if (!b) continue;
    if (blackGains(b).length) continue;
    const caps = C.legalMoves(mk(b, 'w')).filter(m => m.cap);
    const safe = caps.filter(m => !blackGains(C.makeMove(mk(b, 'w'), m).b).length);
    const traps = caps.length - safe.length;
    if (safe.length !== 1 || traps < 1) continue;
    const f = fen(b); if (seen.has(f)) continue; seen.add(f);
    out.push({ fen: f, gut: [C.sqName(safe[0].from) + C.sqName(safe[0].to)], fallen: traps });
  }
  return out;
}

const pools = {
  vorsicht: {
    r: genClear('R', 'pnb', 12), b: genClear('B', 'pnr', 12), q: genClear('Q', 'pnbr', 12), n: genClear('N', 'pbr', 12, { extra: 3 })
  },
  armee: {
    a1: genClear('RR', 'nnnb', 10), a2: genClear('QB', 'rnnbp', 10), a3: genClear('RNB', 'qrbnp', 10, { minTraps: 2 })
  },
  sicher: genSafe('RBN', 'rbn', 20).concat(genSafe('QRN', 'nbp', 15)).concat(genSafe('RRB', 'qnp', 15)),
  boss: genOneCapture('RB', 'nbpr', 15).concat(genOneCapture('QN', 'rbpp', 15))
};
const count = o => Array.isArray(o) ? o.length : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, count(v)]));
console.error(JSON.stringify(count(pools)));
console.error('sicher: Flucht/Schutz', pools.sicher.map(x => x.flucht + '/' + x.schutz).join(' '));
console.log('// Erzeugt mit tools/gen-k2.js (Löser geprüft). Nicht von Hand ändern.\nwindow.K2POOLS = ' + JSON.stringify(pools) + ';');

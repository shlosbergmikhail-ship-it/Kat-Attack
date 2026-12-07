// Erzeugt die Aufgaben-Sammlungen für Kapitel 2 (Schlagen und Beschützen) und prüft sie mit einem Löser.
// Aufruf: node gen-k2.js > ../js/k2-pools.js
// Regel für Schwarz („Schwarz passt auf“): Schwarz schlägt nur, wenn es sich lohnt:
//   die weiße Figur ist nicht beschützt ODER sie ist mehr wert als die schlagende schwarze Figur.
// Seit 7.12.2026 (Lehrkraft): Beide Könige stehen auf natürlichen Feldern und greifen nicht ein (js/koenige.js).
// Der König wird nie geschlagen; die Lösungen kommen ohne Schach aus. Schwarz zieht sonst nie.
const C = require('../js/chess.js');
const K = require('../js/koenige.js');
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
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
  return C.legalMoves(s).filter(m => m.cap && !K.istKoenig(m.cap) && (!defendedAfter(b, m.from, m.to) || val(m.cap) > val(m.piece)));
}
const blacks = b => b.filter(p => p && p !== 'k' && p === p.toLowerCase()).length;
const whites = b => b.filter(p => p && p === p.toUpperCase()).length;

// Kürzeste Lösung: alle schwarzen Figuren schlagen, ohne dass Schwarz je lohnend schlagen kann
// Mit Rechenbudget: Stellungen, die zu lange dauern, werden verworfen (es gibt genug andere).
function solve(b, maxDepth, mitKoenig = false, budget = 40000) {
  const memo = new Map(); let nodes = 0;
  function dfs(b, d) {
    if (!blacks(b)) return [];
    if (d === 0 || ++nodes > budget) return null;
    const k = b.join(',') + d;
    if (memo.has(k)) return memo.get(k);
    let best = null;
    // Der weiße König schaut zu (er zieht in Kapitel 2 nicht mit); Lösungen ohne Schach
    const ms = K.zuege(b, 'w').filter(m => (mitKoenig || m.piece !== 'K') && !K.schach(C.makeMove(mk(b, 'w'), m).b, 'b')).sort((x, y) => (y.cap ? 1 : 0) - (x.cap ? 1 : 0));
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
  for (let d = blacks(b); d <= maxDepth; d++) { const r = dfs(b, d); if (r) return r; if (nodes > budget) return null; }
  return null;
}

function place(white, black) {
  return K.stellung(white, black, rnd, { bauernReihen: true });
}

// --- „Vorsicht!“ / „Armee“: alle schwarzen Figuren schlagen, ohne eine eigene zu verlieren ---
function genClear(white, black, n, { minTraps = 1, extra = 2 } = {}) {
  const out = [], seen = new Set();
  let tries = 0;
  while (out.length < n && tries++ < 600000) {
    const b = place(white, black); if (!b) continue;
    if (blackGains(b).length) continue;                  // keine Figur hängt schon am Anfang
    const first = K.zuege(b, 'w').filter(m => m.cap && m.piece !== 'K');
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
    if (K.zuege(b, 'w').some(m => m.cap && m.to === g[0].from)) continue; // Angreifer einfach schlagen wäre zu leicht
    const ms = K.zuege(b, 'w').filter(m => m.piece !== 'K');
    const good = ms.filter(m => { const n = C.makeMove(mk(b, 'w'), m).b; return !blackGains(n).length && !K.schach(n, 'b'); });
    if (!good.length || good.length > ms.length * 0.35) continue;
    const f = fen(b); if (seen.has(f)) continue; seen.add(f);
    const victim = g[0].to;
    const flucht = good.filter(m => m.from === victim).length, schutz = good.filter(m => m.from !== victim).length;
    out.push({ fen: f, droht: C.sqName(g[0].from) + C.sqName(g[0].to), gut: good.map(m => C.sqName(m.from) + C.sqName(m.to)), flucht, schutz });
  }
  return out;
}

// --- „Kann ich das?“: genau ein Schlag gewinnt Material, alle anderen Schläge bringen nichts oder kosten ---
// Lehrkraft 7.12.: Ein Schlag, der einen Turm für einen Springer gewinnt, ist kein Fehler. Darum zählt die Bilanz:
// netto = Wert der geschlagenen Figur − Wert der wertvollsten Figur, die Schwarz danach lohnend schlagen kann.
function netto(b, m) {
  const n = C.makeMove(mk(b, 'w'), m).b, g = blackGains(n);
  return val(m.cap) - (g.length ? Math.max(...g.map(x => val(x.cap))) : 0);
}
function genOneCapture(white, black, n) {
  const out = [], seen = new Set();
  let tries = 0;
  while (out.length < n && tries++ < 300000) {
    const b = place(white, black); if (!b) continue;
    if (blackGains(b).length) continue;
    const caps = K.zuege(b, 'w').filter(m => m.cap && m.piece !== 'K');
    if (caps.some(m => K.schach(C.makeMove(mk(b, 'w'), m).b, 'b'))) continue;
    const plus = caps.filter(m => netto(b, m) > 0);
    const safe = plus.filter(m => !blackGains(C.makeMove(mk(b, 'w'), m).b).length);
    const traps = caps.length - plus.length;
    if (plus.length !== 1 || safe.length !== 1 || traps < 1) continue;
    const f = fen(b); if (seen.has(f)) continue; seen.add(f);
    out.push({ fen: f, gut: [C.sqName(safe[0].from) + C.sqName(safe[0].to)], fallen: traps });
  }
  return out;
}

// --- „Auch der König schlägt“ (Lehrkraft 7.12.): nur der weiße König gegen 2–3 schwarze Figuren ---
// Er darf nur schlagen, was nicht beschützt ist, und nie auf ein angegriffenes Feld. Mindestens eine Figur ist am Anfang
// beschützt (so zählt die Reihenfolge). Schwarz greift hier nie an: Die schwarzen Figuren stehen außer Reichweite des Königs.
function genKoenig(black, n) {
  const out = [], seen = new Set();
  let tries = 0;
  while (out.length < n && tries++ < 400000) {
    const { b, tabu } = K.brettMitKoenigen(rnd);
    const wk = b.indexOf('K'); if ((wk >> 3) !== 0) continue;
    let ok = true;
    for (const p of black) {
      let q = -1;
      for (let t = 0; t < 200 && q < 0; t++) { const x = Math.floor(rnd() * 64), r = x >> 3, f = x & 7; if (!b[x] && !tabu.has(x) && r >= 2 && r <= 4 && Math.abs(f - (wk & 7)) <= 3) q = x; }
      if (q < 0) { ok = false; break; } b[q] = p;
    }
    if (!ok || !K.ruhig(b)) continue;
    const prot = b.map((p, q) => (p && p !== 'k' && p === p.toLowerCase() && C.attacked(b, q, 'b') ? q : -1)).filter(q => q >= 0);
    if (!prot.length) continue;
    const sol = solve(b, black.length + 4, true);
    if (!sol || sol.length < 4 || sol.length > 7) continue;
    const f = fen(b); if (seen.has(f)) continue; seen.add(f);
    out.push({ fen: f, loesung: sol.map(x => C.sqName(x >> 6) + C.sqName(x & 63)), zuege: sol.length, fallen: prot.length });
  }
  return out;
}

// Die Teile laufen parallel in eigenen Prozessen (mit Königen dauert die Suche länger); jeder Teil hat seinen eigenen Startwert.
const TEILE = {
  'vorsicht.r': () => genClear('R', 'pnb', 12), 'vorsicht.b': () => genClear('B', 'pnr', 12),
  'vorsicht.q': () => genClear('Q', 'pnbr', 12), 'vorsicht.n': () => genClear('N', 'pbr', 12, { extra: 3 }),
  'armee.a1': () => genClear('RR', 'nnnb', 10), 'armee.a2': () => genClear('QB', 'rnnbp', 10), // Armee 3 gestrichen (Lehrkraft 7.12.)
  'sicher.1': () => genSafe('RBN', 'rbn', 20), 'sicher.2': () => genSafe('QRN', 'nbp', 15), 'sicher.3': () => genSafe('RRB', 'qnp', 15),
  'koenig': () => genKoenig('ppn', 6).concat(genKoenig('pp', 4)).concat(genKoenig('pnb', 4)),
  'boss.1': () => genOneCapture('RB', 'nbpr', 15), 'boss.2': () => genOneCapture('QN', 'rbpp', 15)
};
if (process.argv[2] === 'teil') {
  const name = process.argv[3]; seed = 12345 + [...name].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 100000;
  process.stdout.write(JSON.stringify(TEILE[name]()));
} else {
  const { spawn } = require('child_process');
  const lauf = name => new Promise((ok, fail) => { let out = ''; const p = spawn(process.execPath, [__filename, 'teil', name]); p.stdout.on('data', d => out += d); p.on('close', c => c ? fail(new Error(name)) : ok([name, JSON.parse(out)])); });
  Promise.all(Object.keys(TEILE).map(lauf)).then(teile => {
    const T = Object.fromEntries(teile);
    const pools = {
      vorsicht: { r: T['vorsicht.r'], b: T['vorsicht.b'], q: T['vorsicht.q'], n: T['vorsicht.n'] },
      armee: { a1: T['armee.a1'], a2: T['armee.a2'] },
      koenig: T['koenig'],
      sicher: [...T['sicher.1'], ...T['sicher.2'], ...T['sicher.3']],
      boss: [...T['boss.1'], ...T['boss.2']]
    };
    const count = o => Array.isArray(o) ? o.length : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, count(v)]));
    console.error(JSON.stringify(count(pools)));
    console.error('sicher: Flucht/Schutz', pools.sicher.map(x => x.flucht + '/' + x.schutz).join(' '));
    console.log('// Erzeugt mit tools/gen-k2.js (Löser geprüft, mit Königen seit 7.12.2026). Nicht von Hand ändern.\nwindow.K2POOLS = ' + JSON.stringify(pools) + ';');
  });
}

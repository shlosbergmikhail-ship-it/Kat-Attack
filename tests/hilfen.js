// Gemeinsame Helfer für die Prüfskripte der Runde 2.
// Lädt js/chess.js.
const C = require('../js/chess.js');
const { parseFEN, toFEN, legalMoves, makeMove, inCheck, sqName } = C;

const uci = m => sqName(m.from) + sqName(m.to) + (m.promo || '');
const play = (s, mv) => {
  const m = legalMoves(s).find(x => uci(x) === mv);
  if (!m) throw new Error(`Zug ${mv} ist nicht legal in ${toFEN(s)}`);
  return makeMove(s, m);
};
const isMate = s => inCheck(s) && legalMoves(s).length === 0;
const mateIn1 = s => legalMoves(s).filter(m => isMate(makeMove(s, m)));

// Zufall mit festem Startwert, damit jeder Lauf dasselbe Ergebnis liefert
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Kleine Testausgabe: OK / FEHL / OFFEN (bekannte Lücke) / INFO (nur Zahl, keine Wertung)
function reporter() {
  const z = { ok: 0, fehl: 0, offen: 0 };
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  return {
    t(name, ist, soll) { const ok = eq(ist, soll); z[ok ? 'ok' : 'fehl']++; console.log(`${ok ? 'OK   ' : 'FEHL '} ${name}${ok ? '' : `  -> ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`}`); },
    offen(name, ist, soll) { const ok = eq(ist, soll); z[ok ? 'ok' : 'offen']++; console.log(`${ok ? 'OK   ' : 'OFFEN'} ${name}${ok ? '' : `  -> ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`}`); },
    info(name, wert) { console.log(`INFO  ${name}: ${typeof wert === 'string' ? wert : JSON.stringify(wert)}`); },
    kopf(text) { console.log(`\n--- ${text} ---`); },
    ende() { console.log(`\n${z.ok} OK, ${z.fehl} FEHL, ${z.offen} OFFEN`); process.exitCode = z.fehl ? 1 : 0; },
  };
}

// Eigene, unabhängige Angriffsprüfung (nur für Gegenproben)
function attacks(b, from, target) {
  const p = b[from]; if (!p) return false;
  const t = p.toLowerCase(), df = (target & 7) - (from & 7), dr = (target >> 3) - (from >> 3);
  if (t === 'p') return dr === (p === 'P' ? 1 : -1) && Math.abs(df) === 1;
  if (t === 'n') return (Math.abs(df) === 1 && Math.abs(dr) === 2) || (Math.abs(df) === 2 && Math.abs(dr) === 1);
  if (t === 'k') return Math.max(Math.abs(df), Math.abs(dr)) === 1;
  const gerade = df === 0 || dr === 0, schraeg = Math.abs(df) === Math.abs(dr);
  if ((df === 0 && dr === 0) || !((t === 'r' && gerade) || (t === 'b' && schraeg) || (t === 'q' && (gerade || schraeg)))) return false;
  const sf = Math.sign(df), sr = Math.sign(dr);
  let f = (from & 7) + sf, r = (from >> 3) + sr;
  while (f !== (target & 7) || r !== (target >> 3)) { if (b[r * 8 + f]) return false; f += sf; r += sr; }
  return true;
}

module.exports = { C, uci, play, isMate, mateIn1, rng, reporter, attacks };

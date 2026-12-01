// Prüft Aufgaben ohne Matt (Material gewinnen, Doppelangriff, Fesselung) mit Stockfish 10:
// Ist der notierte erste Zug der beste, und gibt es keinen zweiten, der fast so gut ist?
// Aufruf: node sfcheck.js aufgaben.json > sf.json
const path = require('path');
const sf = require('stockfish')(); // Stockfish 10 als npm-Paket: npm install stockfish@10
const tasks = require(path.resolve(process.argv[2]));
const DEPTH = 16;
let resolveLine = null, buf = [];
sf.onmessage = l => { const s = typeof l === 'string' ? l : l.data; buf.push(s); if (/^bestmove/.test(s) && resolveLine) { const r = resolveLine; resolveLine = null; r(buf); buf = []; } };
const keep = setInterval(() => {}, 1 << 30);
function analyse(fen) {
  return new Promise(res => {
    resolveLine = res; buf = [];
    sf.postMessage('ucinewgame');
    sf.postMessage('setoption name MultiPV value 2');
    sf.postMessage(`position fen ${fen}`);
    sf.postMessage(`go depth ${DEPTH}`);
  });
}
const val = x => x.mate != null ? (x.mate > 0 ? 100000 - x.mate : -100000 - x.mate) : x.cp;
(async () => {
  sf.postMessage('uci');
  const out = {};
  const todo = tasks.filter(t => +t.station.slice(0, 2) >= 4 && +t.station.slice(0, 2) <= 13 && t.loesung.length);
  let i = 0;
  for (const t of todo) {
    const lines = await analyse(t.fen);
    const best = {};
    for (const l of lines) {
      const m = l.match(/^info depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+).*? pv (.*)$/);
      if (m && +m[1] === DEPTH) best[m[2]] = { [m[3]]: +m[4], moves: m[5].split(' ').slice(0, 5) };
    }
    const a = best[1], b = best[2];
    const key = `${t.station.slice(0, 2)}|${t.schluessel}`;
    if (!a) { out[key] = { fehler: 'keine Analyse' }; continue; }
    const notiert = t.loesung[0];
    const sfBest = a.moves[0].slice(0, 4) === notiert.slice(0, 4);
    const gap = b ? val(a) - val(b) : 99999;
    out[key] = { notiert, sfZug: a.moves[0], sfBewertung: a.mate != null ? `#${a.mate}` : a.cp, zweiter: b ? (b.mate != null ? `#${b.mate}` : b.cp) : null, zweiterZug: b ? b.moves[0] : null, sfBest, abstand: gap };
    if (++i % 50 === 0) console.error(`${i}/${todo.length}`);
  }
  clearInterval(keep);
  process.stdout.write(JSON.stringify(out, null, 1));
  process.exit(0);
})();

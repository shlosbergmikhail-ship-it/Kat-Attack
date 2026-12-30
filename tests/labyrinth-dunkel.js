// Dunkles Labyrinth (Johannes 25.12.): Nach einem Stoß gegen eine Kiste blieb das Spiel nach der letzten Runde hängen.
// Der Test spielt die Stationen mit je einem Stoß in Runde 1 bis zur Ergebniskarte durch.
const path = require('path'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, x) => { b ? ok++ : fehl++; console.log((b ? 'OK   ' : 'FEHL ') + x); };
(async () => {
  const errors = [], dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason))); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window, doc = w.document; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, P = CA.progress(); P.seen = Object.assign(P.seen || {}, { 'k1-start': 1 });
  const feld = n => (n.charCodeAt(1) - 49) * 8 + n.charCodeAt(0) - 97, weg = () => doc.querySelectorAll('.overlay').forEach(o => { const b = o.querySelector('button'); if (b) b.click(); });
  const tipp = sq => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 }); for (const x of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(x, { bubbles: true, clientX: (sq & 7) * 100 + 50, clientY: (7 - (sq >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); } };
  const warte = async (f, ms = 9000) => { const e = Date.now() + ms; while (Date.now() < e) { const x = f(); if (x) return x; await sleep(40); } return null; };
  const R = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]] }; R.q = R.k = [...R.r, ...R.b];
  const strahl = (sq, [df, dr], kurz) => { const o = []; let f = (sq & 7) + df, r = (sq >> 3) + dr; while (f >= 0 && f < 8 && r >= 0 && r < 8) { o.push(r * 8 + f); if (kurz) break; f += df; r += dr; } return o; };
  const loese = (fig, start, ziel, K) => { const vor = { [start]: null }, q = [start]; while (q.length) { const s = q.shift(); if (s === ziel) { const p = []; for (let x = s; x !== start; x = vor[x]) p.unshift(x); return p; } for (const d of R[fig]) for (const x of strahl(s, d, fig === 'k')) { if (K.has(x)) break; if (!(x in vor)) { vor[x] = s; q.push(x); } } } };
  for (const id of ['k1-dame2']) {
    const o = CA.findStation(id); o.st = { ...o.st, hell: 0, dunkelPflicht: false }; /* alle drei im Dunkeln */ errors.length = 0; CA.openStation(o.ci, o.i, { st: o.st }); await sleep(300); weg(); let gestossen = false;
    for (let runde = 0; runde < o.st.anzahl; runde++) {
      const b = await warte(() => doc.querySelector('[data-a="bereit"]')); if (!b) { t(false, `${id}: Runde ${runde + 1} beginnt`); break; }
      const K = new Set([...doc.querySelectorAll('.item[data-kind="wall"]')].map(e => feld(e.dataset.sq))), ziel = feld(doc.querySelector('.item[data-kind="target"]').dataset.sq); let pos = feld(doc.querySelector('#board .piece').dataset.sq);
      b.click(); await sleep(60);
      if (!gestossen) { const kiste = R[o.st.figur].flatMap(d => strahl(pos, d).filter((x, k, a) => K.has(x) && !a.slice(0, k).some(y => K.has(y))))[0]; if (kiste != null) { tipp(pos); tipp(kiste); gestossen = !!await warte(() => /Autsch/.test(doc.querySelector('.say').textContent), 1500); await warte(() => /Weiter im Dunkeln/.test(doc.querySelector('.say').textContent), 3000); } }
      for (const z of loese(o.st.figur, pos, ziel, K)) { tipp(pos); tipp(z); pos = z; await sleep(60); }
    }
    t(gestossen, `${id}: einmal gegen eine Kiste gestoßen`);
    t(!!await warte(() => P.stars[id] > 0, 4000), `${id}: danach gibt es Sterne (${P.stars[id]}), das Spiel hängt nicht`);
    const karte = await warte(() => /Fehlversuch/.test(doc.body.textContent), 3000); t(!!karte, `${id}: Ergebniskarte nennt den Fehlversuch`);
    t(!errors.length, `${id}: keine Skriptfehler ${errors.join(' | ')}`);
  }
  console.log(`${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

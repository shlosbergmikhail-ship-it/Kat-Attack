// Browsertest: Königsjagd (Kapitel 4, Bonusspiel, Johannes 27.12.2026)
const path = require('path'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, n) => { console.log((b ? 'OK   ' : 'FEHL ') + n); b ? ok++ : fehl++; };
(async () => {
  const errors = [], dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; const o = w.setTimeout; w.setTimeout = (f, ms, ...a) => o(f, (ms || 0) / 12, ...a); } });
  const w = dom.window, doc = w.document; await new Promise(r => w.addEventListener('load', r)); await sleep(500);
  const CA = w.CatAttack, P = CA.progress(), J = w.KOENIGSJAGD; P.kaetzchen = { variante: 'rot', name: 'K' }; P.seen = {}; CA.KAPITEL.forEach(c => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[c.id + '-' + x] = 1; }));
  const f = CA.findStation('k4-jagd'); t(f.st.bonus && f.st.ohneGold, 'Freiwilliges Bonusspiel, zählt nicht für Gold');
  // Regeln: lange Jagden, der König läuft immer dorthin, wo es noch ein sicheres Schach gibt
  let schlecht = 0; for (let teil = 0; teil < 3; teil++) for (let g = 0; g < 25; g++) { let s = w.parseFEN(J.start(teil)); for (let i = 0; i < 8; i++) { const L = J.sicher(s); if (!L.length) { schlecht++; break; } s = w.makeMove(s, L[g % L.length]); if (!w.inCheck(s, 'b')) schlecht++; const z = J.flucht(s, i < 3, -1); if (!z) break; s = w.makeMove(s, z); } }
  t(!schlecht, 'Alle drei Jagden: nach jeder Flucht gibt es wieder ein sicheres Schach');
  const auf = async () => { doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.openStation(f.ci, f.i); await sleep(200); };
  const sq = n => n.charCodeAt(0) - 97 + (n[1] - 1) * 8, name = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1), sag = () => doc.querySelector('.say').textContent;
  const stellung = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board .pc[data-p], #board [data-p][data-sq]').forEach(e => { b[sq(e.dataset.sq)] = e.dataset.p; }); return { ...w.parseFEN('8/8/8/8/8/8/8/8 w - - 0 1'), b }; };
  const tap = q => { const b = doc.querySelector('#board'), r = q2 => ({ x: 0, y: 0 }); const L = b.querySelector('.sq-layer') || b; L.getBoundingClientRect = b.getBoundingClientRect = () => ({ left: 0, top: 0, right: 800, bottom: 800, width: 800, height: 800, x: 0, y: 0 }); const x = (q & 7) * 100 + 50, y = (7 - (q >> 3)) * 100 + 50; for (const ty of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(ty, { bubbles: true, cancelable: true, clientX: x, clientY: y }); Object.defineProperty(e, 'pointerId', { value: 1 }); L.dispatchEvent(e); } };
  await auf(); t(!!doc.querySelector('.kj-tafel') && doc.querySelectorAll('.kj-kronen i').length === 8, 'Tafel mit acht Kronen');
  let zuege = 0; for (let n = 0; n < 600 && !CA.starsOf('k4-jagd'); n++) { const s = stellung(), L = s.b.includes('k') ? J.sicher(s) : []; if (L.length) { tap(L[0].from); tap(L[0].to); zuege++; } await sleep(120); }
  t(CA.starsOf('k4-jagd') === 3 && /24 Schachs, längste Serie: 24/.test(doc.querySelector('.overlay').textContent), `Alle drei Jagden ohne Fehler: drei Sterne (${CA.starsOf('k4-jagd')})`);
  t((P.rekorde || {})['k4-jagd-serie'] === 24, 'Rekord gespeichert');
  // Drei Fehler: entwischt, kein Stern
  delete P.stars['k4-jagd']; await auf();
  for (let n = 0; n < 60 && !doc.querySelector('.overlay'); n++) { const s = stellung(), sicher = J.sicher(s).map(m => m.from + '-' + m.to), m = w.legalMoves(s).find(x => !sicher.includes(x.from + '-' + x.to) && s.b[x.from] !== 'K'); if (m) { tap(m.from); tap(m.to); } await sleep(150); }
  t(!CA.starsOf('k4-jagd') && /entwischt/.test((doc.querySelector('.overlay') || doc.body).textContent), 'Drei Fehler: Der König ist entwischt, kein Stern');
  t(!errors.length, 'Keine Fehler ' + errors.slice(0, 3).join(' | ')); console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

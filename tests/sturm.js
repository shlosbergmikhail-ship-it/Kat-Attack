// Aufruf: node tests/sturm.js – „Du stürmst“ (k3-sturm): jedes Rätsel ist lösbar, Losrennen reicht nicht, dazu ein ganzes Spiel im Browser (jsdom)
const path = require('path'), { JSDOM } = require('jsdom'), S = require('../js/sturm.js');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  let saat = 5; const rnd = () => (saat = (saat * 48271) % 2147483647) / 2147483647;
  const spiel = (A, f, patzer = 0) => { const K = S.rechner(A.sp, A.art); let R = A.R, q = A.q; for (let n = 0; n < 40; n++) { const L = K.weiss(R, q); if (!L.length) return 0; const z = f(K, R, q, L); if (z.tor || z.schlag) return 1; R = K.nach(R, z.i, z.r); const a = K.halte(R, q, rnd, patzer); if (a.i >= 0) R = K.nach(R, a.i, 0); q = a.q; if (!R.some(Boolean)) return 0; } return 0; };
  const quote = (f, n) => S.RAETSEL.map(A => Array.from({ length: n }, () => spiel(A, f)).reduce((a, b) => a + b, 0) / n);
  const direkt = L => L.find(z => z.tor || z.schlag);
  t(S.RAETSEL.length === 8 && S.PROFI.length === 3 && S.PROFI.every(A => S.rechner(A.sp, A.art).wert(A.R, A.q) > 0) && quote((K, R, q) => K.gewinner(R, q)[0], 5).every(x => x === 1), 'Acht Rätsel und drei für Profis, alle sicher zu gewinnen');
  t(S.RAETSEL.map(S.spiegeln).every(A => S.rechner(A.sp, A.art).wert(A.R, A.q) > 0), 'Gespiegelt auch');
  { const leicht = (K, R, q, L) => { const M = L.filter(z => !K.umsonst(R, q, z)), N = M.length ? M : L; return direkt(L) || N[Math.floor(rnd() * N.length)]; }, v = S.RAETSEL.map(A => Array.from({ length: 80 }, () => spiel(A, leicht, A.patzer)).reduce((a, b) => a + b, 0) / 80);
    t(v.slice(0, 4).every(x => x >= 0.8) && v[7] < v[0], 'Leichter Einstieg: Wer nur rote Felder meidet, schafft die ersten vier Tore fast immer: ' + v.map(x => x.toFixed(1)).join(' ')); }
  { const v = quote((K, R, q, L) => direkt(L) || L.slice().sort((a, b) => b.r - a.r)[0], 12); t(v.every(x => x <= 0.2), 'Nur den vordersten Bauern rennen lassen reicht ohne Patzer nicht: ' + v.map(x => x.toFixed(1)).join(' ')); }
  { const K = S.rechner([3], 'r'); t(K.weiss([2], 63).length === 2 && !K.weiss([2], 3 + 8 * 2).length && K.weiss([4], 4 + 8 * 4).some(z => z.schlag), 'Bauern: Doppelschritt, blockiert, schlagen schräg'); }
  { const K = S.rechner([0], 'r'), Q = S.rechner([0], 'q'); t([K, Q].every(X => [40, 45, 52, 63].every(q => X.schwarz([5], q).length && X.schwarz([5], q).every(a => a.q >= 40))) && [...S.RAETSEL, ...S.PROFI].every(A => A.q >= 40), 'Der Torwart bleibt im Strafraum (Reihe 6 bis 8) und schlägt draußen niemanden'); }
  t(S.sterne(0) === 3 && S.sterne(3) === 3 && S.sterne(4) === 2 && S.sterne(9) === 1, 'Sterne nach gehaltenen Schüssen und Tipps');

  const errors = [], dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.scrollTo = () => {}; w.matchMedia = q => ({ matches: /reduce/.test(q), addListener() {}, addEventListener() {} }); w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); } });
  const w = dom.window, doc = w.document; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, P = CA.progress(), f = CA.findStation('k3-sturm'); P.seen = P.seen || {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  const auf = async () => { CA.openStation(f.ci, f.i); await sleep(300); return doc.querySelector('.ti-platz'); };
  let e = await auf(); const frei = async () => { for (let i = 0; i < 300 && !e.frei() && !doc.querySelector('.overlay'); i++) await sleep(10); };
  const zug = async gut => { const { K, R, q, sp } = e.pruef(), z = gut ? K.gewinner(R, q).sort((a, b) => K.zugWert(R, q, a) - K.zugWert(R, q, b))[0] : K.weiss(R, q).find(z => K.zugWert(R, q, z) < 0) || K.weiss(R, q)[0]; await (z.schlag ? e.tippe(q & 7, (q >> 3) + 1) : e.tippe(sp[z.i], z.r)); await frei(); };
  t(!!e && f.st.bonus && f.st.ohneGold && CA.findStation('k3-torwart').st.danach.id === 'k3-sturm', 'Station offen, freiwillig, Tatze fragt nach dem Spiel im Tor');
  while (e.pruef().nr < 4) await zug(true);
  t(!e.querySelector('.sq.m-rot'), 'Ab dem fünften Tor ohne rote Felder');
  for (let n = 0; n < 120 && !e.pruef().fehler; n++) await zug(false);
  t(e.pruef().fehler === 1 && P.sturm.nr === e.pruef().nr, 'Gehalten: dasselbe Rätsel noch einmal, Stand gemerkt');
  e = await auf(); t(e.pruef().nr === P.sturm.nr && e.pruef().fehler === 1, 'Wer zurückkommt, macht beim selben Tor weiter');
  for (let n = 0; n < 80 && !doc.querySelector('.overlay'); n++) await zug(true); await sleep(200);
  t(CA.starsOf('k3-sturm') === 3 && !P.sturm && /Acht Tore/.test(doc.querySelector('.overlay').textContent), 'Ganzes Spiel: acht Tore, drei Sterne');
  [...doc.querySelectorAll('.overlay button')].find(b => b.textContent === 'Profi-Runde').click(); await sleep(200);
  t(e.pruef().profi && e.pruef().art === 'q' && e.pruef().nr === 0, 'Danach Profi-Runde mit der Dame im Tor');
  for (let n = 0; n < 60 && !doc.querySelector('.overlay'); n++) await zug(true); await sleep(200);
  t(/Profi-Tore/.test(doc.querySelector('.overlay').textContent) && !P.sturm && CA.starsOf('k3-sturm') === 3, 'Profi-Runde geschafft');
  t(!errors.length, 'keine Skriptfehler' + (errors.length ? ': ' + errors[0] : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

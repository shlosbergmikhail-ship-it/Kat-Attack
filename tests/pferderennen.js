// Lehrkraft 21.12.: Das große Pferderennen (Stein 4 im Springer-Land): ein Level gegen Krümel, zwei Springer je Seite.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const R = require(path.join(root, 'js/pferderennen.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const S = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  // --- Regeln (langes Brett 16 x 8, drei Pferde je Seite)
  const F = (r, c) => R.feld(r, c), W = R.W;
  const leer = (w, b, ballen = []) => ({ w, b, ziel: { w: 0, b: 0 }, ballen, turn: 'w', zuege: { w: 0, b: 0 }, d: { w: R.abstaende('w', ballen), b: R.abstaende('b', ballen) } });
  { const s = R.start(); t(R.W === 16 && R.H === 8 && s.w.length === 3 && s.w.every(q => R.spalte(q) === 0) && s.b.every(q => R.spalte(q) === W - 1) && s.b.every(q => s.w.includes(R.W * R.H - 1 - q))
      && s.ballen.length === 28 && s.ballen.every(q => s.ballen.includes(R.W * R.H - 1 - q) && R.spalte(q) > 0 && R.spalte(q) < W - 1), 'Start: 16 x 8, je drei Pferde im Stall links und rechts, Heuballen für beide gleich verteilt'); }
  { const s = leer([F(3, 4)], [F(1, 5)], [F(5, 5)]), m = R.zuege(s);
    t(m.some(x => x.nach === F(1, 5) && x.schlag) && !m.some(x => x.nach === F(5, 5)), 'Auf Krümels Pferd landen ist erlaubt, auf dem Heuballen nicht');
    const n = R.ziehe(s, m.find(x => x.nach === F(1, 5)));
    t(n.b.length === 1 && R.spalte(n.b[0]) === W - 1 && n.w.includes(F(1, 5)) && n.turn === 'b', 'Geschlagenes Pferd muss zurück in den Stall (rechte Spalte)'); }
  { const s = leer([F(3, 13)], [F(4, 15)]), m = R.zuege(s);
    t(!m.some(x => x.nach === F(4, 15)) && m.some(x => x.nach === F(2, 15) && x.ziel), 'Im Stall wird nicht geschlagen; die rechte Spalte ist das Ziel');
    const n = R.ziehe(s, m.find(x => x.nach === F(2, 15)));
    t(n.ziel.w === 1 && !n.w.length, 'Ein Pferd im Ziel verlässt das Brett'); }
  { const s = leer([], [F(0, 15)]); s.ziel.w = 3; t(R.ergebnis(s) === 'w', 'Alle drei Pferde im Ziel: gewonnen'); }
  { const s = leer([F(3, 13)], [F(3, 5)]); s.zuege = { w: R.GRENZE, b: R.GRENZE }; t(R.ergebnis(s) === 'w', 'Zielfoto nach ' + R.GRENZE + ' Zügen: wer weniger Sprünge braucht, gewinnt'); }
  { let ende = 0, gew = 0;
    for (let i = 0; i < 200; i++) { let s = R.start(), n = 0; while (!R.ergebnis(s) && n < 400) { if (!R.zuege(s).length) { s = { ...s, turn: s.turn === 'w' ? 'b' : 'w' }; n++; continue; } s = R.ziehe(s, s.turn === 'w' ? R.tipp(s) : R.krumelZug(s, 0)); n++; } if (R.ergebnis(s)) ende++; if (R.ergebnis(s) === 'w') gew++; }
    t(ende === 200 && gew >= 190, `Wer den Tipps folgt, gewinnt meistens gegen Krümel (${gew}/200), jedes Rennen endet`); }
  // --- Station im Browser
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress();
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const o = CA.findStation('k1-pferderennen');
  t(o && o.st.typ === 'pferderennen' && !o.st.bonus && typeof CA.TYPES.pferderennen === 'function', 'Pferderennen ist Pflicht-Stein im Springer-Land');
  CA.openStation(o.ci, o.i); await sleep(200);
  const sz = doc.querySelector('.overlay.scene');
  t(!!sz && /Endlich! Das große Pferderennen!/.test(sz.textContent), 'Vor dem ersten Rennen: Krümel freut sich aufs Pferderennen');
  doc.querySelectorAll('.overlay').forEach(x => x.remove()); P.seen['k1-pferderennen'] = 1;
  CA.openStation(o.ci, o.i); await sleep(300);
  const los = doc.querySelector('.overlay [data-k]'); if (los) los.click(); await sleep(300);
  const fig = () => [...doc.querySelectorAll('.pr-brett .pr-f')].filter(e => e.dataset.p).map(e => ({ p: e.dataset.p, sq: +e.dataset.q }));
  const tap = q => doc.querySelector(`.pr-brett .pr-f[data-q="${q}"]`).click();
  t(doc.querySelector('#board').hidden && doc.querySelectorAll('.pr-brett .pr-f').length === 128 && fig().filter(f => f.p === 'N').length === 3 && fig().filter(f => f.p === 'n').length === 3 && doc.querySelectorAll('.pr-brett svg').length === 28, 'Langes Brett: 16 x 8 Felder, drei helle und drei dunkle Pferde, 28 Heuballen');
  t(!doc.querySelector('.pr-brett .co') && !/\d/.test(doc.querySelector('.pr-brett').textContent) && !/\d/.test(doc.querySelector('.topbar .counter').textContent), 'Weder Zahlen noch Buchstaben am Brett und in der Anzeige (Lehrkraft 21.12.)');
  const ballen = [...doc.querySelectorAll('.pr-brett .pr-f')].filter(e => e.querySelector('svg')).map(e => +e.dataset.q);
  let n = 0, schlag = 0;
  while (!doc.querySelector('.overlay') && n < 120) {
    const F = fig(), s = leer(F.filter(f => f.p === 'N').map(f => f.sq), F.filter(f => f.p === 'n').map(f => f.sq), ballen), m = R.tipp(s);
    if (!m) { await sleep(800); n++; continue; }
    if (m.schlag) schlag++;
    tap(m.von); tap(m.nach); await sleep(1100); n++;
  }
  await sleep(1200);
  const ov = doc.querySelector('.overlay');
  t(!!ov && CA.starsOf('k1-pferderennen') >= 1 && /Gewonnen|Unentschieden|schneller/.test(ov.textContent), 'Rennen zu Ende, Stein geschafft: ' + (ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 100) : 'kein Fenster') + ` (${n} Züge, ${schlag}-mal Krümel zurückgeschickt)`);
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

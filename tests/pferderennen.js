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
  // --- Regeln
  const leer = (w, b, ballen = []) => ({ w, b, ziel: { w: 0, b: 0 }, ballen, turn: 'w', zuege: { w: 0, b: 0 }, d: { w: R.abstaende('w', ballen), b: R.abstaende('b', ballen) } });
  { const s = R.start(); t(s.w.join() === [S('b1'), S('g1')].join() && s.b.join() === [S('b8'), S('g8')].join() && s.ballen.length === 4 && s.ballen.every(q => s.ballen.includes(63 - q) && (q >> 3) >= 2 && (q >> 3) <= 5), 'Start: Pferde auf b1/g1 gegen b8/g8, vier Heuballen punktsymmetrisch in den Reihen 3 bis 6'); }
  { const s = leer([S('d4')], [S('e6')], [S('c6')]), m = R.zuege(s);
    t(m.some(x => x.nach === S('e6') && x.schlag) && !m.some(x => x.nach === S('c6')), 'Auf Krümels Pferd landen ist erlaubt, auf dem Heuballen nicht');
    const n = R.ziehe(s, m.find(x => x.nach === S('e6')));
    t(n.b.length === 1 && (n.b[0] >> 3) === 7 && n.w.includes(S('e6')) && n.turn === 'b', 'Geschlagenes Pferd muss zurück in den Stall (Reihe 8)'); }
  { const s = leer([S('d6')], [S('e8')]), m = R.zuege(s);
    t(!m.some(x => x.nach === S('e8')) && m.some(x => x.nach === S('c8') && x.ziel), 'Im Stall wird nicht geschlagen; die oberste Reihe ist das Ziel');
    const n = R.ziehe(s, m.find(x => x.nach === S('c8')));
    t(n.ziel.w === 1 && !n.w.length, 'Ein Pferd im Ziel verlässt das Brett'); }
  { const s = leer([], [S('a1')]); s.ziel.w = 2; t(R.ergebnis(s) === 'w', 'Beide Pferde im Ziel: gewonnen'); }
  { const s = leer([S('d6')], [S('e5')]); s.zuege = { w: R.GRENZE, b: R.GRENZE }; t(R.ergebnis(s) === 'w', 'Zielfoto nach ' + R.GRENZE + ' Zügen: wer weniger Sprünge braucht, gewinnt'); }
  { let ende = 0, gew = 0;
    for (let i = 0; i < 300; i++) { let s = R.start(), n = 0; while (!R.ergebnis(s) && n < 200) { if (!R.zuege(s).length) { s = { ...s, turn: s.turn === 'w' ? 'b' : 'w' }; n++; continue; } s = R.ziehe(s, s.turn === 'w' ? R.tipp(s) : R.krumelZug(s, 0)); n++; } if (R.ergebnis(s)) ende++; if (R.ergebnis(s) === 'w') gew++; }
    t(ende === 300 && gew >= 270, `Wer den Tipps folgt, gewinnt meistens gegen Krümel (${gew}/300), jedes Rennen endet`); }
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
  const fig = () => [...doc.querySelectorAll('#board [data-p]')].map(e => ({ p: e.dataset.p, sq: S(e.dataset.sq) }));
  const tap = q => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); } };
  t(fig().filter(f => f.p === 'N').length === 2 && fig().filter(f => f.p === 'n').length === 2 && doc.querySelectorAll('#board [data-kind="heu"]').length === 4, 'Brett: zwei weiße und zwei schwarze Springer, vier Heuballen');
  t(!doc.querySelector('#board .co') && !/\d/.test(doc.querySelector('.topbar .count, .topbar .counter') ? doc.querySelector('.topbar .count, .topbar .counter').textContent : doc.querySelector('.topbar').textContent.replace(/^\D*\d+\./, '')), 'Weder Zahlen noch Buchstaben am Brett und in der Anzeige (Lehrkraft 21.12.)');
  // Das Kind folgt dem Tipp (gleiche Regel wie der Mira-Knopf), Zug für Zug über das echte Brett
  const ballen = [...doc.querySelectorAll('#board [data-kind="heu"]')].map(e => S(e.dataset.sq));
  let n = 0, schlag = 0;
  while (!doc.querySelector('.overlay') && n < 80) {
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

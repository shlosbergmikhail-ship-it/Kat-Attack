// Lehrkraft 21.12.: Das große Pferderennen (Stein 4 im Springer-Land): Rundkurs gegen Krümel, je ein Springer.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const R = require(path.join(root, 'js/pferderennen.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const S = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  // --- Regeln (Rundkurs um den Teich, je ein Pferd, ohne Schlagen; Lehrkraft 23.12.)
  const F = R.feld, stand = (w, b, ballen = [], karotten = []) => ({ w, b, ziel: null, ballen, karotten, turn: 'w', nochmal: false, d: R.abstaende(ballen, karotten), v: R.abstaende(ballen, karotten, true) });
  { let gut = true; for (let i = 0; i < 60; i++) { const s = R.start(); gut = gut && s && R.START.includes(s.w) && R.START.includes(s.b) && s.w !== s.b && s.d[s.w] === s.d[s.b] && R.abstaende(s.ballen)[s.w] >= 10
      && s.ballen.length === R.BALLEN && s.karotten.length === R.KAROTTEN && R.zuege(s, 'w').length >= 2 && R.zuege(s, 'b').length >= 2 && !s.karotten.some(q => s.ballen.includes(q)); }
    t(gut && R.BAHN.length === 96 && !R.sackgasse(R.start().ballen), 'Start: Rundkurs mit 96 Feldern ohne Sackgassen, je ein Pferd auf der Startlinie, für beide gleich weit, mindestens 10 Sprünge'); }
  { const s = stand(F(3, 1), F(1, 2), [F(2, 3)]), m = R.zuege(s);
    t(!m.some(x => x.nach === F(1, 2)) && !m.some(x => x.nach === F(2, 3)) && m.length > 0 && m.every(x => !('schlag' in x)), 'Es wird nicht geschlagen: Krümels Feld ist besetzt, der Heuballen auch'); }
  { const s = stand(F(6, 1), F(6, 0)), m = R.zuege(s);
    t(m.every(x => R.reihe(x.nach) < 6 && !x.ziel), 'Vom Start geht es nur in Laufrichtung, nicht rückwärts über die Linie'); }
  { const s = stand(F(7, 1), F(6, 3)), m = R.zuege(s).find(x => x.nach === F(5, 0));
    t(m && m.ziel && R.ziehe(s, m).ziel === 'w', 'Nach der Runde über die Linie: im Ziel'); }
  { const s = stand(F(1, 2), F(6, 2), [], [F(2, 4)]), n = R.ziehe(s, R.zuege(s).find(x => x.nach === F(2, 4)));
    t(n.turn === 'w' && n.nochmal && !n.karotten.length && R.ziehe(n, R.zuege(n)[0]).turn === 'b', 'Karotte: aufgefressen und noch ein Sprung, danach ist Krümel dran'); }
  { let hinten = 0, n = 0; for (let i = 0; i < 150; i++) { let s = R.start(), k = 0; while (!s.ziel && k++ < 300) { if (!R.zuege(s).length) { s = R.aussetzen(s); continue; }
      const m = s.turn === 'w' ? R.tipp(s) : R.krumelZug(s, i % 3); if (!m) { s = R.aussetzen(s); continue; } if (s.turn === 'b') { n++; if (!m.ziel && R.vorwaerts(m) < -0.05) hinten++; } s = R.ziehe(s, m); } }
    t(hinten === 0, `Krümel springt nie nach hinten (${n} Sprünge geprüft)`); }
  { let ende = 0, gew = 0, kurz = 99;
    for (let i = 0; i < 200; i++) { let s = R.start(), n = 0, eigene = 0; while (!s.ziel && n++ < 300) { if (!R.zuege(s).length) { s = R.aussetzen(s); continue; } if (s.turn === 'w') eigene++; const m = s.turn === 'w' ? R.tipp(s) : R.krumelZug(s, 0); s = m ? R.ziehe(s, m) : R.aussetzen(s); } if (s.ziel) { ende++; kurz = Math.min(kurz, eigene); } if (s.ziel === 'w') gew++; }
    t(ende === 200 && gew >= 190 && kurz >= 9, `Wer den Tipps folgt, gewinnt meistens (${gew}/200), nie in weniger als 9 Sprüngen (kürzestes: ${kurz})`); }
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
  t(doc.querySelector('#board').hidden && doc.querySelectorAll('.pr-brett .pr-f').length === 96 && fig().length === 2 && doc.querySelectorAll('.pr-heu').length === R.BALLEN && doc.querySelectorAll('.pr-karotte').length === R.KAROTTEN, 'Rundkurs: 96 Felder, ein helles und ein dunkles Pferd, Heuballen und Karotten');
  t(!doc.querySelector('.pr-brett .co') && !/\d/.test(doc.querySelector('.pr-brett').textContent) && !/\d/.test(doc.querySelector('.pr-teich').textContent), 'Weder Zahlen noch Buchstaben am Brett und in der Anzeige (Lehrkraft 21.12.)');
  const felder = sel => [...doc.querySelectorAll('.pr-brett .pr-f')].filter(e => e.querySelector(sel)).map(e => +e.dataset.q);
  let n = 0;
  while (!doc.querySelector('.overlay') && n < 200) {
    if (doc.querySelector('.pr-f.bereit')) tap(fig().find(f => f.p === 'N').sq);
    if (doc.querySelector('.pr-f.sel')) { const F = fig(), s = stand(F.find(f => f.p === 'N').sq, F.find(f => f.p === 'n').sq, felder('.pr-heu'), felder('.pr-karotte')); tap(R.tipp(s).nach); }
    await sleep(500); n++;
  }
  await sleep(1200);
  const ov = doc.querySelector('.overlay');
  t(!!ov && CA.starsOf('k1-pferderennen') >= 1 && /Gewonnen|Unentschieden|schneller/.test(ov.textContent), 'Rennen zu Ende, Stein geschafft: ' + (ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 100) : 'kein Fenster'));
  t(CA.starsOf('k1-pferderennen') === 2, 'Mit Hilfspunkten gewonnen: zwei Sterne');
  doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.openStation(o.ci, o.i); await sleep(300);
  { const l = doc.querySelector('.overlay [data-k]'); if (l) l.click(); } await sleep(300);
  tap(fig().find(f => f.p === 'N').sq);
  t(!doc.querySelector('.pr-f.m-dot') && doc.querySelector('.pr-hilfe.aus') && doc.querySelector('.pr-f.sel'), 'Nach dem ersten Sieg: nächstes Rennen ohne Hilfspunkte');
  doc.querySelector('.pr-hilfe').click(); t(!!doc.querySelector('.pr-f.m-dot'), 'Hilfspunkte lassen sich wieder einschalten');
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

// Lehrkraft 21.12. abends: Brezels Buchstabenkekse (von einem Claude-Kollegen) statt der Pferdeäpfel im Springer-Land.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const K = require(path.join(root, 'js/buchstabenkekse.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  // --- Regeln
  { let schlecht = 0;
    for (const [r, L] of K.WOERTER.entries()) for (const w of L) for (let i = 0; i < 15; i++) {
      const s = K.start(w, r === 0), weg = K.weg(s.wort, s.kekse, s.pferd, 0);
      let z = s; for (const q of weg) z = K.springe(z, q);
      if (!K.fertig(z) || weg.length !== s.kurz || weg.length > (r === 0 ? 6 : 10) || (r === 0 && s.kekse[weg[0]] !== w[0])) schlecht++;
    }
    t(schlecht === 0, 'Alle Wörter: jedes Brett lösbar, der kürzeste Weg führt wirklich zum Ziel, erstes Wort leicht'); }
  { const s = { wort: 'HUT', kekse: { 17: 'H' }, pferd: 0, k: 0, spruenge: 0 };
    t(K.springe(s, 9) === null && K.springe(s, 17).k === 1 && !K.springe(s, 17).kekse[17], 'Springerzug geprüft; getroffener Keks ist eingesammelt'); }
  t(K.mitName(K.WOERTER, 'Mimi')[1].includes('MIMI') && K.mitName(K.WOERTER, 'Kralle') === K.WOERTER, 'Name des Kätzchens kommt nur mit 3 bis 5 Buchstaben dazu');
  // --- Station im Browser
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress();
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const o = CA.findStation('k1-kekse'), K1 = CA.KAPITEL[0];
  t(o && o.st.bonus && o.st.typ === 'kekse' && !K1.stationen.some(s => s.typ === 'apples') && CA.findStation('k2-aepfel').st.typ === 'apples2' && /Jedes Feld, das ein Springer verlässt, bekommt einen Pferdeapfel/.test(CA.findStation('k2-aepfel').st.intro),
    'Springer-Land: Buchstabenkekse statt Pferdeäpfel; die Pferdeäpfel mit Schlagen in Kapitel 2 bleiben und erklären die Regeln selbst');
  CA.openStation(o.ci, o.i); await sleep(200);
  const sz = doc.querySelector('.overlay.scene');
  t(!!sz && /Backblech ist umgekippt/.test(sz.textContent), 'Vor dem ersten Mal: Brezels Szene mit dem umgekippten Backblech');
  doc.querySelectorAll('.overlay').forEach(x => x.remove()); P.seen['k1-kekse'] = 1;
  CA.openStation(o.ci, o.i); await sleep(300);
  const los = doc.querySelector('.overlay [data-k]'); if (los) los.click(); await sleep(300);
  t(doc.querySelectorAll('#board .bk-keks').length >= 6 && !doc.querySelector('#board .co') && doc.querySelectorAll('.tray .bk-teil').length === 3, 'Brett mit Buchstabenkeksen, ohne Randbeschriftung, Wort mit drei Buchstaben unten');
  // spielen: immer dem Tipp-Pfeil folgen (der kürzeste Weg); jsdom hat keine Sprachausgabe, das dritte Wort ist dann sichtbar
  const tap = q => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); } };
  const S = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  let n = 0;
  while (!doc.querySelector('.overlay') && n < 60) {
    const pferd = doc.querySelector('#board [data-p="N"]'); if (!pferd) { await sleep(300); n++; continue; }
    const von = S(pferd.dataset.sq), worte = [...doc.querySelectorAll('.tray .bk-teil')].map(e => e.textContent).join('');
    const kekse = {}; doc.querySelectorAll('#board .sq').forEach(e => { const b = e.querySelector('.bk-keks b'); if (b && !e.querySelector('.bk-keks.unter')) kekse[S(e.dataset.sq)] = b.textContent; });
    const k = doc.querySelectorAll('.tray .bk-teil.da').length, weg = K.weg(worte, kekse, von, k);
    if (!weg) { await sleep(300); n++; continue; }
    tap(weg[0]); await sleep(weg.length === 1 ? 1900 : 30); n++;
  }
  await sleep(1500);
  const ov = doc.querySelector('.overlay');
  t(!!ov && CA.starsOf('k1-kekse') === 3 && /kürzesten Weg/.test(ov.textContent), 'Drei Wörter auf dem kürzesten Weg: 3 Sterne – ' + (ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 90) : 'kein Fenster'));
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

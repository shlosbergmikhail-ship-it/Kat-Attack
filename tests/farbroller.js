// Lehrkraft 22.12.: Der Farbroller, das eigene Spiel des Turms (Stein 3 im Turm-Land).
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const F = require(path.join(root, 'js/farbroller.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  // --- Regeln
  t(F.strecke(0, 3).join() === '1,2,3' && F.strecke(0, 24).join() === '8,16,24' && F.strecke(0, 9) === null, 'Der Turm fährt gerade und bemalt alle Felder dazwischen');
  { const werte = F.BILDER.map(b => { const s = new Set(); for (let i = 0; i < 100; i++) { const L = F.legen(b); s.add(F.bestwert(L.felder, L.start)); } return [...s].join('/'); });
    t(werte.join() === '1,2,5,4,4', 'Fünf Bilder mit festen Bestwerten (Straße 1, Ecke 2, Treppe 5, Haus 4, Kreuz 4), egal wie gedreht: ' + werte.join()); }
  { let schlecht = 0;
    for (let i = 0; i < 300; i++) { const L = F.legen(F.BILDER[i % 5]); if (L.felder.some(q => q < 0 || q > 63) || !L.felder.includes(L.start)) schlecht++;
      let q = L.start, bem = new Set([q]), n = 0; while (L.felder.some(x => !bem.has(x)) && n < 20) { const z = F.guterZug(L.felder, q, bem); F.strecke(q, z).forEach(x => bem.add(x)); q = z; n++; }
      if (n !== F.bestwert(L.felder, L.start)) schlecht++; }
    t(schlecht === 0, '300 gelegte Bilder: alle auf dem Brett, der Tipp führt immer auf dem kürzesten Weg zum Ziel'); }
  t(F.sterne(0, false) === 3 && F.sterne(4, false) === 2 && F.sterne(9, false) === 1 && F.sterne(0, true) === 2, 'Sterne nach Zügen über dem Bestwert, mit Tipp höchstens 2');
  // --- Station im Browser
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress();
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const ids = CA.KAPITEL[0].stationen.map(s => s.id);
  t(ids.slice(0, 5).join() === 'k1-turm1,k1-turm1b,k1-turm-farbroller,k1-turm-lab,k1-turm2' && !ids.includes('k1-turm-lab2') && CA.findStation('k1-turm-lab').st.hell === 2 && CA.findStation('k1-turm-lab').st.dunkelPflicht,
    'Turm-Land: Stein 3 Farbroller, Stein 4 ein Labyrinth (hell, hell, dunkel), dann die Rennbahn');
  const o = CA.findStation('k1-turm-farbroller'); CA.openStation(o.ci, o.i); await sleep(200);
  const los = doc.querySelector('.overlay [data-k]'); if (los) los.click(); await sleep(300);
  const S = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const tap = q => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); } };
  const lage = () => ({ turm: S(doc.querySelector('#board [data-p="R"]').dataset.sq),
    strasse: [...doc.querySelectorAll('#board .sq')].filter(e => e.classList.contains('m-strasse')).map(e => S(e.dataset.sq)),
    bunt: [...doc.querySelectorAll('#board .sq')].filter(e => [...e.classList].some(c => /^m-farbe/.test(c))).map(e => S(e.dataset.sq)) });
  { const L = lage(); t(L.strasse.length === 5 && L.bunt.length === 1 && !doc.querySelector('.timer:not([hidden])') && doc.querySelectorAll('.fr-mini').length === 5, 'Bild 1: gestrichelte Straße, nur das Startfeld bunt, keine Uhr, fünf Bilder in der Leiste'); }
  // erst ein Umweg weg von der Straße, dann der Tipp-freie Weg
  let n = 0, sahFrisch = false;
  while (!doc.querySelector('.overlay') && n < 60) {
    const L = lage(); if (!L.strasse.length) { await sleep(400); n++; continue; }
    const felder = L.strasse.concat(L.bunt.filter(q => !doc.querySelector(`#board .sq[data-sq="${'abcdefgh'[q & 7]}${(q >> 3) + 1}"]`).classList.contains('m-spur')));
    const z = F.guterZug(felder, L.turm, new Set(L.bunt)); if (z == null) { await sleep(300); n++; continue; }
    tap(z); await sleep(30); if (doc.querySelector('#board .sq.m-frisch')) sahFrisch = true;
    await sleep(500); n++;
  }
  t(sahFrisch, 'Die Farbspur entsteht Feld für Feld (frisch gemalte Felder werden sichtbar nacheinander bunt)');
  await sleep(2200);
  const ov = doc.querySelector('.overlay');
  t(!!ov && CA.starsOf('k1-turm-farbroller') === 3 && /Alle fünf Bilder/.test(ov.textContent), 'Alle fünf Bilder auf dem kürzesten Weg: 3 Sterne – ' + (ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 90) : 'kein Fenster'));
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

// Lehrkraft 23.12.: Der Großputz, das eigene Spiel des Turms (Stein 3 im Turm-Land), statt des Farbrollers.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const F = require(path.join(root, 'js/wischmopp.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  // --- Regeln
  t(F.strecke(0, 3).join() === '1,2,3' && F.strecke(0, 9) === null && F.strecke(0, 3, new Set([2])) === null && !F.ziele(0, new Set([2])).includes(3), 'Der Turm wischt gerade über alle Felder dazwischen, Kisten halten ihn auf');
  { const werte = F.RAEUME.slice(0, 4).map(r => { const s = new Set(); for (let i = 0; i < 24; i++) { const L = F.legen(r); s.add(F.suche(L, L.start, new Set([L.start])).n); } return [...s].join('/'); });
    t(werte.join() === '2,5,5,9' && F.RAEUME.slice(0, 4).every((r, i) => String(r.best) === werte[i]), 'Rekorde der Räume 1 bis 4 nachgerechnet, egal wie gedreht: ' + werte.join()); }
  { let schlecht = 0; // Tipp: von jedem Start auf dem Rekordweg; ganzes Brett in 15 Zügen
    for (let i = 0; i < 100; i++) { const r = F.RAEUME[i % 5], L = F.legen(r);
      if (L.felder.some(q => q < 0 || q > 63) || !L.felder.includes(L.start) || [...L.kisten].some(q => L.felder.includes(q))) schlecht++;
      let q = L.start; const s = new Set([q]); let n = 0;
      while (L.felder.some(x => !s.has(x)) && n < 60) { const z = F.guterZug(L, q, s), w = F.strecke(q, z, L.kisten); if (!w) { schlecht++; break; } w.forEach(x => s.add(x)); q = z; n++; }
      if (n !== r.best) schlecht++; }
    t(schlecht === 0, '100 gelegte Räume: alle auf dem Brett, der Tipp führt immer im Rekord zum Ziel (ganzes Brett: 15)'); }
  { let schlecht = 0; // ganzes Brett nach beliebigen Zufallszügen: der Tipp macht es immer fertig
    for (let i = 0; i < 300; i++) { const L = F.legen(F.RAEUME[4]); let q = L.start; const s = new Set([q]); let n = 0;
      for (let k = 0; k < i % 9; k++) { const Z = F.ziele(q), z = Z[Math.floor(Math.random() * Z.length)]; F.strecke(q, z).forEach(x => s.add(x)); q = z; }
      while (L.felder.some(x => !s.has(x)) && n < 60) { const z = F.guterZug(L, q, s); F.strecke(q, z).forEach(x => s.add(x)); q = z; n++; }
      if (n > 24) schlecht++; }
    t(schlecht === 0, 'Ganzes Brett: Der Tipp hilft auch nach Umwegen weiter'); }
  t(F.sterne(0, false) === 3 && F.sterne(2, false) === 3 && F.sterne(6, false) === 2 && F.sterne(12, false) === 1 && F.sterne(0, true) === 2, 'Sterne nach Zügen über dem Rekord, mit Tipp höchstens 2');
  // --- Station im Browser
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress();
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const ids = CA.KAPITEL[0].stationen.map(s => s.id);
  t(ids.slice(0, 5).join() === 'k1-turm1,k1-turm1b,k1-turm-farbroller,k1-turm-lab,k1-turm2' && !ids.includes('k1-turm-lab2') && CA.findStation('k1-turm-lab').st.hell === 2 && CA.findStation('k1-turm-lab').st.dunkelPflicht,
    'Turm-Land: Stein 3 Großputz, Stein 4 ein Labyrinth (hell, hell, dunkel), dann die Rennbahn');
  const o = CA.findStation('k1-turm-farbroller'); CA.openStation(o.ci, o.i); await sleep(200);
  const los = doc.querySelector('.overlay [data-k]'); if (los) los.click(); await sleep(300);
  const S = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const tap = q => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); } };
  const feldEl = q => doc.querySelector(`#board .sq[data-sq="${'abcdefgh'[q & 7]}${(q >> 3) + 1}"]`);
  const mit = c => [...doc.querySelectorAll('#board .sq')].filter(e => e.classList.contains(c)).map(e => S(e.dataset.sq));
  const lage = () => ({ turm: S(doc.querySelector('#board [data-p="R"]').dataset.sq), staub: mit('m-staub'), sauber: mit('m-sauber'), blank: mit('m-blank').length > 0 });
  { const L = lage(); t(L.staub.length === 7 && L.sauber.length === 1 && feldEl(L.turm).querySelector('.mp-mopp') && !doc.querySelector('.timer:not([hidden])') && doc.querySelectorAll('.mp-raum').length === 5 && /Rekord: 2$/.test(doc.querySelector('.mp-ziel').textContent), 'Raum 1: staubiger Flur, der Turm hat einen Mopp, keine Uhr, fünf Räume und der Rekord in der Leiste'); }
  let n = 0, sahFrisch = false, sahKisten = false, raum = null, rnr = -1;
  while (!doc.querySelector('.overlay') && n < 120) {
    const L = lage(), nr = doc.querySelectorAll('.mp-raum.fertig').length;
    if (L.blank || !L.staub.length) { await sleep(300); n++; continue; }
    if (nr !== rnr) { rnr = nr; const el = doc.querySelector('#board'); const kisten = new Set([...F.legen(F.RAEUME[nr]).kisten].length ? [...Array(64).keys()].filter(q => !L.staub.includes(q) && !L.sauber.includes(q)).filter(q => { const u = [q - 1, q + 1, q - 8, q + 8]; return (q & 7) > 0 && (q & 7) < 7 && u.every(x => L.staub.includes(x) || L.sauber.includes(x)); }) : []);
      if (kisten.size) sahKisten = kisten.size === 4 && el.querySelectorAll('.it-wall').length === 4; raum = { felder: L.staub.concat(L.sauber), kisten }; }
    const z = F.guterZug(raum, L.turm, new Set(L.sauber)); if (z == null) { await sleep(300); n++; continue; }
    tap(z); await sleep(90); if (doc.querySelector('#board .sq.m-frisch')) sahFrisch = true;
    await sleep(700); n++;
  }
  t(sahFrisch && sahKisten, 'Der Staub verschwindet Feld für Feld, im Kistenkeller stehen vier Kisten');
  await sleep(2300);
  const ov = doc.querySelector('.overlay');
  t(!!ov && CA.starsOf('k1-turm-farbroller') === 3 && /Alle fünf Räume im Rekord: 36 Züge/.test(ov.textContent), 'Alle fünf Räume im Rekord: 3 Sterne – ' + (ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 90) : 'kein Fenster'));
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

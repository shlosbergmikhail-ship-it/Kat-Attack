// Startseite (28.12.2026): Logo mit Baron nur beim allerersten Start, dann Kätzchenwahl; Sprüche stehen im Sprechbuch.
const path = require('path'); const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fail = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } }, errors = [];
  const datei = path.join(root, 'index.html');
  const lade = async (stand, frage = '') => { const dom = await JSDOM.fromFile(datei, { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + datei + frage,
    beforeParse(w) { w.scrollTo = () => {}; w.matchMedia = () => ({ matches: true, addEventListener() {}, addListener() {} }); w.Element.prototype.animate = () => ({ cancel() {}, finished: Promise.resolve() }); w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {}; w.HTMLMediaElement.prototype.load = () => {};
      const m = new Map(stand ? [['catattack-rohbau-v1', JSON.stringify(stand)]] : []); Object.defineProperty(w, 'localStorage', { value: { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) } }); w.addEventListener('error', e => errors.push(e.message)); } });
    await new Promise(r => dom.window.addEventListener('load', r)); await sleep(200); return dom.window; };
  let w = await lade(null), d = w.document;
  t(!!d.querySelector('.startseite') && /Abenteuer starten/.test(d.querySelector('#st-los').textContent) && !d.querySelector('.kz-wahl'), 'Erster Start: Startseite mit einem Knopf');
  d.querySelector('#st-logo').click(); const s1 = d.querySelector('#st-spruch').textContent; t(!d.querySelector('#st-spruch').hidden && s1 === w.STARTSEITE.SPRUECHE[0] && /-baron\.webp/.test(d.querySelector('#st-katze').src), 'Baron antippen: Spruch, das Kätzchen äfft ihn nach');
  d.querySelector('#st-logo').click(); t(d.querySelector('#st-spruch').textContent === w.STARTSEITE.SPRUECHE[1], 'Noch einmal: der nächste Spruch');
  t(w.STARTSEITE.SPRUECHE.every((x, i) => w.STIMME.text('start-baron-' + (i + 1)) === x), 'Sprechbuch: Alle Sprüche stehen wörtlich mit fester ID darin');
  d.querySelector('#st-los').click(); await sleep(50); t(!d.querySelector('.startseite') && d.querySelectorAll('.kz-btn').length === 4, 'Abenteuer starten: Kätzchenwahl'); w.close();
  const stand = { stars: {}, kaetzchen: { variante: 'sw', name: 'Mieze' } };
  w = await lade(stand); t(!w.document.querySelector('.startseite') && !!w.document.querySelector('.zimmer'), 'Mit Spielstand: gleich ins Zimmer'); w.close();
  w = await lade(stand, '?start'); d = w.document; t(/Weiterspielen/.test((d.querySelector('#st-los') || {}).textContent), '?start: Startseite ansehen, Knopf „Weiterspielen“');
  if (d.querySelector('#st-los')) d.querySelector('#st-los').click(); await sleep(50); t(!!d.querySelector('.zimmer') && w.CatAttack.progress().kaetzchen.name === 'Mieze', 'Weiterspielen: ins Zimmer, Kätzchen unverändert'); w.close();
  t(!errors.length, 'keine Skriptfehler' + (errors.length ? ': ' + errors[0] : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`); process.exit(fail ? 1 : 0);
})();

// Lehrkraft 20.12. („mach, was du machen kannst“, offen seit dem Prüfbericht Fable): Das Kind wählt im Regal,
// welcher Ordenstitel auf dem Namensschild steht. Ohne Wahl bleibt es beim zuletzt erworbenen Orden.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress(), K = CA.KAPITEL;
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 };
  for (const id of ['k1', 'k2']) K.find(c => c.id === id).stationen.forEach(s => { if (!s.bonus) P.stars[s.id] = 2; });
  const schild = async () => { CA.showZimmer(); await sleep(50); doc.querySelectorAll('.overlay').forEach(o => o.remove()); const e = doc.querySelector('.namensschild'); return e ? e.textContent : ''; };
  t(/Kralle · /.test(await schild()) && !/Figurenkenner/.test(await schild()), 'Ohne Wahl: Namensschild mit dem zuletzt erworbenen Orden (' + await schild() + ')');
  CA.showRegal(); await sleep(50);
  t(/Tippe einen Orden an/.test(doc.querySelector('.regal .sub').textContent), 'Regal erklärt die Wahl, sobald es mehr als einen Orden gibt');
  doc.querySelectorAll('[data-orden]')[0].click(); await sleep(50);
  const knopf = [...doc.querySelectorAll('.overlay button')].find(b => /Namensschild/.test(b.textContent));
  t(!!knopf, 'Fenster des ersten Ordens: Knopf „Aufs Namensschild“');
  knopf.click(); await sleep(80);
  t(P.titelWahl === 'k1' && /Kralle · Figurenkenner/.test(await schild()), 'Nach der Wahl: Namensschild „Kralle · Figurenkenner“');
  CA.showRegal(); await sleep(50); doc.querySelectorAll('[data-orden]')[0].click(); await sleep(50);
  t(/steht auf deinem Namensschild/.test(doc.querySelector('.overlay').textContent) && doc.querySelectorAll('.overlay button').length === 1, 'Gewählter Titel: Hinweis statt Knopf');
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  // Weitere Orden ändern die Wahl nicht
  K.find(c => c.id === 'k3').stationen.forEach(s => { if (!s.bonus) P.stars[s.id] = 2; });
  t(/Figurenkenner/.test(await schild()), 'Ein neuer Orden ändert den gewählten Titel nicht');
  t(!('titelWahl' in CA.pruefeStand({ stars: {}, titelWahl: '<b>' })) && CA.pruefeStand({ stars: {}, titelWahl: 'k5t' }).titelWahl === 'k5t', 'Gespeicherte Wahl wird geprüft');
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

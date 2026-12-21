// Lehrkraft 21.12. (Fable D11, Variante 1): Lange Erklärungen stehen Wort für Wort gleich auf kurzen Seiten mit „Weiter“.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress();
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const st = CA.findStation('k1-brett1');
  CA.openStation(st.ci, st.i); await sleep(300);
  const o = doc.querySelector('.einfuehrung').closest('.overlay'), seiten = [...o.querySelectorAll('.einfuehrung')];
  const norm = s => s.replace(/\s+/g, ' ').trim();
  t(seiten.length === 4 && seiten.filter(p => !p.hidden).length === 1 && /erst die Straße, dann die Hausnummer/.test(seiten[0].textContent), '„Felder finden“ (90 Wörter): vier kurze Seiten, zuerst nur die Adresse');
  t(norm(seiten.map(p => p.textContent).join(' ')) === norm(st.st.intro), 'Der Text ist Wort für Wort derselbe wie vorher');
  t(!o.querySelector('[data-weiter]').hidden && o.querySelector('[data-k]').hidden && o.querySelectorAll('.intro-seite i').length === 4, 'Erst „Weiter“, „Los!“ noch versteckt, vier Punkte zeigen die Seiten');
  for (let i = 0; i < 3; i++) { o.querySelector('[data-weiter]').click(); await sleep(20); }
  t(seiten[3].hidden === false && seiten[0].hidden && /a1 ist immer dunkel/.test(seiten[3].textContent) && o.querySelector('[data-weiter]').hidden && !o.querySelector('[data-k]').hidden, 'Nach dreimal „Weiter“: letzte Seite mit „Los!“');
  o.querySelector('[data-k]').click(); await sleep(300);
  t(!doc.querySelector('.overlay .einfuehrung') && !!doc.querySelector('.topbar .title'), '„Los!“ startet die Station');
  // Kurze Erklärung: wie bisher ein Fenster
  const kurz = CA.findStation('k4-schach1') || CA.findStation('k7-gabel1');
  if (kurz && kurz.st.intro.split(' ').length <= 45) { CA.openStation(kurz.ci, kurz.i); await sleep(300); const o2 = doc.querySelector('.overlay'); t(!o2 || !o2.querySelector('[data-weiter]'), 'Kurze Erklärungen bleiben ein einziges Fenster'); doc.querySelectorAll('.overlay').forEach(x => x.remove()); }
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

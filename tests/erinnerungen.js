// Lehrkraft 21.12.: Erinnerungsstücke aus den Orten im Schrank, „damit das Kind eine emotionale Bindung hat“.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const laden = async (q = '') => { const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + q,
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
    const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300); return w; };
  const w = await laden(), CA = w.CatAttack, doc = w.document, P = CA.progress(), K = CA.KAPITEL, E = w.ERINNERUNGEN;
  const weg = () => doc.querySelectorAll('.overlay').forEach(o => o.remove());
  t(E.length === 15 && new Set(E.map(e => e.kap)).size === 15 && E.every(e => K.some(c => c.id === e.kap) && w.SPRECHER[e.von] && ['kopf', 'augen', 'hals', 'pfote'].includes(e.slot) && !/\{|Kralle/.test(e.satz)),
    'Jeder der 15 Orte schenkt ein Stück (Kopf, Augen, Hals oder Pfote) von einer Figur der Geschichte, ohne Spitznamen im Satz');
  t(E.find(e => e.kap === 'k5c').von === 'kruemel' && /wie meins/.test(E.find(e => e.kap === 'k5c').satz) && E.find(e => e.kap === 'k10').von === 'baron', 'Krümel schenkt ein Halstuch wie seins, am Ende schenkt der Baron sein Monokel');
  P.kaetzchen = { variante: 'grau', name: 'Kralle' }; P.seen = { 'prolog-start': 1 };
  CA.showZimmer(); weg();
  t(!doc.querySelector('#z-schrank').classList.contains('neu') && !doc.querySelector('.mein-kaetzchen .kz-trage'), 'Neues Spiel: kein „Neu!“ am Schrank, das Kätzchen trägt nichts');
  doc.querySelector('#z-schrank').click(); await sleep(50);
  t(/0 von 15/.test(doc.querySelector('.schrank-titel').textContent) && doc.querySelectorAll('.schrank-fach').length === 1 && !doc.querySelector('#schrank-vorschau') && /warten noch 14/.test(doc.querySelector('.schrank-fach.leer').textContent) && /aus dem Katzendorf/.test(doc.querySelector('.schrank-fach.leer').textContent), 'Schrank ohne Geschenke: nur eine kurze Zeile („aus dem Katzendorf“, danach 14)');
  t([...doc.querySelectorAll('.kz-wahl, #kz-name, .schrank-titel, #schrank-faecher')].map(x => x.id || x.className).join() === 'kz-wahl,kz-name,schrank-titel,schrank-faecher', 'Schrank: Kätzchen oben, dann Spitzname, dann Erinnerungsstücke');
  for (const id of ['k1', 'k2']) K.find(c => c.id === id).stationen.forEach(s => { if (!s.bonus) P.stars[s.id] = 2; });
  CA.showZimmer(); weg();
  t(doc.querySelector('#z-schrank').classList.contains('neu') && /Erinnerungsstücke/.test(doc.querySelector('#z-schrank').textContent), 'Zwei Orte geschafft: Schrank mit „Neu!“');
  doc.querySelector('#z-schrank').click(); await sleep(50);
  const fach = id => doc.querySelector(`.schrank-fach[data-e="${id}"]`);
  t(/2 von 15/.test(doc.querySelector('.schrank-titel').textContent) && !!fach('brezel') && !!fach('muetze') && fach('brezel').querySelector('.neu-mark'), 'Schrank: Glücksbrezel und Matrosenmütze, beide „Neu!“');
  fach('muetze').click(); await sleep(30);
  t(P.kleidung.kopf === 'muetze' && fach('muetze').getAttribute('aria-pressed') === 'true' && /stueck-muetze/.test(doc.querySelector('#schrank-vorschau .kz-trage.kopf').innerHTML), 'Antippen: Das Kätzchen trägt die Matrosenmütze');
  fach('brezel').click(); await sleep(30); fach('muetze').click(); await sleep(30);
  t(!P.kleidung.kopf && P.kleidung.pfote === 'brezel', 'Nochmal antippen zieht aus; die Brezel kommt in die Pfote');
  doc.querySelector('#z-zimmer').click(); await sleep(50); weg();
  t(!doc.querySelector('#z-schrank').classList.contains('neu') && !!doc.querySelector('.mein-kaetzchen .kz-trage.pfote'), 'Zurück im Zimmer: „Neu!“ ist weg, das Kätzchen hält die Brezel');
  t(!('kleidung' in CA.pruefeStand({ stars: {}, kleidung: { kopf: '<b>' } })) && CA.pruefeStand({ stars: {}, kleidung: { hals: 'kette' } }).kleidung.hals === 'kette', 'Gespeicherte Kleidung wird geprüft');
  w.close();
  // Geschenk nach der Prüfung (Testmodus): Mäusehafen bestanden → Kapitän Flosse schenkt die Matrosenmütze
  const w2 = await laden('?test=turnier2027'), C2 = w2.CatAttack, d2 = w2.document, P2 = C2.progress(), K2 = C2.KAPITEL;
  const knopf = re => [...d2.querySelectorAll('.overlay button')].find(b => re.test(b.textContent.trim()));
  P2.kaetzchen = { variante: 'rot', name: 'Kralle' }; P2.seen = { 'prolog-start': 1 };
  K2.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => { P2.seen[ch.id + '-' + x] = 1; }));
  const k2 = K2.findIndex(c => c.id === 'k2'); K2[0].stationen.forEach(s => { if (!s.bonus) P2.stars[s.id] = 2; });
  K2[k2].stationen.forEach(s => { if (!s.bonus && !s.boss) P2.stars[s.id] = 2; });
  C2.openStation(k2, K2[k2].stationen.findIndex(s => s.boss)); await sleep(300);
  d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('[data-a="testok"]').click(); await sleep(150);
  knopf(/^Weiter$/).click(); await sleep(150);
  if (/Orden/.test(d2.querySelector('.overlay').textContent) && !/Geschenk/.test(d2.querySelector('.overlay').textContent)) { knopf(/^Weiter$/).click(); await sleep(150); }
  const ov = d2.querySelector('.overlay');
  t(ov && /Ein Geschenk von Kapitän Flosse/.test(ov.textContent) && /Matrosenmütze/.test(ov.textContent) && /Mannschaft/.test(ov.textContent) && /im Schrank/.test(ov.textContent), 'Mäusehafen bestanden: Kapitän Flosse schenkt die Matrosenmütze');
  knopf(/^Gleich anziehen$/).click(); await sleep(200);
  t(P2.kleidung && P2.kleidung.kopf === 'muetze' && !!d2.querySelector('.mein-kaetzchen .kz-trage.kopf'), '„Gleich anziehen“: zurück im Zimmer trägt das Kätzchen die Mütze');
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

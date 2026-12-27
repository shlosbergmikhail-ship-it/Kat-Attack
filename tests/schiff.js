// Browsertest: Flosses Schiff (Bonus „Flosses fleißige Matrosen“, Johannes 25.12.2026)
const path = require('path'), fs = require('fs'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, n) => { console.log((b ? 'OK   ' : 'FEHL ') + n); b ? ok++ : fehl++; };
(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  await new Promise(r => dom.window.addEventListener('load', r)); await sleep(500);
  const w = dom.window, doc = w.document, CA = w.CatAttack, P = CA.progress(), $ = s => doc.querySelector(s), $$ = s => [...doc.querySelectorAll(s)];
  P.kaetzchen = { variante: 'rot', name: 'K' }; P.seen = P.seen || {}; CA.KAPITEL.forEach(c => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[c.id + '-' + x] = 1; }));
  const K2 = CA.KAPITEL.find(c => c.id === 'k2'), FIG = ['k1-turm3', 'k1-laeufer3', 'k1-dame3', 'k2-springer-fleiss', 'k1-bauer2'];
  const stand = (...n) => { doc.querySelectorAll('.overlay').forEach(x => x.remove()); P.stars = {}; [...CA.KAPITEL[0].stationen, ...K2.stationen.filter(s => !s.bonus)].forEach(s => { P.stars[s.id] = 2; }); FIG.forEach((f, i) => { for (let j = 0; j < n[i]; j++) P.stars[`${f}-${2 + j}`] = 2; }); CA.maeusehafen.start(); };
  const teile = () => $$('.sf-boot .sf-schiff > img').map(x => x.getAttribute('src').match(/bilder\/([\w-]+)/)[1]);
  const auf = () => { $('.kd-schiff').click(); $('.sf-fenster').remove(); $('.kd-schiff').click(); }; // zweimal: Beim ersten Blick wächst Neues nach und nach
  for (const f of fs.readFileSync(path.join(root, 'js/schiff.js'), 'utf8').match(/img\('([\w-]+)'/g)) { const n = f.slice(5, -1), alle = fs.readdirSync(path.join(root, 'bilder')); if (!alle.some(x => x.startsWith(n))) t(false, 'Bild fehlt: ' + n); }
  stand(0, 0, 0, 0, 0); auf();
  t(teile().join() === 'flosse-pfeife,schiff-rumpf' && $$('.sf-boot .sf-dreck path').length === 4, 'Am Anfang: nur der Rumpf mit Flosse und Schmutz');
  t($$('.sf-matrose').length === 5 && $$('.sf-matrose:not([disabled])').length === 5, 'Fünf Matrosen stehen bereit');
  stand(0, 2, 0, 0, 0); auf(); t(!teile().includes('schiff-segel') && $$('.sf-boot .sf-rolle g').length === 2, 'Ohne Mast liegt das Segel gerollt an Deck');
  stand(3, 2, 1, 2, 3); auf(); t(['schiff-mast-3', 'schiff-segel', 'schiff-rad-1', 'schiff-kiste-2'].every(x => teile().includes(x)) && !$('.sf-boot .sf-dreck') && !$('.sf-crew'), 'Zwischenstand zeigt genau die geschafften Teile');
  // Eine Stufe wirklich spielen: „Weiter“ führt ans Schiff, das neue Teil ist hervorgehoben
  stand(0, 0, 0, 0, 0); auf(); $('[data-figur="0"]').click(); await sleep(200);
  t(/^Stufe 2/.test($('.say').textContent), 'Matrose angetippt: seine nächste Stufe öffnet sich');
  // Ergebnis abkürzen: Karte nach der Stufe aufrufen, wie es „Weiter“ tut
  P.stars['k1-turm3-2'] = 3; const kam = CA.maeusehafen.schiff('k1-turm3-2');
  t(kam && teile()[0] === 'schiff-mast-1' && $('.sf-boot .sf-neu') && /Mast/.test($('.sf-satz').textContent), 'Nach der Stufe: Schiff mit dem ersten Stück Mast');
  stand(0, 0, 1, 0, 0); auf(); $('.sf-fenster').remove(); P.stars['k1-dame3-3'] = P.stars['k1-dame3-4'] = 2; CA.maeusehafen.schiff('k1-dame3-4'); const erst = teile().includes('schiff-rad-2'); await sleep(1700);
  t(erst && teile().includes('schiff-rad-3') && /fertig/.test($('.sf-satz').textContent), 'Mehrere Stufen am Stück: Das Teil wächst nacheinander');
  t(CA.maeusehafen.schiff('k2-schlagen') === false, 'Andere Stationen führen nicht ans Schiff');
  stand(3, 0, 0, 0, 0); auf(); P.stars['k1-turm3-5'] = 2; $('.sf-fenster').remove(); CA.maeusehafen.schiff('k1-turm3-5');
  t(/Turm kommt an Bord/.test($('.sf-satz').textContent) && $$('.sf-boot .sf-crew img').length === 1 && !$('.sf-szene.fahrt'), 'Vierte Stufe: Der Matrose selbst geht an Bord (Mike 27.12.)');
  stand(4, 4, 4, 4, 3); auf(); P.stars['k1-bauer2-5'] = 1; $('.sf-fenster').remove(); CA.maeusehafen.schiff('k1-bauer2-5');
  t($('.sf-szene.fahrt') && $$('.sf-boot .sf-crew img').length === 5 && /Leinen los/.test($('.sf-satz').textContent), 'Alle 20 Stufen: Das Schiff sticht mit der Mannschaft in See');
  $('[data-zu]').click(); auf(); t(!$('.sf-szene.fahrt') && $$('.sf-boot .sf-crew img').length === 5, 'Danach liegt es fertig im Hafen'); $('[data-figur="2"]').click();
  t($$('[data-stufe]').length === 4, 'Fertiger Matrose: alle vier Stufen noch einmal wählbar');
  t(errors.length === 0, 'Keine Fehler ' + errors.slice(0, 3).join(' | '));
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

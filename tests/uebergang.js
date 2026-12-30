// Aufruf: node tests/uebergang.js (jsdom). Übergang zwischen den Kapiteln (Johannes 30.12.2026): Prüfung → Zimmer → Fenster → Landkarte schließt die nächste Welt auf.
const path = require('path'), { JSDOM } = require('jsdom'), root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0; const errors = [], t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  async function start(url = '', vorher) {
    const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + url,
      beforeParse(w) { if (vorher) vorher(w); w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; const M = w.HTMLMediaElement.prototype; M.canPlayType = () => ''; M.load = M.pause = () => {}; M.play = () => Promise.resolve(); } });
    const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(250);
    const CA = w.CatAttack, P = CA.progress(); P.kaetzchen = { variante: 'rot', name: '' }; P.seen = { 'prolog-start': 1, hafenfilm: 1 }; CA.KAPITEL.forEach(k => { P.seen['regeln-' + k.id] = 1; ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[k.id + '-' + x] = 1; }); });
    return { w, doc: w.document, CA, P };
  }
  const boss = async ({ doc, CA, P }, ci) => { // Prüfung bestehen, bis das Zimmer da ist
    const K = CA.KAPITEL[ci], i = K.stationen.findIndex(s => s.boss); K.stationen.forEach(s => { if (!s.boss && !s.bonus) P.stars[s.id] = 2; });
    let ctx = null; const typ = K.stationen[i].typ, alt = CA.TYPES[typ]; CA.TYPES[typ] = (c, st) => { ctx = c; return alt(c, st); }; CA.openStation(ci, i);
    for (let n = 0; n < 15 && !ctx; n++) { await sleep(120); const b = doc.querySelector('.overlay .btn.primary:not([hidden])'); if (b) b.click(); } CA.TYPES[typ] = alt; doc.querySelectorAll('.overlay').forEach(o => o.remove()); ctx.finish(3, 'x');
    for (let n = 0; n < 60 && !doc.querySelector('.home.zimmer'); n++) { await sleep(120); const o = [...doc.querySelectorAll('.overlay')].pop(), b = o && [...o.querySelectorAll('button')].find(x => /Weiter|Schrank/.test(x.textContent)); if (b) b.click(); }
  };
  { const S = await start(), { doc, CA, P } = S; t(!CA.kapitelOffen(1), 'Vorher ist der Mäusehafen zu'); await boss(S, 0);
    t(!!doc.querySelector('.home.zimmer .raum.welt-neu') && /Mäusehafen/.test(doc.querySelector('#z-karte').textContent), 'Nach der Prüfung im Zimmer: Das Fenster lockt zum Mäusehafen');
    t(JSON.stringify(P.weltNeu) === '{"von":"k1","nach":["k2"]}', 'Gemerkt ist genau eine neue Welt'); let zu = null; const auf = CA.weltkarte.aufschliessen; CA.weltkarte.aufschliessen = () => { zu = doc.querySelector('.wk-ort[data-ort="1"]').classList.contains('zu') && !!doc.querySelector('.wk-ort[data-ort="1"] .schloss'); return auf(); };
    doc.querySelector('#z-weiter').click(); await sleep(80); t(zu, '„Weiterlernen“ führt auch durchs Fenster, der Hafen liegt noch hinter dem Schloss');
    t(!P.weltNeu && !doc.querySelector('.wk-ort[data-ort="1"]').classList.contains('zu') && doc.querySelector('.wk-ort[data-ort="1"]').classList.contains('jetzt') && /Mäusehafen ist jetzt offen/.test(doc.querySelector('#wk-hinweis').textContent), 'Danach ist er offen, das Kätzchen steht dort'); 
    CA.showZimmer(); t(!doc.querySelector('.welt-neu'), 'Nur einmal'); CA.showHome(); await sleep(40); t(!doc.querySelector('.eben-auf'), 'Die Karte bleibt beim nächsten Mal ruhig');
    await boss(S, 0); t(!P.weltNeu, 'Prüfung wiederholen: nichts wird noch einmal aufgeschlossen'); await boss(S, 1); t(P.weltNeu && P.weltNeu.nach.join() === 'k3', 'Nach Kapitel 2 kommt die Katzenarena'); CA.showHome(); await sleep(60); await boss(S, 2); t(P.weltNeu && P.weltNeu.nach.join() === 'k4', 'Nach Kapitel 3 der Königshof'); }
  { const { doc, CA, P } = await start(); const i6 = CA.KAPITEL.findIndex(k => k.id === 'k6'); CA.KAPITEL.slice(0, i6 + 1).forEach(k => k.stationen.forEach(s => { P.stars[s.id] = 3; })); P.weltNeu = { von: 'k6', nach: CA.KAPITEL.filter(k => k.stern).map(k => k.id) }; CA.showHome(); await sleep(60);
    t(CA.KAPITEL.every((k, i) => !k.stern || !doc.querySelector(`.wk-ort[data-ort="${i}"]`).classList.contains('zu')) && /Neue Welten sind offen/.test(doc.querySelector('#wk-hinweis').textContent), 'Nach dem Fischmarkt gehen alle fünf Sternorte zusammen auf'); }
  { const { doc, CA, P } = await start(); P.weltNeu = { von: 'k1', nach: ['k2'] }; CA.KAPITEL[0].stationen.forEach(s => { P.stars[s.id] = 3; }); P.stars['k2-schlagen'] = 3; CA.showZimmer(); t(!doc.querySelector('.welt-neu'), 'Hat das Kind dort schon gespielt, wird nichts mehr aufgeschlossen'); }
  { const S = await start('', w => { w.KAT_FORTSETZUNG = true; }); await boss(S, 0); t(!S.P.weltNeu && !S.doc.querySelector('.welt-neu') && !S.CA.kapitelOffen(1), 'Kindertest mit nur Kapitel 1: Der Hafen bleibt zu'); }
  t(!errors.length, 'keine Skriptfehler' + (errors[0] ? ': ' + errors[0].slice(0, 400) : '')); console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

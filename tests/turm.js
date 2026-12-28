// Browsertest: Karte des Mattturms (Kapitel 5): 22 gezählte Stufen, eine Fackel je Station, Laterne nach der Prüfung
const path = require('path'), fs = require('fs'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, n) => { console.log((b ? 'OK   ' : 'FEHL ') + n); b ? ok++ : fehl++; };
(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  await new Promise(r => dom.window.addEventListener('load', r)); await sleep(500);
  const w = dom.window, doc = w.document, CA = w.CatAttack, P = CA.progress(), M = CA.turmkarte, K = CA.KAPITEL[M.ci], q = s => doc.querySelectorAll(s);
  P.kaetzchen = { variante: 'rot', name: 'K' }; P.seen = { 'k5-start': 1, 'k5-vorPruefung': 1, 'k5-ende': 1 }; P.stars = {};
  t(CA.karten[M.ci] === M && K.id === 'k5', 'Kapitel 5 hat eine eigene Karte');
  t(M.TEILE.length === K.stationen.filter(s => !s.bonus).length && M.TEILE.map(x => x.bis).join() === '6,11,17,22', 'Jede Station hat ihre Stufen: 6, 5, 6 und 5');
  // Die Zahl der Stufen muss zur Zahl der Aufgaben passen
  const S = id => K.stationen.find(s => s.id === id), n = id => { const x = M.TEILE.find(y => y.id === id); return x.bis - x.von + 1; };
  t(n('k5-flucht') === S('k5-flucht').runden && n('k5-matt-schach') === S('k5-matt-schach').runden, 'Stufen und Aufgaben stimmen überein');
  CA.KAPITEL.slice(0, M.ci).forEach(c => c.stationen.forEach(s => { P.stars[s.id] = 3; })); M.start(); await sleep(30);
  t(q('.tk-tritt').length === 18 && q('.tk-fackel').length === 3 && q('.tk-fackel.an').length === 0 && q('.tk-tritt.jetzt').length === 5 && [...q('.tk-stein b')].map(e => e.textContent).join() === '1,7,12,18', 'Anfang: 18 Holzstufen und vier Levelsteine als Stufen 1, 7, 12 und 18, drei dunkle Fackeln, die erste Station leuchtet');
  t(/Willkommen in meinem Turm/.test(doc.querySelector('#kd-mira').textContent) && /Wolke/.test(doc.querySelector('.kd-blase b').textContent), 'Wolke begrüßt');
  t(q('.tk-stein').length === 4 && q('.tk-stein.jetzt').length === 1 && doc.querySelector('.tk-stein.jetzt').dataset.kd === 'k5-flucht', 'Vier Steine auf der Treppe, der erste leuchtet');
  doc.querySelector('.tk-stein[data-kd="k5-matt-schach"]').click(); await sleep(20); t(!!doc.querySelector('.tk-welt') && /noch zu/.test(doc.querySelector('#kd-mira').textContent), 'Verschlossene Stufen bleiben zu');
  const weg = []; for (let i = 0; i < 9 && M.ziel(); i++) { const z = M.ziel(); weg.push(z); P.stars[z] = 2; M.zeige(z, { von: z }); await sleep(5); if (z !== 'k5-boss' && q('.tk-fackel.an').length !== weg.length) t(false, 'Fackel fehlt nach ' + z); }
  t(weg.join() === K.stationen.filter(s => !s.bonus).map(s => s.id).join(), 'Die leuchtenden Stufen führen der Reihe nach bis zur Prüfung, jede Station zündet ihre Fackel an');
  t(M.stand() === 22 && doc.querySelector('.tk-welt').classList.contains('hell') && !!doc.querySelector('#tk-weiter') && q('.tk-boot').length === 3, 'Nach der Prüfung leuchtet die Laterne und die Boote kommen');
  doc.querySelector('.tk-etagen [data-ebene="1"]').click(); t(q('.tk-tafel [data-kd]').length === 0 && q('.tk-etage').length === 5 && M.ebene() === 1, 'Danach lässt sich jedes Stockwerk wieder besuchen');
  doc.querySelector('.tk-stein[data-kd="k5-matt-schach"]').click(); await sleep(60); t(!!doc.querySelector('.board') && !doc.querySelector('.tk-welt'), 'Ein Stein öffnet seine Station');
  // Beim Spielen: nur die Turmwand, kein Treppenstück mehr (Johannes 27.12.); Bretthöhe in Safari gesichert
  const auf = async id => { doc.querySelectorAll('.overlay').forEach(x => x.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(150); };
  for (const s of K.stationen) { await auf(s.id); if (q('.ts').length || !doc.querySelector('.app[data-welt="turm"] > .board-wrap .board')) t(false, 'Brett fehlt oder Treppe noch da: ' + s.id); }
  t(!CA.turmspiel && /\[data-welt="turm"\] > \.board-wrap \{ align-items: flex-start/.test(fs.readFileSync(path.join(root, 'turm.css'), 'utf8')), 'Beim Spielen ist das Brett da, ohne Treppenstück');
  // Nach der Prüfung zeigt js/app.js zuerst das Finale der Karte und dann die Abschlussgeschichte (Johannes 27.12.)
  const quelle = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8'), a = quelle.indexOf('karteVon(ci).finale()'), b = quelle.indexOf("showScene(ch.id, 'ende', alive)");
  P.stars['k5-boss'] = 2; doc.querySelectorAll('.overlay').forEach(x => x.remove()); await M.finale();
  t(a > 0 && a < b && doc.querySelector('.tk.finale .tk-welt').classList.contains('hell'), 'Nach der Prüfung: erst der leuchtende Turm, dann die Geschichte');
  t(['turm', 'turm-himmel'].every(b => fs.existsSync(path.join(root, 'bilder', b + '.webp'))), 'Bilder sind da');
  // Treppe rund um den Turm (28.12.): Von jedem Feld aus landet der König auf der Treppe und kommt im Uhrzeigersinn bis oben rechts ins Dunkle
  { await auf('k5-mattfalle'); let gut = true, kurz = 99, lang = 0; const a = 800, T = a / 1036 * 82; for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) { const { rand, P } = CA.koenigsweg(f * 100 + 50, r * 100 + 50, a), e = P[P.length - 1]; kurz = Math.min(kurz, P.length); lang = Math.max(lang, P.length);
      gut = gut && P.every(([x, y]) => (x < 0 || x > a || y < 0 || y > a) && x > -T && x < a + T && y > -T && y < a + T) && rand.every(v => v >= 0 && v <= a) && e[1] < 0 && e[0] > a * .9 && P.every((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) < 201); }
    t(gut && kurz >= 9 && lang <= 36, `Königstreppe: von allen 64 Feldern lückenlos bis unten (${kurz} bis ${lang} Stufen)`);
    t(['brett-turm', 'brett-dielen', 'turm-insel'].every(b => fs.existsSync(path.join(root, 'bilder', b + '.webp'))) && doc.querySelectorAll('.tu-licht').length === 4, 'Turmbrett, Dielen, Insel und vier Laternen sind da'); }
  t(!errors.length, 'Keine Fehler im Browser: ' + errors.join('; '));
  console.log(`\nERGEBNIS: ${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

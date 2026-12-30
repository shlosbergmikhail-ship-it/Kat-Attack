// Aufruf: node tests/arena-klang.js (jsdom). Klänge der Katzenarena: richtiger Klang zur richtigen Zeit, Knopf an/aus, Dateien da.
const path = require('path'), fs = require('fs'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const errors = [];
  t(['glocke', 'setzen', 'schlagen', 'jubel', 'sieg', 'niederlage'].every(n => fs.statSync(path.join(root, 'audio/arena', n + '.mp3')).size > 3000), 'Alle sechs Klänge liegen im Spiel');
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, P = CA.progress(); P.seen = P.seen || {}; CA.KAPITEL.forEach(k => { P.seen['regeln-' + k.id] = 1; ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[k.id + '-' + x] = 1); }); P.seen['regeln-k3-baron'] = 1;
  let log = []; const hol = () => { const l = log.join(' '); log = []; return l; };
  w.ArenaKlang.spiel = n => { if (w.K1Klang.an()) log.push(n); return true; }; w.ArenaKlang.nachher = n => { if (w.K1Klang.an()) log.push(n); };
  let opts, g; const echt = CA.playGame; CA.playGame = (ctx, fen, o) => { opts = o; return g = echt(ctx, fen, o); };
  const auf = async id => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); CA.openStation(2, CA.KAPITEL[2].stationen.findIndex(s => s.id === id)); await sleep(150); for (let i = 0; i < 3; i++) { const b = doc.querySelector('.overlay .btn.primary'); if (b) b.click(); await sleep(150); } };
  const s = { b: Array(64).fill(null) };

  await auf('k3-koenige');
  t(hol() === 'glocke', 'Neue Partie: ein Glockenschlag');
  t(doc.querySelectorAll('[data-k1ton="arena"]').length === 1, 'Der Notenknopf ist einmal da');
  opts.onMove(s, 1, { to: 20, cap: '' }); opts.onMove(s, 2, { to: 30, cap: '' }); t(hol() === 'setzen setzen', 'Jeder Zug klingt, auch der des Gegners');
  opts.onMove(s, 3, { to: 20, cap: 'p' }); t(hol() === 'schlagen', 'Bauer geschlagen: kein Klatschen');
  opts.onMove(s, 5, { to: 20, cap: 'q' }); t(hol() === 'schlagen jubel', 'Dame geschlagen: Klatschen');
  opts.onMove(s, 6, { to: 20, cap: 'R' }); t(hol() === 'schlagen', 'Schlägt der Gegner, klatscht niemand');
  opts.onMove(s, 7, { to: 60, cap: '', promo: 'q' }); t(hol() === 'setzen jubel', 'Bauer verwandelt sich: Klatschen');
  opts.onEnd({ over: true, result: 'b' }); await sleep(500); t(hol() === 'niederlage', 'Verloren: Niederlage');
  await sleep(1100); doc.querySelector('.overlay .btn.primary').click(); await sleep(100); t(hol() === 'glocke', '„Noch mal“: wieder ein Glockenschlag');
  opts.onEnd({ over: true, result: 'draw' }); await sleep(500); t(hol() === '', 'Unentschieden bleibt still');
  await sleep(900); doc.querySelector('.overlay .btn.primary').click(); await sleep(100); hol();
  opts.onEnd({ over: true, result: 'w' }); await sleep(1100); t(hol() === 'glocke sieg', 'Gewonnen: Glocke und Glockenspiel');

  await auf('k3-damejagd'); hol(); opts.onEnd({ over: true, result: 'w' }); await sleep(200); t(hol() === 'jubel', 'Runde geschafft: Klatschen, das Glockenspiel kommt erst am Ende');

  const k = doc.querySelector('[data-k1ton="arena"]'); k.click(); opts.onMove(s, 1, { to: 20, cap: '' }); t(hol() === '' && /aus/.test(k.getAttribute('aria-label')), 'Ausgeschaltet: alles still'); doc.querySelector('[data-k1ton="arena"]').click();
  opts.onMove(s, 1, { to: 20, cap: '' }); t(hol() === 'setzen', 'Wieder eingeschaltet');
  doc.querySelectorAll('.overlay').forEach(o => o.remove()); CA.openStation(1, 0); await sleep(200); t(!doc.querySelector('[data-k1ton="arena"]'), 'Im Mäusehafen gibt es keine Arena-Klänge');
  CA.openStation(0, 0); await sleep(200); t(doc.querySelectorAll('[data-k1ton=""]').length === 1 && !doc.querySelector('[data-k1ton="arena"]'), 'Kapitel 1 behält seinen eigenen Notenknopf');
  const eigene = errors.filter(e => !/Not implemented/.test(e)); t(!eigene.length, 'Keine Fehler im Browser' + (eigene[0] ? ': ' + eigene[0].slice(0, 200) : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

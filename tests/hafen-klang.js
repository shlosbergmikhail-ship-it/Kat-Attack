// Aufruf: node tests/hafen-klang.js (jsdom). Klänge im Mäusehafen: richtiger Klang zur richtigen Zeit, Knopf an/aus, Dateien da.
const path = require('path'), fs = require('fs'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const errors = [];
  t(['ziehen', 'platsch', 'falsch', 'pfeife', 'akkordeon', 'boot', 'wellen'].every(n => fs.statSync(path.join(root, 'audio/hafen', n + '.mp3')).size > 3000), 'Alle sieben Klänge liegen im Spiel');
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, P = CA.progress(); P.seen = P.seen || {}; CA.KAPITEL.forEach(k => { P.seen['regeln-' + k.id] = 1; ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[k.id + '-' + x] = 1); }); P.seen['regeln-k3-baron'] = 1;
  const H = w.HafenKlang; let log = [], wellen = false; const hol = () => { const l = log.join(' '); log = []; return l; };
  H.spiel = n => { if (!w.K1Klang.an()) return false; if (n === 'wellen') wellen = true; log.push(n); return true; }; H.laeuft = n => n === 'wellen' && wellen; H.leiser = n => { if (n === 'wellen') { wellen = false; log.push('wellen-aus'); } };
  const echt = CA.KAPITEL[1].stationen, nr = id => echt.findIndex(s => s.id === id), zu = () => doc.querySelectorAll('.overlay').forEach(o => o.remove());
  let ctx; const TYPES = CA.TYPES, typen = {}; for (const k in TYPES) { typen[k] = TYPES[k]; TYPES[k] = (c, st) => { ctx = c; return typen[k](c, st); }; }
  const auf = async id => { zu(); ctx = null; CA.openStation(1, nr(id)); for (let i = 0; i < 12 && !ctx; i++) { await sleep(120); const b = doc.querySelector('.overlay .btn.primary'); if (b) b.click(); } await sleep(150); };

  await auf('k2-schlagen'); t(!!ctx, 'Station offen'); hol();
  t(doc.querySelectorAll('.actions [data-k1ton="hafen"]').length === 1, 'Der Notenknopf ist einmal da');
  const S = CA.sqi || (n => (n.charCodeAt(0) - 97) + 8 * (n[1] - 1)), B = ctx.board, P0 = (p, sq, id) => ({ id, p, sq: S(sq) });
  B.set({ pieces: [P0('R', 'a1', 901), P0('p', 'a7', 902)] }); await sleep(40); hol();
  B.set({ pieces: [P0('R', 'a5', 901), P0('p', 'a7', 902)] }); await sleep(40); t(hol() === 'ziehen', 'Ein Zug: Klopfen auf dem Steg');
  B.set({ pieces: [P0('R', 'a7', 901)] }); await sleep(900); t(/^(ziehen platsch|platsch ziehen)$/.test(hol()), 'Schlagen: Zug und Platsch');
  B.set({ pieces: [P0('R', 'h1', 901), P0('N', 'b1', 903)] }); B.set({ pieces: [P0('R', 'a1', 901), P0('N', 'c3', 903)] }); await sleep(40); t(!/ziehen ziehen/.test(hol()), 'Neue Aufstellung klingt nicht wie ein Zug');
  hol(); ctx.say('So zieht der Turm nicht.', 'bad'); t(hol() === 'falsch', 'Falscher Zug: Fisch macht Blub'); ctx.say('Zack!', 'good'); t(hol() === '', 'Lob bleibt still');
  ctx.counter('Runde 1/3'); hol(); ctx.counter('Runde 2/3'); t(hol() === 'pfeife', 'Runde geschafft: Bootsmannspfeife');
  ctx.say('Leider nicht.', 'bad'); hol(); ctx.counter('Runde 3/3'); t(hol() === '', 'Nach einer falschen Antwort pfeift niemand');
  ctx.counter('Beispiel'); ctx.say('Vorsicht!', 'bad'); ctx.counter('Runde 1/3'); t(hol() === '', 'Im Beispiel bleibt alles still');
  const k = doc.querySelector('[data-k1ton="hafen"]'); k.click(); ctx.say('x', 'bad'); t(hol() === '', 'Ausgeschaltet: alles still'); doc.querySelector('[data-k1ton="hafen"]').click();

  await auf('k2-boss'); hol(); ctx.finish(3, 'x'); await sleep(200); t(/akkordeon/.test(hol()), 'Prüfung geschafft: Akkordeon'); zu();
  await auf('k2-schlagen-laeufer'); hol(); ctx.finish(2, 'x'); await sleep(2500); t(/^pfeife/.test(hol()), 'Station geschafft: Bootsmannspfeife'); zu();

  const kd = doc.createElement('div'); doc.querySelector('#app').appendChild(kd); H.karte(kd); await sleep(700); t(kd.querySelectorAll('[data-k1ton="hafen"]').length === 1 && hol() === 'wellen', 'Karte: Wellen laufen, Notenknopf ist da');
  const o = doc.createElement('div'); o.className = 'overlay'; doc.body.appendChild(o); await sleep(400); t(hol() === 'wellen-aus', 'Karte im Vordergrund: Wellen sind still'); o.remove(); await sleep(400); t(hol() === 'wellen', 'danach laufen sie weiter');
  kd.remove(); await sleep(700); t(hol() === 'wellen-aus', 'Karte verlassen: keine Wellen beim Spielen');
  zu(); CA.openStation(0, 0); await sleep(200); t(doc.querySelectorAll('[data-k1ton=""]').length === 1 && !doc.querySelector('[data-k1ton="hafen"]'), 'Kapitel 1 behält seinen eigenen Notenknopf');
  const eigene = errors.filter(e => !/Not implemented/.test(e)); t(!eigene.length, 'Keine Fehler im Browser' + (eigene[0] ? ': ' + eigene[0].slice(0, 200) : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

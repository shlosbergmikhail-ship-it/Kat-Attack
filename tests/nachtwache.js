// Nachtwache im Leuchtturm (Johannes 25.12.2026): Regeln, Aufgaben und ein ganzes Spiel
const path = require('path'), { JSDOM } = require('jsdom'), root = path.join(__dirname, '..'), N = require(path.join(root, 'js/nachtwache.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ok = 0, fehl = 0; const t = (b, n) => { console.log((b ? 'OK   ' : 'FEHL ') + n); b ? ok++ : fehl++; };
(async () => {
  t(N.licht('r', 0).length === 14 && N.licht('b', 27).length === 13 && N.licht('n', 0).sort().join() === '10,17' && N.licht('q', 27).length === 27, 'Licht fällt genau auf die Felder, auf die die Figur ziehen kann');
  t(N.licht('r', 0, new Set([3])).filter(q => q < 8).join() === '1,2,3' && N.licht('r', 0, new Set(), new Set([3])).filter(q => q < 8).join() === '1,2', 'Hinter Dieb und Kiste bleibt es dunkel');
  let schlecht = 0, schatten = 0;
  for (let r = 0; r < 6; r++) for (let i = 0; i < 300; i++) { const A = N.baue(r); if (!A || !A.loesungen.length || A.loesungen.length > N.RUNDEN[r].max || A.diebe.size !== N.RUNDEN[r].d || A.loesungen.some(l => N.gesehen(A, l).size !== A.diebe.size)) schlecht++; else if (r === 4 && N.loesungen({ ...A, kisten: new Set() }).length > 1) schatten++; }
  t(!schlecht, '1800 Aufgaben: alle lösbar, nie zu viele richtige Stellungen'); t(schatten === 300, 'Runde 5: Ohne Kisten gäbe es ein zweites Feld, der Schatten zählt also wirklich');
  t([0, 1, 2, 5, 6].map(N.sterne).join() === '3,3,2,2,1', 'Sterne nach Fehlversuchen und Tipps');
  const errors = [], dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; const m = new Map([['catattack-rohbau-v1', JSON.stringify({ stars: { 'k1-zaehlen': 2 }, seen: { 'k2-start': 1, 'k1-ende': 1, 'prolog-start': 1, 'k1-start': 1 }, stufenK2: 1, bauerK1: 1 })]]); Object.defineProperty(w, 'localStorage', { value: { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } } }); } });
  await new Promise(r => dom.window.addEventListener('load', r)); await sleep(500);
  const w = dom.window, doc = w.document, CA = w.CatAttack, $ = s => doc.querySelector(s), sag = () => $('.say').textContent;
  t(CA.starsOf('k1-zaehlen') === 2, 'Wer „Worauf passt die Figur auf?“ geschafft hat, behält die Sterne');
  t(['k1-zaehlen', 'k2-nachtwache'].every(id => CA.PARKPLATZ.stationen.some(s => s.id === id) && !CA.KAPITEL.some(k => k.stationen.some(s => s.id === id))), 'Nachtwache (Mike 25.12.: erst später) und das alte Spiel liegen im Parkplatz und sind nicht gelöscht');
  { const o = CA.findStation('k1-zaehlen'); CA.openStation(o.ci, o.i); await sleep(250); const l = $('.overlay button'); if (l) l.click(); await sleep(150); t(!!$('.tray [data-a="fertig"]'), 'Das alte Spiel läuft dort weiter'); }
  // Aufgaben mitlesen und durchspielen
  let A = null; const o = CA.findStation('k2-nachtwache'); CA.openStation(o.ci, o.i); await sleep(250); const los = $('.overlay button'); if (los) los.click(); await sleep(150);
  const board = $('#board'); const r0 = () => ({ left: 0, top: 0, width: 800, height: 800, right: 800, bottom: 800 }); board.getBoundingClientRect = r0; $('.sq-layer').getBoundingClientRect = r0;
  const tap = q => ['pointerdown', 'pointerup'].forEach(y => { const e = new w.MouseEvent(y, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); board.dispatchEvent(e); });
  const idx = s => (s.charCodeAt(0) - 97) + 8 * (s[1] - 1), lies = nr => { const a = { f: N.RUNDEN[nr].f, diebe: new Set([...doc.querySelectorAll('.nw-dieb')].map(e => idx(e.closest('.sq').dataset.sq))), kisten: new Set([...doc.querySelectorAll('.item')].map(e => idx(e.dataset.sq))) }; a.loesungen = N.loesungen(a); return a; };
  t($('#app').dataset.kulisse === 'nacht' && !$('.hafenbecken') && doc.querySelectorAll('.nw-dieb').length === 2, 'Nacht im Hafen, zwei Diebe in Runde 1'); t($('.nw-licht').disabled, 'Licht geht erst an, wenn die Figur steht');
  A = lies(0); const falsch = Array.from({ length: 64 }, (_, q) => q).find(q => !A.diebe.has(q) && N.gesehen(A, [q]).size === 1); tap([...A.diebe][0]); t(/schleicht ein Dieb/.test(sag()), 'Auf einen Dieb kann man sich nicht stellen');
  tap(falsch); $('.nw-licht').click(); await sleep(900); t(/Ein Dieb steht noch im Dunkeln/.test(sag()) && doc.querySelectorAll('.nw-dieb.ertappt').length === 1 && doc.querySelectorAll('.nw-dieb.kichert').length === 1, 'Falsches Feld: einer ertappt, einer kichert'); await sleep(2400);
  for (let nr = 0; nr < 6; nr++) {
    A = lies(nr); if (nr === 1) { $('[data-a="tip"]').click(); t(doc.querySelectorAll('.m-wink').length > 0, 'Tipp zeigt passende Felder'); }
    const L = A.loesungen[0]; L.forEach(tap); if (nr === 5) t(doc.querySelectorAll('.nw-figur').length === 2 && !$('.nw-licht').disabled, 'Runde 6: Turm und Läufer stehen beide'); $('.nw-licht').click(); await sleep(900);
    if (!/Ertappt/.test(sag())) t(false, `Runde ${nr + 1}: ${sag()}`); await sleep(nr < 5 ? 2900 : 2600);
  }
  t(/Alle Diebe ertappt/.test(($('.overlay') || {}).textContent || '') && CA.starsOf('k2-nachtwache') === 2, 'Alle sechs Runden gespielt, ein Fehler und ein Tipp geben zwei Sterne');
  t(!errors.length, 'Keine Fehler ' + errors.slice(0, 3).join(' | ')); console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

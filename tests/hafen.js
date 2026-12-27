// Browsertest: Welt des Mäusehafens (Kapitel 2) und Treffsicherheit beim Tippen (Johannes 23.12.2026)
const path = require('path'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, n) => { console.log((b ? 'OK   ' : 'FEHL ') + n); b ? ok++ : fehl++; };
(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  await new Promise(r => dom.window.addEventListener('load', r)); await sleep(500);
  const w = dom.window, doc = w.document;
  const CA = w.CatAttack, P = CA.progress(); P.kaetzchen = { variante: 'rot', name: 'K' };
  const auf = async id => { doc.querySelectorAll('.overlay').forEach(x => x.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(200); const l = doc.querySelector('.overlay [data-k]'); if (l) l.click(); await sleep(100); };
  await auf('k1-turm3');
  const app = doc.querySelector('#app');
  t(app.dataset.welt === 'hafen' && !!doc.querySelector('.hafenbecken'), 'Kapitel 2: Hafenwelt mit Becken');
  await auf('k1-turm1');
  t(!app.dataset.welt && !doc.querySelector('.hafenbecken'), 'Kapitel 1 behält sein Holzbrett');
  // Treffer: Brett 374 breit mit 13 px Rand, Feldebene 348 breit. Jeder Punkt muss im sichtbaren Feld landen.
  const div = doc.createElement('div'); doc.body.appendChild(div); let hier = null;
  const b = w.Board(div, { canSelect: q => { hier = q; return false; } });
  b.set({ pieces: Array.from({ length: 64 }, (_, q) => ({ id: q, p: 'P', sq: q })) });
  div.getBoundingClientRect = () => ({ left: 0, top: 0, width: 374, height: 374 });
  div.querySelector('.sq-layer').getBoundingClientRect = () => ({ left: 13, top: 13, width: 348, height: 348 });
  let falsch = 0, n = 0;
  for (let x = 13.5; x < 361; x += 7) for (let y = 13.5; y < 361; y += 7) { hier = null;
    div.dispatchEvent(new w.MouseEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }));
    n++; if (hier !== (7 - Math.floor((y - 13) / 43.5)) * 8 + Math.floor((x - 13) / 43.5)) falsch++; }
  t(falsch === 0, `Jeder Tipp landet im sichtbaren Feld (${falsch} von ${n} falsch)`);
  // Schlagen: die schwarze Figur kommt ins Becken, eine neue Aufgabe leert es
  await auf('k1-turm3');
  const becken = () => doc.querySelectorAll('.hb-figur').length, halter = doc.createElement('div'); halter.innerHTML = '<div class="board-wrap"></div>';
  const W = w.HAFEN(halter), c = w.Board(doc.createElement('div'), W), B = () => halter.querySelectorAll('.hb-figur').length;
  c.set({ pieces: [{ id: 1, p: 'R', sq: 0 }, { id: 2, p: 'p', sq: 8 }, { id: 3, p: 'p', sq: 9 }] });
  c.set({ pieces: [{ id: 1, p: 'R', sq: 8 }, { id: 3, p: 'p', sq: 9 }] }); const eins = B();
  c.set({ pieces: [{ id: 1, p: 'R', sq: 8 }, { id: 3, p: 'p', sq: 17 }] }); const zug = B();
  c.set({ pieces: [{ id: 5, p: 'R', sq: 0 }, { id: 6, p: 'p', sq: 8 }, { id: 7, p: 'p', sq: 9 }] });
  t(eins === 1 && zug === 1 && B() === 0 && becken() === 0, 'Geschlagene Figur schwimmt im Becken, neue Aufgabe leert es');
  // Johannes 26.12.: Rettungsring um jede Figur, nur Seepferdchen schwimmen ohne
  W.geschlagen('q', { left: 0, top: 0, width: 50, height: 50 }); const R = halter.querySelector('.hb-figur'); t([...R.children].map(e => e.className).join('|') === 'hb-ring hinten|hb-koerper|hb-ring vorn' && /url/.test(R.querySelector('.hb-koerper').style.backgroundImage), 'Rettungsring: hintere Hälfte, Figur, vordere Hälfte');
  { const bb = doc.createElement('div'); bb.className = 'board seepferd'; doc.body.appendChild(bb); W.geschlagen('n', { left: 0, top: 0, width: 50, height: 50 }); t(!halter.querySelectorAll('.hb-figur')[1].querySelector('.hb-ring'), 'Seepferdchen brauchen keinen Ring'); bb.remove(); }
  // Karte: 9 Steine, alle Pflichtaufgaben erreichbar, Stufen nacheinander
  const K2 = CA.KAPITEL.find(c => c.id === 'k2'), ci = CA.KAPITEL.indexOf(K2), pflicht = K2.stationen.filter(s => !s.bonus);
  doc.querySelectorAll('.overlay').forEach(x => x.remove()); P.stars = {}; CA.KAPITEL[0].stationen.forEach(s => { P.stars[s.id] = 3; });
  CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen = P.seen || {}; P.seen[ch.id + '-' + x] = 1; }));
  CA.maeusehafen.start(); await sleep(100);
  const T = CA.maeusehafen.LAENDER[0].teile, alle = T.flatMap(x => x.stufen);
  t(doc.querySelectorAll('.kd-stein').length === 9 && JSON.stringify(alle) === JSON.stringify(pflicht.map(s => s.id)), `Hafenkarte: 9 Steine enthalten alle ${pflicht.length} Pflichtaufgaben in der richtigen Reihenfolge`);
  const reihe = []; for (let n = 0; n < 60; n++) { const j = doc.querySelector('.kd-stein.jetzt'); if (!j) break; reihe.push(j.dataset.kd); P.stars[j.dataset.kd] = 1; CA.maeusehafen.start(); await sleep(5); }
  t(JSON.stringify(reihe) === JSON.stringify(alle), 'Der leuchtende Stein führt durch alle Stufen bis zur Prüfung (' + reihe.length + ')');
  doc.querySelectorAll('.kd-stein')[1].click(); await sleep(50);
  t([...doc.querySelectorAll('[data-stufe]')].map(x => x.textContent.match(/Stufe \d/)[0]).join() === 'Stufe 1,Stufe 2,Stufe 3,Stufe 4', 'Fertiges Boot: Auswahl der vier Runden');
  doc.querySelectorAll('[data-stufe]')[3].click(); await sleep(150);
  t(/^Stufe 4 von 4$/.test(doc.querySelector('.counter').getAttribute('aria-label')) && /Der Turm schlägt$/.test(doc.querySelector('.topbar .title').textContent) && doc.querySelectorAll('#board [data-p=p]').length === 3 && !doc.querySelector('.kd-wahl'), 'Runde 4 im Boot „Der Turm schlägt“ ist das leichteste Fleißige');
  // Schild von Johannes (24.12., seit 27.12. Stufen 2 bis 5) der fleißigen Stationen, erst die Figur wählen
  CA.maeusehafen.start(); await sleep(50);
  const schild = () => [...doc.querySelectorAll('.kd-abs')].find(x => /Matrosen/.test(x.getAttribute('aria-label')));
  schild().click(); await sleep(50);
  t(doc.querySelectorAll('[data-figur]').length === 5, 'Schild „Flosses fleißige Matrosen“: Auswahl der fünf Figuren');
  doc.querySelector('[data-figur="0"]').click(); await sleep(150);
  t(/fleißige Turm$/.test(doc.querySelector('.topbar .title').textContent) && /^Stufe 2/.test(doc.querySelector('.say').textContent), 'Figur gewählt: ihre nächste offene Stufe öffnet sich');
  ['k1-turm3-2', 'k1-turm3-3', 'k1-turm3-4', 'k1-turm3-5'].forEach(id => { P.stars[id] = 2; }); CA.maeusehafen.start(); await sleep(50);
  t(/4 von 20/.test(schild().textContent), 'Schild zählt die geschafften Stufen'); schild().click(); await sleep(50);
  doc.querySelector('[data-figur="0"]').click(); await sleep(50);
  t([...doc.querySelectorAll('[data-stufe]')].map(x => x.textContent.match(/Stufe \d/)[0]).join() === 'Stufe 2,Stufe 3,Stufe 4,Stufe 5', 'Fertige Figur: Auswahl der Stufen 2 bis 5');
  doc.querySelectorAll('.overlay').forEach(x => x.remove());
  { const fs = require('fs'), B = Object.values(w.STORY.k2).flat().map(x => x.bild); t(B.length === 11 && B.every(b => fs.existsSync(path.join(root, 'bilder', b + '.webp'))), 'Alle 11 Szenen von Kapitel 2 haben ein Bild'); }
  // Mike 27.12.: Auch der erste Schlag ab Runde 2 ist ein Zug (kein Neuaufbau), und bis die letzte Figur versorgt ist, wartet die nächste Runde
  { P.stars['k2-was-schlagen'] = 1; await auf('k2-was-schlagen'); const los = doc.querySelector('[data-los]'); if (los) los.click(); await sleep(60);
    const bd = doc.querySelector('#board'), R = () => ({ left: 0, top: 0, width: 400, height: 400 }), wo = () => [...doc.querySelectorAll('#board .piece.pw')].map(e => e.dataset.sq).join(); bd.getBoundingClientRect = R; bd.querySelectorAll('*').forEach(e => { if (/layer/.test(e.className)) e.getBoundingClientRect = R; });
    const tippe = q => { const o = { bubbles: true, clientX: (q.charCodeAt(0) - 97) * 50 + 25, clientY: (8 - q[1]) * 50 + 25, button: 0 }; ['pointerdown', 'pointerup'].forEach(n => bd.dispatchEvent(new w.MouseEvent(n, o))); };
    const warte = async f => { for (let k = 0; k < 60 && !f(); k++) await sleep(50); };
    tippe('e2'); tippe('e6'); const eins = becken(); await warte(() => wo() === 'c1'); const zwei = becken(); tippe('c1'); tippe('g5'); const drei = becken();
    t(eins === 1 && zwei === 0 && drei === 1, `„Was heißt Schlagen?“: in jeder Runde landet die geschlagene Figur im Becken (${eins}, ${zwei}, ${drei})`);
    const H = w.HAFEN(halter), an = w.Element.prototype.animate; w.Element.prototype.animate = () => ({}); w.Element.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, right: 9, width: 9, height: 9 }); const mm = w.matchMedia; w.matchMedia = () => ({ matches: false });
    const ruht = H.nochUnterwegs(); H.geschlagen('p', { left: 0, top: 0, width: 9, height: 9 }); t(!ruht && H.nochUnterwegs(), 'Solange die geschlagene Figur fliegt, wartet das Spiel'); await sleep(1900); t(!H.nochUnterwegs(), 'danach geht es weiter');
    if (an) w.Element.prototype.animate = an; else delete w.Element.prototype.animate; w.matchMedia = mm; doc.querySelectorAll('.hb-flug').forEach(e => e.remove()); }
  // Drei Sterne: Flosse erscheint an der Ergebniskarte, bei weniger Sternen nicht
  { const o = doc.createElement('div'); o.className = 'overlay'; o.innerHTML = '<div class="card"></div>'; doc.body.appendChild(o); W.fertig(2); await sleep(20); const zwei = o.querySelector('.hb-flosse'); W.fertig(3); await sleep(20);
    t(!zwei && !!o.querySelector('.hb-flosse'), 'Flosse mit Seifenblasen nur bei drei Sternen'); o.remove(); }
  t(errors.length === 0, 'Keine Fehler ' + errors.slice(0, 3).join(' | '));
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

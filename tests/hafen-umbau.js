// Mäusehafen, Umbau vom 25.12.2026 (Johannes und Mike): neuer erster Stein, drei Reihen, Anlegestelle, Sterne, Seepferdchen-Duell
const path = require('path'), { JSDOM } = require('jsdom'), root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ok = 0, fehl = 0; const t = (b, n) => { console.log((b ? 'OK   ' : 'FEHL ') + n); b ? ok++ : fehl++; };
const lade = async stand => {
  const errors = [], m = new Map(stand ? [['catattack-rohbau-v1', JSON.stringify(stand)]] : []);
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; Object.defineProperty(w, 'localStorage', { value: { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } } }); } });
  await new Promise(r => dom.window.addEventListener('load', r)); await sleep(400); return { w: dom.window, errors };
};
(async () => {
  const seen = { 'prolog-start': 1, 'k1-start': 1, 'k1-ende': 1, 'k1-vorPruefung': 1, 'k2-start': 1, 'k2-vorPruefung': 1 }, basis = { seen, stufenK2: 1, bauerK1: 1 };
  { // Sterne von früher
    const { w } = await lade({ ...basis, stars: { 'k2-schlagen': 2, 'k2-aepfel': 3 }, ausgegeben: 1 }), CA = w.CatAttack;
    t(CA.starsOf('k2-was-schlagen') === 2 && CA.starsOf('k2-aepfel') === 3 && CA.progress().ausgegeben === 3, 'Wer „Der Turm schlägt“ schon hat, muss nicht zurück zum neuen ersten Stein (ohne geschenktes Gold); die Pferdeäpfel-Sterne bleiben'); w.close(); }
  const { w, errors } = await lade({ ...basis, schlagenK2: 1, stars: {} }), doc = w.document, CA = w.CatAttack, $ = s => doc.querySelector(s), K1 = CA.KAPITEL[0], K2 = CA.KAPITEL[1], P = CA.progress();
  K1.stationen.forEach(s => { P.stars[s.id] = 3; }); const pflicht = K2.stationen.filter(s => !s.bonus), st = id => K2.stationen.findIndex(s => s.id === id), frei = id => CA.intern.unlocked(K2, st(id));
  const nr = id => CA.intern.stationsNummer(K2, st(id));
  t(nr('k2-was-schlagen') === 1 && nr('k2-schlagen-3') === 2 && nr('k1-turm3') === 2 && nr('k2-zaehlen-kurz-3') === 8 && nr('k2-boss') === '', 'Nummern wie auf der Karte: 1 bis 8, das Fleißige gehört zum Boot der Figur (Mike 27.12.), die Prüfung ohne Nummer');
  CA.maeusehafen.start(); await sleep(100);
  const L = CA.maeusehafen.LAENDER[0]; t(L.teile.length === 9 && new Set(L.teile.map(x => x.pfosten[1])).size === 3 && L.weg[L.weg.length - 1][1] === L.aus, 'Karte: 9 Steine in drei Reihen, der Steg endet auf Höhe der Brücke');
  { // Hochkant (Johannes 27.12.): eigene Anordnung ohne seitliches Wischen, beim Drehen wieder die breite
    const maess = (b, h) => { Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => b }); w.innerWidth = b; w.innerHeight = h; CA.maeusehafen.start(); return { form: $('.kd-welt').dataset.format || 'quer', reihen: new Set(L.teile.map(x => x.pfosten[1])).size, bild: $('.kd-boden image').getAttribute('href'), rahmen: parseFloat($('.kd-rahmen').style.width), alle: doc.querySelectorAll('.kd-stein.boot').length }; };
    const h = maess(390, 844), p = maess(820, 1180), q = maess(1180, 820); delete w.HTMLElement.prototype.clientWidth;
    t(/^lang/.test(h.form) && h.reihen === 3 && /hafen-hoch/.test(h.bild) && h.rahmen <= 390.5 && h.alle === 9 && /^lang/.test(p.form) && p.rahmen <= 820.5, 'Handy und Tablet hochkant: drei Reihen, alles passt in die Breite');
    t(/^breit/.test(q.form) && q.reihen === 2 && /hafen-breit/.test(q.bild) && q.alle === 9 && q.rahmen > 1179 && q.rahmen <= 1180.5 && L.weg[L.weg.length - 1][1] === L.aus, 'Laptop und Tablet quer (Mike 27.12.): zwei Stege, die Karte füllt die ganze Breite');
    { const x = [[1257, 543], [1366, 650], [1500, 950], [844, 390]].map(([b, hh]) => maess(b, hh)); delete w.HTMLElement.prototype.clientWidth; t(x.every((y, i) => /^breit/.test(y.form) && Math.abs(y.rahmen - [1257, 1366, 1500, 844][i]) < 1), 'Breite Karte ohne leere Ränder auf vier Bildschirmgrößen'); } CA.maeusehafen.start(); await sleep(50); }
  t(!/Brücke/.test($('.kd-bruecke').textContent) && /Brücke/.test($('.kd-bruecke').getAttribute('aria-label')), 'Auf der Brücke steht kein Wort mehr (Vorlesehilfe bleibt)');
  t(doc.querySelectorAll('.kd-stufen i svg').length > 20, 'Stufen als kleine Pfoten');
  // Mike 27.12.: Die leichteste fleißige Stufe steckt im Boot, danach warten Stufe 2 bis 5 dieser Figur gleich auf dem Schiff
  t(!frei('k1-turm3-2') && !frei('k2-aepfel'), 'Am Anfang sind Schiff und Duell noch zu');
  for (const s of pflicht) { if (s.id === 'k1-turm3') break; P.stars[s.id] = 1; } t(!frei('k1-turm3-2') && !frei('k2-schlagen-laeufer') && frei('k1-turm3'), 'Turm: erst die fleißige Runde im Boot');
  P.stars['k1-turm3'] = 1; CA.maeusehafen.start(); t(frei('k1-turm3-2') && frei('k2-schlagen-laeufer') && !frei('k1-laeufer3-2') && /auf meinem Schiff/.test($('.kd-mira').textContent), 'Danach sind das Schiff für den Turm und der Läufer offen, und Flosse zeigt auf sein Schiff');
  P.stars['k1-turm3-2'] = 1; CA.maeusehafen.start(); t(!/meinem Schiff/.test($('.kd-mira').textContent), 'Wer schon an Bord war, hört den Hinweis nicht mehr'); delete P.stars['k1-turm3-2'];
  for (const s of pflicht) { if (s.id === 'k2-springer-fleiss') break; P.stars[s.id] = 1; } t(!frei('k2-aepfel'), 'Vor dem Springer ist das Duell noch zu');
  P.stars['k1-turm3-4'] = 1; t(frei('k1-turm3-3'), 'Wer schon Matrosen-Sterne hat, behält den Zugang'); delete P.stars['k1-turm3-4'];
  P.stars['k2-springer-fleiss'] = 1; t(frei('k1-turm3-3') && frei('k1-laeufer3-3') && frei('k2-springer-fleiss-3') && !frei('k1-bauer2-2') && frei('k2-aepfel'), 'Nach dem Springer: Turm, Läufer, Dame und Springer warten, der Bauer erst nach seinem Stein');
  t([0, 1, 2, 3, 4].map(CA.sterneNachFehlern).join() === '3,3,2,2,1', 'Der erste Fehler kostet keinen Stern');
  const oeffne = async (id, n = 1) => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(200); for (let i = 0; i < n; i++) { const b = $('.overlay button'); if (b) b.click(); await sleep(200); } const r0 = () => ({ left: 0, top: 0, width: 800, height: 800, right: 800, bottom: 800 }); $('#board').getBoundingClientRect = r0; $('.sq-layer').getBoundingClientRect = r0; };
  const tap = q => ['pointerdown', 'pointerup'].forEach(y => { const e = new w.MouseEvent(y, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); $('#board').dispatchEvent(e); }), idx = s => (s.charCodeAt(0) - 97) + 8 * (s[1] - 1);
  // Worauf passt die Figur auf? Nachbessern statt „0 von 1 richtig“
  await oeffne('k2-zaehlen-kurz'); const f = $('#board .piece[data-p]'), Z = w.eval('soloMoves')(f.dataset.p.toLowerCase(), idx(f.dataset.sq), new w.Set(), new w.Set());
  Z.slice(1).forEach(tap); $('[data-a="fertig"]').click(); await sleep(50); t(/^Fast geschafft! Ein Feld fehlt noch/.test($('.say').textContent) && doc.querySelectorAll('.sq.m-fehlt').length === 1, 'Ein vergessenes Feld wird gelb markiert und freundlich erklärt');
  tap(Z[0]); $('[data-a="fertig"]').click(); await sleep(50); t(/^Richtig/.test($('.say').textContent), 'Das Kind bessert auf demselben Brett nach');
  // Prüfung
  await oeffne('k2-boss'); t(($('.hearts').textContent.match(/○/g) || []).length === 6 && $('.topbar .title').textContent === 'Kann ich das?', 'Prüfung: sechs Zeichen oben rechts, keine Nummer');
  // Duell
  await oeffne('k2-aepfel', 0); t(/Pferdeäpfel unter Wasser\?/.test($('.overlay').textContent) && /Die heißen hier Seeäpfel, mein Junge\. Und die pieksen!/.test($('.overlay').textContent), 'Duell beginnt mit Krümel und Flosse');
  $('.overlay button').click(); await sleep(200); $('.overlay button').click(); await sleep(200); const r0 = () => ({ left: 0, top: 0, width: 800, height: 800, right: 800, bottom: 800 }); $('#board').getBoundingClientRect = r0; $('.sq-layer').getBoundingClientRect = r0;
  t($('#board').classList.contains('seepferd') && doc.querySelectorAll('#board [data-p="N"]').length === 2, 'Zwei Seepferdchen je Seite'); [...doc.querySelectorAll('.actions .btn')].find(b => /Tipp/.test(b.textContent)).click(); t(!!$('.arrow.a-good'), 'Tipp-Knopf zeigt einen Sprung');
  tap(idx('b1')); tap(idx('c3')); await sleep(100); t(doc.querySelectorAll('.item.it-seeigel').length === 1, 'Auf dem verlassenen Feld liegt ein Seeigel');
  t(!!$('.item.it-seeigel.kind img[src*="seeigel-orange"]'), 'Der Seeigel vom Kind ist orange'); for (let i = 0; i < 40 && doc.querySelectorAll('.item.it-seeigel').length < 2; i++) await sleep(100); t(doc.querySelectorAll('.item.it-seeigel:not(.kind) img[src*="seeigel.webp"]').length === 1, 'Der Seeigel vom Computer ist lila');
  t(!errors.length, 'Keine Fehler ' + errors.slice(0, 3).join(' | ')); console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

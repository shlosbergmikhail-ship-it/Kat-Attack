// Browsertest: Welt des Königshofs (Kapitel 4): Mit jeder geschafften Pflichtstation weiß eine Wache mehr Bescheid
const path = require('path'), fs = require('fs'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, n) => { console.log((b ? 'OK   ' : 'FEHL ') + n); b ? ok++ : fehl++; };
(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  await new Promise(r => dom.window.addEventListener('load', r)); await sleep(500);
  const w = dom.window, doc = w.document, CA = w.CatAttack, P = CA.progress(), K = CA.KAPITEL.find(c => c.id === 'k4'), PF = K.stationen.filter(s => !s.bonus); P.kaetzchen = { variante: 'rot', name: 'K' }; P.seen = { 'k4-start': 1, 'k4-vorPruefung': 1 }; P.stars = {};
  const auf = async id => { doc.querySelectorAll('.overlay').forEach(x => x.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(150); };
  for (const s of K.stationen) { await auf(s.id); if (doc.querySelector('#app').dataset.welt !== 'hof' || doc.querySelectorAll('.ho-garde .ho-wache').length !== PF.length || !doc.querySelector('.board')) t(false, 'Station ohne Hof: ' + s.id); }
  t(doc.querySelectorAll('.ho-garde .stramm').length === 0, 'Alle Stationen im Königshof; am Anfang sind alle Wachen ratlos');
  P.stars['k4-ziel'] = 2; P.stars['k4-geben1'] = 3; await auf('k4-koenig');
  t(doc.querySelectorAll('.ho-garde .stramm').length === 1, 'Eine Pflichtstation geschafft: eine Wache steht stramm (Extras zählen nicht)');
  const karte = () => { const o = doc.createElement('div'); o.className = 'overlay'; o.innerHTML = '<div class="card"><div class="row"></div></div>'; doc.body.appendChild(o); return o; };
  const app = doc.createElement('div'); app.innerHTML = '<div class="board-wrap"></div>'; const W = w.HOF(app, K.stationen[1]);
  let o = karte(); W.fertig(0); await sleep(20); t(!o.querySelector('.ar-stand'), 'Nicht geschafft: keine Zeile über die Wachen'); o.remove();
  P.stars['k4-koenig'] = 1; o = karte(); W.fertig(1); await sleep(20); t(/Eine Wache mehr/.test(o.textContent) && !o.querySelector('.hb-flosse'), 'Geschafft: eine Wache mehr, ohne Königin'); o.remove();
  PF.forEach(s => { P.stars[s.id] = 3; }); o = karte(); W.fertig(3); await sleep(20); t(/Alle Wachen/.test(o.textContent) && !!o.querySelector('.hb-flosse'), 'Alles geschafft: alle Wachen, Königin bei drei Sternen'); o.remove();
  W.gut(); t(app.querySelector('.ho-garde').classList.contains('gruss'), 'Richtiger Zug: Die Wachen salutieren');
  const B = Object.values(w.STORY.k4).flat().map(x => x.bild); t(B.length === 11 && B.every(b => fs.existsSync(path.join(root, 'bilder', b + '.webp'))), 'Alle 11 Szenen von Kapitel 4 haben ein Bild');
  P.stars = {}; CA.KAPITEL.slice(0, CA.schlosskarte.ci).forEach(c => c.stationen.forEach(s => { P.stars[s.id] = 3; })); doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.schlosskarte.start(); await sleep(50);
  t(doc.querySelectorAll('.kd-stein:not(.vorfuehrung)').length === 11 && doc.querySelectorAll('.kd-stein.vorfuehrung').length === 1 && doc.querySelectorAll('.kd-abs').length === 3 && doc.querySelectorAll('.ho-karte .ho-wache').length === 11, 'Schlosskarte: ein ▶-Stein, 11 Steine, 3 Bonuskarten, 11 Wachen');
  t(doc.querySelector('.kd-stein.jetzt').dataset.kd === 'demo:k4-ziel' && /Willkommen an meinem Hof/.test(doc.querySelector('#kd-mira').textContent), 'Zuerst leuchtet die Vorführung, die Königin begrüßt'); P.seen = P.seen || {}; P.seen['demo-angreifen'] = 1; CA.schlosskarte.start(); await sleep(5);
  const weg = []; for (let n = 0; n < 20; n++) { const j = doc.querySelector('.kd-stein.jetzt'); if (!j) break; weg.push(j.dataset.kd); P.stars[j.dataset.kd] = 2; CA.schlosskarte.start(); await sleep(5); }
  t(JSON.stringify(weg) === JSON.stringify(PF.map(s => s.id)), 'Der leuchtende Stein führt der Reihe nach bis zur Prüfung');
  t(doc.querySelector('.kd-bruecke').classList.contains('auf') && doc.querySelectorAll('.ho-karte .stramm').length === 11, 'Nach der Prüfung: Tor offen, alle Wachen stramm');
  { const karteVon = id => doc.querySelector(`.kd-abs[data-kd="${id}"]`), wahl = async id => { karteVon(id).click(); await sleep(30); const o = [...doc.querySelectorAll('.overlay')].pop(), n = o ? [...o.querySelectorAll('[data-figur]')] : []; return { o, n }; };
    for (const [id, zwei, A, B2] of [['k4-geben1', 'k4-blitz1', 'Sicheres Schach', 'Blitz: Schach geben'], ['k4-raus2', 'k4-blitz2', 'Finde alle Wege', 'Blitz: Raus aus dem Schach']]) {
      delete P.stars[id]; delete P.stars[zwei]; doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.schlosskarte.start(); await sleep(20);
      const { o, n } = await wahl(id); t(n.length === 2 && n[0].textContent.includes(A) && n[1].textContent.includes(B2) && n.every(b => !b.disabled), 'Bonuskarte mit Auswahl: ' + A + ' oder ' + B2);
      o.querySelector('[data-zu]').click(); P.stars[zwei] = 2; CA.schlosskarte.start(); await sleep(20); t(/1 von 2 Übungen/.test(karteVon(id).textContent), 'Eine von zwei Übungen geschafft: steht auf der Karte');
      P.stars[id] = 3; CA.schlosskarte.start(); await sleep(20); t(karteVon(id).classList.contains('fertig'), 'Beide geschafft: Karte ist golden');
      const z = await wahl(id); z.n[1].click(); await sleep(150); t(doc.querySelector('.topbar .title').textContent.includes(B2), 'Die zweite Wahl öffnet ' + B2); } }
  doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.schlosskarte.start(); await sleep(30);
  t(doc.querySelectorAll('.kd-stein.sammel img[src*="hof-steine"]').length === 12 && !!doc.querySelector('.kd-katze .kd-krone img') && ['hof-steine', 'hof-hoch', 'karte-hofbonus'].every(b => fs.existsSync(path.join(root, 'bilder', b + '.webp'))), 'Zwölf gemalte Steine, hohe Karte und die Krone fürs Kätzchen sind da');
  { const $ = x => doc.querySelector(x); // Breit für Laptop und Tablet quer (Mike 27.12.): Arena und Hof füllen die Breite, beim Drehen kommt die Hochkant-Karte
    for (const [f, bild, n] of [['arenakarte', 'arena-breit', 6], ['schlosskarte', 'hof-breit', 12]]) {
      const mess = (b, h) => { Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => b }); w.innerWidth = b; w.innerHeight = h; CA[f].start(); const r = { form: $('.kd-welt').dataset.format, rahmen: parseFloat($('.kd-rahmen').style.width), steine: doc.querySelectorAll('.kd-stein').length, tor: parseFloat($('.kd-bruecke').style.left), html: $('.kd-boden').innerHTML, dehn: doc.querySelectorAll('.kd-boden svg').length }; delete w.HTMLElement.prototype.clientWidth; return r; };
      const quer = [[1257, 543], [1366, 650], [1180, 820], [844, 390]].map(([b, h]) => [mess(b, h), b]), hoch = mess(390, 844);
      t(quer.every(([r, b]) => /^breit/.test(r.form) && Math.abs(r.rahmen - b) < 1.5 && r.steine === n && r.tor < 120 && r.html.includes(bild)) && fs.existsSync(path.join(root, 'bilder', bild + '.webp')), `${bild}: volle Breite auf vier Bildschirmgrößen, ${n} Steine, das Tor links`);
      t(quer.every(([r]) => r.dehn === 6) && /^lang/.test(hoch.form) && !hoch.html.includes(bild), `${bild}: ist das Fenster höher, wird nur neben dem Tor gedehnt, hochkant bleibt die eigene Karte`);
    }
    w.innerWidth = 1024; w.innerHeight = 768; CA.schlosskarte.start(); await sleep(20);
  }
  // Schlosshof und Fanfare (28.12.): Sie spielt erst, wenn die Einleitung zu ist, und beim Antippen
  { doc.querySelectorAll('.overlay').forEach(x => x.remove()); const x = CA.findStation('k4-ziel'); CA.openStation(x.ci, x.i); const h = doc.createElement('div'); h.className = 'overlay'; doc.body.appendChild(h); await sleep(700);
    const f = doc.querySelector('.ar-rand > .ho-fanfare'), an = () => f.classList.contains('spielt'), zu = an(); doc.querySelectorAll('.overlay').forEach(e => e.remove()); await sleep(400); const los = an(); f.classList.remove('spielt'); f.click();
    t(!zu && los && an() && ['brett-hof', 'fanfare'].every(b => fs.existsSync(path.join(root, 'bilder', b + '.webp'))), 'Fanfare spielt nach der Einleitung und beim Antippen'); }
  // Trompetenstoß bei Schach (28.12.)
  { const probe = async (st, a, b) => { const x = doc.createElement('div'); x.innerHTML = '<div class="board-wrap"></div>'; doc.body.appendChild(x); const H = w.HOF(x, st), fig = o => Object.entries(o).map(([id, [p, sq]]) => ({ id, p, sq })); H.gezeichnet(fig(a)); H.gezeichnet(fig(b)); H.gezeichnet(fig(b)); await sleep(470); const r = x.querySelector('.ho-fanfare').classList.contains('spielt'); x.remove(); return r; };
    const A = { 1: ['K', 0], 2: ['R', 8], 3: ['k', 60] }, S1 = { ...A, 2: ['R', 12] };
    t(await probe({}, A, S1), 'Weiß gibt Schach: Trompetenstoß');
    t(!await probe({}, A, { ...A, 2: ['R', 10] }), 'Zug ohne Schach: still');
    t(!await probe({ typ: 'checkquiz' }, A, S1), '„Schach oder nicht?“: Die Trompete verrät nichts');
    t(!await probe({}, A, { 4: ['K', 0], 5: ['R', 12], 6: ['k', 60] }) && !await probe({}, S1, { ...S1, 3: ['k', 52] }), 'Neue Aufgabe oder Zug des schwarzen Königs: still'); }
  t(errors.length === 0, 'Keine Fehler ' + errors.slice(0, 3).join(' | '));
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

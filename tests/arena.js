// Browsertest: Welt der Katzenarena (Kapitel 3): Tribüne füllt sich mit jeder geschafften Station
const path = require('path'), fs = require('fs'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, n) => { console.log((b ? 'OK   ' : 'FEHL ') + n); b ? ok++ : fehl++; };
(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  await new Promise(r => dom.window.addEventListener('load', r)); await sleep(500);
  const w = dom.window, doc = w.document, CA = w.CatAttack, P = CA.progress(), K = CA.KAPITEL.find(c => c.id === 'k3'); P.kaetzchen = { variante: 'rot', name: 'K' }; P.seen = { 'k3-start': 1, 'k3-vorPruefung': 1 }; P.stars = {};
  const auf = async id => { doc.querySelectorAll('.overlay').forEach(x => x.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(150); }, zahl = s => doc.querySelectorAll(s + ' .ar-katze').length;
  await auf('k3-bauernschlacht');
  t(doc.querySelector('#app').dataset.welt === 'arena' && zahl('.ar-tribuene') === 1, 'Am Anfang sitzt eine einzige Katze auf der Tribüne');
  P.stars['k3-bauernschlacht'] = 2; P.stars['k3-damejagd'] = 3; await auf('k3-tuerme');
  t(zahl('.ar-tribuene') === 3, 'Zwei geschaffte Stationen: zwei Katzen mehr');
  const karte = () => { const o = doc.createElement('div'); o.className = 'overlay'; o.innerHTML = '<div class="card"><div class="row"></div></div>'; doc.body.appendChild(o); return o; };
  const app = doc.createElement('div'); app.innerHTML = '<div class="board-wrap"></div>'; const W = w.ARENA(app, { typ: 'minigame' });
  let o = karte(); W.fertig(0); await sleep(20); t(!o.querySelector('.ar-stand'), 'Nicht geschafft: keine Zeile über die Tribüne'); o.remove();
  P.stars['k3-tuerme'] = 1; o = karte(); W.fertig(1); await sleep(20); t(/neue Katze/.test(o.textContent) && !o.querySelector('.hb-flosse'), 'Geschafft: neue Katze, ohne Tatze'); o.remove();
  K.stationen.forEach(s => { P.stars[s.id] = 3; }); o = karte(); W.fertig(3); await sleep(20); t(/ist voll/.test(o.textContent) && !!o.querySelector('.hb-flosse'), 'Alles geschafft: volle Tribüne und Tatze bei drei Sternen'); o.remove();
  const T = app.querySelector('.ar-tribuene'); W.geschlagen('P'); const nein = T.classList.contains('jubel'); W.geschlagen('p'); t(!nein && T.classList.contains('jubel'), 'Jubel nur, wenn das Kind schlägt');
  const B = Object.values(w.STORY.k3).flat().map(x => x.bild); t(B.length === 11 && B.every(b => fs.existsSync(path.join(root, 'bilder', b + '.webp'))), 'Alle 11 Szenen von Kapitel 3 haben ein Bild');
  await auf('k2-koenig' in P.stars ? 'k2-koenig' : 'k1-turm1'); t(!doc.querySelector('#app').dataset.welt, 'Andere Kapitel bleiben, wie sie sind');
  // Regeltext: ganz nur beim ersten Mal
  P.seen = { 'k3-start': 1 }; P.stars = {}; await auf('k3-bauernschlacht'); const lang = doc.querySelector('.overlay').textContent; doc.querySelector('.overlay [data-k]').click(); await sleep(50);
  await auf('k3-damejagd'); const kurz = doc.querySelector('.overlay').textContent; doc.querySelector('.overlay [data-k="1"]').click(); await sleep(50);
  t(/verwandelt sich/.test(lang) && !/Regel der Katzenarena/.test(kurz) && /Alle Regeln/.test(kurz) && /Regel der Katzenarena/.test(doc.querySelector('.overlay').textContent), 'Regeln: erst ganz, dann ein Satz mit „Alle Regeln“');
  // Karte: sechs Steine, zwei Extra-Stationen, Weg bis zur Prüfung, Katzen auf der Bank
  doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.KAPITEL.slice(0, CA.arenakarte.ci).forEach(c => c.stationen.forEach(s => { P.stars[s.id] = 3; })); CA.arenakarte.start(); await sleep(50);
  t(doc.querySelectorAll('.kd-stein').length === 6 && doc.querySelectorAll('.kd-abs').length === 2 && doc.querySelectorAll('.ar-karte').length === 1, 'Arena-Karte: 6 Steine, 2 Extra-Stationen, eine Katze auf der Bank');
  t(['k3-damejagd', 'k3-tuerme', 'k3-bauernschlacht'].every((id, i) => (e => e && e.outerHTML.includes('arena-stein-' + [2, 3, 1][i]))(doc.querySelector(`.kd-stein[data-kd="${id}"]`))), 'Erst Dame und Türme, dann die Bauernschlacht, jede Bühne mit ihrem eigenen Bild');
  const weg = []; for (let n = 0; n < 12; n++) { const j = doc.querySelector('.kd-stein.jetzt'); if (!j) break; weg.push(j.dataset.kd); P.stars[j.dataset.kd] = 2; CA.arenakarte.start(); await sleep(5); }
  t(JSON.stringify(weg) === JSON.stringify(K.stationen.filter(s => !s.bonus).map(s => s.id)), 'Der leuchtende Stein führt der Reihe nach bis zur Prüfung');
  t(doc.querySelector('.kd-bruecke').classList.contains('auf') && doc.querySelectorAll('.ar-karte').length === 7, 'Nach der Prüfung ist das Tor offen, sieben Katzen sitzen auf der Bank');
  // Boxring und Ringglocke (28.12.)
  doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.openStation(CA.arenakarte.ci, K.stationen.findIndex(s => s.id === 'k3-damejagd')); await sleep(60);
  { const g = doc.querySelector('.ar-rand > .ar-glocke'), z = doc.querySelector('.counter'); const an = () => g.classList.contains('laeutet'); const vorher = an(); z.textContent = 'Runde 1/2'; await sleep(20); const start = an(); g.classList.remove('laeutet'); z.textContent = 'Runde 2/2'; await sleep(20); const zwei = an(); g.classList.remove('laeutet'); g.click();
    t(!vorher && start && zwei && an() && ['brett-arena', 'ring-glocke'].every(b => require('fs').existsSync(require('path').join(__dirname, '..', 'bilder', b + '.webp'))), 'Ringglocke läutet zu jeder Runde und beim Antippen, nicht schon in der Einleitung'); }
  t(errors.length === 0, 'Keine Fehler ' + errors.slice(0, 3).join(' | '));
  { // Hochkant (Johannes 27.12.): zwei Bühnen je Reihe, ohne seitliches Wischen, beim Drehen wieder die breite Arena
    const HP = w.HTMLElement.prototype, maess = (b, h) => { Object.defineProperty(HP, 'clientWidth', { configurable: true, get: () => b }); w.innerWidth = b; w.innerHeight = h; CA.arenakarte.start(); return [doc.querySelector('.kd-welt').dataset.format || 'quer', doc.querySelectorAll('.kd-boden image[href*="arena-hoch"]').length, parseFloat(doc.querySelector('.kd-rahmen').style.width), doc.querySelectorAll('.kd-stein').length]; };
    const h = maess(390, 844), p = maess(820, 1180), q = maess(1180, 820); delete HP.clientWidth;
    t(/^lang/.test(h[0]) && h[1] === 2 && h[2] <= 390.5 && h[3] === 6 && /^lang/.test(p[0]) && p[2] <= 820.5 && /^breit/.test(q[0]) && !q[1] && q[3] === 6, 'Hochkant passt die Arena in die Breite, quer kommt die breite Karte (Mike 27.12.)'); }
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

// Lehrkraft 24.12.: Das gewählte Kätzchen spielt in Begrüßung und Kapitel 1 mit, je Rasse mit eigener Pose und eigenem Ausruf.
const path = require('path'), fs = require('fs'); const { JSDOM } = require('jsdom'); const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, S = w.STORY, ids = w.KAETZCHEN.map(v => v.id), MIT = ids; // seit 28.12. haben alle sechs eigene Ausrufe
  t(w.KAETZCHEN.every(v => v.rasse && v.zug) && new Set(w.KAETZCHEN.map(v => v.rasse)).size === 6, 'Sechs Kätzchen, sechs Rassen: ' + w.KAETZCHEN.map(v => v.rasse).join(', '));
  t(w.KAETZCHEN.every(v => { doc.querySelector(`.kz-btn[data-v="${v.id}"]`).click(); const s = doc.querySelector('#kz-steckbrief').textContent; return [v.wesen, v.rasse, v.zug, v.satz, v.spruch].every(x => s.includes(x)); }), 'Kätzchenwahl zeigt den Steckbrief des gewählten Kätzchens');
  t(!/\b(er|sie|ihr|sein)\b/i.test(w.KAETZCHEN.map(v => v.satz + v.zug).join(' ')), 'Steckbriefe sind neutral (kein „er“ oder „sie“)');
  // Alte Spielstände behalten Figur und Geschlecht, das Kind kann beides im Schrank ändern
  for (const [v, g] of [['rot', 'm'], ['grau', 'm'], ['sw', 'w'], ['creme', 'w']]) t(CA.pruefeStand({ stars: {}, kaetzchen: { variante: v, name: 'Mo' } }).kaetzchen.geschlecht === g, `Alter Spielstand ${v}: ${g === 'm' ? 'Junge' : 'Mädchen'}`);
  t(CA.pruefeStand({ stars: {}, kaetzchen: { variante: 'rot', name: '', geschlecht: 'w' } }).kaetzchen.geschlecht === 'w', 'Gewähltes Geschlecht bleibt');
  const alle = [...S.prolog.start, ...['k1', 'k2', 'k3', 'k4'].flatMap(k => Object.values(S[k]).flat())].filter(p => p.kz);
  t(alle.length >= 20 && Object.values(S.k1).flat().every(p => p.kz || !fs.existsSync(path.join(root, `bilder/${p.bild}.webp`))), `Kapitel 1 bis 4: Das Kätzchen ist in jedem gemalten Bild dabei (${alle.length} Bilder mit Begrüßung)`);
  for (const k of ['k2', 'k3', 'k4']) t(Object.values(S[k]).flat().every(p => p.kz && !/undefined/.test(JSON.stringify(p.kz))), `${k}: Das Kätzchen ist in jedem Bild dabei`);
  t(new Set(alle.map(p => p.kz.pose)).size >= 6, 'Mindestens sechs verschiedene Posen');
  t(alle.every(p => p.kz.pose === 'sitzt' || ids.every(id => fs.existsSync(path.join(root, `bilder/kz-${id}-${p.kz.pose}.webp`)))), 'Jede Pose gibt es für jedes Kätzchen');
  const ueberall = Object.values(S).flatMap(k => Object.values(k).flat()).filter(p => p && p.kz), posen = p => [p.kz.pose, ...Object.values(p.kz.eigen || {})];
  t(ueberall.every(p => posen(p).every(z => z === 'sitzt' || ids.every(id => fs.existsSync(path.join(root, `bilder/kz-${id}-${z}.webp`)))) && Object.keys(p.kz.eigen || {}).every(id => ids.includes(id))), 'Auch jede eigene Haltung gibt es als Bild');
  t(['denkt', 'lacht', 'mutig', 'troestet'].every(z => ueberall.filter(p => posen(p).includes(z)).length >= 5), 'Denken, Lachen, Mut und Trost kommen in der Geschichte vor');
  { const p = S.k5t.ende.findIndex(x => x.bild === 'k5t-ende-kruemel'), bild = async id => { CA.progress().kaetzchen = { variante: id, name: '' }; doc.querySelectorAll('.overlay').forEach(o => o.remove()); CA.intern.showScene('k5t', 'ende'); for (let i = 0; i < p; i++) doc.querySelector('.scene [data-a=next]').click(); return doc.querySelector('.scene-kz img').getAttribute('src'); };
    t(/kz-grau-troestet/.test(await bild('grau')) && /kz-rot-lacht/.test(await bild('rot')), 'Krümels Beule: Schleckermaul tröstet, Wirbelwind lacht'); }
  const rufe = alle.filter(p => p.kz.sagt);
  t(rufe.length >= 8 && rufe.every(p => MIT.every(id => p.kz.sagt[id] && p.kz.sagt[id].length <= 30) && new Set(Object.values(p.kz.sagt)).size === 6), `Ausrufe in ${rufe.length} Bildern, jedes Kätzchen sagt etwas anderes`);
  for (const id of ids) {
    CA.progress().kaetzchen = { variante: id, name: '' }; doc.querySelectorAll('.overlay').forEach(o => o.remove());
    CA.intern.showScene('k1', 'vorPruefung'); await sleep(20);
    t(doc.querySelector('.scene-kz img').getAttribute('src').includes(`kz-${id}-baron`) && (doc.querySelector('.kz-sagt') || { textContent: undefined }).textContent === S.k1.vorPruefung[0].kz.sagt[id], `${id}: eigene Reaktion auf den Baron („${S.k1.vorPruefung[0].kz.sagt[id] || 'noch ohne Ausruf'}“)`);
  }
  t(!errors.length, 'keine Skriptfehler' + errors.join('; '));
  console.log(`\n${ok} OK, ${fail} FEHL`); process.exit(fail ? 1 : 0);
})();

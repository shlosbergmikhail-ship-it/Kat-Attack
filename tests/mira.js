// Paket 6 (Lehrkraft 19.12.2026): Mira als stärkere Trainingspartnerin ab dem Fischmarkt, Generalprobe im Turnierlager.
// Aufruf: node tests/mira.js
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const errors = [];
  let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress(), K = CA.KAPITEL;
  const weg = () => doc.querySelectorAll('.overlay').forEach(o => o.remove());
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const col = sq & 7, row = 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const lies = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
  const sag = () => doc.querySelector('.say').textContent;
  P.kaetzchen = { variante: 'grau', name: '' }; P.seen = { 'prolog-start': 1 };
  K.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  const pflicht = id => K.find(c => c.id === id).stationen.forEach(s => { if (!s.bonus) P.stars[s.id] = 2; });
  ['k1', 'k2', 'k3', 'k4', 'k5', 'k5c', 'k5b'].forEach(pflicht);
  const cafe = K.findIndex(c => c.id === 'k5c'), iMira = K[cafe].stationen.findIndex(s => s.id === 'kc-mira');

  // vor dem Fischmarkt: Mira noch nicht
  CA.showHome(); await sleep(50);
  t(!!doc.querySelector('#freispiel') && !doc.querySelector('#freispiel-mira'), 'Vor dem Fischmarkt: nur „Freie Partie gegen Krümel“');
  t(!CA.intern.unlocked(K[cafe], iMira), 'Vor dem Fischmarkt: „Training mit Mira“ ist zu');
  // nach dem Fischmarkt
  pflicht('k6');
  CA.showHome(); await sleep(50);
  t(!!doc.querySelector('#freispiel-mira') && CA.intern.unlocked(K[cafe], iMira), 'Nach dem Fischmarkt: Knopf „Training mit Mira“, Station offen');
  doc.querySelector('#freispiel-mira').click(); await sleep(300);
  const los = [...doc.querySelectorAll('.overlay button')].find(b => /^Los!$/.test(b.textContent.trim())); if (los) { los.click(); await sleep(200); }
  weg(); await sleep(100);
  t(/Mira:/.test(sag()) && /stärker als Krümel/.test(sag()), 'Mira begrüßt: „Ich spiele stärker als Krümel, aber ich bin fair …“');
  t(!/Vorgabe/.test(doc.body.textContent), 'Mira bietet keine Vorgabe an');
  const vorher = lies().join('');
  tap(idx('e2')); tap(idx('e4')); await sleep(2600);
  const nachher = lies();
  t(nachher[idx('e4')] === 'P' && nachher.slice(32).join('') !== vorher.slice(32), 'Nach e2–e4 antwortet Mira mit einem schwarzen Zug');
  t(Array.isArray(P.cafe['kc-mira']) && P.cafe['kc-mira'].length === 2, 'Die Partie mit Mira wird gespeichert (zum Fortsetzen)');
  t(!P.partiebuch, 'Mira-Partien kommen nicht ins Partiebuch');
  // Mira wird stärker: nach drei Sternorden
  ['k7', 'k5t', 'k8'].forEach(pflicht);
  delete P.cafe['kc-mira'];
  CA.showHome(); await sleep(30); doc.querySelector('#freispiel-mira').click(); await sleep(300);
  { const l = [...doc.querySelectorAll('.overlay button')].find(b => /^Los!$/.test(b.textContent.trim())); if (l) { l.click(); await sleep(200); } }
  weg(); await sleep(100);
  t(/richtig ernst/.test(sag()), 'Nach drei Sternorden spielt Mira „richtig ernst“ (stärker)');
  // Generalprobe im Turnierlager
  const gp = CA.findStation('kl-generalprobe');
  t(gp && gp.st.bonus && gp.st.typ === 'partie' && gp.st.gegner === 'mira' && K[gp.ci].id === 'kl', 'Turnierlager: „Generalprobe gegen Mira“ als Kür, gleiche Partie wie gegen den Baron');
  w.close();

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

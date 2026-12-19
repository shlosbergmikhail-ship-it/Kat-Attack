// Prüfungen und Orden (Lehrkraft 19.12.2026, Pakete 2 und 3): 4 von 6 in den Sternorten und im Finale, Nachtraining zum
// verfehlten Lernziel, Hilfe nach zwei Fehlversuchen (höchstens Silber), Silber/Gold mit nachträglichem Vergolden.
// Aufruf: node tests/pruefungen.js
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const laden = async (zusatz, errors) => {
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + zusatz,
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  return w;
};

(async () => {
  const errors = [];
  let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };

  const w = await laden('', errors), CA = w.CatAttack, doc = w.document, P = CA.progress(), K = CA.KAPITEL;
  const st = id => CA.findStation(id).st;
  // ---------- examEnd: Bestehensgrenze und Sterne ----------
  const ende = (station, okListe) => { let r = null; const ctx = { finish: (s, text, extra) => { r = { s, text, extra: extra || {} }; } };
    CA.examEnd(ctx, station, { results: okListe.map(([ok, pool, art]) => ({ ok, pool, art })), nachtraining: station.nachtraining, bossText: 'Geschafft!' }); return r; };
  const g = (n, f) => Array.from({ length: 6 }, (_, i) => [i < n, f[i % f.length], 'gabel']);
  const k7 = st('k7-boss');
  t(ende(k7, g(6, ['gabel.n'])).s === 3 && ende(k7, g(5, ['gabel.n'])).s === 2 && ende(k7, g(4, ['gabel.n'])).s === 1, 'Zirkuswiese: 6 richtig = 3 Sterne, 5 = 2, 4 = 1 (bestanden mit 4 von 6)');
  { const r = ende(k7, [[true, 'gabel.n'], [true, 'gabel.n'], [false, 'gabel.p'], [false, 'gabel.p'], [true, 'gabel.q'], [false, 'gabel.q']].map(x => [...x, 'gabel']));
    t(r.s === 0 && /Zum Bestehen brauchst du 4/.test(r.text) && r.extra.nachtraining.join() === 'k7-bauer,k7-dame', 'Nicht bestanden (3 von 6): Nachtraining genau zu Bauern- und Damengabel (' + (r.extra.nachtraining || []).join() + ')'); }
  t(/drei Sterne, das kannst du jederzeit nachholen/.test(ende(k7, g(5, ['gabel.n'])).text), 'Bestanden, aber nicht fehlerfrei: Hinweis, dass drei Sterne jederzeit nachgeholt werden können');
  t(ende(st('k4-boss'), Array.from({ length: 6 }, (_, i) => [i < 4, '', 'x'])).s === 0, 'Pflichtweg unverändert: Königshof-Prüfung mit 4 von 6 nicht bestanden (dort weiter einer Fehler erlaubt)');
  t(['k7-boss', 'k8-boss', 'k9-boss', 'k10-boss'].every(id => st(id).bestehen === 4), 'Bestehen mit 4 in Zirkuswiese, Sternwarte, Nebelwald und Finale');
  // ---------- Prüfungen nach Lernzielen ----------
  const summe = s => s.je.reduce((n, [, k]) => n + k, 0);
  t(st('k8-boss').je.map(([p, n]) => p[0].split('.')[0] + n).join() === 'spiess3,fesselung3' && summe(st('k8-boss')) === 6, 'Sternwarte-Prüfung: 3 Spieße und 3 Fesselungen');
  t(st('k7-boss').je.map(([p, n]) => p[0] + ':' + n).join() === 'gabel.n:2,gabel.p:2,gabel.q:2', 'Zirkuswiese-Prüfung: je 2 Springer-, Bauern-, Damengabeln');
  t(summe(st('k10-boss')) === 6 && st('k10-boss').je.every(([p]) => p.every(x => (w.TAKTIK[x] || []).length >= 10)), 'Finale: 6 Aufgaben aus Springergabel, Damengabel, Spieß, Fesselung und 2 × Matt in 1, alle Töpfe gut gefüllt');
  // ---------- Silber und Gold ----------
  P.kaetzchen = { variante: 'grau', name: '' }; P.seen = { 'prolog-start': 1 };
  K.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  ['k1', 'k2', 'k3', 'k4', 'k5', 'k5c', 'k5b', 'k6'].forEach(id => K.find(c => c.id === id).stationen.forEach(s => { if (!s.bonus) P.stars[s.id] = 2; }));
  const z = K.find(c => c.id === 'k7');
  z.stationen.forEach(s => { if (!s.bonus) P.stars[s.id] = 3; });
  t(CA.kapitelGeschafft(z) && !CA.intern.kapitelGold(z) && /Silberner Orden\. Für Gold fehlt noch: die Kür \(„Worauf passt die Figur auf\?“/.test(CA.intern.goldText(z)), 'Zirkuswiese ohne Kür: Silber, „Für Gold fehlt noch: die Kür (…)“');
  z.stationen.forEach(s => { if (s.bonus) P.stars[s.id] = 1; });
  t(CA.intern.kapitelGold(z) && /Goldener Orden/.test(CA.intern.goldText(z)), 'Alle Kür-Stationen (auch mit 1 Stern) und fehlerfreie Prüfung: Gold');
  P.stars['k7-boss'] = 2;
  t(!CA.intern.kapitelGold(z) && /die Prüfung ohne Fehler und ohne Hilfe/.test(CA.intern.goldText(z)), 'Prüfung mit 2 Sternen: kein Gold, Hinweis auf die fehlerfreie Prüfung');
  CA.showRegal(); await sleep(30);
  const oz = doc.querySelector('.orden[data-orden="8"]');
  t(oz && /Zirkuswiese/.test(oz.textContent) && oz.classList.contains('on') && !oz.classList.contains('gold'), 'Regal: Orden der Zirkuswiese silbern');
  P.stars['k7-boss'] = 3; CA.showRegal(); await sleep(30);
  t(doc.querySelector('.orden[data-orden="8"]').classList.contains('gold'), 'Nachträglich vergoldet: Prüfung noch einmal fehlerfrei → Orden golden');
  CA.weltkarte.kapitel(K.findIndex(c => c.id === 'k7')); await sleep(30);
  t(/Kür · freiwillig, für Gold/.test(doc.querySelector('.wk-seite').textContent) && /Goldener Orden/.test(doc.querySelector('.wk-kapitel').textContent), 'Kapitelseite: Kür am Rand „für Gold“, Hinweis zum Orden');
  w.close();

  // ---------- Hilfe nach zwei Fehlversuchen (Testmodus, ✓-Knopf) ----------
  const w2 = await laden('?test=turnier2027', errors), C2 = w2.CatAttack, d2 = w2.document, P2 = C2.progress(), K2 = C2.KAPITEL;
  const knopf = re => [...d2.querySelectorAll('.overlay button')].find(b => re.test(b.textContent.trim()));
  P2.kaetzchen = { variante: 'rot', name: '' }; P2.seen = { 'prolog-start': 1 };
  K2.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => { P2.seen[ch.id + '-' + x] = 1; }));
  const oeffne = async id => { const f = C2.findStation(id); C2.openStation(f.ci, f.i); await sleep(300); };
  await oeffne('kd-boss');
  t(!/Mira hilft dir/.test(d2.body.textContent), 'Damenschloss-Prüfung beim ersten Mal: keine Hilfe angeboten');
  P2.fehlversuche = { 'kd-boss': 2 };
  await oeffne('kd-boss');
  t(/Mira hilft dir/.test(d2.body.textContent) && !!knopf(/^Mit Hilfe$/) && !!knopf(/^Ohne Hilfe$/) && /goldenen Kasten/.test(d2.body.textContent), 'Nach zwei Fehlversuchen: Mira bietet den goldenen Kasten an (Mit Hilfe / Ohne Hilfe)');
  knopf(/^Mit Hilfe$/).click(); await sleep(200); if (knopf(/^Los!$/)) knopf(/^Los!$/).click(); await sleep(400);
  t(d2.querySelectorAll('.sq.m-zone').length > 0, 'Mit Hilfe: Der goldene Kasten ist auf dem Brett zu sehen');
  d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('[data-a="testok"]').click(); await sleep(150);
  t(C2.starsOf('kd-boss') === 2 && /Mit Hilfe geschafft/.test(d2.querySelector('.overlay').textContent), 'Mit Hilfe bestanden: höchstens 2 Sterne, „Mit Hilfe geschafft! … vergolden“');
  d2.querySelectorAll('.overlay').forEach(o => o.remove());
  P2.fehlversuche['kt-boss'] = 2;
  await oeffne('kt-boss');
  t(/Riegel und Schubs/.test(d2.body.textContent), 'Treppenmatt-Prüfung nach zwei Fehlversuchen: Hilfe mit Turm-Namen und Tipp angeboten');
  knopf(/^Ohne Hilfe$/).click(); await sleep(200); if (knopf(/^Los!$/)) knopf(/^Los!$/).click(); await sleep(300);
  d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('[data-a="testok"]').click(); await sleep(150);
  t(C2.starsOf('kt-boss') === 3, 'Ohne Hilfe gewählt: volle drei Sterne möglich');
  w2.close();

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

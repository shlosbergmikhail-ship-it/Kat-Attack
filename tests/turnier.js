// K.-o.-Turnier (Lehrkraft 20.12.2026): Viertelfinale gegen Makrele, Halbfinale gegen Tatze, Finale gegen den Baron (Prüfung).
// Nach dem Viertelfinale wirft der Baron Krümel raus (Szene), der Turnierbaum trägt sich ein, der Pokal kommt nach dem Finale.
// Aufruf: node tests/turnier.js
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const errors = [];
  let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress(), K = CA.KAPITEL;
  P.kaetzchen = { variante: 'grau', name: 'Mia' }; P.seen = { 'prolog-start': 1, 'k10-start': 1 };
  K.forEach(ch => { if (ch.id !== 'k10') ch.stationen.forEach(s => { if (!s.bonus) P.stars[s.id] = 2; }); });
  const ci = K.findIndex(c => c.id === 'k10');
  const knopf = re => [...doc.querySelectorAll('.overlay button')].find(b => re.test(b.textContent.trim()));
  const szene = () => (doc.querySelector('.overlay.scene') || { textContent: '' }).textContent;
  const baum = async () => { CA.weltkarte.kapitel(ci); await sleep(40); return doc.querySelector('.turnierbaum'); };
  async function runde(id) {
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
    const f = CA.findStation(id); CA.openStation(f.ci, f.i); await sleep(300);
    // Szene vor der Prüfung und Einführung überspringen
    for (let i = 0; i < 4 && doc.querySelector('.overlay'); i++) { const s = doc.querySelector('.overlay [data-a=skip]'); const l = knopf(/^Los!$/); if (s) s.click(); else if (l) l.click(); else break; await sleep(200); }
    doc.querySelector('[data-a="testok"]').click(); await sleep(150);
    (knopf(/^Weiter$/) || knopf(/^Übersicht$/)).click(); await sleep(200);
  }

  let tb = await baum();
  t(tb && /Erste Runde/.test(tb.textContent) && /Zweite Runde/.test(tb.textContent) && !/Viertel|Halbfinale/.test(tb.textContent) && /Makrele/.test(tb.textContent) && /Krümel/.test(tb.textContent) && !tb.querySelector('.tb-sieg'), 'Turnierbaum: „Erste Runde, Zweite Runde, Finale“ (21.12.), acht Katzen in der ersten Runde, noch keine Ergebnisse');
  t(/Mia/.test(tb.textContent), 'Turnierbaum: Das Kind steht mit seinem Spitznamen drin');
  // Viertelfinale
  await runde('k10-viertel');
  t(/Der Baron hat mich rausgeworfen/.test(szene()), 'Nach dem Viertelfinale: Krümel ist raus („Der Baron hat mich rausgeworfen“)');
  while (doc.querySelector('.overlay [data-a=skip]')) { doc.querySelector('.overlay [data-a=skip]').click(); await sleep(150); }
  tb = await baum();
  const raus = [...tb.querySelectorAll('.tb-raus')].map(x => x.textContent);
  t(raus.includes('Krümel') && raus.includes('Makrele') && /Tatze/.test(tb.querySelectorAll('.tb-runde')[1].textContent), 'Turnierbaum: Makrele und Krümel raus, im Halbfinale Mia gegen Tatze und Baron gegen Komet');
  // Halbfinale
  await runde('k10-halb');
  t(/Du hast mich ehrlich geschlagen/.test(szene()) && w.STORY.k10.halb.some(p => /du gegen ihn/.test(p.text)), 'Nach dem Halbfinale: Tatze gratuliert, Krümel: „Jetzt heißt es: du gegen ihn!“');
  while (doc.querySelector('.overlay [data-a=skip]')) { doc.querySelector('.overlay [data-a=skip]').click(); await sleep(150); }
  tb = await baum();
  t(/Mia/.test(tb.querySelectorAll('.tb-runde')[2].textContent) && /Baron/.test(tb.querySelectorAll('.tb-runde')[2].textContent), 'Turnierbaum: Finale Mia gegen den Baron');
  t(!CA.kapitelGeschafft(K[ci]), 'Vor dem Finale ist das Turnier noch nicht gewonnen');
  // Finale
  await runde('k10-partie');
  t(/Pokal/.test(szene()) && /ehrlich und verdient/i.test(JSON.stringify(w.STORY.k10.ende)), 'Finale gewonnen: zuerst überreicht die Königin den Pokal (Fable G10), dann gratuliert der Baron');
  while (doc.querySelector('.overlay [data-a=skip]')) { doc.querySelector('.overlay [data-a=skip]').click(); await sleep(150); }
  t(CA.kapitelGeschafft(K[ci]), 'Nach dem Finale ist das Turnier gewonnen (Pokal)');
  tb = await baum();
  t(!!tb.querySelector('.tb-pokal'), 'Turnierbaum: Pokal beim Sieger');
  // Texte der Partie je Gegner
  t(CA.findStation('k10-viertel').st.sprecher === 'makrele' && /Auf dem Markt/.test(CA.findStation('k10-viertel').st.intro) && CA.findStation('k10-partie').st.boss, 'Viertelfinale: Makrele begrüßt dich selbst (Fable K6); das Finale gegen den Baron ist die Prüfung');

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

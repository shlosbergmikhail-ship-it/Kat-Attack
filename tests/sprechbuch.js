// Sprechbücher (vertonung/k1, k2): js/sprechbuch.js passt zu den CSV-Dateien, und was im Spiel steht, steht auch im Buch
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'); const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, x) => { b ? ok++ : fehl++; console.log((b ? 'OK   ' : 'FEHL ') + x); };
(async () => {
  const js = path.join(root, 'js/sprechbuch.js'), vorher = fs.readFileSync(js, 'utf8'); execFileSync('python3', [path.join(root, 'tools/sprechbuch.py')]);
  const nachher = fs.readFileSync(js, 'utf8'); if (nachher !== vorher) fs.writeFileSync(js, vorher);
  t(vorher === nachher, 'js/sprechbuch.js ist auf dem Stand der CSV-Dateien (sonst: python3 tools/sprechbuch.py)');
  const errors = [], dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const S = w.STIMME, K = w.CatAttack.KAPITEL, texte = new Set(Object.values(S.BUCH).map(x => x[1]));
  t(Object.keys(S.BUCH).length >= 570 && Object.values(S.BUCH).every(x => /^(mira|kruemel|baron|brezel|katze|flosse|[a-z]+)$/.test(x[0]) && x[1]), Object.keys(S.BUCH).length + ' Sprechblasen, jede mit Rolle und Text');
  for (const i of [0, 1]) {
    const L = K[i].stationen.filter(s => s.intro), fehlt = L.filter(s => !texte.has(s.intro) && !texte.has('Hallo! ' + s.intro)).map(s => s.id);
    t(!fehlt.length, `Kapitel ${i + 1}: alle ${L.length} Einstiegstexte stehen im Sprechbuch ${fehlt.join()}`);
  }
  t(Object.keys(S.AUFNAHME).length === 0 || Object.keys(S.AUFNAHME).every(id => S.BUCH[id]), 'Aufnahmen gibt es nur zu Sprechblasen aus dem Buch');
  t(S.dauer('k2-schlagen-demo-1') > 1400 && S.spiele('k2-schlagen-demo-1') === false, 'Ohne Aufnahme: geschätzte Lesezeit, kein Ton, kein Fehler');
  t(!errors.length, 'keine Skriptfehler ' + errors.join());
  console.log(`${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

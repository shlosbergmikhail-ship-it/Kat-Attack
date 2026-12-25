// Geschlossenes Tor in Kapitel 1 (25.12.): Mira sagt, was noch fehlt; jeder mögliche Satz steht im Sprechbuch
const path = require('path'); const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, x) => { b ? ok++ : fehl++; console.log((b ? 'OK   ' : 'FEHL ') + x); };
(async () => {
  const errors = [], dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, K = CA.katzendorf, P = CA.progress(), S = CA.KAPITEL[0].stationen, frei = CA.intern.freiwillig, saetze = new Set(), buch = new Set(Object.values(w.SPRECHBUCH).map(x => x[1]));
  P.seen = Object.assign(P.seen || {}, { 'k1-start': 1 });
  for (const erst of [1, 3]) for (let l = 0; l < 6; l++) {
    const L = K.LAENDER[l], G = S.filter(s => L.gruppen.includes(s.gruppe) && !s.bonus);
    Object.keys(P.stars).forEach(k => delete P.stars[k]);
    S.forEach((s, i) => { if (i < S.indexOf(G[0])) P.stars[s.id] = 3; });
    let vorher = 9;
    for (const s of G) {
      if (frei(CA.KAPITEL[0], S.indexOf(s))) continue;
      const n = G.filter(g => !P.stars[g.id] && !frei(CA.KAPITEL[0], S.indexOf(g))).length;
      K.land(l); w.document.querySelector(`[data-kdb="${l}"]`).click(); const m = w.document.querySelector('#kd-mira').textContent; saetze.add(m);
      if (!(n < vorher && (n === 1 ? m.startsWith('Dir fehlt nur noch ') : m === `Dir fehlen noch ${['', '', 'zwei', 'drei', 'vier'][n]} Stationen. Dann geht das Tor auf!`))) t(false, `${L.name}, noch ${n}: ${m}`);
      vorher = n; P.stars[s.id] = s === G[0] ? erst : 2;
    }
    t(K.brueckeOffen(l), `${L.name} (${erst} Sterne am Anfang): danach ist das Tor offen`);
  }
  const fehlt = [...saetze].filter(x => !buch.has(x)); t(!fehlt.length, `alle ${saetze.size} Sätze stehen im Sprechbuch ` + fehlt.join(' | '));
  // Zugbrücke (jsdom zeichnet das Format „quer“ ohne Bild; Zustand und Beschriftung müssen trotzdem stimmen)
  Object.keys(P.stars).forEach(k => delete P.stars[k]); K.land(0);
  const br = () => w.document.querySelector('[data-kdb="0"]'); t(!br().classList.contains('auf'), 'Turm-Land offen: Brücke gesperrt');
  t(['laeufer', 'dame', 'koenig', 'springer', 'bauer', 'dorfplatz'].every(n => require('fs').existsSync(path.join(root, `bilder/wappen-${n}.webp`))) && K.knapp && !CA.hafen?.knapp, 'Jedes der sechs Tore hat sein Wappen');
  t(['links', 'rechts', 'hoch'].every(n => require('fs').existsSync(path.join(root, `bilder/bruecke-${n}.webp`))), 'Bilder der Zugbrücke sind da');
  t(saetze.has('Dir fehlt nur noch das Turm-Labyrinth. Dann geht das Tor auf!'), 'nur noch das Labyrinth: mit Namen');
  t(/^⭐ \d+ von 96$/.test(w.document.querySelector('.kd-summe').textContent), 'Sternenzähler');
  t(['laeufer', 'dame', 'koenig', 'springer', 'bauer', 'dorfplatz'].every(n => ['rahmen', 'schraeg', 'schmuck', 'pflanze'].every(k => require('fs').existsSync(path.join(root, `bilder/tor-${k}-${n}.webp`)))) && ['ort-baron', 'ort-baron-weg'].every(n => require('fs').existsSync(path.join(root, `bilder/${n}.webp`))), 'Jedes Tor hat eigene Bilder, der Baron und sein leerer Sessel sind da');
  t(!errors.length, 'keine Skriptfehler ' + errors.join());
  console.log(`${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

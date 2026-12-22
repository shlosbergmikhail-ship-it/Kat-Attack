// Alte Spielstände (vor dem 22.12.2026): Sterne einer Kapitel-2-Station gelten einmalig für alle ihre Stufen.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), KEY = 'catattack-rohbau-v1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fail = 0;
const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
async function lade(stand) {
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) {
      const m = new Map(stand ? [[KEY, JSON.stringify(stand)]] : []); // eigener Speicher: jeder Aufruf beginnt mit genau diesem Stand
      Object.defineProperty(w, 'localStorage', { value: { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } } });
      w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  await new Promise(r => dom.window.addEventListener('load', r)); await sleep(200);
  return dom.window;
}
const fische = w => { let n = 0; w.CatAttack.KAPITEL.forEach(c => c.stationen.forEach(s => { n += w.CatAttack.starsOf(s.id); })); return n - (w.CatAttack.progress().ausgegeben || 0); };
const gespeichert = w => { w.CatAttack.store.save(w.CatAttack.progress()); return JSON.parse(w.localStorage.getItem(KEY)); };
(async () => {
  let w = await lade(null);
  const K2 = w.CatAttack.KAPITEL.find(c => c.id === 'k2'), alteIds = K2.stationen.filter(s => !s.basis || s.id === s.basis).map(s => s.id);
  w.close();
  const alt = { stars: { 'k1-boss': 3 }, ausgegeben: 4 }; alteIds.forEach(id => { alt.stars[id] = 2; });
  const vorher = 3 + 2 * alteIds.length - 4;
  w = await lade(alt);
  t(w.CatAttack.KAPITEL.find(c => c.id === 'k2').stationen.every(s => w.CatAttack.starsOf(s.id) === 2), 'Kapitel 2 früher geschafft: alle Stufen haben die alten Sterne');
  t(w.CatAttack.maeusehafen.LAENDER.every((L, l) => w.CatAttack.maeusehafen.brueckeOffen(l) && !w.CatAttack.maeusehafen.ziel(l)), 'Alle Brücken offen, nichts mehr als offen markiert');
  t(fische(w) === vorher, `Fischkonto unverändert (${fische(w)})`);
  const s1 = gespeichert(w); w.close();
  w = await lade(s1); t(fische(w) === vorher && JSON.stringify(gespeichert(w).stars) === JSON.stringify(s1.stars), 'Erneutes Laden ändert nichts mehr'); w.close();
  w = await lade({ stars: { 'k2-schlagen': 3 } });
  t(w.CatAttack.starsOf('k2-schlagen-3') === 3 && !w.CatAttack.starsOf('k1-turm3') && !w.CatAttack.starsOf('k1-turm3-2'), 'Halb gespielt: nur die geschaffte Station wird übernommen'); w.close();
  w = await lade({ stars: { 'k2-schlagen': 3, 'k2-schlagen-2': 1 } });
  t(!w.CatAttack.starsOf('k2-schlagen-3'), 'Schon mit einzelnen Stufen gespielt: keine geschenkten Sterne'); w.close();
  w = await lade(null); w.CatAttack.progress().stars['k2-schlagen'] = 3; const neu = gespeichert(w); w.close();
  w = await lade(neu); t(!w.CatAttack.starsOf('k2-schlagen-2'), 'Neues Kind schafft nur Stufe 1: Stufe 2 bleibt offen, auch nach dem Neuladen'); w.close();
  console.log(`\n${ok} OK, ${fail} FEHL`); process.exit(fail ? 1 : 0);
})();

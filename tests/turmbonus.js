// Browsertest: Mattfalle und Turmsturm (Bonuslevel im Mattturm, Johannes 27.12.2026)
const path = require('path'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, n) => { console.log((b ? 'OK   ' : 'FEHL ') + n); b ? ok++ : fehl++; };
(async () => {
  const errors = [], dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; const o = w.setTimeout; w.setTimeout = (f, ms, ...a) => o(f, (ms || 0) / 12, ...a); } });
  const w = dom.window, doc = w.document; await new Promise(r => w.addEventListener('load', r)); await sleep(500);
  const CA = w.CatAttack, P = CA.progress(), B = w.TURMBONUS, K = CA.KAPITEL.find(c => c.id === 'k5'); P.kaetzchen = { variante: 'rot', name: 'K' }; P.seen = {}; CA.KAPITEL.forEach(c => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[c.id + '-' + x] = 1; }));
  P.seen['k5-karte-tuer'] = P.seen['k5-karte-laterne'] = 1;
  CA.KAPITEL.filter(c => ['k1', 'k2', 'k3', 'k4'].includes(c.id)).forEach(c => c.stationen.forEach(s => { P.stars[s.id] = 3; }));
  const F = CA.findStation('k5-mattfalle'), T = CA.findStation('k5-turmsturm'); t(F.st.bonus && F.st.ohneGold && T.st.bonus && T.st.ohneGold, 'Beide sind freiwillig und für Gold nicht nötig');
  // Karte: beide stehen im Turm, öffnen sich mit ihrem Stockwerk und zeigen ihre Sterne
  const art = id => (doc.querySelector(`.tk-bonus[data-kd="${id}"]`) || {}).className || '';
  CA.turmkarte.start(); t(/zu/.test(art('k5-mattfalle')) && /zu/.test(art('k5-turmsturm')), 'Am Anfang sind beide noch zu');
  P.stars['k5-flucht'] = P.stars['k5-mattbilder'] = 3; CA.turmkarte.start(); t(/lockt/.test(art('k5-mattfalle')) && /zu/.test(art('k5-turmsturm')), 'Nach den Mattbildern öffnet die Mattfalle');
  P.stars['k5-matt-schach'] = 3; CA.turmkarte.start(); t(/lockt/.test(art('k5-turmsturm')) && CA.turmkarte.ziel() === 'k5-boss', 'Ganz oben öffnet der Turmsturm, das Ziel bleibt die Prüfung');
  P.stars['k5-mattfalle'] = 2; CA.turmkarte.start(); t(doc.querySelectorAll('.tk-name[data-kd="k5-mattfalle"] .tk-sterne .da').length === 2 && doc.querySelectorAll('.tk-name[data-kd="k5-mattbilder"] .tk-sterne .da').length === 3, 'Verdiente Sterne leuchten auf dem Schild'); delete P.stars['k5-mattfalle'];
  // Aufgaben: jede Falle hat eine Lösung, vorher ist kein Schach; jede Sturmaufgabe hat ein Matt in 1
  let schlecht = 0; for (const a of new Set(B.FOLGE)) for (let i = 0; i < 40; i++) { const f = B.falle(a), s = w.parseFEN(f.fen); if (!f.felder.length || w.inCheck(s) || !f.felder.every(q => B.isMate(B.mit(s, q, f.figur)))) schlecht++; } t(!schlecht, 'Alle Fallen sind lösbar');
  schlecht = 0; for (let i = 0; i < 80; i++) { const s = w.parseFEN(B.sturmAufgabe(i % 12).fen); if (w.inCheck({ ...s, turn: 'b' }) || !w.legalMoves(s).some(m => B.isMate(w.makeMove(s, m)))) schlecht++; } t(!schlecht, 'Alle Sturmaufgaben haben ein Matt in einem Zug');
  const stellung = c => { const b = Array(64).fill(''); doc.querySelectorAll('#board .piece[data-p][data-sq]:not(.geht)').forEach(e => { b[e.dataset.sq.charCodeAt(0) - 97 + (e.dataset.sq[1] - 1) * 8] = e.dataset.p; }); return { ...w.parseFEN(`8/8/8/8/8/8/8/8 ${c} - - 0 1`), b }; };
  const tap = q => { const b = doc.querySelector('#board'), r = q2 => ({ x: 0, y: 0 }); const L = b.querySelector('.sq-layer') || b; L.getBoundingClientRect = b.getBoundingClientRect = () => ({ left: 0, top: 0, right: 800, bottom: 800, width: 800, height: 800, x: 0, y: 0 }); const x = (q & 7) * 100 + 50, y = (7 - (q >> 3)) * 100 + 50; for (const ty of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(ty, { bubbles: true, cancelable: true, clientX: x, clientY: y }); Object.defineProperty(e, 'pointerId', { value: 1 }); L.dispatchEvent(e); } };
  const auf = async f => { doc.querySelectorAll('.overlay').forEach(x => x.remove()); CA.openStation(f.ci, f.i); await sleep(200); const b = doc.querySelector('.overlay .primary'); if (b) b.click(); await sleep(80); };
  const sag = () => doc.querySelector('.say').textContent, sterne = () => doc.querySelector('.overlay .big-stars');
  await auf(F); const figur = () => (/Dame/.test(doc.querySelector('.mf-hand').textContent) ? 'Q' : 'R');
  { const s = stellung('b'), falsch = [...Array(64).keys()].find(q => !s.b[q] && !B.isMate(B.mit(s, q, figur()))); tap(falsch); await sleep(40); t(!/Matt! Die Falle/.test(sag()) && /greift|Schach|schlägt|schlagen|patt/.test(sag()), 'Falsches Feld: Mira erklärt, warum es kein Matt ist'); await sleep(260); }
  for (let n = 0; n < 60 && !sterne(); n++) { const h = doc.querySelector('.mf-hand'); if (h) { const s = stellung('b'), q = [...Array(64).keys()].find(x => !s.b[x] && B.isMate(B.mit(s, x, figur()))); if (q != null) tap(q); } await sleep(120); }
  t(P.stars['k5-mattfalle'] === 3 && /7 davon/.test(doc.querySelector('.overlay').textContent), `Acht Fallen, ein Fehlversuch: drei Sterne (${P.stars['k5-mattfalle']})`);
  { let kullert = 0, kippt = 0; const a = CA.koenigFaellt, k = CA.koenigKippt; CA.koenigFaellt = () => { kullert++; return 0; }; CA.koenigKippt = () => { kippt++; return 0; }; w._sturm = () => { CA.koenigFaellt = a; CA.koenigKippt = k; return [kullert, kippt]; }; }
  await auf(T); const zug = matt => { const s = stellung('w'), m = w.legalMoves(s).find(x => B.isMate(w.makeMove(s, x)) === matt); if (m) { tap(m.from); tap(m.to); } }, hoch = () => +doc.querySelector('.ts-tafel b').textContent;
  zug(true); await sleep(200); zug(true); await sleep(200); const h = hoch(); zug(false); await sleep(40); t(h === 2 && hoch() === 1, `Matt führt hinauf, ein Fehler hinunter (${h} → ${hoch()})`); await sleep(200);
  for (let n = 0; n < 40 && hoch() < 10; n++) { zug(true); await sleep(130); } { const [kullert, kippt] = w._sturm(); t(!kullert && kippt >= 10, `Im Turmsturm kippt der König nur um, er kullert nicht (${kippt}-mal gekippt)`); } t(hoch() >= 10 && doc.querySelectorAll('.ts-stufe.an').length === 10 && doc.querySelectorAll('.ts-laterne.an').length === 3, 'Zehn Stufen geschafft, alle drei Laternen brennen');
  const jetzt = w.Date.now; w.Date.now = () => jetzt() + 61000; await sleep(700); t(P.stars['k5-turmsturm'] === 3 && P.rekorde['k5-turmsturm-hoehe'] >= 10 && !!sterne(), 'Zeit um: drei Sterne, Rekord gespeichert');
  t(!errors.length, 'Keine Fehler im Browser: ' + errors.join(' | '));
  console.log(`\nERGEBNIS: ${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

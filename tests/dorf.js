// Browsertest: kleine Überraschungen im Katzendorf (Kapitel 1, js/dorf.js): Sie erscheinen, verschwinden wieder und ändern am Spiel nichts
const path = require('path'), fs = require('fs'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, fehl = 0; const t = (b, n) => { console.log((b ? 'OK   ' : 'FEHL ') + n); b ? ok++ : fehl++; };
(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
      w.Element.prototype.animate = function (b, o) { const a = { cancel() { clearTimeout(a.t); a.oncancel && a.oncancel(); }, pause() {}, play() {}, finished: Promise.resolve() }; a.t = setTimeout(() => a.onfinish && a.onfinish(), ((o && o.duration) || o || 0) + ((o && o.delay) || 0)); return a; }; } });
  await new Promise(r => dom.window.addEventListener('load', r)); await sleep(500);
  const w = dom.window, doc = w.document, CA = w.CatAttack, P = CA.progress(); P.kaetzchen = { variante: 'grau', name: 'K' }; P.seen = {}; CA.KAPITEL[0].stationen.forEach(s => { P.stars[s.id] = 3; });
  w.Element.prototype.getBoundingClientRect = function () { const c = this.className && this.className.toString ? this.className.toString() : ''; const [l, o, b, h] = /sq-layer|(^| )board( |$)/.test(c) ? [100, 100, 400, 400] : /piece|item/.test(c) ? [150, 150, 50, 50] : /actions/.test(c) ? [100, 510, 400, 40] : [0, 0, 10, 10]; return { left: l, top: o, width: b, height: h, right: l + b, bottom: o + h }; };
  w.innerWidth = 820; w.innerHeight = 1106;
  const auf = async id => { doc.querySelectorAll('.overlay').forEach(x => x.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(250); doc.querySelectorAll('.overlay').forEach(x => x.remove()); }, app = () => doc.querySelector('#app'), q = s => doc.querySelectorAll(s).length;
  // 1 Korb
  await auf('k1-turm1'); t(/px/.test(app().style.getPropertyValue('--ky')), 'Hochkant rutscht der Hintergrund, bis der Korb frei steht');
  t(w.DORF.platsch({ left: 200, top: 200, width: 50, height: 50 }, '<img>', true) && q('.bn-holen') === 1, 'Der Fisch fliegt zum Korb'); await sleep(700); t(q('.do-korb') === 1 && q('.do-tropfen') === 7 && !q('.bn-holen'), 'Er platscht hinein');
  await sleep(300); t(q('.do-dieb') === 1 && doc.querySelector('.do-dieb img').src.includes('kz-grau-fisch'), 'Beim letzten Fisch taucht das eigene Kätzchen auf'); await sleep(1900); t(!q('.do-dieb') && !q('.do-korb') && !q('.do-tropfen'), 'Danach ist alles wieder weg');
  await auf('k1-turm2'); t(!w.DORF.platsch({ left: 200, top: 200, width: 50, height: 50 }, '', false), 'Ohne Korb im Bild fliegt der Fisch wie bisher zur Anzeige');
  // 2 Kisten
  await auf('k1-turm1b'); const k = doc.querySelector('.item[data-kind="wall"]'); w.DORF.kiste(k); w.DORF.kiste(k); t(k.querySelectorAll('.do-guck').length === 1 && ['rot', 'grau', 'sw', 'creme', 'weiss', 'plauder'].some(f => k.querySelector('.do-guck b').style.backgroundImage.includes('kaetzchen-' + f)), 'Hinter der Kiste lugt genau ein Kätzchen hervor'); await sleep(1700); t(!k.querySelector('.do-guck'), 'Es duckt sich wieder');
  // 3 bis 5 an einem eigenen Brett
  const bau = st => { const x = doc.createElement('div'); x.innerHTML = '<div class="say-row"></div><div class="board-wrap"><div id="board" class="board"></div></div>'; doc.body.appendChild(x); const W = w.DORF(x, st), B = w.Board(x.querySelector('#board'), W); return { x, B, z: s => x.querySelectorAll(s).length }; };
  let b = bau({ typ: 'maze' }); const L = (sq, goal) => b.B.set({ pieces: [{ id: 1, p: 'R', sq }], items: { [goal]: 'target' } }); L(0, 7); t(!b.z('.do-falle'), 'Labyrinth: unterwegs keine Falltür'); L(7, 7); L(7, 7); t(b.z('.do-falle') === 1, 'Am Ziel genau eine Falltür'); await sleep(1500); t(b.z('.do-falle.auf') === 1 && b.x.querySelector('.piece').style.visibility === 'hidden', 'Sie geht auf, der Turm ist weg');
  b.B.neueAufgabe(); L(20, 40); await sleep(700); t(!b.z('.do-falle') && [...b.x.querySelectorAll('.piece[data-p]')].every(p => p.style.visibility !== 'hidden'), 'Im nächsten Labyrinth ist die Figur wieder da'); b.x.remove();
  b = bau({ typ: 'maze' }); L(0, 7); L(7, 7); await sleep(1500); b.B.neueAufgabe(); L(7, 40); await sleep(700); t(!b.z('.do-falle') && b.z('.piece[data-p]') === 1 && b.x.querySelector('.piece[data-p]').style.visibility !== 'hidden' && b.x.querySelector('.piece[data-p]').getAnimations?.().every(a => a.playState !== 'finished') !== false, 'Beginnt das nächste Labyrinth auf dem alten Ziel, ist die Falltür trotzdem zu und die Figur da'); b.x.remove();
  b = bau({ typ: 'collect' }); b.B.set({ pieces: [{ id: 1, p: 'P', sq: 48 }] }); b.B.set({ pieces: [{ id: 1, p: 'Q', sq: 56 }] }); const bild = () => b.x.querySelector('.piece').style.backgroundImage; t(w.DORF.zauber() > 0 && bild().includes(w.PIECE_IMG.P.slice(0, 80)) || w.PIECE_IMG.P === w.PIECE_IMG.Q, 'Der Bauer kommt noch als Bauer an'); await sleep(500); t(q('.do-wolke') === 1, 'Dann kommt die Glitzerwolke'); await sleep(2100); t(!q('.do-wolke') && bild() === `url("${w.PIECE_IMG.Q}")` && !w.DORF.zauber(), 'Heraus kommt die Dame'); b.x.remove();
  await auf('k1-springer-parken'); const N = 'abcdefgh'.split('').map((_, i) => ({ id: 10 + i, p: 'N', sq: i })), Y = w.DORF(app(), { typ: 'target' }); Y.gezeichnet(N); doc.querySelector('.piece-layer').firstChild.dataset.id = '10'; Y.gezeichnet(N.map((n, i) => i ? n : { ...n, sq: 58 })); await sleep(900); t(q('.do-apfel') === 1, 'Geparktes Pferd: Ein Apfel fliegt aus dem Fass'); await sleep(1100); t(!q('.do-apfel'), 'Der Apfel ist aufgefressen');
  t(['ding-apfel.webp', 'ding-fisch.webp', ...['rot', 'grau', 'sw', 'creme'].flatMap(f => [`kz-${f}-winkt.webp`, `kaetzchen-${f}.png`])].every(f => fs.existsSync(path.join(root, 'bilder', f))), 'Alle Bilder sind da');
  t(errors.length === 0, 'Keine Fehler ' + errors.slice(0, 3).join(' | '));
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();

// Vorspann (claude/vorspann.md, 26.12.): Film beim ersten Start, genau ein Abschluss, Begrüßung im Zimmer, Bildergeschichte als Ersatz.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom'), root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  t(fs.statSync(path.join(root, 'videos/vorspann.mp4')).size === 12881832 && (fs.readFileSync(path.join(root, 'videos/vorspann.vtt'), 'utf8').match(/-->/g) || []).length === 13, 'Film V13 und 13 Untertitel sind da');
  async function start(play) {
    const log = { play: 0, pause: 0 }, dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
      beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; const M = w.HTMLMediaElement.prototype; M.canPlayType = () => 'probably'; M.load = () => {}; M.pause = () => { log.pause++; }; M.play = function () { log.play++; return play(w, log); }; } });
    const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300); return { w, doc: w.document, CA: w.CatAttack, log };
  }
  const film = d => d.querySelector('.vorspann video');
  { const { w, doc, CA, log } = await start(() => Promise.resolve());
    doc.querySelector('.kz-btn[data-v="grau"]').click(); doc.querySelector('#kz-name').value = '<i>Mark</i>'; doc.querySelector('[data-art=m]').click(); const los = doc.querySelector('#kz-los'); los.click(); const sofort = log.play; los.click(); await sleep(50);
    t(sofort === 1 && log.play === 1 && doc.querySelectorAll('.vorspann').length === 1, 'play() noch im Antippen; Doppeltippen startet nur einen Film');
    t(CA.progress().kaetzchen.variante === 'grau' && !!CA.progress().seen['prolog-start'], 'Auswahl und Prologstatus sofort gespeichert');
    const v = film(doc); t(v.hasAttribute('playsinline') && !v.muted && v.getAttribute('src') === 'videos/vorspann.mp4?v=13' && v.querySelector('track[srclang="de"]').getAttribute('src') === 'videos/vorspann.vtt?v=13' && /Überspringen/.test(doc.querySelector('.vs-skip').textContent), 'playsinline, mit Ton, relative Pfade, deutsche Textspur, Überspringen sofort da');
    v.dispatchEvent(new w.Event('ended')); v.dispatchEvent(new w.Event('error')); await sleep(80);
    const g = doc.querySelector('.zimmer-gruss p'); t(!doc.querySelector('.overlay') && g && g.textContent === 'Willkommen, <i>Mark</i>! Für das große Katzenturnier brauchst du elf Orden. Deinen ersten kannst du im Katzendorf gewinnen.' && !g.children.length, 'Ende und Fehler zugleich: ein Abschluss, Zimmer mit Gruß, Name als Text');
    t(doc.querySelector('#z-katze').dataset.platz === 'bank' && /kaetzchen-grau\.png/.test(doc.querySelector('#z-katze img').src) && doc.querySelector('#z-karte').classList.contains('neu'), 'Das gewählte Kätzchen sitzt da, die Landkarte leuchtet');
    const vor = JSON.stringify(CA.progress()); doc.querySelector('#z-fernseher').click(); await sleep(30); t(!!film(doc), 'Nur ein Film da: Der Fernseher spielt den Vorspann gleich noch einmal'); doc.querySelector('.vs-skip').click(); await sleep(60);
    t(!doc.querySelector('.overlay') && JSON.stringify(CA.progress()) === vor && doc.querySelector('#z-katze').dataset.platz === 'fernseher' && /-hinten/.test(doc.querySelector('#z-katze img').src), 'Wiederholung verändert keinen Spielstand, danach sitzt das Kätzchen vor dem Fernseher');
    CA.showZimmer(); t(!doc.querySelector('.zimmer-gruss'), 'Mira begrüßt nur einmal'); w.close(); }
  { const { w, doc } = await start(() => { const e = new Error('x'); e.name = 'NotAllowedError'; return Promise.reject(e); }); doc.querySelector('[data-art=m]').click(); doc.querySelector('#kz-los').click(); await sleep(50);
    t(!doc.querySelector('.vs-start').hidden && !doc.querySelector('.scene'), 'Abspielen blockiert: „Film starten“ und „Überspringen“'); doc.querySelector('.vs-skip').click(); await sleep(60); t(/^Willkommen! Für/.test(doc.querySelector('.zimmer-gruss p').textContent) && !doc.querySelector('.scene'), 'Überspringen: ohne Bildergeschichte, Gruß ohne Namen'); w.close(); }
  { const { w, doc } = await start(() => Promise.resolve()); doc.querySelector('[data-art=m]').click(); doc.querySelector('#kz-los').click(); film(doc).dispatchEvent(new w.Event('error')); await sleep(80);
    t(!!doc.querySelector('.scene') && !doc.querySelector('.vorspann'), 'Film defekt: Bildergeschichte'); for (let i = 0; i < 3; i++) { doc.querySelector('.scene [data-a=next]').click(); await sleep(30); }
    const g = doc.querySelector('.zimmer-gruss p').textContent; t(!/elf/.test(g) && /Fenster/.test(g), 'danach erklärt Mira die elf Orden nicht doppelt'); w.close(); }
  { const { w, doc, CA } = await start(() => Promise.resolve()); w.STIMME.an = () => false; doc.querySelector('[data-art=m]').click(); doc.querySelector('#kz-los').click(); await sleep(30); t(film(doc).muted && doc.querySelector('[data-k=ut]').getAttribute('aria-pressed') === 'true', 'Ton aus gemerkt: stumm, Untertitel an'); doc.querySelector('.vs-skip').click(); await sleep(40);
    CA.progress().seen = { 'prolog-start': 1 }; CA.showZimmer(); t(!doc.querySelector('.overlay') && !doc.querySelector('.zimmer-gruss'), 'Vorhandener Spielstand: kein Film, kein Gruß'); w.close(); }
  t(!errors.length, 'keine Skriptfehler ' + errors.join(' | ')); console.log(`\n${ok} OK, ${fail} FEHL`); process.exit(fail ? 1 : 0);
})();

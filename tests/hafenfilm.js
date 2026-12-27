// Hafenfilm (claude/maeusehafen-cliffhanger.md, 26.12.): einmal nach dem ersten Orden, danach ruhige Titel, Wiederholung im Zimmer
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom'), root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  t(fs.statSync(path.join(root, 'videos/maeusehafen.mp4')).size === 14196567 && (fs.readFileSync(path.join(root, 'videos/maeusehafen.vtt'), 'utf8').match(/-->/g) || []).length === 7, 'Film V17 und sieben Untertitel sind da');
  t(/location\.protocol !== 'file:'\) window\.KAT_FORTSETZUNG = true;/.test(fs.readFileSync(path.join(root, 'index.html'), 'utf8').split('js/vorspann.js')[0]), 'Öffentliche Seite: Schalter „Fortsetzung folgt“ steht vor den Skripten');
  async function start(vorher, kind) {
    const log = { play: 0 }, dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + (kind ? '' : '?test=turnier2027'),
      beforeParse(w) { if (kind) w.KAT_FORTSETZUNG = true; w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; const M = w.HTMLMediaElement.prototype; M.canPlayType = () => 'probably'; M.load = () => {}; M.pause = () => {}; M.play = () => { log.play++; return Promise.resolve(); }; } });
    const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300); const CA = w.CatAttack, doc = w.document, P = CA.progress();
    P.kaetzchen = { variante: 'rot', name: '' }; P.seen = { 'prolog-start': 1, 'k1-start': 1, 'k1-vorPruefung': 1 }; CA.KAPITEL[0].stationen.forEach(s => { if (s.id !== 'k1-boss') P.stars[s.id] = 2; }); if (vorher) vorher(P); CA.showZimmer(); await sleep(50); return { w, doc, CA, P, log };
  }
  const film = d => d.querySelector('.vorspann video'), gesehen = [];
  async function pruefung({ doc, CA }) { // Prüfung bestehen und alles bis zum Film oder zur Übersicht durchtippen
    const f = CA.findStation('k1-boss'); CA.openStation(f.ci, f.i); await sleep(300); gesehen.length = 0;
    for (let i = 0; i < 60 && !film(doc); i++) { const o = [...doc.querySelectorAll('.overlay')].pop(), T = doc.querySelector('[data-a=testok]');
      if (o) { gesehen.push(o.textContent); const B = [...o.querySelectorAll('button')], b = B.find(x => /Weiter|Los!|Los geht|Schrank/.test(x.textContent)) || B[B.length - 1]; if (b) b.click(); } else if (T && !gesehen.fertig) { gesehen.fertig = 1; T.click(); } else if (!doc.querySelector('#app.station-view')) break; await sleep(150); }
    delete gesehen.fertig;
  }
  { const S = await start(), { w, doc, CA, P, log } = S; t(!doc.querySelector('#z-hafenfilm') && !!doc.querySelector('#z-vorspann'), 'Vor dem Orden: im Zimmer nur der Vorspann'); await pruefung(S);
    t(!!film(doc) && film(doc).getAttribute('src') === 'videos/maeusehafen.mp4?v=17' && film(doc).querySelector('track').getAttribute('src') === 'videos/maeusehafen.vtt?v=17' && log.play === 1, 'Nach der Feier startet der Hafenfilm von selbst'); const x = gesehen.join(' ');
    t(/Lauf nur!/.test(x) && /Orden vom Katzendorf/.test(x) && /Ein Geschenk von/.test(x), 'Abschlussgeschichte, Orden und Geschenk kommen vorher vollständig'); t(CA.starsOf('k1-boss') > 0 && !!P.seen.hafenfilm && !!P.seen['k1-ende'], 'Orden und Merker sind vor dem Abspielen gespeichert');
    const v = film(doc); w.KAT_FORTSETZUNG = 1; v.dispatchEvent(new w.Event('ended')); v.dispatchEvent(new w.Event('error')); await sleep(60); const T = doc.querySelectorAll('.vorspann-titel');
    t(T.length === 1 && !film(doc) && [...T[0].querySelectorAll('p')].map(p => p.textContent).join('|') === 'Kapitel 2|Mäusehafen|Fortsetzung folgt …', 'Ein Abschluss, dann die drei Titel'); const b = T[0].querySelector('button'); t(b.textContent === 'Zurück ins Katzenzimmer', 'Knopf zurück ins Zimmer'); b.click(); b.click(); await sleep(60);
    t(!!doc.querySelector('.zimmer') && !doc.querySelector('.overlay'), 'Danach das Zimmer'); const st = JSON.stringify(P); doc.querySelector('#z-hafenfilm').click(); await sleep(20); t(!!film(doc), 'Wiederholung im Zimmer'); doc.querySelector('.vs-skip').click(); await sleep(60);
    t(!doc.querySelector('.overlay') && !!doc.querySelector('.zimmer') && JSON.stringify(P) === st, 'Wiederholung endet im Zimmer und ändert nichts'); await pruefung(S); t(!film(doc), 'Prüfung wiederholen: kein zweites Mal von selbst'); w.close(); }
  { const { w, doc } = await start(P => { P.stars['k1-boss'] = 2; }); t(!doc.querySelector('.overlay') && !!doc.querySelector('#z-hafenfilm'), 'Vorhandener Spielstand: kein Film beim Öffnen, aber im Zimmer zum Ansehen'); w.close(); }
  { const S = await start(), { w, doc } = S; await pruefung(S); film(doc).dispatchEvent(new w.Event('error')); await sleep(60); const T = doc.querySelector('.vorspann-titel'); t(!!T && !/Fortsetzung/.test(T.textContent) && !doc.querySelector('.scene'), 'Film fehlt: gleich die Titel; ist Kapitel 2 offen, ohne „Fortsetzung folgt“'); T.querySelector('button').click(); await sleep(60); t(!!doc.querySelector('.zimmer'), 'und der Weg ins Zimmer ist frei'); w.close(); }
  { const { w, doc, CA, P } = await start(P => { P.stars['k1-boss'] = 2; P.stars['k2-schlagen'] = 3; }, true); // Kindertest: Kapitel 2 bleibt zu, Gespeichertes bleibt liegen
    t(!CA.kapitelOffen(1) && !CA.kapitelOffen(2) && CA.kapitelOffen(0) && P.stars['k2-schlagen'] === 3, 'Kindertest: nur Kapitel 1 offen, vorhandene Sterne unangetastet');
    t(!/Mäusehafen/.test(doc.querySelector('#z-karte').textContent) && /Kapitel 1 geschafft/.test(doc.querySelector('#z-weiter').textContent), 'Kindertest: Zimmer schickt nicht in den Hafen'); doc.querySelector('#z-weiter').click(); await sleep(60);
    CA.weltkarte.ortTippen(1); t(/Mäusehafen ist noch zu\. Fortsetzung folgt!/.test(doc.querySelector('#wk-hinweis').textContent) && !doc.querySelector('.overlay'), 'Kindertest: Hafen auf der Karte sagt „Fortsetzung folgt!“'); t(!P.karteGesehen, 'Kindertest: Merker der Karte bleibt'); w.close(); }
  { const { w, doc, CA, P, log } = await start(P => { P.stars['k1-boss'] = 2; }); CA.karten[1].dorf(); CA.karten[1].dorf(); await sleep(40); t(film(doc) && log.play === 1 && doc.querySelectorAll('.vorspann').length === 1 && !!P.seen.hafenfilm, 'Vollversion, alter Spielstand: Film einmal beim ersten Betreten des Hafens'); doc.querySelector('.vs-skip').click(); await sleep(60);
    t(!doc.querySelector('.vorspann, .vorspann-titel') && doc.querySelectorAll('.scene').length === 1, 'danach ohne Titel direkt die Ankunft im Hafen'); w.close(); }
  { const { w, doc, CA } = await start(P => { P.stars['k1-boss'] = 2; P.seen.hafenfilm = 1; }); CA.karten[1].dorf(); await sleep(40); t(!film(doc) && !!doc.querySelector('.scene'), 'Film schon gesehen: im Hafen kein zweites Mal'); w.close(); }
  t(!errors.length, 'keine Skriptfehler ' + errors.join(' | ')); console.log(`\n${ok} OK, ${fail} FEHL`); process.exit(fail ? 1 : 0);
})();

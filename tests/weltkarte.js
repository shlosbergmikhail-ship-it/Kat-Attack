// Landkarte über den ganzen Bildschirm (Lehrkraft 18.12.2026): Zimmer → Karte an der Wand → alle Orte auf einer Karte,
// Tipp auf einen Ort → Lernpfad des Kapitels (Katzendorf: Dorfkarte). Zurück aus einer Station → Lernpfad.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window;
  await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document;
  let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const P = CA.progress(); P.kaetzchen = { variante: 'grau', name: '' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  const weg = () => doc.querySelectorAll('.overlay').forEach(o => o.remove());
  const ort = ci => doc.querySelector(`.wk-ort[data-ort="${ci}"]`);

  CA.showZimmer(); await sleep(30); weg();
  doc.querySelector('#z-karte').click(); await sleep(50); weg();
  t(!!doc.querySelector('#weltkarte .wk-flaeche.wk-zoom') && doc.querySelector('#app').classList.contains('wk-view'), 'Zimmer → Landkarte: die Karte geht über den ganzen Bildschirm auf (Zoom)');
  t(doc.querySelectorAll('.wk-ort').length === 15 && /Katzendorf/.test(doc.querySelector('.wk-schild').textContent), 'Alle 15 Orte stehen auf der Karte, zuerst das Katzendorf');
  t(/Mäusehafen/.test(doc.querySelectorAll('.wk-schild')[1].textContent) && /Katzenarena/.test(doc.querySelectorAll('.wk-schild')[2].textContent) && /Großes Katzenturnier/.test(doc.querySelectorAll('.wk-schild')[9].textContent), 'Reihenfolge wie in der Skizze: Katzendorf, Mäusehafen, Katzenarena … Großes Katzenturnier (10 Orte Hauptweg)');
  t(doc.querySelectorAll('.wk-ort.training').length === 5 && /Trainingsweg · freiwillig/.test(doc.querySelector('.wk-boden').textContent), 'Trainingsweg: 5 Orte, gestrichelt, „Trainingsweg · freiwillig“');
  t(ort(0).classList.contains('jetzt') && /Hier geht’s weiter/.test(doc.querySelectorAll('.wk-schild')[0].textContent) && ort(1).classList.contains('zu') && !!doc.querySelector('.wk-katze'), 'Anfang: Katzendorf leuchtet („Hier geht’s weiter“, Kätzchen dort), die anderen Orte sind zu');
  t(!!doc.querySelector('details.kapitel-liste section.chapter .st-btn'), 'Darunter: alle Kapitel und Stationen als aufklappbare Liste');
  ort(3).click(); await sleep(30);
  t(!doc.querySelector('#wk-hinweis').hidden && /Königshof ist noch zu\. Erst die Katzenarena schaffen!/.test(doc.querySelector('#wk-hinweis').textContent), 'Gesperrter Ort: „Der Königshof ist noch zu. Erst die Katzenarena schaffen!“');
  ort(0).click(); await sleep(50);
  t(!doc.querySelector('.kd-kacheln') && !!doc.querySelector('.kd-welt') && /Turm-Land/.test(doc.querySelector('.kd-titel').textContent), 'Katzendorf antippen: direkt ins aktuelle Land der Dorfkarte (Turm-Land), ohne Kachel-Seite');
  doc.querySelector('#kd-zurueck').click(); await sleep(50);
  t(!!doc.querySelector('#weltkarte') && !doc.querySelector('.wk-zoom'), '„‹ Landkarte“ in der Dorfkarte: zurück zur Karte (ohne Zoom)');

  { P.stars['k1-turm1'] = 3; P.stars['k1-laeufer1'] = 2; CA.showHome(); await sleep(30); ort(0).click(); await sleep(50);
    t(/Läufer-Land/.test(doc.querySelector('.kd-titel').textContent), 'Turm geschafft (3 Sterne), Läufer dran: Katzendorf öffnet direkt das Läufer-Land');
    doc.querySelector('#kd-zurueck').click(); await sleep(30); delete P.stars['k1-turm1']; delete P.stars['k1-laeufer1']; }
  // Freischaltung (18.12.): Trainingsorte öffnen sich nach ihrem Kapitel, der Hauptweg läuft am Trainingsweg vorbei
  { const K = CA.KAPITEL, i = id => K.findIndex(c => c.id === id);
    K.slice(0, 7).forEach(ch => ch.stationen.forEach(s => { P.stars[s.id] = 2; }));
    const a = [CA.kapitelOffen(i('k5t')), CA.kapitelOffen(i('k5d')), CA.kapitelOffen(i('k7')), CA.kapitelOffen(i('k6')), CA.kapitelOffen(i('kl'))];
    K.find(c => c.id === 'k6').stationen.forEach(s => { P.stars[s.id] = 2; });
    const b = [CA.kapitelOffen(i('k7')), CA.kapitelOffen(i('k9')), CA.kapitelOffen(i('kl')), CA.naechsteStation().ch.id];
    t(a.join() === 'true,true,false,true,false' && b.join() === 'true,true,true,kl', `Nach dem Mattturm II: Katzentreppe und Damenschloss offen, Fischmarkt dran; nach dem Fischmarkt: Zirkuswiese bis Nebelwald offen, Weiterlernen führt ins Turnierlager (${a} / ${b})`);
    CA.showHome(); await sleep(30); ort(i('k5t')).click(); await sleep(50);
    t(/Trainingsort · Katzentreppe/.test(doc.querySelector('.kd-titel').textContent), 'Trainingsort antippen: Lernpfad mit „Trainingsort“ im Kopf');
    for (const k of Object.keys(P.stars)) delete P.stars[k]; }
  // Fortschritt: Kapitel 1–4 geschafft
  CA.KAPITEL.slice(0, 4).forEach(ch => ch.stationen.forEach(s => { P.stars[s.id] = 2; }));
  P.stars['k5-flucht'] = 3;
  CA.showHome(); await sleep(50);
  t(['0', '1', '2', '3'].every(i => ort(+i).classList.contains('fertig')) && /✓ Orden/.test(doc.querySelectorAll('.wk-schild')[1].textContent) && ort(4).classList.contains('jetzt') && ort(5).classList.contains('zu'), 'Kapitel 1–4 geschafft: golden mit „✓ Orden“, der Mattturm leuchtet, das Schachcafé ist zu');
  ort(4).click(); await sleep(50);
  t(!!doc.querySelector('.wk-kapitel') && /Kapitel 5 · Mattturm/.test(doc.querySelector('.kd-titel').textContent) && doc.querySelectorAll('.wk-stein').length === 7, 'Mattturm antippen: Lernpfad mit den 7 Stationen als Steinen');
  const st = [...doc.querySelectorAll('.wk-stein')];
  t(st[0].classList.contains('fertig') && st[1].classList.contains('jetzt') && st[2].classList.contains('zu') && /★/.test(st[6].textContent) === false && /🔒/.test(st[6].textContent), 'Erster Stein geschafft, der zweite leuchtet, die späteren sind zu (auch die Prüfung)');
  st[2].click(); await sleep(30);
  t(!!doc.querySelector('.wk-kapitel'), 'Gesperrter Stein: nichts passiert');
  st[1].click(); await sleep(150); weg();
  t(/Grundreihenmatt/.test(doc.querySelector('.topbar .title').textContent), 'Leuchtender Stein öffnet die Station');
  doc.querySelector('.topbar .back').click(); await sleep(50);
  t(!!doc.querySelector('.wk-kapitel') && /Mattturm/.test(doc.querySelector('.kd-titel').textContent), 'Zurück aus der Station: wieder auf dem Lernpfad des Mattturms');
  // Kapitel mit Seitenweg
  CA.KAPITEL.slice(0, 7).forEach(ch => ch.stationen.forEach(s => { P.stars[s.id] = 2; }));
  CA.weltkarte.kapitel(7); await sleep(30);
  t(doc.querySelectorAll('.wk-bonus').length >= 4 && /Seitenweg · freiwillig/.test(doc.querySelector('.wk-seite').textContent), 'Fischmarkt: freiwillige Stationen am Seitenweg');
  doc.querySelector('#wk-zurueck').click(); await sleep(30);
  t(!!doc.querySelector('#weltkarte') && ort(7).classList.contains('jetzt'), '„‹ Landkarte“: zurück zur Karte, der Fischmarkt leuchtet');
  // Alles geschafft: Pokal
  CA.KAPITEL.forEach(ch => ch.stationen.forEach(s => { P.stars[s.id] = 3; }));
  CA.showHome(); await sleep(30);
  t(/🏆 Pokal/.test(doc.querySelectorAll('.wk-schild')[9].textContent) && ort(9).classList.contains('gold'), 'Alles geschafft: Turnier mit Pokal, Orte mit allen Sternen golden umrandet');

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

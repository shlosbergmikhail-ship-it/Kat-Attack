// Landkarte über den ganzen Bildschirm (Lehrkraft 18.12.2026): Zimmer → Karte an der Wand → alle Orte auf einer Karte,
// Tipp auf einen Ort → Lernpfad des Kapitels (Katzendorf: Dorfkarte). Zurück aus einer Station → Lernpfad.
// Seit 19.12.: Stern der fünf Orden (Pflichtweg, fünf Sternorte, Turniertor, Turnierlager, Turnier).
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
  t(/Mäusehafen/.test(doc.querySelectorAll('.wk-schild')[1].textContent) && /Katzenarena/.test(doc.querySelectorAll('.wk-schild')[2].textContent) && /Fischmarkt/.test(doc.querySelectorAll('.wk-schild')[7].textContent) && /Großes Katzenturnier/.test(doc.querySelectorAll('.wk-schild')[14].textContent), 'Reihenfolge: Katzendorf, Mäusehafen, Katzenarena … Fischmarkt, die Sternorte, Turnierlager, Großes Katzenturnier');
  t(doc.querySelectorAll('.wk-ort.stern').length === 5 && doc.querySelectorAll('.wk-boden polygon').length === 5 && /Stern der fünf Orden/.test(doc.querySelector('.wk-boden').textContent) && /0\/11/.test(doc.querySelector('#wk-tor').textContent) && !doc.querySelector('#wk-tor').classList.contains('offen'), 'Stern: 5 Sternorte, 5 Zacken, in der Mitte das Turniertor (zu, 0/11)');
  // Lehrkraft 21.12. (Karte 2,5D): jeder Ort ein Bauwerk auf einer Insel, gesperrte Orte grau, das Turniertor als Tor
  { const bau = id => doc.querySelector(`.wk-bauten [data-bau="${id}"]`);
    t(doc.querySelectorAll('.wk-bauten .wk-bau[data-bau]').length === 15 && !!doc.querySelector('.wk-bauten .wk-bau.tor') && bau('k1').classList.contains('jetzt') && !bau('k1').classList.contains('zu') && bau('k2').classList.contains('zu') && !!bau('k1').querySelector('.wk-glanz') && !!ort(1).querySelector('.schloss svg'),
      'Karte 2,5D: 15 Bauwerke und das Turniertor; Katzendorf leuchtet, gesperrte Orte grau mit Schloss im Wappen'); }
  t(ort(0).classList.contains('jetzt') && /Hier geht’s weiter/.test(doc.querySelectorAll('.wk-schild')[0].textContent) && ort(1).classList.contains('zu') && !!doc.querySelector('.wk-katze'), 'Anfang: Katzendorf leuchtet („Hier geht’s weiter“, Kätzchen dort), die anderen Orte sind zu');
  // Johannes 28.12.: das Zuhause des Kätzchens steht beim Katzendorf und führt ins Zimmer zurück
  { const name = () => doc.querySelector('.wk-heim-schild').textContent; t(name() === 'Mein Zimmer' && !!doc.querySelector('.wk-bauten .wk-heim-bau'), 'Haus beim Katzendorf: ohne Namen steht „Mein Zimmer“ darauf');
    P.kaetzchen.name = 'Minka'; CA.weltkarte.zeichne(); const a = name(); P.kaetzchen.name = 'Max'; CA.weltkarte.zeichne(); const b = name(); P.kaetzchen.name = ''; t(a === 'Minkas Zuhause' && b === 'Max’ Zuhause', `Mit Namen: ${a}, ${b}`);
    doc.querySelector('.wk-heim').click(); await sleep(30); t(!!doc.querySelector('.home.zimmer'), 'Haus antippen → zurück im Zimmer'); weg(); CA.showHome(); await sleep(30); weg(); }
  t(!!doc.querySelector('details.kapitel-liste section.chapter .st-btn'), 'Darunter: alle Kapitel und Stationen als aufklappbare Liste');
  ort(3).click(); await sleep(30);
  t(!doc.querySelector('#wk-hinweis').hidden && /Königshof ist noch zu\. Erst die Katzenarena schaffen!/.test(doc.querySelector('#wk-hinweis').textContent), 'Gesperrter Ort: „Der Königshof ist noch zu. Erst die Katzenarena schaffen!“');
  ort(0).click(); await sleep(50);
  t(!doc.querySelector('.kd-kacheln') && !!doc.querySelector('.kd-welt') && /Turm-Land/.test(doc.querySelector('.kd-titel').textContent), 'Katzendorf antippen: direkt ins aktuelle Land der Dorfkarte (Turm-Land), ohne Kachel-Seite');
  doc.querySelector('#kd-zurueck').click(); await sleep(50);
  t(!!doc.querySelector('#weltkarte') && !doc.querySelector('.wk-zoom'), '„‹ Landkarte“ in der Dorfkarte: zurück zur Karte (ohne Zoom)');

  { ['k1-turm1', 'k1-turm1b', 'k1-turm-farbroller', 'k1-turm-lab', 'k1-laeufer1'].forEach(id => { P.stars[id] = 2; }); CA.showHome(); await sleep(30); ort(0).click(); await sleep(50);
    t(/Läufer-Land/.test(doc.querySelector('.kd-titel').textContent), 'Turm geschafft (alle vier Steine, 21.12.), Läufer dran: Katzendorf öffnet direkt das Läufer-Land');
    doc.querySelector('#kd-zurueck').click(); await sleep(30); delete P.stars['k1-turm1']; delete P.stars['k1-laeufer1']; }
  // Freischaltung (19.12.): Nach dem Fischmarkt öffnen sich alle fünf Sternorte; das Turniertor erst mit allen fünf
  { const K = CA.KAPITEL, i = id => K.findIndex(c => c.id === id), sterne = ['k7', 'k5t', 'k5d', 'k8', 'k9'];
    const geschafft = id => K.find(c => c.id === id).stationen.forEach(s => { P.stars[s.id] = 2; });
    K.slice(0, 7).forEach(ch => geschafft(ch.id));
    const a = sterne.map(id => CA.kapitelOffen(i(id))).concat(CA.kapitelOffen(i('k6')), CA.kapitelOffen(i('kl')));
    geschafft('k6');
    const b = sterne.map(id => CA.kapitelOffen(i(id))).concat(CA.kapitelOffen(i('kl')), CA.naechsteStation().ch.id);
    t(a.join() === 'false,false,false,false,false,true,false' && b.join() === 'true,true,true,true,true,false,k7', `Vor dem Fischmarkt sind alle Sternorte zu; danach alle fünf offen, das Turnierlager noch zu, Mira empfiehlt die Zirkuswiese (${a} / ${b})`);
    P.stars['k8-spiessfeld'] = 2;
    t(CA.naechsteStation().ch.id === 'k8', 'Ein Sternort ist angefangen (Sternwarte): Weiterlernen führt dorthin zurück');
    CA.showHome(); await sleep(30); ort(i('kl')).click(); await sleep(30);
    t(/Turnierlager ist noch zu\. Erst alle fünf Sternorte schaffen \(0 von 5\)/.test(doc.querySelector('#wk-hinweis').textContent), 'Turnierlager antippen: „Erst alle fünf Sternorte schaffen (0 von 5) …“');
    doc.querySelector('#wk-tor').click(); await sleep(30);
    t(/öffnet sich mit allen 11 Orden\. Du hast 6\./.test(doc.querySelector('#wk-hinweis').textContent), 'Turniertor antippen: „… öffnet sich mit allen 11 Orden. Du hast 6.“');
    ort(i('k5t')).click(); await sleep(50);
    t(/Sternort · Katzentreppe/.test(doc.querySelector('.kd-titel').textContent), 'Sternort antippen: Lernpfad mit „Sternort“ im Kopf');
    ['k7', 'k5t', 'k5d', 'k8'].forEach(geschafft);
    CA.showHome(); await sleep(30);
    t(doc.querySelectorAll('.wk-boden polygon[fill="#F2B33D"]').length === 4 && !CA.kapitelOffen(i('kl')) && /10\/11/.test(doc.querySelector('#wk-tor').textContent), 'Vier Sternorte geschafft: vier goldene Zacken, Tor zeigt 10/11, Turnierlager noch zu');
    geschafft('k9'); CA.showHome(); await sleep(30);
    t(CA.kapitelOffen(i('kl')) && doc.querySelector('#wk-tor').classList.contains('offen') && CA.naechsteStation().ch.id === 'kl', 'Alle fünf geschafft: Turniertor offen, Weiterlernen führt ins Turnierlager');
    doc.querySelector('#wk-tor').click(); await sleep(50);
    t(/Turnierlager/.test(doc.querySelector('.kd-titel').textContent), 'Offenes Turniertor antippen: Lernpfad des Turnierlagers');
    for (const k of Object.keys(P.stars)) delete P.stars[k]; }
  // Fortschritt: Kapitel 1–4 geschafft
  CA.KAPITEL.slice(0, 4).forEach(ch => ch.stationen.forEach(s => { P.stars[s.id] = 2; }));
  P.stars['k5-flucht'] = 3;
  CA.showHome(); await sleep(50);
  t(['0', '1', '2', '3'].every(i => ort(+i).classList.contains('fertig')) && /✓ Orden/.test(doc.querySelectorAll('.wk-schild')[1].textContent) && ort(4).classList.contains('jetzt') && ort(5).classList.contains('zu'), 'Kapitel 1–4 geschafft: golden mit „✓ Orden“, der Mattturm leuchtet, das Schachcafé ist zu');
  ort(4).click(); await sleep(50);
  t(!!doc.querySelector('.tk-welt') && /Kapitel 5 · Mattturm/.test(doc.querySelector('.kd-titel').textContent) && doc.querySelectorAll('.tk-stein').length === 4, 'Mattturm antippen: Turmkarte mit den 4 Stationen als Steinen');
  const st = [...doc.querySelectorAll('.tk-stein')];
  t(st[0].classList.contains('fertig') && st[1].classList.contains('jetzt') && st[2].classList.contains('zu') && st[3].classList.contains('zu'), 'Erster Stein geschafft, der zweite leuchtet, die späteren sind zu (auch die Prüfung)');
  st[2].click(); await sleep(30);
  t(!!doc.querySelector('.tk-welt'), 'Gesperrter Stein: nichts passiert');
  st[1].click(); await sleep(150); weg();
  t(/Die Mattbilder/.test(doc.querySelector('.topbar .title').textContent), 'Leuchtender Stein öffnet die Station');
  doc.querySelector('.topbar .back').click(); await sleep(50);
  t(!!doc.querySelector('.tk-welt') && /Mattturm/.test(doc.querySelector('.kd-titel').textContent), 'Zurück aus der Station: wieder auf der Karte des Mattturms');
  // Kapitel mit Seitenweg
  CA.KAPITEL.slice(0, 7).forEach(ch => ch.stationen.forEach(s => { P.stars[s.id] = 2; }));
  CA.weltkarte.kapitel(7); await sleep(30);
  t(doc.querySelectorAll('.wk-bonus').length >= 4 && /Extra-Stationen · freiwillig, für Gold/.test(doc.querySelector('.wk-seite').textContent), 'Fischmarkt: freiwillige Stationen am Seitenweg');
  doc.querySelector('#wk-zurueck').click(); await sleep(30);
  t(!!doc.querySelector('#weltkarte') && ort(7).classList.contains('jetzt'), '„‹ Landkarte“: zurück zur Karte, der Fischmarkt leuchtet');
  // Alles geschafft: Pokal
  CA.KAPITEL.forEach(ch => ch.stationen.forEach(s => { P.stars[s.id] = 3; }));
  CA.showHome(); await sleep(30);
  t(/🏆 Pokal/.test(doc.querySelectorAll('.wk-schild')[14].textContent) && ort(14).classList.contains('gold'), 'Alles geschafft: Turnier mit Pokal, Orte mit allen Sternen golden umrandet');

  // 28.12.: gemeinsames Schachbrett, Schachkatzen
  t(['karte-welten', 'karte-brett', 'karte-waechter'].every(b => require('fs').existsSync(require('path').join(__dirname, '..', 'bilder', b + '.webp'))) && doc.querySelectorAll('.wk-bauten [data-bau] image[href*="karte-welten"]').length === 7 && doc.querySelectorAll('.wk-bauten [data-bau] image[href*="karte-brett"]').length === 8 && doc.querySelectorAll('.wk-heim-bau image[href*="karte-welten"]').length === 1, 'Alle 15 Orte und das Zuhause stehen auf demselben Schachbrett');
  t(doc.querySelectorAll('.wk-waechter.wach').length === 7, 'Alles geschafft: alle sieben Schachkatzen jubeln');
  CA.KAPITEL[1].stationen.forEach(s => { P.stars[s.id] = 0; }); CA.showHome(); await sleep(30);
  t(doc.querySelectorAll('.wk-waechter').length === 7 && !doc.querySelector('[data-bau="k2"] .wk-waechter.wach') && !!doc.querySelector('[data-bau="k1"] .wk-waechter.wach'), 'Ohne Orden schläft die Schachkatze des Ortes');

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

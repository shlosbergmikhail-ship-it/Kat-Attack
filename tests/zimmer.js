// Katzenzimmer (Lehrkraft 12.12., UX-Konzept 1): Kätzchen wählen, Spitzname, Prolog mit Begrüßung, Zimmer mit
// Weiterlernen, Landkarte, Schrank und Regal; Orden statt Stempel, Ordensvergabe nach der ersten bestandenen Prüfung.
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
  const knopf = re => [...doc.querySelectorAll('button')].find(b => re.test(b.textContent.trim()));
  const text = () => doc.body.textContent.replace(/\s+/g, ' ');

  // 1. Erster Start: Kätzchenwahl
  t(doc.querySelectorAll('.kz-btn').length === 6 && /Wähle dein Kätzchen/.test(text()), 'Erster Start: „Wähle dein Kätzchen“ mit sechs Kätzchen');
  t(doc.querySelector('.kz-btn[aria-checked="true"]') && doc.querySelector('#kz-name').getAttribute('placeholder') === 'z. B. Flitzer' && doc.querySelector('#kz-name').maxLength === 12, 'Ein Kätzchen ist vorausgewählt, Spitzname freiwillig (höchstens 12 Zeichen)');
  doc.querySelector('.kz-btn[data-v="sw"]').click();
  t(doc.querySelector('.kz-btn[data-v="sw"]').getAttribute('aria-checked') === 'true', 'Kätzchen wählen: Schlaukopf');
  doc.querySelector('#kz-los').click();
  t(!!doc.querySelector('.kz-wahl') && !doc.querySelector('#kz-art-frage').hidden && !CA.progress().kaetzchen, 'Ohne Mädchen oder Junge geht es nicht weiter, das Spiel fragt nach');
  doc.querySelector('[data-art="w"]').click();
  doc.querySelector('#kz-name').value = '<b>Flitzer</b>';
  doc.querySelector('#kz-los').click(); await sleep(100);
  // 2. Prolog mit persönlicher Begrüßung
  const sc = doc.querySelector('.overlay.scene');
  t(sc && /Hallo, <b>Flitze/.test(sc.querySelector('.bubble').textContent) && !sc.querySelector('.bubble b b'), 'Prolog: Mira begrüßt mit dem Spitznamen (als Text, kein HTML): ' + (sc && sc.querySelector('.bubble p').textContent.slice(0, 40)));
  t(CA.progress().kaetzchen.variante === 'sw' && CA.progress().kaetzchen.name === '<b>Flitzer</', 'Kätzchen und Spitzname gespeichert (auf 12 Zeichen gekürzt)');
  doc.querySelector('.overlay [data-a=next]').click(); await sleep(30);
  t(/zweiten Platz/.test(doc.querySelector('.overlay.scene').textContent), 'Prolog Blase 2: der Baron');
  doc.querySelector('.overlay [data-a=next]').click(); await sleep(30);
  doc.querySelector('.overlay [data-a=next]').click(); await sleep(100);
  // 3. Zimmer
  t(!doc.querySelector('.overlay') && !!doc.querySelector('.zimmer'), 'Nach dem Prolog: das Zimmer');
  t(['#z-schrank', '#z-karte', '#z-regal', '#z-weiter'].every(s => doc.querySelector(s)) && /Nächster Ort: (Das )?Katzendorf/.test(text()) && /0 von 11 Orden/.test(text()), 'Zimmer: Schrank, Landkarte („Nächster Ort: Katzendorf“), Regal („0 von 11 Orden“), Weiterlernen');
  t(doc.querySelector('.namensschild') && doc.querySelector('.namensschild').textContent === '<b>Flitzer</', 'Namensschild: nur der Spitzname, solange es keinen Orden gibt');
  t(/Katzendorf · Der Turm/.test(doc.querySelector('#z-weiter').textContent), 'Weiterlernen zeigt das Ziel: Katzendorf · Der Turm');
  { // Lehrkraft 28.12.: Am Anfang ist das Zimmer aufgeräumt; Karton, Wolle, Katzenbaum und Sessel mit Tisch kommen nach und nach, je Besuch eins
    const P = CA.progress(), da = () => ['.karton.hinten', '#z-wolle', '.zi-baum', '#z-tisch'].map(s => doc.querySelector(s) ? 1 : 0).join(''), S = []; S.push(da());
    P.stars['k1-turm1b'] = 1; CA.showZimmer(); S.push(da()); const zu = !!doc.querySelector('#z-karton'); doc.querySelector('#z-karton').click(); t(zu && !doc.querySelector('#z-karton') && doc.querySelector('#z-katze').dataset.platz === 'karton' && P.kartonOffen, 'Karton: steht nach „Turm und Hindernisse“ zu im Zimmer, geht beim Antippen auf, das Kätzchen springt hinein');
    const merk = { ...P.stars }; CA.KAPITEL[0].stationen.forEach(x => { P.stars[x.id] = 1; }); for (let k = 0; k < 3; k++) { CA.showZimmer(); S.push(da()); } P.stars = merk; CA.showZimmer(); S.push(da());
    t(S.join() === '0000,1000,1100,1110,1111,1111', 'Zimmer: am Anfang aufgeräumt, dann kommt je Besuch eins dazu und bleibt (' + S.join() + ')');
    t(doc.querySelector('.zi-name').textContent === P.kaetzchen.name && !doc.querySelector('.zi-name b'), 'Bild an der Wand: der Spitzname ist dazugeschrieben, als Text'); }
  { // Lehrkraft 23.12.: Karton, Schrank oder Fensterbank; beim Antippen und bei jedem Besuch ein anderer Platz
    const wo = () => doc.querySelector('#z-katze').dataset.platz, orte = new Set([wo()]); let immerAnders = true;
    for (let k = 0; k < 40; k++) { const vor = wo(); if (k % 2) CA.showZimmer(); else doc.querySelector('#z-katze').click(); if (wo() === vor) immerAnders = false; orte.add(wo()); }
    const hal = {}; for (let k = 0; k < 60; k++) { CA.showZimmer(); (hal[wo()] = hal[wo()] || new Set()).add(doc.querySelector('#z-katze').dataset.haltung); }
    t([...hal.karton].join() === 'sitzt' && [...hal.schrank].join() === 'lang' && hal.bank.has('rolle'), 'Kätzchen: sitzt im Karton, liegt auf dem Schrank, schläft auf der Fensterbank');
    t(immerAnders && [...orte].sort().join() === 'bank,baum,fernseher,karton,schrank,sessel', 'Kätzchen: Karton, Schrank, Fensterbank, Katzenbaum, Sessel und Fernseher, jedes Mal ein anderer Platz');
  }
  { // Lehrkraft 28.12.: Wollknäuel antippen, das Kätzchen springt hin und stupst es weg, beim zweiten Mal zurück
    CA.showZimmer(); const w = () => doc.querySelector('#z-wolle'), k = () => doc.querySelector('#z-katze').dataset.platz; w().click(); const eins = k() === 'wolle' && w().classList.contains('gerollt');
    w().click(); t(eins && k() === 'wolle2' && !w().classList.contains('gerollt'), 'Wollknäuel: das Kätzchen springt hin und stupst es, hin und zurück');
  }
  { // Lehrkraft 23.12.: Im Zimmer sitzt immer das gewählte Kätzchen, auch nach „Zurück“ statt „Fertig“ im Schrank
    const vorher = { ...CA.progress().kaetzchen }, bild = () => doc.querySelector('#z-katze .kz-figur > img').getAttribute('src'); let gut = true;
    for (const v of ['creme', 'sw', 'grau', 'rot']) {
      CA.showZimmer(); doc.querySelector('#z-schrank').click(); doc.querySelector(`.kz-btn[data-v="${v}"]`).click(); doc.querySelector('#z-zimmer').click();
      for (let k = 0; k < 8; k++) { if (!bild().includes('kaetzchen-' + v) && !bild().includes('kz-' + v + '-hinten')) gut = false; CA.showZimmer(); }
    }
    t(gut, 'Schrank: gewähltes Kätzchen sitzt nach „Zurück“ im Zimmer, an jedem Platz');
    CA.progress().kaetzchen = vorher; CA.store.save(CA.progress()); CA.showZimmer();
  }
  // 4. Weiterlernen: Ankunftsszene, dann die erste Station
  doc.querySelector('#z-weiter').click(); await sleep(150);
  t(doc.querySelector('.overlay.scene') && /Katzendorf/.test(doc.querySelector('.overlay.scene').textContent), 'Weiterlernen: zuerst die Ankunft im Katzendorf');
  doc.querySelector('.overlay [data-a=skip]').click(); await sleep(300);
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  t(/Der Turm/.test(doc.querySelector('.topbar .title').textContent), 'Danach die Station „Der Turm“');
  // Fortschritt simulieren: alle Pflichtstationen in K1 vor der Prüfung geschafft
  const K1 = CA.KAPITEL[0], P = CA.progress();
  K1.stationen.forEach(s => { if (!s.boss && !s.bonus) P.stars[s.id] = 2; });
  CA.showZimmer(); await sleep(50);
  t(/Kann ich das\?/.test(doc.querySelector('#z-weiter').textContent) || /Prüfung/.test(doc.querySelector('#z-weiter').textContent), 'Alles vor der Prüfung geschafft: Weiterlernen öffnet die Prüfung (' + doc.querySelector('#z-weiter small').textContent + ')');
  const n = CA.naechsteStation(); t(n && n.st.boss, 'naechsteStation: die Prüfung von Kapitel 1');
  // Landkarte ohne Testmodus: aktueller Ort und gesperrte Orte
  CA.showHome(); await sleep(50);
  { const kap = doc.querySelectorAll('section.chapter');
    t(/Hier geht’s weiter/.test(kap[0].textContent) && kap[0].classList.contains('aktuell') && /Erst den Orden davor holen/.test(kap[1].textContent), 'Landkarte: „Hier geht’s weiter“ am Katzendorf, Mäusehafen gesperrt „Erst den Orden davor holen“');
    t(/Erst das Schachcafé schaffen/.test(kap[6].textContent), 'Nach einem Ort ohne Orden (Schachcafé): „Erst das Schachcafé schaffen“');
    t(/Die Sternorte öffnen sich nach dem Fischmarkt/.test(kap[8].textContent) && /Erst alle fünf Sternorte schaffen \(0 von 5\)/.test(kap[13].textContent), 'Liste: Sternorte „öffnen sich nach dem Fischmarkt“, Turnierlager „Erst alle fünf Sternorte schaffen (0 von 5)“'); }
  // Gespeicherter Stand: kaputte Kätzchen-Angaben werden verworfen
  t(!('kaetzchen' in CA.pruefeStand({ stars: {}, kaetzchen: { variante: 'lila', name: 'X' } })), 'Unbekannte Kätzchen-Variante im Speicher wird verworfen');
  t(CA.pruefeStand({ stars: {}, kaetzchen: { variante: 'grau', name: 'Ein sehr langer Name' } }).kaetzchen.name === 'Ein sehr lan', 'Zu langer Spitzname im Speicher wird gekürzt');
  w.close();

  // Zweiter Durchgang mit Testmodus (✓-Knopf in der Station), damit die Ordensvergabe echt durchläuft
  const dom2 = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w2) { w2.addEventListener('error', e => errors.push(e.message)); w2.HTMLCanvasElement.prototype.getContext = () => null; w2.scrollTo = () => {}; } });
  const w2 = dom2.window; await new Promise(r => w2.addEventListener('load', r)); await sleep(300);
  const C2 = w2.CatAttack, d2 = w2.document, P2 = C2.progress();
  const k2 = re => [...d2.querySelectorAll('button')].find(b => re.test(b.textContent.trim()));
  P2.kaetzchen = { variante: 'rot', name: 'Kralle' }; P2.seen = { 'prolog-start': 1, 'k1-start': 1, 'k1-vorPruefung': 1 };
  C2.KAPITEL[0].stationen.forEach(s => { if (!s.boss && !s.bonus) P2.stars[s.id] = 2; });
  C2.showZimmer(); await sleep(50); d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('#z-weiter').click(); await sleep(300); d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('[data-a="testok"]').click(); await sleep(100);
  t(d2.querySelector('.overlay') && !/Stempel|Turnierpass/.test(d2.querySelector('.overlay').textContent), 'Ergebniskarte der Prüfung: kein Stempel mehr');
  k2(/^Weiter$/).click(); await sleep(100);
  t(!!d2.querySelector('.overlay.scene'), 'Danach die Abschlussszene');
  d2.querySelector('.overlay [data-a=skip]').click(); await sleep(100);
  const ov = d2.querySelector('.overlay');
  t(ov && /Du bist jetzt Figurenkenner!/.test(ov.textContent) && /Ich kenne alle Figuren/.test(ov.textContent) && /Regal/.test(ov.textContent), 'Ordensvergabe: „Du bist jetzt Figurenkenner!“ mit Ich-kann-Satz (Kater)');
  k2(/^Weiter$/).click(); await sleep(100);
  t(/Ein Geschenk von Bäckerin Brezel/.test(d2.querySelector('.overlay').textContent), 'Nach dem Orden: Bäckerin Brezel schenkt die Glücksbrezel (21.12.)');
  k2(/^In den Schrank$/).click(); await sleep(100);
  t(!!d2.querySelector('.zimmer'), 'Nach der Ordensvergabe und dem Geschenk: zurück ins Zimmer');
  t(/1 von 11 Orden/.test(d2.querySelector('#z-regal').textContent) && d2.querySelector('#z-regal').classList.contains('neu'), 'Zimmer: Regal „1 von 11 Orden“, einmal hervorgehoben');
  t(/Neue Welt: (Der )?Mäusehafen/.test(d2.querySelector('#z-karte').textContent) && d2.querySelector('#z-karte').classList.contains('neu'), 'Zimmer: Fenster „Neue Welt: Mäusehafen“, einmal hervorgehoben');
  t(d2.querySelector('.namensschild').textContent === 'Kralle · Figurenkenner', 'Namensschild: Spitzname und Ehrentitel');
  // Regal
  d2.querySelector('#z-regal').click(); await sleep(50);
  t(d2.querySelectorAll('.orden').length === 12 && d2.querySelectorAll('.orden.on').length === 1 && /Figurenkenner/.test(d2.querySelector('.orden.on').textContent), 'Regal: elf Orden und der Pokal, einer verdient');
  d2.querySelector('[data-orden="0"]').click(); await sleep(30);
  t(/Figurenkenner/.test(d2.querySelector('.overlay').textContent) && /Das lernst du hier/.test(d2.querySelector('.overlay').textContent), 'Orden antippen: Titel, Ich-kann-Satz, Fähigkeiten');
  d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('#z-zimmer').click(); await sleep(50);
  t(!d2.querySelector('#z-regal').classList.contains('neu'), 'Nach dem Besuch ist das Regal nicht mehr hervorgehoben');
  // Landkarte
  d2.querySelector('#z-karte').click(); await sleep(50);
  { // seit 30.12. kommt der Hafenfilm nach dem Sprung aus dem Fenster
    for (let k = 0; k < 40 && !d2.querySelector('.vorspann-titel'); k++) { const s = d2.querySelector('.vs-skip'); if (s) s.click(); await sleep(50); }
    const b = d2.querySelector('.vorspann-titel button'); t(!!b, 'Nach dem Sprung aus dem Fenster: Hafenfilm und Titel'); if (b) b.click(); await sleep(150); }
  const kap = d2.querySelectorAll('section.chapter');
  t(/✓ geschafft · ♞ Orden/.test(kap[0].textContent) && /Hier geht’s weiter/.test(kap[1].textContent) && kap[1].classList.contains('aktuell'), 'Landkarte: Katzendorf geschafft (mit Orden), am Mäusehafen „Hier geht’s weiter“');
  d2.querySelector('#z-zimmer').click(); await sleep(50);
  t(!d2.querySelector('#z-karte').classList.contains('neu'), 'Nach dem Besuch ist die Landkarte nicht mehr hervorgehoben');
  // Tageszeit im Fenster (27.12.): nach der Uhr des Geräts und dem Sonnenstand
  { const F = C2.fenster, um = (m, h) => F.zeit(new Date(2026, m, 21, h, 0));
    t(['nacht', 'tag', 'nacht'].join() === [2, 12, 23].map(h => um(11, h)).join() && um(5, 19) === 'tag' && um(11, 19) === 'nacht', 'Fenster: mittags Tag, nachts Nacht, um 19 Uhr im Juni hell und im Dezember dunkel'); }
  // Schachtisch (28.12.): das Kätzchen setzt sich ans Brett, ab dem Schachcafé der Weg dorthin
  { const tisch = () => d2.querySelector('#z-tisch'), P2 = C2.progress(), merk = Object.assign({}, P2.stars);
tisch().click(); t(!tisch().classList.contains('cafe') && d2.querySelector('#z-katze').dataset.platz === 'sessel' && !!d2.querySelector('.zimmer'), 'Schachtisch: Das Kätzchen setzt sich ans Brett, man bleibt im Zimmer');
    { const r = d2.querySelector('.raum'); if (r.querySelector('.fe-blick')) t(r.querySelectorAll('.fe-fluegel').length === 2 && r.classList.contains('fe-offen') && !!r.querySelector('.fe-vorn'), 'Fenster: zwei Flügel; ohne Bewegung stehen sie gleich offen'); }
    t(d2.querySelector('.zi-name').textContent === 'Kralle', 'Bild: Der Spitzname steht bei der Katze mit dem Pokal');
    C2.KAPITEL.slice(0, 5).forEach(k => k.stationen.forEach(x => { P2.stars[x.id] = 2; })); C2.showZimmer(); await sleep(50); d2.querySelectorAll('.overlay').forEach(o => o.remove());
    const da = tisch().classList.contains('cafe'); tisch().click(); await sleep(50); t(da && /Schachcafé/.test(d2.querySelector('.kd.ck .kd-titel').textContent), 'Schachtisch: Nach dem Mattturm führt er ins Schachcafé');
    P2.stars = merk; C2.showZimmer(); await sleep(50); d2.querySelectorAll('.overlay').forEach(o => o.remove()); }
  // Schrank: Kätzchen und Spitzname ändern
  d2.querySelector('#z-schrank').click(); await sleep(50);
  t(/Schrank/.test(d2.querySelector('h1').textContent) && d2.querySelector('#kz-name').value === 'Kralle', 'Schrank: Kätzchen und Spitzname ändern');
  d2.querySelector('.kz-btn[data-v="creme"]').click(); d2.querySelector('[data-art="w"]').click(); d2.querySelector('#kz-name').value = 'Mieze'; d2.querySelector('#kz-los').click(); await sleep(50);
  t(!d2.querySelector('.overlay.scene') && d2.querySelector('.namensschild').textContent === 'Mieze · Figurenkennerin', 'Nach dem Schrank kein Prolog; Titel passt zum Mädchen: „Mieze · Figurenkennerin“');
  // Ordensvergabe nur einmal: Prüfung noch einmal bestehen
  const i0 = C2.KAPITEL[0].stationen.findIndex(s => s.boss);
  C2.openStation(0, i0); await sleep(300); d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('[data-a="testok"]').click(); await sleep(100);
  k2(/^Weiter$/).click(); await sleep(150);
  t(!d2.querySelector('.overlay') || !/Du bist jetzt/.test(d2.querySelector('.overlay').textContent), 'Wiederholte Prüfung: keine zweite Ordensvergabe');
  d2.querySelectorAll('.overlay').forEach(o => o.remove());
  // Fortschritt löschen führt zur Kätzchenwahl
  C2.showHome(); await sleep(50); const r = d2.querySelector('#reset'); r.click(); r.click(); await sleep(50);
  t(d2.querySelectorAll('.kz-btn').length === 6, 'Fortschritt löschen: wieder die Kätzchenwahl');
  t(!errors.length, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

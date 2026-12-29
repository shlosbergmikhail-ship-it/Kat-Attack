// Aufruf: npm run test:browser (läuft mit jsdom)
// Überarbeitung Kapitel 1 nach der Prüfung der Lehrkraft (6.12.2026): Hindernisregel, Zeitspiele 45 s, Brett nach den
// Figuren mit Adressen-Bild, Briefe austragen erst mit Rand, Grundstellung mit „Fertig – prüfen“ und Erdbeben-Runde,
// Bauer mit Figur statt Kiste und Vorführung, Felder antippen, Merkhilfe „T wie Turm“, Wachen-Meldung,
// Stellung aufbauen ohne Schach.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, K1 = CA.KAPITEL[0];
  new w.MutationObserver(() => { const e = doc.querySelector('.overlay .einfuehrung'); if (e) { const b = [...e.closest('.overlay').querySelectorAll('button')].find(x => x.textContent === 'Los!'); if (b) b.click(); } }).observe(doc.body, { childList: true, subtree: true });
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const nm = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const col = sq & 7, row = 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const sag = () => doc.querySelector('.say').textContent;
  // seit 8.12.: Stationen können in anderen Kapiteln stehen (Brett und Notation in Kapitel 6)
  const oeffne = async (id, ms = 300) => { const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(ms); };
  const finde = id => [...CA.KAPITEL, ...(CA.PARKPLATZ ? [CA.PARKPLATZ] : [])].flatMap(c => c.stationen).find(s => s.id === id);
  const figuren = () => [...doc.querySelectorAll('#board [data-p]')].map(d => ({ p: d.dataset.p, sq: idx(d.dataset.sq) }));
  const knopf = re => [...doc.querySelectorAll('.overlay button, .tray button')].find(x => re.test(x.textContent));

  // 1. Hindernisregel: in allen Sammel- und Rennstationen stehen Kisten im Weg
  {
    const leer = new w.Set();
    let n = 0, mitKisten = 0, imWeg = 0, laenger = 0, farbe = 0, farbeN = 0;
    for (const ch of CA.KAPITEL) for (const st of ch.stationen) {
      const gens = st.typ === 'collect' ? (st.runden || []).filter(r => r.gen).map(r => [r.figur || st.figur, r.gen]) : st.typ === 'race' && st.gen ? [[st.figur, st.gen]] : [];
      for (const [typ, g] of gens) {
        if (!g.walls) continue;
        for (let i = 0; i < 40; i++) {
          const R = CA.genCollect(typ, g); n++;
          if (!R.walls.length) continue; mitKisten++;
          const punkte = [R.start, ...R.fish, ...R.mice];
          if (R.walls.every(q => punkte.some(s => w.soloMoves(typ, s, leer, leer).includes(q)))) imWeg++;
          const ohne = CA.plan(typ, R.start, R.fish, R.mice, new w.Set(), new w.Map(R.guards));
          if (!ohne || ohne.moves < R.opt) laenger++;
          if (g.sameColor) { farbeN++; const col = s => ((s & 7) + (s >> 3)) % 2; if (R.walls.every(q => col(q) === col(R.start))) farbe++; }
        }
      }
    }
    t(mitKisten >= n * 0.97, `Hindernisse: ${mitKisten} von ${n} Brettern haben Kisten (Ausweichlösung ohne Kisten höchstens 3 %)`);
    t(imWeg === mitKisten, `Jede Kiste liegt auf einer Zuglinie vom Start oder von einem Tier (${imWeg}/${mitKisten})`);
    t(laenger === mitKisten, `Die Kisten machen den kürzesten Weg immer länger (${laenger}/${mitKisten})`);
    t(farbe === farbeN && farbeN > 0, `Läufer: Kisten nur auf der Feldfarbe des Läufers (${farbe}/${farbeN})`);
  }
  // 2. Zeitspiele 45 s
  {
    const rennen = K1.stationen.filter(s => s.typ === 'race'), bedroht = finde('k2-bedroht');
    t(rennen.length === 3 && rennen.every(s => s.zeit === 45 && /45 Sekunden/.test(s.intro)), 'Rennen für Turm, Läufer, Dame (König: Bauernrutsche; seit 11.12.): je 45 Sekunden');
    t(!K1.stationen.find(s => s.id === 'k1-turm2').gen.wachen, 'Turm-Rennen ohne Wachen (die werden erst beim Läufer erklärt)');
    t(bedroht.zeit === 45 && /45 Sekunden/.test(bedroht.intro), '„Wer ist bedroht?“: 45 Sekunden');
  }
  // 3. Reihenfolge und Texte
  {
    const ids = K1.stationen.map(s => s.id), pos = id => ids.indexOf(id);
    // seit 8.12.2026: Brett, Feldnamen und Notation am Anfang von Kapitel 6 (Gruppe „Brett und Notation“)
    const K6 = CA.KAPITEL.find(c => c.id === 'k6'), ids6 = K6.stationen.map(s => s.id);
    const block = ['k1-brett1', 'k1-brett2', 'k2-kontrolle', 'k1-buchstaben', 'k1-aufbau', 'k2-zuglesen', 'k2-zugschreiben', 'k4-notation', 'k4-notation2'];
    // seit 14.12.2026 (Lehrkraft, Lernpfad-Umbau): Feldnamen, Notation, Rochade und en passant im Turnierlager (Kapitel 13),
    // Feldkontrolle (Worauf passt die Figur auf?, Das Feld erobern) als freiwilliges Aufwärmen in der Zirkuswiese
    // seit 19.12.2026 (Paket 4): „Worauf passt die Figur auf?“ als Kür im Mäusehafen
    const KL = CA.KAPITEL.find(c => c.id === 'kl').stationen.map(s => s.id), K7 = CA.KAPITEL.find(c => c.id === 'k7').stationen.map(s => s.id), K2 = CA.KAPITEL.find(c => c.id === 'k2').stationen.map(s => s.id);
    t(pos('k1-wer') < 0 && ['k1-brett1', 'k1-brett2', 'k1-zaehlen', 'k1-buchstaben', 'k1-aufbau'].every(x => pos(x) < 0) && block.every(id => !ids6.includes(id) && (KL.includes(id) || K7.includes(id) || K2.includes(id))) && ['k4-rochade', 'k4-ep'].every(id => KL.includes(id)) && ids6[0] === 'k2-werte', 'Feldnamen, Notation, Rochade und en passant im Turnierlager, Feldkontrolle in der Zirkuswiese (14.12.), Felder zählen im Mäusehafen (19.12.); Kapitel 1 geht von den Figuren direkt zur Grundstellung');
    t(pos('k1-aufstellung') === pos('k1-bauer3') + 1, 'Nach „Bauer wird Dame“ kommt gleich die Grundstellung');
    const vorK6 = CA.KAPITEL.slice(0, 5).flatMap(ch => ch.stationen);
    t(vorK6.every(s => !/\b[a-h][1-8]\b/.test((s.intro || '') + JSON.stringify((Array.isArray(s.runden) ? s.runden : []).map(r => (r && (r.text || '') + (r.erklaerung || '')) || '')))), 'Kapitel 1–5: kein Einführungs- oder Aufgabentext nennt einen Feldnamen');
    const b1 = CA.findStation('k1-brett1').st.intro;
    t(/Straße/.test(b1) && /Hausnummer/.test(b1) && /a1 ist immer dunkel/.test(b1) && /links unten/.test(b1) && /Reihen 1 und 2/.test(b1), 'Felder finden: Adressen-Bild, a1 dunkel links unten, Weiß auf den Reihen 1 und 2');
    t(/nach vorn, nie zurück/.test((w.SPRECHBUCH || {})['k1-bauer1-demo-1'].join()), 'Der Bauer: „nie zurück“ gleich in der Vorführung');
    t(/Dort passiert etwas/.test(K1.stationen[pos('k1-bauer3')].intro) && K1.stationen[pos('k1-bauer3')].intro.split(' ').length <= 24, 'Bauer wird Dame: kurzer Text ohne eigenes Fenster (Lehrkraft 24.12.)');
  }
  // 3b. Randbeschriftung von Anfang an (Lehrkraft 12.12.; vorher erst ab Kapitel 6)
  {
    const zahl = [];
    for (const id of ['k1-turm1', 'k1-aufstellung', 'k2-angegriffen', 'k1-zaehlen']) { await oeffne(id, 300); zahl.push(doc.querySelectorAll('#board .co').length); }
    t(zahl.every(n => n === 16), 'Brettrand mit a–h und 1–8 in allen Kapiteln (' + zahl.join('/') + ')');
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
  }
  // 4. Fische finden (Runde 2: Brezel ruft die Adresse, alle mit Rand, 8 Fische, Zeit nur als Rekord)
  {
    const st = finde('k1-brett2');
    t(st.titel === 'Fische finden' && st.runden === 8 && st.coords && st.rekord && !st.zeit, 'Fische finden: 8 Fische, mit Rand, Zeit nur als Rekord');
    await oeffne('k1-brett2', 300);
    { const los = knopf(/^Los!$/); if (los) los.click(); await sleep(100); }
    t(doc.querySelectorAll('#board .co').length > 0 && /Brezel ruft: „Da liegt noch ein Fisch! Straße [a-h], Hausnummer [1-8]/.test(sag()), 'Auftrag als Adresse: ' + sag());
    for (let k = 0; k < 8; k++) { const m = sag().match(/Tippe auf ([a-h][1-8])/); tap(idx(m[1])); await sleep(750); }
    await sleep(300);
    const ov = doc.querySelector('.overlay');
    t(ov && /Alles richtig/.test(ov.textContent) && /Sekunden/.test(ov.textContent) && CA.starsOf('k1-brett2') === 3, 'Alle acht Fische gefunden, 3 Sterne ohne Zeitdruck: ' + (ov && ov.textContent.replace(/\s+/g, ' ').slice(0, 90)));
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
  }
  // 4b. Felder finden: erst Straße, dann Hausnummer; danach direkt, bei Fehlern leuchtet die Spur
  {
    await oeffne('k1-brett1', 13900); // seit 7.12.: erst die Vorführung mit c4
    const ziel = () => idx(sag().match(/Gesucht: ([a-h][1-8])|Tippe auf ([a-h][1-8])/).slice(1).find(Boolean));
    let q = ziel();
    t(/Tippe zuerst irgendwo in die Straße/.test(sag()), 'Felder finden: erst die Straße: ' + sag().slice(0, 80));
    tap(((q & 7) + 1) % 8); await sleep(30);
    t(/Gesucht ist die Straße/.test(sag()), 'Falsche Straße wird erklärt');
    tap(q & 7 | ((q >> 3) === 0 ? 8 : 0)); await sleep(30);
    t(/Jetzt die Hausnummer/.test(sag()) && doc.querySelectorAll('#board .m-zone').length === 8, 'Richtige Straße leuchtet, jetzt die Hausnummer');
    tap(q); await sleep(1100); // das gefundene Haus leuchtet kurz grün
    for (let k = 1; k < 4; k++) { q = ziel(); tap(q); await sleep(20); tap(q); await sleep(1100); }
    q = ziel();
    t(/^Tippe auf [a-h][1-8]\.$/.test(sag()), 'Ab der fünften Aufgabe direkt: ' + sag());
    tap(q ^ 7 ^ 56); await sleep(1000);
    t(doc.querySelectorAll('#board .m-zone').length === 15, 'Fehler: Straße und Reihe leuchten als Spur (15 Felder)');
  }
  // 5. Sicherer König: Schlagen einer Wache bekommt eine eigene Meldung
  {
    let gefunden = false;
    for (let v = 0; v < 120 && !gefunden; v++) {
      await oeffne('k1-koenig4', 120);
      const F = figuren(), K = F.find(f => f.p === 'K'), wachen = F.filter(f => f.p !== 'K');
      const W = wachen.find(f => Math.max(Math.abs((f.sq & 7) - (K.sq & 7)), Math.abs((f.sq >> 3) - (K.sq >> 3))) === 1);
      if (!W) continue;
      tap(K.sq); tap(W.sq); await sleep(60);
      gefunden = true;
      t(/Die Wachen darfst du hier nicht schlagen/.test(sag()), 'Sicherer König: Wache schlagen → ' + sag());
    }
    if (!gefunden) t(false, 'Sicherer König: keine Stellung mit Wache neben dem König gefunden');
  }
  // 6. Der Bauer: Runde 4 mit schwarzer Figur, davor die Vorführung mit zwei weißen Bauern
  {
    const S4 = K1.stationen.find(s => s.id === 'k1-bauer-stopp'), r4 = S4.runden[0];
    t(!r4.walls && !r4.wachen && r4.stopper && r4.stopper[0][1] === 'n' && S4.demo === 'zweiBauern', 'Bauer und Hindernis: schwarzer Springer steht nur im Weg (keine Wache, 11.12.), Vorführung davor');
    CA.progress().seen['demo-p'] = 1; delete CA.progress().seen['demo-zweiBauern'];
    await oeffne('k1-bauer1', 100);
    const ziehe = async (a, b) => { tap(idx(a)); tap(idx(b)); await sleep(60); };
    for (let i = 0; i < 100 && !/Runde 1\/3/.test(doc.querySelector('.counter').textContent); i++) await sleep(150); // Vorführung der Gangart
    await sleep(200);
    await ziehe('e2', 'e4'); await sleep(1000);
    await ziehe('d2', 'd3'); await ziehe('d3', 'd4'); await ziehe('d4', 'd5'); await sleep(1000);
    await ziehe('b3', 'b4'); await ziehe('b4', 'b5'); await ziehe('b5', 'b6'); await ziehe('b6', 'b7'); await sleep(1300);
    t(CA.starsOf('k1-bauer1') >= 2, 'Bauer und Fische: drei Runden geschafft');
    const FI = CA.findStation('k1-bauer-stopp'); doc.querySelectorAll('.overlay').forEach(o => o.remove()); delete CA.progress().stars['k1-bauer-stopp']; CA.openStation(FI.ci, FI.i, { vorfuehrung: true }); await sleep(500);
    t(/Bauern blockieren sich/.test(doc.querySelector('.topbar .title').textContent) && !/\d\./.test(doc.querySelector('.topbar .title').textContent), 'Vorführung „Bauern blockieren sich“ ohne Nummer');
    const zwei = figuren().filter(f => f.p === 'P').length === 2;
    t(zwei && /Der vordere Bauer versperrt/.test(sag()), 'Vorführung: zwei weiße Bauern hintereinander');
    for (let i = 0; i < 140 && !doc.querySelector('.overlay'); i++) await sleep(150);
    t(/Stein 2/.test((doc.querySelector('.overlay') || {}).textContent || '') && !CA.starsOf('k1-bauer-stopp'), 'Nach der Vorführung: „Auf Stein 2 wartet …“, keine Sterne');
    await oeffne('k1-bauer-stopp', 400);
    const F = figuren();
    t(F.some(f => f.p === 'n' && f.sq === idx('g3')) && F.filter(f => f.p === 'P').length === 2, 'Bauer und Hindernis: zwei Bauern, vor einem steht der schwarze Springer');
    tap(idx('g2')); await sleep(60); t(/steht jemand vor dem Bauern/.test(sag()), 'Der versperrte Bauer kommt nicht weiter: ' + sag());
    await ziehe('c2', 'c4'); await ziehe('c4', 'c5'); await sleep(1200);
    await ziehe('b2', 'b4'); await ziehe('b4', 'b5'); await ziehe('b5', 'b6'); await sleep(2400);
    t(doc.querySelector('.overlay') && CA.starsOf('k1-bauer-stopp') >= 2, 'Bauer und Hindernis geschafft (' + CA.starsOf('k1-bauer-stopp') + ' Sterne)');
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
  }
  // 7. Die Grundstellung: alles weggefegt, erst prüfen am Ende, dann Erdbeben auf Zeit
  {
    const HOME = { R: ['a1', 'h1'], N: ['b1', 'g1'], B: ['c1', 'f1'], Q: ['d1'], K: ['e1'], P: ['a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2'] };
    await oeffne('k1-aufstellung', 300);
    // seit 20.12.: Runde 1 bleibt stehen, bis das Kind „Ich hab’s mir gemerkt“ tippt
    await sleep(5500); t(doc.querySelectorAll('#board [data-p]').length === 32 && !!doc.querySelector('.tray [data-gemerkt]'), 'Grundstellung bleibt stehen, bis „Ich hab’s mir gemerkt“ getippt ist');
    doc.querySelector('.tray [data-gemerkt]').click(); await sleep(1800);
    t(figuren().length === 0, 'Grundstellung: alles weggefegt, auch die Bauern');
    const pruefKnopf = () => doc.querySelector('.tray [data-pruefen]');
    t(doc.querySelectorAll('.tray [data-t]').length === 6 && pruefKnopf() && pruefKnopf().disabled, 'Sechs Figurenarten unten, „Fertig – prüfen“ erst gesperrt');
    t([...doc.querySelectorAll('.tray [data-t]')].slice(0, 5).map(x => x.dataset.t).join('') !== 'RNBQK', 'Auswahl unten gemischt: ' + [...doc.querySelectorAll('.tray [data-t]')].map(x => x.dataset.t).join(''));
    // absichtlich Springer und Läufer vertauscht
    const plan = { ...HOME, N: ['c1', 'f1'], B: ['b1', 'g1'] };
    for (const [typ, felder] of Object.entries(plan)) { doc.querySelector(`.tray [data-t="${typ}"]`).click(); for (const f of felder) { tap(idx(f)); await sleep(5); } }
    t(!pruefKnopf().disabled, 'Alle 16 Figuren stehen, „Fertig – prüfen“ ist frei');
    pruefKnopf().click(); await sleep(50);
    t(/roten Felder/.test(sag()) && doc.querySelectorAll('#board .m-bad').length === 4, 'Prüfen: vier Figuren rot markiert: ' + sag());
    // umstellen durch Tauschen: Figur antippen, dann Ziel antippen
    for (const [a, b] of [['c1', 'b1'], ['f1', 'g1']]) { tap(idx(a)); tap(idx(b)); await sleep(5); }
    pruefKnopf().click(); await sleep(3600);
    const ov = doc.querySelector('.overlay');
    t(ov && /Erdbeben/.test(ov.textContent), 'Runde 2: Erdbeben wird angekündigt');
    knopf(/^Los!$/).click(); await sleep(400);
    // seit 9.12.: erst „Ich hab’s mir gemerkt“, dann das Erdbeben
    t(/Hast du sie dir gemerkt/.test(sag()) && figuren().filter(f => f.p === f.p.toUpperCase()).every(f => (f.sq >> 3) <= 1), 'Vor dem Erdbeben: Grundstellung steht, Frage „Hast du sie dir gemerkt?“');
    knopf(/^Ich hab’s mir gemerkt$/).click(); await sleep(1800);
    const F = figuren().filter(f => f.p === f.p.toUpperCase());
    t(F.length === 16 && F.every(f => (f.sq >> 3) >= 2 && (f.sq >> 3) <= 5), 'Nach dem Erdbeben: alle 16 weißen Figuren durcheinander auf den Reihen 3 bis 6');
    // aufräumen: jede Figur auf ein freies Zielfeld ihrer Art
    for (let n = 0; n < 40; n++) {
      const jetzt = figuren(), belegt = new Map(jetzt.map(f => [f.sq, f.p]));
      const falsch = jetzt.find(f => !HOME[f.p].map(idx).includes(f.sq));
      if (!falsch) break;
      const ziel = HOME[falsch.p].map(idx).find(q => belegt.get(q) !== falsch.p);
      tap(falsch.sq); tap(ziel); await sleep(5);
    }
    pruefKnopf().click(); for (let n = 0; n < 60 && !(doc.querySelector('.overlay') && /aufgeräumt/.test(doc.querySelector('.overlay').textContent)); n++) await sleep(100); // erst die Feier, dann die Karte
    const ov2 = doc.querySelector('.overlay');
    t(ov2 && /Erdbeben in \d+ Sekunden aufgeräumt/.test(ov2.textContent) && CA.starsOf('k1-aufstellung') === 2, 'Grundstellung fertig: ' + (ov2 && ov2.textContent.replace(/\s+/g, ' ').slice(0, 120)) + ' (' + CA.starsOf('k1-aufstellung') + ' Sterne)');
    t(typeof CA.progress().rekorde['k1-aufstellung'] === 'number', 'Rekord gespeichert: ' + CA.progress().rekorde['k1-aufstellung'] + ' s');
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
  }
  // 8. Wie viele Felder: antippen statt zählen
  {
    await oeffne('k2-zaehlen-kurz', 300); // 25.12.: „Worauf passt die Figur auf?“ liegt im Parkplatz, gleicher Spieltyp
    const F = figuren(), fig = F[0], typ = fig.p.toLowerCase();
    const ziele = w.soloMoves(typ, fig.sq, new w.Set(), new w.Set());
    t(doc.querySelector('.tray [data-a="fertig"]') && /Tippe alle Felder an/.test(sag()) && /kontrolliert/.test(CA.findStation('k1-zaehlen').st.intro) && /* 25.12.: Die Erklärung steht auf der Karte mit „Los!“ */ doc.querySelector('.topbar .title').textContent.includes('Worauf passt die Figur auf?'), 'Worauf passt die Figur auf?: antippen, „kontrolliert“ erklärt');
    for (const z of ziele) { tap(z); await sleep(3); }
    doc.querySelector('.tray [data-a="fertig"]').click(); await sleep(50);
    t(new RegExp(`Richtig, alle ${ziele.length} Felder`).test(sag()), 'Alle Felder angetippt: ' + sag());
    await sleep(2000); t(!!doc.querySelector('.bn-weiter') && /Richtig/.test(sag()), 'Die Lösung bleibt stehen, bis das Kind auf „Weiter“ tippt'); doc.querySelector('.bn-weiter').click(); await sleep(1200);
    const G = figuren()[0]; tap(w.soloMoves(G.p.toLowerCase(), G.sq, new w.Set(), new w.Set())[0]);
    doc.querySelector('.tray [data-a="fertig"]').click(); await sleep(50);
    t(/^Fast geschafft!/.test(sag()) && doc.querySelectorAll('#board .m-fehlt').length > 0, 'Felder vergessen: gelb markiert: ' + sag());
  }
  // 9. Figuren-Buchstaben: Merkhilfe
  {
    await oeffne('k1-buchstaben', 200);
    const karte = () => (doc.querySelector('.tray .merk') || {}).textContent || '';
    await sleep(3700);
    t(/K wie König/.test(karte()) && /K wie König/.test(sag()), 'Merkhilfe beginnt nach der Erklärung: ' + karte());
    await sleep(3200 * 2);
    t(/T wie Turm/.test(karte()), 'Merkhilfe langsamer (3,2 s je Karte): ' + karte());
    await sleep(3200 * 3 + 4500);
    t(!doc.querySelector('.tray .merk') && /Welche|Buchstabe|Tippe|Schachspieler/.test(sag()), 'Danach beginnen die Fragen: ' + sag().slice(0, 60));
  }
  // 11. Springer-Ziele: Springer steht am Ende sichtbar auf dem Ziel; danach der Stein „Pferde parken“
  {
    await oeffne('k1-springer2', 300);
    const N = () => figuren().filter(f => f.p === 'N');
    let aufZiel = true;
    for (let k = 0; k < 5; k++) {
      const von = N()[0].sq, zielEl = doc.querySelector('#board [data-kind="target"]'), z = idx(zielEl.dataset.sq);
      const weg = CA.shortestPath ? CA.shortestPath('n', von, z) : null;
      // kürzesten Weg selbst suchen
      const prev = new Map([[von, -1]]), Q = [von]; while (Q.length) { const q = Q.shift(); if (q === z) break; for (const n of w.soloMoves('n', q, new w.Set(), new w.Set())) if (!prev.has(n)) { prev.set(n, q); Q.push(n); } }
      const pfad = []; for (let c = z; c !== -1; c = prev.get(c)) pfad.unshift(c);
      for (let i = 1; i < pfad.length; i++) { tap(pfad[i - 1]); tap(pfad[i]); await sleep(30); }
      await sleep(100);
      if (!N().some(f => f.sq === z)) aufZiel = false;
      await sleep(900);
    }
    t(aufZiel, 'Springer-Ziele: Der Springer steht nach dem letzten Sprung sichtbar auf dem Ziel');
    await sleep(900);
    // Lehrkraft 21.12.: „Pferde parken“ ist ein eigener Stein
    t(CA.starsOf('k1-springer2') > 0 && N().length <= 1, 'Springer-Ziele endet nach dem fünften Ziel (Parken ist ein eigener Stein)');
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
    await oeffne('k1-springer-parken', 300);
    t(N().length === 8 && N().every(f => (f.sq >> 3) === 0) && /^Parke alle acht Springer/.test(sag()), 'Pferde parken: acht Springer auf Reihe 1, ohne „Zum Schluss“');
    // absichtlich viele Umwege (40 Sprünge hin und her) und ein Tipp: trotzdem drei Sterne (Lehrkraft 23.12.)
    doc.querySelector('[data-a="tip"]').click(); await sleep(50);
    for (let i = 0; i < 20; i++) { tap(1); tap(18); await sleep(10); tap(18); tap(1); await sleep(10); }
    let n = 0;
    while (n < 200 && N().some(f => (f.sq >> 3) !== 7)) {
      const P2 = N(), belegt = new Set(P2.map(f => f.sq)); let best = null;
      for (const f of P2.filter(x => (x.sq >> 3) !== 7)) {
        const prev = new Map([[f.sq, -1]]), Q = [f.sq];
        while (Q.length) { const q = Q.shift(); if ((q >> 3) === 7 && !belegt.has(q)) { let c = q, d = 0; while (prev.get(c) !== f.sq) { c = prev.get(c); d++; } if (!best || d < best.d) best = { von: f.sq, nach: c, d }; break; } for (const z of w.soloMoves('n', q, new w.Set(), new w.Set())) if (!prev.has(z) && !belegt.has(z)) { prev.set(z, q); Q.push(z); } }
      }
      if (!best) break;
      tap(best.von); tap(best.nach); await sleep(15); n++;
    }
    await sleep(1500);
    const ov = doc.querySelector('.overlay');
    t(ov && /Pferde geparkt mit [78]\d Sprüngen/.test(ov.textContent) && CA.starsOf('k1-springer-parken') === 3, 'Alle Pferde geparkt, trotz Umwegen und Tipp drei Sterne: ' + (ov && ov.textContent.replace(/\s+/g, ' ').slice(0, 140)));
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
  }
  // 12. Nachtrag (Johannes): Grundstellung mit Ziehen, keine doppelte Frage bei den Buchstaben, Stellungen erst ohne Bauern
  {
    const zieheMaus = (a, z) => {
      const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
      const pt = q => ({ x: (q & 7) * 100 + 50, y: (7 - (q >> 3)) * 100 + 50 });
      const ev = (type, q, dx = 0) => { const p = pt(q); const e = new w.MouseEvent(type, { bubbles: true, clientX: p.x + dx, clientY: p.y }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); };
      ev('pointerdown', a); ev('pointermove', a, 20); ev('pointermove', z); ev('pointerup', z);
    };
    await oeffne('k1-aufstellung', 300); await sleep(300); doc.querySelector('.tray [data-gemerkt]').click(); await sleep(1800);
    doc.querySelector('.tray [data-t="R"]').click(); tap(idx('a1')); await sleep(20);
    zieheMaus(idx('a1'), idx('h1')); await sleep(50);
    t(figuren().some(f => f.p === 'R' && f.sq === idx('h1')) && !figuren().some(f => f.sq === idx('a1')), 'Grundstellung: Figur lässt sich mit gedrückter Maus ziehen');
    // Buchstaben: in 6 Durchgängen nie zweimal hintereinander dieselbe Figur
    const st = finde('k1-buchstaben'), ob = CA.findStation('k1-buchstaben');
    const LB = { K: 'k', D: 'q', T: 'r', L: 'b', S: 'n' };
    let doppelt = 0, fragen = 0;
    for (let v = 0; v < 6; v++) {
      CA.openStation(ob.ci, ob.i, { st: { ...st, merkhilfe: false } }); await sleep(250);
      let vorher = null;
      for (let k = 0; k < st.runden; k++) { // seit 14.12. (Turnierlager): 6 Runden
        const text = sag(); let typ;
        const nenn = doc.querySelectorAll('.tray [data-a]').length > 0;
        if (nenn) { typ = figuren()[0].p.toLowerCase(); const L = { k: 'K', q: 'D', r: 'T', b: 'L', n: 'S', p: 'kein' }[typ]; doc.querySelector(`.tray [data-a="${L}"]`).click(); }
        else { const m = text.match(/steht „([KDTLS])“/); typ = m ? LB[m[1]] : 'p'; const f = figuren().find(x => x.p.toLowerCase() === typ); tap(f.sq); }
        fragen++; if (typ === vorher) doppelt++; vorher = typ;
        await sleep(1500);
      }
      doc.querySelectorAll('.overlay').forEach(o => o.remove());
    }
    t(doppelt === 0 && fragen === 6 * st.runden, `Figuren-Buchstaben: ${fragen} Fragen, nie zweimal hintereinander dieselbe Figur (${doppelt})`);
    let mitBauer = 0;
    for (let v = 0; v < 15; v++) { await oeffne('k1-aufbau', 120); const txt = (doc.querySelector('.tray .aufbau-text') || {}).textContent || ''; if (/(:|,)\s*[a-h][1-8]\b/.test(txt)) mitBauer++; }
    t(mitBauer === 0, `Stellung aufbauen: die ersten Stellungen ohne Bauern (15 geprüft, ${mitBauer} mit Bauer)`);
  }
  // 10. Stellung aufbauen: kein König im Schach
  {
    let schach = 0; for (let i = 0; i < 400; i++) { const s = CA.notation.zufallsStellung(2 + (i % 4), 'w', { ohneSchach: true }); if (w.inCheck(s, 'w') || w.inCheck(s, 'b')) schach++; }
    t(schach === 0, `Stellung aufbauen: 400 Zufallsstellungen, kein König im Schach (${schach})`);
  }
  if (errors.length) { fehl++; console.log('FEHL Skriptfehler:\n  ' + errors.slice(0, 5).join('\n  ')); }
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();

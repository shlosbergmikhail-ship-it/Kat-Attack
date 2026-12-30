// Dorfkarte für Kapitel 1 (Lehrkraft 18.12.2026): Figuren-Länder mit Wegen in der Gangart der Figur, Abstecher,
// Brücken, Nebel. Pflicht und freiwillig kommen unverändert aus der App (Überspringen für Starke).
const fs = require('fs');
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
  const CA = w.CatAttack, doc = w.document, KD = CA.katzendorf;
  let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const P = CA.progress(); P.kaetzchen = { variante: 'grau', name: '' }; P.seen = { 'prolog-start': 1, 'k1-start': 1 };
  const weg = () => doc.querySelectorAll('.overlay').forEach(o => o.remove());
  const mira = () => (doc.querySelector('#kd-mira') || {}).textContent || '';
  const stein = (id, k = 0) => doc.querySelectorAll(`.kd-stein[data-kd="${id}"]`)[k];
  const abs = id => doc.querySelector(`.kd-abs[data-kd="${id}"]`);

  t(!!KD && KD.LAENDER.length === 7, 'Sieben Länder: Turm, Läufer, Dame, König, Springer, Bauer, Dorfplatz');
  // Jede Station von Kapitel 1 steht genau einmal auf der Karte
  { const alle = KD.LAENDER.flatMap(L => [...L.teile.filter(x => !x.demo).map(x => x.id), ...L.abs.flatMap(x => (x.wahl ? x.wahl.flatMap(y => y.ids) : [x.id]))]).sort(); // 26.12.: ein Gebäude für beide Beben
    const k1 = CA.KAPITEL[0].stationen.map(s => s.id).sort();
    t(JSON.stringify(alle) === JSON.stringify(k1), 'Alle Stationen von Kapitel 1 stehen genau einmal auf der Karte (' + alle.length + ')'); }
  // Steine = Runden der Figuren-Station (mit Vorführung ein Stein mehr)
  // Lehrkraft 21.12.: Turm, Läufer, Dame, König je Steine 0–4 (0+1 eine Station), Rennen als Extra-Station daneben
  { const ohne = L => L.teile.filter(x => !x.demo), T0 = ohne(KD.LAENDER[0]);
    t(KD.LAENDER.slice(0, 4).every((L, i) => ohne(L).length === (i === 2 ? 3 : 4) && L.teile[0].demo && L.teile.map(x => x.nr.join('')).join(',') === (i === 2 ? '▶,1,2,3' : '▶,1,2,3,4') && L.abs.length === 1 && CA.findStation(L.abs[0].id).st.bonus && /^(race|rutsche)$/.test(CA.findStation(L.abs[0].id).st.typ))
      && T0.map(x => x.id).join() === 'k1-turm1,k1-turm1b,k1-turm-farbroller,k1-turm-lab', 'Turm, Läufer, König: Steine ▶, 1 bis 4, Dame bis 3 (Johannes 30.12.: ein Labyrinth statt zwei), und die Rennbahn als Extra-Station');
    const st = id => CA.findStation(id).st;
    t(st('k1-turm1').runden.length === 3 && st('k1-turm1').runden[2].fish.length === 4 && !st('k1-turm1').runden[2].walls && st('k1-turm1b').runden.length === 3 && st('k1-turm1b').runden.every(r => r.walls || (r.gen && r.gen.walls))
      && st('k1-turm-farbroller').typ === 'wischmopp' && st('k1-turm-lab').hell === 2 && st('k1-turm-lab').anzahl === 3 && st('k1-turm-lab').dunkelPflicht && st('k1-turm-lab').bereit && st('k1-turm-lab').stufen.every(x => x[1] >= 3) && !CA.KAPITEL[0].ueberspringen,
      'Turm: Stein 1 mit drei Runden (die dritte mit 4 Fischen ohne Kisten), Stein 2 mit Kisten, Stein 3 Großputz, Stein 4 Labyrinth (hell, hell, dunkel); kein Überspringen mehr');
    // Lehrkraft 21.12.: Springer ▶0+1 Fische (4 Runden, ohne Hindernisse), 2 Ziele, 3 Parken, 4 Pferderennen; Pferdeäpfel Bonus
    // Lehrkraft 22.12.: Läufer ▶1 Fische, 2 Hindernisse, 3 Labyrinth (hell, hell, dunkel), 4 Katzen-Disco
    const LL = KD.LAENDER[1];
    t(ohne(LL).map(x => x.id).join() === 'k1-laeufer1,k1-laeufer1b,k1-laeufer-lab,k1-laeufer-disco' && ohne(LL)[3].symbol === 'disco'
      && st('k1-laeufer-lab').hell === 2 && st('k1-laeufer-lab').anzahl === 3 && st('k1-laeufer-lab').dunkelPflicht && st('k1-laeufer-disco').typ === 'disco' && !st('k1-laeufer-disco').bonus,
      'Läufer: Stein 3 ein Labyrinth (zweimal hell, einmal dunkel), Stein 4 die Katzen-Disco');
    const S4 = KD.LAENDER[4];
    t(ohne(S4).map(x => x.id).join() === 'k1-springer1,k1-springer2,k1-springer-parken,k1-pferderennen' && S4.teile.map(x => x.nr.join('')).join(',') === '▶,1,2,3,4'
      && S4.abs.length === 1 && S4.abs[0].id === 'k1-kekse' && st('k1-kekse').bonus && st('k1-kekse').typ === 'kekse' && st('k1-pferderennen').typ === 'pferderennen' && st('k1-springer-parken').nurParken
      && st('k1-springer1').runden.length === 4 && st('k1-springer1').runden.every(r => !r.walls) && !st('k1-springer2').parken,
      'Springer: Steine ▶1 Fische, 2 Ziele, 3 Parken, 4 Pferderennen; Brezels Buchstabenkekse als Bonus daneben');
    // Lehrkraft 24.12.: Bauern-Feld mit fünf Steinen, zwei davon Vorführungen
    const B = KD.LAENDER[5]; t(B.teile.map(x => (x.demo ? '▶' : x.nr[0]) + x.id).join() === '▶k1-bauer1,1k1-bauer1,▶k1-bauer-stopp,2k1-bauer-stopp,3k1-bauer3', 'Bauern-Feld: ▶ Bauer, 1 Fische, ▶ blockieren, 2 Hindernis, 3 Bauer wird Dame');
    const nr = id => { const o = CA.findStation(id); return CA.intern.stationsNummer(CA.KAPITEL[0], o.i); };
    t(KD.LAENDER.every(L => L.teile.every(x => x.demo || !x.nr || String(nr(x.id)) === x.nr[0])) && nr('k1-turm2') === '' && nr('k1-boss') === '', 'Die Nummer im Titel ist immer die Zahl auf dem Stein, Extra-Stationen haben keine'); }

  // Landkarte: Knopf „Ins Katzendorf“, Liste aufklappbar
  CA.showHome(); await sleep(50);
  t(!!doc.querySelector('#kd-rein') && !!doc.querySelector('section.chapter details.kd-liste .st-btn'), 'Landkarte: „🏡 Ins Katzendorf“, die Stationen stehen aufklappbar darunter');
  doc.querySelector('#kd-rein').click(); await sleep(50);
  // Lehrkraft 18.12. nachmittags: kein Kachel-Bildschirm mehr, direkt ins aktuelle Land
  t(!doc.querySelector('.kd-kachel') && !!doc.querySelector('.kd-welt') && /‹ Landkarte/.test(doc.querySelector('#kd-zurueck').textContent), 'Ins Katzendorf: direkt ins aktuelle Land (ohne Kachel-Seite), „‹ Landkarte“ führt zurück');
  t(doc.querySelector('#app').classList.contains('kd-view'), 'Dorfkarte: breite Ansicht');
  t(/Turm-Land/.test(doc.querySelector('.kd-titel').textContent) && /Willkommen im Turm-Land/.test(mira()), 'Turm-Land: Mira begrüßt und zeigt auf den leuchtenden Stein');
  t(stein('demo:k1-turm1').classList.contains('jetzt') && !!stein('demo:k1-turm1').querySelector('img[src*="vorfuehrung"]') && stein('k1-turm1').classList.contains('zu') && /Der Turm/.test(doc.querySelector('.kd-name').textContent), 'Erster Stein leuchtet, hat ▶ und heißt „Der Turm“');
  t(stein('k1-turm-farbroller').classList.contains('zu') && stein('k1-turm-lab').classList.contains('zu') && abs('k1-turm2').classList.contains('bonus') && /Bonus/.test(abs('k1-turm2').textContent), 'Großputz und Labyrinth noch zu, Rennbahn mit Bonus-Band');
  t(doc.querySelectorAll('.kd-nebel').length === 6, 'Die anderen sechs Länder liegen im Nebel');
  stein('k1-turm1').click(); await sleep(30);
  t(/zuerst den Stein mit dem Pfeil/.test(mira()), 'Stein 1 vor der Vorführung: Mira schickt zum Stein mit dem Pfeil');
  stein('k1-turm-farbroller').click(); await sleep(30);
  t(/noch zu/.test(mira()), 'Späterer Stein: noch zu');
  abs('k1-turm2').click(); await sleep(30);
  t(/öffnet sich/.test(mira()), 'Gesperrter Abstecher: Hinweis statt Station');
  doc.querySelector('[data-kdb="0"]').click(); await sleep(30);
  t(!!doc.querySelector('.kd-welt') && mira() === 'Noch vier Stationen, dann geht das Tor auf!', 'Brücke zu: Hinweis');
  stein('demo:k1-turm1').click(); await sleep(150); weg();
  t(/▶.*Der Turm/.test(doc.querySelector('.topbar .title').textContent), 'Erster Stein öffnet die Station „Der Turm“');
  doc.querySelector('.topbar .back').click(); await sleep(50);
  t(/Turm-Land/.test(doc.querySelector('.kd-titel').textContent), 'Zurück aus der Station: wieder im Turm-Land');

  P.seen['demo-r'] = 1; KD.land(0); await sleep(30);
  t(stein('demo:k1-turm1').classList.contains('gesehen') && stein('k1-turm1').classList.contains('jetzt') && /leuchtenden Stein/.test(mira()), 'Vorführung gesehen: Stein 1 leuchtet');

  // Stein für Stein: auch mit 3 Sternen gibt es kein Überspringen mehr (Lehrkraft 21.12.)
  P.stars['k1-turm1'] = 3; KD.land(0); await sleep(30);
  t(stein('k1-turm1').classList.contains('fertig') && stein('k1-turm1b').classList.contains('jetzt') && /leuchtenden Stein/.test(mira()) && /★★★/.test(doc.querySelector('.kd-sterne').textContent), 'Stein 0+1 geschafft (3 Sterne): Stein 2 leuchtet, nichts wird übersprungen');
  P.stars['k1-turm1b'] = 2; P.stars['k1-turm-farbroller'] = 2; KD.land(0); await sleep(30);
  t(stein('k1-turm-lab').classList.contains('jetzt') && !doc.querySelector('[data-kdb="0"]').classList.contains('auf') && /noch zu/.test(abs('k1-turm2').textContent), 'Stein 4 (Labyrinth) leuchtet: Pflicht, Brücke noch zu, Rennbahn noch zu');
  P.stars['k1-turm-lab'] = 1; KD.land(0); await sleep(30);
  t(/freiwillig/.test(abs('k1-turm2').textContent) && abs('k1-turm2').classList.contains('lockt') && doc.querySelector('[data-kdb="0"]').classList.contains('auf') && /Rennen wartet/.test(mira()), 'Alle Steine geschafft: Brücke offen, Rennbahn glitzert (freiwillig, für Gold)');
  doc.querySelector('[data-kdb="0"]').click(); await sleep(50);
  t(/Läufer-Land/.test(doc.querySelector('.kd-titel').textContent) && /Willkommen im Läufer-Land/.test(mira()) && doc.querySelectorAll('.kd-nebel').length === 5, 'Über die Brücke: Läufer-Land, Mira begrüßt, ein Land weniger im Nebel');
  doc.querySelector('[data-kdb="0"]').click(); await sleep(50);
  t(/Turm-Land/.test(doc.querySelector('.kd-titel').textContent) && /Zurück im Turm-Land/.test(mira()), 'Brücke links: zurück ins Turm-Land');

  t(KD.anderesLand('k1-turm2', 'k1-laeufer1') && !KD.anderesLand('k1-turm1', 'k1-turm2') && !KD.anderesLand('k1-aufstellung', 'k1-boss'), 'Länderwechsel: Turm → Läufer ja, Turm → Turm nein, Grundstellung → Prüfung nein (beide Dorfplatz)');

  // Alles vor der Prüfung geschafft: Dorfplatz, Prüfung leuchtet, Mäusehafen-Brücke zu
  CA.KAPITEL[0].stationen.forEach(s => { if (!s.boss) P.stars[s.id] = 2; });
  KD.zeige('k1-boss'); await sleep(30);
  t(/Dorfplatz/.test(doc.querySelector('.kd-titel').textContent) && stein('k1-boss').classList.contains('jetzt') && /Prüfung/.test(mira()) && !doc.querySelector('[data-kdb="6"]').classList.contains('auf'), 'Dorfplatz: Prüfung leuchtet, Brücke zum Mäusehafen noch zu');
  t(doc.querySelectorAll('.kd-nebel').length === 0, 'Kein Land mehr im Nebel');
  P.stars['k1-boss'] = 2; KD.zeige('k1-boss'); await sleep(30);
  t(doc.querySelector('[data-kdb="6"]').classList.contains('auf') && /Mäusehafen/.test(mira()), 'Prüfung geschafft: Brücke zum Mäusehafen offen');
  doc.querySelector('[data-kdb="6"]').click(); await sleep(50);
  t(!!doc.querySelector('.landkarte') && !doc.querySelector('#app').classList.contains('kd-view'), 'Brücke zum Mäusehafen: zurück auf die Landkarte');
  // Lehrkraft 24.12.: Rekordschild erst nach dem Rennen, Hecken auf den Labyrinth-Steinen, Brücken ohne Schrift
  { KD.land(0); const vor = !doc.querySelector('.kd-rekord'); P.rekorde = { 'k1-turm2-fische': 7 }; KD.land(0); await sleep(20);
    t(vor && /Rekord\s*7/.test(abs('k1-turm2').textContent) && /karte-hecke\.webp/.test(stein('k1-turm-lab').innerHTML) && /karte-hecke\.webp/.test(stein('k1-dame2').innerHTML) && !/Brücke/.test(doc.querySelector('[data-kdb="0"]').textContent), 'Rekordschild am Rennen, Heckenlabyrinthe, Brücke ohne Textfeld'); }
  // Katzenfarbe wie gewählt
  KD.land(0); await sleep(20);
  t(/kaetzchen-grau\.png/.test(doc.querySelector('.kd-katze img').getAttribute('src')), 'Auf der Karte steht das gewählte Kätzchen');
  // Station aus dem Training führt nicht auf die Dorfkarte
  CA.openStation(0, 0, { training: false }); await sleep(100); weg();
  doc.querySelector('.topbar .back').click(); await sleep(30);
  t(!!doc.querySelector('.kd-welt'), 'Zurück aus einer Kapitel-1-Station: Dorfkarte');
  CA.openStation(1, 0); await sleep(100); weg();
  doc.querySelector('.topbar .back').click(); await sleep(30);
  t(!!doc.querySelector('.kd-welt') && /Kapitel 2 · Mäusehafen/.test(doc.querySelector('.kd-titel').textContent), 'Zurück aus Kapitel 2: Hafenkarte des Mäusehafens (Lehrkraft 22.12.)');

  // 25.12.: gemalte Stationssteine in Kapitel 1, umschaltbar; Spielstand bleibt gleich
  { const S = w.STATIONSBILDER, K = CA.katzendorf, stand = JSON.stringify(CA.progress()), T = ['demo:k1-turm1', 'k1-turm1', 'k1-turm1b', 'k1-turm-farbroller', 'k1-turm-lab'];
    K.land(0); const e = id => doc.querySelector(`.kd-stein[data-kd="${id}"]`);
    t(T.every(id => e(id).classList.contains('ort') && e(id).querySelector('img').getAttribute('src').includes(S.bilder[id].bild) && fs.existsSync(path.join(root, 'bilder', S.bilder[id].bild + '.webp'))), 'Turm-Land: alle fünf Steine zeigen ihr Bild, jede Datei ist da');
    t(T.every(id => parseFloat(e(id).style.width) === parseFloat(e(id).style.getPropertyValue('--gr'))) && T.slice(1).every((id, i) => e(id).querySelector('.kd-nr').textContent === String(i + 1)), 'Berührungsfläche so groß wie früher, Nummern 1 bis 4 als Plakette');
{ const fehlt = K.LAENDER.flatMap(L => L.teile.map(x => (x.demo ? 'demo:' : '') + x.id)).filter(id => !S.bilder[id] || !fs.existsSync(path.join(root, 'bilder', S.bilder[id].bild + '.webp')));
      t(!fehlt.length, 'Kapitel 1: jeder Stein hat ein Bild und jede Datei ist da ' + fehlt.join()); }
    S.an = false; K.male(); t(!doc.querySelector('.kd-stein.ort'), 'Umschalter: vorher wieder die runden Steine'); S.an = true; K.male();
    t(JSON.stringify(CA.progress()) === stand, 'Umschalten ändert keinen Spielstand'); }

  w.close();

  // Testmodus: „Weiter“ nach der letzten Station einer Figur führt über die Brücke auf die Karte
  const dom2 = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w2) { w2.addEventListener('error', e => errors.push(e.message)); w2.HTMLCanvasElement.prototype.getContext = () => null; w2.scrollTo = () => {}; } });
  const w2 = dom2.window; await new Promise(r => w2.addEventListener('load', r)); await sleep(300);
  const C2 = w2.CatAttack, d2 = w2.document, P2 = C2.progress();
  P2.kaetzchen = { variante: 'rot', name: '' }; P2.seen = { 'prolog-start': 1, 'k1-start': 1 };
  const k2 = re => [...d2.querySelectorAll('button')].find(b => re.test(b.textContent.trim()));
  const ix = id => C2.KAPITEL[0].stationen.findIndex(s => s.id === id);
  P2.stars['k1-turm1'] = 2;
  C2.openStation(0, ix('k1-turm1b')); await sleep(150); d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('[data-a="testok"]').click(); await sleep(100);
  for (let n = 0; n < 60 && !k2(/^Weiter$/); n++) await sleep(100);
  k2(/^Weiter$/).click(); for (let n = 0; n < 60 && (!d2.querySelector('.kd-welt') || w2.BUEHNE.laeuft()); n++) await sleep(100);
  t(!!d2.querySelector('.kd-welt') && /Turm-Land/.test(d2.querySelector('.kd-titel').textContent) && d2.querySelector('.kd-stein.jetzt[data-kd="k1-turm-farbroller"]'), '„Weiter“ nach Stein 2: zurück auf die Karte, das Kätzchen steht am leuchtenden Stein 3 (Lehrkraft 21.12.)');
  P2.stars['k1-turm-farbroller'] = 2;
  C2.openStation(0, ix('k1-turm-lab')); await sleep(150); d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('[data-a="testok"]').click(); await sleep(100);
  for (let n = 0; n < 60 && !k2(/^Weiter$/); n++) await sleep(100);
  k2(/^Weiter$/).click(); for (let n = 0; n < 60 && (!d2.querySelector('.kd-welt') || w2.BUEHNE.laeuft()); n++) await sleep(100);
  t(!!d2.querySelector('.kd-welt') && /Turm-Land/.test(d2.querySelector('.kd-titel').textContent) && d2.querySelector('[data-kdb="0"]').classList.contains('auf') && /Rennen wartet/.test(d2.querySelector('#kd-mira').textContent), '„Weiter“ nach dem letzten Turm-Stein: Turm-Land, Brücke offen, Mira zeigt auf die Rennbahn');
  // Stein 3 der Großputz (staubiger Flur), Stein 4 das Labyrinth: erst im Hellen, Kisten sichtbar
  C2.openStation(0, ix('k1-turm-farbroller')); await sleep(250); [...d2.querySelectorAll('.overlay [data-k]')].forEach(b => b.click()); await sleep(150);
  t(d2.querySelectorAll('#board .sq.m-staub').length > 0 && /Alles verstaubt/.test(d2.querySelector('.say').textContent), 'Stein 3: Großputz im staubigen Flur');
  C2.openStation(0, ix('k1-turm-lab')); await sleep(250); [...d2.querySelectorAll('.overlay [data-k]')].forEach(b => b.click()); await sleep(150);
  t(!d2.querySelector('.tray [data-a=bereit]') && d2.querySelectorAll('#board .it-wall').length > 0 && /Zieh den Turm zum Ziel/.test(d2.querySelector('.say').textContent), 'Stein 4: Labyrinth beginnt im Hellen, Kisten sichtbar');
  C2.openStation(0, ix('k1-laeufer1')); await sleep(150); d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('[data-a="testok"]').click(); await sleep(100);
  for (let n = 0; n < 60 && !k2(/^Übersicht$/); n++) await sleep(100);
  k2(/^Übersicht$/).click(); for (let n = 0; n < 60 && (!d2.querySelector('.kd-welt') || w2.BUEHNE.laeuft()); n++) await sleep(100);
  t(!!d2.querySelector('.kd-welt') && /Läufer-Land/.test(d2.querySelector('.kd-titel').textContent), '„Übersicht“ nach einer Kapitel-1-Station: Dorfkarte');

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

// Aufruf: npm run test:browser (läuft mit jsdom)
// Lehrkraft 11.12.2026: Überspringen für Starke (3 Sterne in der ersten Station einer Figur → Übungen freiwillig),
// goldener Stempel bei allen Sternen eines Kapitels, eigener Rekord bei den Zeitspielen.
const path = require('path');
const fs = require('fs');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, K1 = CA.KAPITEL[0], K2 = CA.KAPITEL[1];
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  const knopf = (ci, id) => { const i = CA.KAPITEL[ci].stationen.findIndex(s => s.id === id); return doc.querySelector(`.st-btn[data-ch="${ci}"][data-i="${i}"]`); };
  const offen = (ci, id) => !knopf(ci, id).classList.contains('locked');
  const karte = () => { CA.showHome(); };

  // 1.–3. Lehrkraft 21.12.: Im Katzendorf gibt es kein Überspringen mehr. Stein für Stein, die Rennen sind Extra-Stationen.
  P.stars = {}; P.stars['k1-turm1'] = 3; karte();
  t(offen(0, 'k1-turm1b') && !offen(0, 'k1-turm-lab') && !offen(0, 'k1-laeufer1') && !CA.intern.uebersprungen(K1, K1.stationen.findIndex(s => s.id === 'k1-turm1b')), 'Turm mit 3 Sternen: „Turm und Hindernisse“ offen, nichts wird übersprungen, Läufer noch zu');
  ['k1-turm1b', 'k1-turm-farbroller', 'k1-turm-lab'].forEach(id => { P.stars[id] = 1; }); karte();
  t(offen(0, 'k1-laeufer1') && knopf(0, 'k1-turm2').classList.contains('bonus') && knopf(0, 'k1-laeufer1').classList.contains('next'), 'Nach Stein 4: Läufer offen (nächster Schritt), Turm-Rennen ist Extra-Station');
  K1.stationen.forEach(s => { if (/laeufer|dame|koenig|springer1/.test(s.id) && !s.bonus) P.stars[s.id] = 3; }); karte();
  t(!knopf(0, 'k1-springer2').classList.contains('bonus') && offen(0, 'k1-springer2') && !offen(0, 'k1-pferderennen') && !offen(0, 'k1-bauer1'), 'Springer mit 3 Sternen: Springer-Ziele Pflicht, Pferderennen und der Bauer noch zu');
  P.stars['k1-springer2'] = 1; P.stars['k1-springer-parken'] = 1; P.stars['k1-pferderennen'] = 1; P.stars['k1-bauer1'] = 3; P.stars['k1-bauer-stopp'] = 3; karte();
  t(offen(0, 'k1-bauer1') && knopf(0, 'k1-kekse').classList.contains('bonus'), 'Nach dem Pferderennen ist der Bauer offen, Brezels Buchstabenkekse ist Extra-Station');
  t(offen(0, 'k1-bauer3') && !offen(0, 'k1-aufstellung'), '„Bauer wird Dame“ bleibt Pflicht, auch mit 3 Sternen beim Bauern');
  // 4. Kapitel 2
  P.stars['k2-schlagen'] = 3; P.stars['k2-schlagen-2'] = 1; P.stars['k2-schlagen-3'] = 1; P.stars['k1-turm3'] = P.stars['k1-turm3-2'] = 1; karte(); // 22.12.: jede Stufe ein eigener Stein
  t(offen(1, 'k2-schlagen-laeufer') && !knopf(1, 'k1-turm3').classList.contains('bonus') && knopf(1, 'k1-turm3-5').classList.contains('bonus'), 'K2: 3 Sterne bei „Der Turm schlägt“ fleißiger Turm Stufe 1 und 2 trotzdem Pflicht, danach „Der Läufer schlägt“ offen, Stufe 3 bis 5 freiwillig');
  P.stars['k2-schlagen'] = 1; delete P.stars['k1-turm3-2']; karte();
  t(!offen(1, 'k2-schlagen-laeufer'), 'K2: mit 1 Stern geht es über den fleißigen Turm');
  // 4b. Kapitel 4 (12.12.): gekürzt; Blitz-Runden sind Übungen
  {
    const K4 = CA.KAPITEL[3], K5 = CA.KAPITEL[4];
    t(JSON.stringify(K4.stationen.map(s => s.id)) === JSON.stringify(['k4-ziel', 'k4-koenig', 'k4-fischduell', 'k4-geben0', 'k4-erkennen', 'k4-geben1', 'k4-blitz1', 'k4-flieht', 'k4-schlagen', 'k4-dazwischen', 'k4-raus1', 'k4-wege-kurz', 'k4-blitz2', 'k4-raus2', 'k4-boss']) && K4.stationen.find(s => s.id === 'k4-raus2').bonus && !K4.stationen.find(s => s.id === 'k4-wege-kurz').bonus, 'K4: 15 Stationen, nur noch Schach; seit 19.12. „Alle Wege finden“ Pflicht (kurz) und „Finde alle Wege“ als Kür');
    t(['k4-duell', 'k4-duell2', 'k4-geben2'].every(id => CA.PARKPLATZ.stationen.some(s => s.id === id)) && !CA.PARKPLATZ.stationen.some(s => s.id === 'k4-raus2'), 'K4: Königsduell, Nutze den Fehler, Schach mit zwei Figuren im Parkplatz; Finde alle Wege nicht mehr dort');
    const ids5 = K5.stationen.map(s => s.id);
    const ids6 = CA.KAPITEL.find(c => c.id === 'k6').stationen.map(s => s.id);
    t(!ids5.includes('k4-rochade') && ids6[0] === 'k2-werte' && ['k4-rochade', 'k4-ep', 'k1-brett1', 'k2-zuglesen', 'k4-notation2'].every(id => !ids6.includes(id) && CA.findStation(id).st && CA.KAPITEL[CA.findStation(id).ci].id === 'kl'), 'Fischmarkt nur Figurenwerte; Rochade, en passant und Notation im Turnierlager (Lehrkraft 14.12.)');
    P.stars = {}; CA.KAPITEL.slice(0, 3).forEach(ch => ch.stationen.forEach(s => { P.stars[s.id] = 1; }));
    // seit PR #50 (Lehrkraft 12.12. abends): Sicheres Schach und beide Blitz-Runden sind immer freiwillig, auch ohne 3 Sterne
    ['k4-ziel', 'k4-koenig', 'k4-fischduell', 'k4-erkennen'].forEach(id => { P.stars[id] = 1; }); P.stars['k4-geben0'] = 1; karte();
    t(offen(3, 'k4-flieht') && ['k4-geben1', 'k4-blitz1'].every(id => knopf(3, id).classList.contains('bonus')), 'K4: Sicheres Schach und Blitz sind freiwillig, „Der König flieht“ ist ohne sie offen');
    t(['k3-fangen', 'k4-geben1', 'k4-blitz1', 'k4-blitz2'].every(id => CA.findStation(id).st.bonus === true), 'Freiwillig bis zur ersten Partie: Springer fangen, Sicheres Schach, beide Blitz-Runden (PR #50)');
  }
  // 4c. Kapitel 5 (12.12.): Matt in 1 ist Übung nach den Mattbildern
  {
    CA.KAPITEL.slice(0, 4).forEach(ch => ch.stationen.forEach(s => { P.stars[s.id] = 1; }));
    ['k5-flucht', 'k5-grundreihe', 'k5-todeskuss', 'k5-treppe', 'k5-einfach', 'k5-matt-schach'].forEach(id => { P.stars[id] = 1; }); karte();
    t(offen(4, 'k5-boss'), 'K5 (Lehrkraft 18.12.): nach den Mattbildern und „Matt oder nicht?“ ist die Prüfung offen');
    const ci7 = CA.KAPITEL.findIndex(c => c.id === 'k5b');
    t(ci7 === 6 && ['k5-matt-laeufer', 'k5-matt-springer', 'k5-matt-bauer'].every(id => knopf(ci7, id).classList.contains('bonus')) && !['k5-matt-turm', 'k5-matt-dame'].some(id => knopf(ci7, id).classList.contains('bonus')), 'Mattturm II: Turm und Dame Pflicht; Läufer, Springer, Bauer freiwillig');
  }
  // 5. „Weiter“ springt über freie Übungen, Text nennt sie
  const src = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  t(/Drei Sterne!/.test(src) && /Du darfst gleich weiter zur nächsten Figur/.test(src) && /while \(j < SW\.length && \(SW\[j\]\.bonus \|\| \(uebersprungen\(ch, j\)/.test(src) && /if \(st\.bonus\) \{/.test(src), 'Ergebnis: Hinweis „Drei Sterne! …“, „Weiter“ geht zur nächsten Pflichtstation, nie in freiwillige; aus freiwilligen nicht zurück auf den Hauptweg (Johannes 14.12.)');
  // 6. Goldener Stempel
  P.stars = {}; K1.stationen.forEach(s => { P.stars[s.id] = 3; }); karte();
  const kap1 = doc.querySelectorAll('section.chapter')[0];
  { const n = K1.stationen.length * 3; t(kap1.classList.contains('gold') && new RegExp(n + ' von ' + n + ' Sternen').test(kap1.textContent) && /Goldener Orden/.test(kap1.textContent), `Alle Sterne in K1: Kapitel golden, „${n} von ${n} Sternen“, „Goldener Orden“`); }
  CA.showRegal(); { const o1 = doc.querySelector('.orden[data-orden="0"]'); t(o1 && o1.classList.contains('gold') && o1.classList.contains('on'), 'Regal: Orden vom Katzendorf ist golden'); }
  // Lehrkraft 19.12.: Gold = Extra-Stationen und fehlerfreie Prüfung; Sterne in Pflichtstationen zählen nicht
  P.stars['k1-turm2'] = 2; karte();
  t(doc.querySelectorAll('section.chapter')[0].classList.contains('gold'), 'Zwei Sterne in einer Pflichtstation: Kapitel bleibt golden (Gold hängt an Kür und Prüfung)');
  // Lehrkraft 20.12. (Test Kapitel 1): eine übersprungene Übung ist eine Extra-Station und fehlt für Gold
  delete P.stars['k1-turm2']; karte();
  t(!doc.querySelectorAll('section.chapter')[0].classList.contains('gold') && /Für Gold fehlt noch: die Extra-Stationen \(„Lorenrennen“\)/.test(CA.intern.goldText(K1)), 'Übersprungenes Turm-Rennen fehlt für Gold: „Für Gold fehlt noch: die Extra-Stationen („Lorenrennen“)“');
  P.stars['k1-turm2'] = 1; karte();
  t(doc.querySelectorAll('section.chapter')[0].classList.contains('gold'), 'Turm-Rennen gespielt (1 Stern genügt): wieder golden');
  P.stars['k1-boss'] = 2; karte();
  t(!doc.querySelectorAll('section.chapter')[0].classList.contains('gold'), 'Prüfung nicht fehlerfrei: Kapitel nicht golden');
  CA.showRegal(); t(!doc.querySelector('.orden[data-orden="0"]').classList.contains('gold') && doc.querySelector('.orden[data-orden="0"]').classList.contains('on'), 'Prüfung nicht fehlerfrei: Orden silbern, nicht golden');
  doc.querySelector('.orden[data-orden="0"]').click(); await sleep(30);
  t(/Silberner Orden\. Für Gold fehlt noch: die Prüfung ohne Fehler und ohne Hilfe\./.test(doc.querySelector('.overlay').textContent), 'Regal: „Silberner Orden. Für Gold fehlt noch: die Prüfung ohne Fehler und ohne Hilfe.“');
  doc.querySelectorAll('.overlay').forEach(o => o.remove()); P.stars['k1-boss'] = 3; karte();
  // 7. Rekord im Zeitspiel
  P.rekorde = { 'k1-turm2': 5 };
  const o = CA.findStation('k1-turm2'); CA.openStation(o.ci, o.i); await sleep(300);
  const ov = [...doc.querySelectorAll('.overlay')].map(x => x.textContent).join(' ');
  t(/Dein Rekord: 15 Fische\. Schaffst du 16\?/.test(ov), 'Rennen: alter Rekord (5 Bretter mit je 3 Fischen) zählt als 15 Fische (Lehrkraft 26.12.)');
  t(/Neuer Rekord! Vorher waren es/.test(src) && /progress\.rekorde/.test(src), 'Neuer Rekord wird gespeichert und gemeldet');
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();

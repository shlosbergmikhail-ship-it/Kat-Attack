// Aufruf: npm run test:browser (läuft mit jsdom)
// Neuordnung vom 12.12.2026: Kapitel 5 Matt (einfach), Kapitel 6 Katzentreppe (Treppenmatt), Kapitel 7 Damenschloss (Damenmatt).
const path = require('path');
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
  const CA = w.CatAttack, doc = w.document;
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  const sag = () => doc.querySelector('.say').textContent, zaehler = () => doc.querySelector('.counter').textContent;
  const knopf = re => [...doc.querySelectorAll('.overlay button, .tray button')].find(x => re.test(x.textContent));
  const oeffne = async (id, ms = 300) => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(150); const los = knopf(/^Los!$/); if (los) los.click(); await sleep(ms); };
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const gedreht = el.classList.contains('gedreht'), col = gedreht ? 7 - (sq & 7) : sq & 7, row = gedreht ? sq >> 3 : 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const stellung = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return { b, turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: null, prev: null }; };

  // 1. Kapitelfolge
  const K = CA.KAPITEL;
  t(K.length === 15 && K.slice(0, 8).map(c => c.titel).join('|') === Array.from({ length: 8 }, (_, i) => 'Kapitel ' + (i + 1)).join('|') && K.slice(8, 13).every(c => c.stern && c.titel === 'Sternort') && K[13].titel === 'Kapitel 9' && K[14].titel === 'Kapitel 10', 'Pflichtweg Kapitel 1–8, dann 5 Sternorte, Turnierlager Kapitel 9, Turnier Kapitel 10 (19.12.)');
  t(K[4].id === 'k5' && K[5].name === 'Das Schachcafé' && K[6].id === 'k5b' && K[7].id === 'k6' && K.slice(8, 13).map(c => c.id).join() === 'k7,k5t,k5d,k8,k9' && K[13].id === 'kl' && K[14].id === 'k10', 'Reihenfolge: Mattturm, Schachcafé, Mattturm II, Fischmarkt; Sternorte (Zirkuswiese zuerst); Turnierlager, Turnier');
  CA.showHome(); await sleep(100);
  t(doc.querySelectorAll('.chapter').length === 15, 'Landkarte zeigt 15 Kapitel');
  t(['k5-erstickt', 'k5-mehr'].every(id => CA.PARKPLATZ.stationen.some(s => s.id === id)), 'Ersticktes Matt und „Matt in 1 für Starke“ im Parkplatz');

  // 2. Kapitel 5: Eine Figur setzt matt
  {
    let gut = 0; const N = 120;
    for (let i = 0; i < N; i++) {
      const A = CA.k5einfach(['Q', 'R'][i % 2], i % 3 === 2 ? 1 : 0), s = w.parseFEN(A.fen);
      const ms = w.legalMoves(s).filter(m => { const n = w.makeMove(s, m); return w.inCheck(n) && !w.legalMoves(n).length; });
      const figuren = s.b.filter(Boolean).length;
      const direkt = ms.every(m => { const ch = w.checkers(w.makeMove(s, m)); return ch.length === 1 && ch[0] === m.to; });
      if (ms.length >= 1 && ms.length <= 2 && direkt && figuren <= 4 && !w.inCheck(s, 'b')) gut++;
    }
    t(gut === N, `Eine Figur setzt matt: ${gut}/${N} Aufgaben mit höchstens 4 Figuren, die gezogene Figur setzt selbst matt (kein Abzug)`);
  }
  // Lehrkraft 18.12.: Mattbilder nur erklären; Mira sagt den Zug, das Kind zieht selbst auf das leuchtende Feld
  const feld = n => doc.querySelector(`#board .sq[data-sq="${idx(n)}"]`) || [...doc.querySelectorAll('#board .sq')][(7 - (idx(n) >> 3)) * 8 + (idx(n) & 7)];
  await oeffne('k5-mattbilder', 300);
  t(/Beispiel 1\/5/.test(zaehler()) && /Grundreihe/.test(sag()) && !!knopf(/^Weiter$/), 'Grundreihenmatt: Erklärung der Stellung, dann „Weiter“');
  knopf(/^Weiter$/).click(); await sleep(150);
  t(/Zieh deinen Turm/.test(sag()) && feld('a8').classList.contains('m-gruen') && feld('a1').classList.contains('m-good'), 'Mira sagt den Zug, Turm und Zielfeld leuchten');
  tap(idx('a1')); tap(idx('a5')); await sleep(100);
  t(/genau auf das leuchtende Feld/.test(sag()) && CA.starsOf('k5-mattbilder') === 0, 'Falsches Feld: „Zieh genau auf das leuchtende Feld“, nichts passiert');
  tap(idx('a1')); tap(idx('a8')); await sleep(150);
  t(/^Schach! Ist das schon Matt\?/.test(sag()) && !!knopf(/^Prüfen$/), 'Richtiger Zug: „Schach! Ist das schon Matt?“, dann „Prüfen“');
  knopf(/^Prüfen$/).click(); await sleep(100);
  t(/Steht der schwarze König im Schach\?/.test(sag()) && /Miras Matt-Check/.test(zaehler()) && !!knopf(/^Ja$/) && !!knopf(/^Nein$/), 'Miras Matt-Check, Frage 1 mit Ja/Nein');
  knopf(/^Nein$/).click(); await sleep(50);
  t(/Schau noch einmal genau hin/.test(sag()) && !!knopf(/^Ja$/), 'Falsche Antwort: Hinweis, die Frage bleibt');
  const antworte = async a => { knopf(new RegExp('^' + a + '$')).click(); await sleep(60); knopf(/^Weiter$/).click(); await sleep(60); };
  await antworte('Ja');
  t(/Kann der König wegziehen\?/.test(sag()) && doc.querySelector('#board .lens, #board [class*="lens"]') !== undefined, 'Frage 2: Kann der König wegziehen? (mit Lupe)');
  await antworte('Nein');
  t(/Figur schlagen/.test(sag()), 'Frage 3: Kann Schwarz die Figur schlagen?');
  await antworte('Nein');
  t(/dazwischenstellen\?/.test(sag()), 'Frage 4: Kann Schwarz etwas dazwischenstellen?');
  await antworte('Nein');
  t(/Genau das ist MATT!/.test(sag()) && /Grundreihenmatt/.test(sag()) && !!knopf(/^Weiter$/), 'Schluss: „… keiner der drei Rettungswege hilft … Genau das ist MATT!“ mit dem Namen des Mattbilds');
  knopf(/^Weiter$/).click(); await sleep(300);
  t(/Todeskuss/.test((doc.querySelector('.overlay h3') || {}).textContent) && CA.progress().mattbild === 1, 'Danach stellt sich das nächste Mattbild vor, der Stand ist gespeichert');
  CA.progress().mattbild = 3; await oeffne('k5-mattbilder', 300); { const los = [...doc.querySelectorAll('.overlay button')].find(x => x.textContent === 'Los!'); if (los) { los.click(); await sleep(150); } }
  t(/Beispiel 4\/5/.test(zaehler()) && /Opposition/.test(sag()), 'Matt am Rand: zwei geführte Beispiele, das Wort „Opposition“ wird erklärt');
  knopf(/^Weiter$/).click(); await sleep(100); tap(idx('d1')); tap(idx('d8')); await sleep(150);
  knopf(/^Prüfen$/).click(); await sleep(80);
  for (const a of ['Ja', 'Nein', 'Nein', 'Nein']) await antworte(a);
  t(/Genau das ist MATT!/.test(sag()) && /Matt am Rand/.test(sag()), 'Beispiel 1 (Dame): Matt-Check, „Matt am Rand“');
  knopf(/^Weiter$/).click(); await sleep(150); knopf(/^Weiter$/).click(); await sleep(100); tap(idx('a1')); tap(idx('a8')); await sleep(150);
  t(/^Matt!/.test(sag()) && !!knopf(/^Verstanden$/), 'Beispiel 2 (Turm): kurz, ohne zweiten Matt-Check');
  knopf(/^Verstanden$/).click(); await sleep(300);
  t(CA.starsOf('k5-mattbilder') === 3 && !CA.progress().mattbild && !doc.querySelector('.counter').textContent.includes('/4'), 'Matt am Rand: danach geschafft, keine vier Aufgaben mehr (geübt wird mit „Matt oder nur Schach?“)');

  // 2b. Mattturm II (18.12.): Turm Pflicht, Bauer freiwillig; den Lösungen folgen → 3 Sterne
  for (const id of ['k5-matt-turm', 'k5-matt-bauer']) {
    await oeffne(id, 300);
    const st = CA.findStation(id).st;
    for (const [, l] of st.fest) { tap(idx(l.slice(0, 2))); tap(idx(l.slice(2, 4))); await sleep(1500); }
    await sleep(1200);
    t(!!st.bonus === (id === 'k5-matt-bauer') && CA.starsOf(id) === 3, `${st.titel}: ${st.bonus ? 'freiwillig' : 'Pflicht'}, alle ${st.fest.length} Aufgaben gelöst, 3 Sterne (${CA.starsOf(id)})`);
  }

  // 3. Katzentreppe: Vorführung mit Riegel und Schubs, dann selbst nach Miras Tipp spielen
  await oeffne('kt-treppe', 300);
  t(/Vorführung/.test(zaehler()), 'Riegel und Schubs: Vorführung beginnt');
  const gesehen = new Set(); let namen = false;
  for (let i = 0; i < 400 && !knopf(/^Jetzt du!$/); i++) {
    await sleep(250); const x = sag();
    if (/Riegel-Turm sperrt/.test(x)) gesehen.add('riegel'); if (/Schubs!/.test(x)) gesehen.add('schubs'); if (/tauschen die Türme die Rollen/.test(x)) gesehen.add('tausch');
    if (/ans andere Ende/.test(x)) gesehen.add('retten'); if (/Matt! Die Treppe ist fertig/.test(x)) gesehen.add('matt');
    if ([...doc.querySelectorAll('#board .rolle')].map(e => e.textContent).sort().join() === 'Riegel,Schubs') namen = true;
  }
  t(['riegel', 'schubs', 'tausch', 'retten', 'matt'].every(x => gesehen.has(x)), 'Vorführung erklärt Riegel, Schubs, Rollentausch, Turm in Gefahr und Matt (' + [...gesehen].join(', ') + ')');
  t(namen && doc.querySelectorAll('#board .sq.m-riegel').length > 0, 'Türme tragen ihre Namen, die gesperrte Reihe ist markiert');
  knopf(/^Jetzt du!$/).click(); await sleep(300);
  const TM = w.Treppenmatt;
  async function spieleTreppe(id, maxRunden) {
    for (let z = 0; z < 120 && CA.starsOf(id) === 0; z++) {
      const s = stellung(); if (!s.b.includes('k')) { await sleep(300); continue; }
      const tp = TM.tipp(s); if (!tp) { await sleep(300); continue; }
      tap(tp.m.from); tap(tp.m.to); await sleep(900);
      if (/Matt in \d+ Zügen/.test(sag())) await sleep(1700);
    }
    await sleep(1500);
  }
  t(/^1\/3/.test(zaehler()), 'Danach selbst: 1/3');
  await spieleTreppe('kt-treppe');
  t(CA.starsOf('kt-treppe') === 3, 'Riegel und Schubs: drei Treppen nach Miras Methode, 3 Sterne (' + CA.starsOf('kt-treppe') + ')');

  // Fehler: Turm neben den König stellen → Zug wird zurückgenommen
  await oeffne('kt-gefahr', 300);
  {
    const s = stellung(), bk = s.b.indexOf('k');
    const schlecht = w.legalMoves(s).find(m => s.b[m.from] === 'R' && TM.beurteile(s, m).art === 'haengt');
    if (schlecht) { tap(schlecht.from); tap(schlecht.to); await sleep(300); }
    t(schlecht && /Halt! Der König kann deinen Turm schlagen/.test(sag()), 'Turm ungeschützt neben den König: „Halt!“');
    await sleep(2700);
    t(/zurückgenommen/.test(sag()) && stellung().b.filter(p => p === 'R').length === 2, 'Der Zug wird zurückgenommen');
    const s2 = stellung(), tp = TM.tipp(s2);
    t(tp.rolle === 'retten', 'Turm in Gefahr: Miras Tipp rettet den Turm');
  }

  // Prüfung von Anfang an, ohne Tipp
  await oeffne('kt-boss', 300);
  t(doc.querySelector('[data-a="tip"]').hidden && doc.querySelectorAll('#board .rolle').length === 0, 'Prüfung der Katzentreppe: kein Tipp, keine Namen');
  await spieleTreppe('kt-boss');
  t(CA.starsOf('kt-boss') >= 2, 'Prüfung: zwei Treppenmatts von Anfang an geschafft (' + CA.starsOf('kt-boss') + ' Sterne)');

  // 4. Damenschloss: Käfiglinien in Phase 1, grüne Felder in Phase 2
  await oeffne('k5-damen-1', 300);
  { let linien = 0; for (let n = 0; n < 6; n++) { const tb = knopf(/^Weiter$/); if (tb) { tb.click(); await sleep(1300); } linien = Math.max(linien, doc.querySelectorAll('#board .sq.m-linie').length); if (linien) break; }
    t(linien >= 6, 'Damenmatt 1: Beim Springerabstand rahmen die Linien der Dame den Käfig ein (' + linien + ' Felder)'); }
  await oeffne('k5-damen-2', 300);
  { let gruen = 0; for (let n = 0; n < 4; n++) { const tb = knopf(/^Weiter$/); if (tb) { tb.click(); await sleep(1300); } gruen = Math.max(gruen, doc.querySelectorAll('#board .sq.m-gruen').length); if (gruen) break; }
    t(gruen === 2, 'Damenmatt 2: die zwei übrigen Felder leuchten grün (' + gruen + ')'); }
  t(/Todeskuss/.test(CA.findStation('k5-damen-3').st.intro) && CA.KAPITEL[CA.findStation('k5-kuss').ci].id === 'k5d' && CA.KAPITEL[CA.findStation('k5-erkennen').ci].id === 'k5d', 'Todeskuss und Patt stehen im Damenschloss, Phase 3 erinnert an den Todeskuss');

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();

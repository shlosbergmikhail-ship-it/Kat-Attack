// Didaktik-Pilot Kapitel 5 (Dezember 2026): fachliche Tests für den umgebauten Mattturm.
// Geprüft wird nicht nur „legal und matt“, sondern auch, WAS eine Aufgabe voraussetzt und ob die Reihenfolge stimmt:
// zeigen → nachmachen → festigen → variieren → prüfen; Patt erst nach dem Matt; Pflicht und Prüfung ohne Motive,
// die erst später gelehrt werden (Abzugsschach, Fesselung, Doppelschach, Umwandlung).
// Aufruf: node tests/test-k5-didaktik.js      Ende mit Fehlercode 1, sobald ein Test FEHL meldet.
const fs = require('fs'), path = require('path'), vm = require('vm');
const C = require('../js/chess.js'), M = require('../js/mattbilder.js');
const { rng } = require('./hilfen.js');
let ok = 0, fehl = 0;
const t = (cond, text) => { if (cond) { ok++; console.log('OK   ', text); } else { fehl++; console.log('FEHL ', text); } };
const win = {};
for (const f of ['content-k5.js', 'k5-daten.js']) vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), { window: win });
const K5 = win.KAPITEL5, D = win.K5DATEN;
const uci = m => C.sqName(m.from) + C.sqName(m.to) + (m.promo || '');
const matts = s => C.legalMoves(s).filter(m => { const n = C.makeMove(s, m); return C.inCheck(n, 'b') && !C.legalMoves(n).length; });
const brett = fen => fen.split(' ')[0];
const F = (f, r) => r * 8 + f;
const nachbarn = q => { const o = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { const f = (q & 7) + df, r = (q >> 3) + dr; if ((df || dr) && f >= 0 && f < 8 && r >= 0 && r < 8) o.push(F(f, r)); } return o; };

// ---------- 1. Voraussetzungen erkennen (feste Beispiele aus den Lehrer-Screenshots und dem Vorrat) ----------
const V = (fen, zug) => M.voraussetzungen(fen, zug).join(',');
t(V('5n1k/6Rp/6p1/4B3/8/8/6K1/8 w - - 0 1', 'g7g6') === 'abzug', 'Abzugsmatt erkannt (Screenshot 18, Txg6#)');
t(V('8/7K/8/5p2/R2N1k2/8/5B2/7Q w - - 0 1', 'd4f3') === 'abzug', 'Abzugsmatt erkannt (Screenshot 19, Sf3#)');
t(V('krr5/pp6/8/8/N7/1K6/8/R7 w - - 0 1', 'a4b6') === 'fesselung', 'Fesselung erkannt (Sb6#, a7 darf nicht schlagen)');
t(V('5rkn/1pb2qpp/3p4/3Np3/3pP3/1Q3N2/PP3PPP/6K1 w - - 0 1', 'd5e7') === 'fesselung', 'Fesselung erkannt (Screenshot 23, Se7#)');
t(V('1kbn4/2r5/1N6/8/8/1R6/R7/3K4 w - - 0 1', 'b6d7') === 'doppelschach', 'Doppelschach erkannt (Sd7#)');
t(V('8/p3bkPB/2p2r1p/2q5/8/P1PP4/7P/6RK w - - 0 1', 'g7g8q').includes('umwandlung'), 'Umwandlungsmatt erkannt');
t(V('6k1/5ppp/8/8/8/6P1/5PK1/R7 w - - 0 1', 'a1a8') === '', 'einfaches Grundreihenmatt hat keine Voraussetzungen (Screenshot 20)');
t(V('4k3/7R/8/8/8/3K4/8/R7 w - - 0 1', 'a1a8') === '', 'Treppenmatt mit zwei Türmen hat keine Voraussetzungen');

// ---------- 2. Reihenfolge der Stationen ----------
const ids = K5.stationen.map(s => s.id), pos = id => ids.indexOf(id);
const ALT = ['k5-flucht', 'k5-erkennen', 'k5-pattfalle', 'k5-umwandlung', 'k5-grundreihe', 'k5-treppe', 'k5-kuss', 'k5-erstickt', 'k5-leicht', 'k5-motive', 'k5-pfad1-1', 'k5-pfad1-2', 'k5-pfad1-3', 'k5-pfad2-1', 'k5-pfad2-2', 'k5-pfad2-3', 'k5-pfad3-1', 'k5-pfad3-2', 'k5-pfad3-3', 'k5-damenkasten', 'k5-turmkasten', 'k5-turmmatt', 'k5-mehr', 'k5-seekadett', 'k5-oper', 'k5-boss'];
// Neugewichtung 6.12.2026: Damen- und Turmmatt-Vorgeschmack (drei Bonus-Stationen) entfällt, Damenmatt 1 bis 3 und allein kommen dazu
const WEG = ['k5-damenkasten', 'k5-turmkasten', 'k5-turmmatt'], NEU = ['k5-damen-1', 'k5-damen-2', 'k5-damen-3', 'k5-damenmatt'];
t(ids.slice().sort().join() === ALT.filter(x => !WEG.includes(x)).concat(NEU).sort().join(), 'alle übrigen Stationskennungen wie vor dem Pilot (gespeicherte Sterne bleiben gültig), dazu vier Damenmatt-Stationen');
t(!K5.stationen.some(s => s.typ === 'mattlehrgang' && s.phase[0] === 'R'), 'kein Turmmatt in Kapitel 5 (steht ganz in Kapitel 10)');
t(new Set(ids).size === ids.length, 'keine Kennung doppelt');
t(pos('k5-flucht') === 0 && K5.stationen[0].demo === true, 'Einstieg: Fluchtfelder, mit Vorführung');
for (const m of ['k5-grundreihe', 'k5-treppe', 'k5-kuss', 'k5-motive']) t(pos(m) < pos('k5-erkennen') && pos(m) < pos('k5-pattfalle'), `${m} kommt vor dem Patt`);
t(pos('k5-erkennen') < pos('k5-pattfalle'), 'Patt erst erkennen, dann die Pattfalle');
t(pos('k5-umwandlung') > pos('k5-pattfalle'), 'Unterverwandlung erst nach dem Patt (ihr Grund ist das Patt)');
t(K5.stationen[pos('k5-erkennen')].demo === true && K5.stationen[pos('k5-erkennen')].einstieg[0] !== 'patt', 'Patt-Station: Vorführung, und Patt ist nie die erste Frage');
for (const m of ['k5-grundreihe', 'k5-treppe', 'k5-kuss']) t(K5.stationen[pos(m)].demo === true && !K5.stationen[pos(m)].bonus, `${m}: Pflicht und mit Vorführung`);
t(ids[ids.length - 1] === 'k5-boss', 'die Prüfung steht am Ende');
const pflicht = K5.stationen.filter(s => !s.bonus).map(s => s.id);
const SOLL = ['k5-flucht', 'k5-grundreihe', 'k5-treppe', 'k5-kuss', 'k5-pfad1-1', 'k5-pfad1-2', 'k5-erkennen', 'k5-pattfalle', 'k5-damen-1', 'k5-damen-2', 'k5-damen-3', 'k5-damenmatt', 'k5-boss'];
t(pflicht.join() === SOLL.join(), 'Pflichtweg wie entschieden, 12 Stationen und Prüfung: ' + pflicht.join(' → '));
for (const b of ['k5-motive', 'k5-pfad1-3', 'k5-umwandlung', 'k5-seekadett', 'k5-oper', 'k5-erstickt', 'k5-leicht']) t(K5.stationen[pos(b)].bonus === true, `${b} ist Bonus`);
t(pos('k5-pattfalle') < pos('k5-damen-1') && pos('k5-damenmatt') < pos('k5-boss'), 'Damenmatt nach „Vorsicht, Patt!“ und vor der Prüfung');
t(['k5-damen-1', 'k5-damen-2', 'k5-damen-3'].every(id => { const st = K5.stationen[pos(id)]; return st.typ === 'mattlehrgang' && !st.ohneVorfuehrung && st.hilfen.length === 2; }), 'Damenmatt 1 bis 3: mit Vorführung, je zwei Runden');
t(K5.stationen[pos('k5-damenmatt')].hilfen.join() === 'kasten,ohne', 'Damenmatt allein: erst mit Kasten, dann ohne Hilfe');
t(K5.stationen[pos('k5-boss')].typ === 'mattturm', 'Prüfung des Mattturms in zwei Teilen');
t(/#/.test(K5.stationen[pos('k5-grundreihe')].intro), 'das Zeichen # für Matt kommt im Pflichtweg vor (Kapitel 4 kündigt es an)');

// ---------- 3. Lehrbuch-Stellungen: gültig, eindeutig, richtiges Mattbild, keine Voraussetzungen, natürliche Struktur ----------
const rnd = rng(20261204);
const N = 150;
for (const motiv of ['grundreihe', 'treppe', 'kuss', 'erstickt']) for (const stufe of [1, 2, 3]) {
  let gut = 0, struktur = 0, dame = 0; const verschieden = new Set();
  for (let i = 0; i < N; i++) {
    const P = M.lehrbuch(motiv, stufe, rnd); if (!P) continue;
    const s = C.parseFEN(P.fen), ms = matts(s);
    if (C.positionProblems(s).length || C.inCheck(s, 'w') || ms.length !== 1 || uci(ms[0]) !== P.loesung) continue;
    if (M.classify(s, ms[0]) !== motiv || M.voraussetzungen(s, ms[0]).length) continue;
    gut++; verschieden.add(brett(P.fen));
    const m = ms[0], n = C.makeMove(s, m), kq = n.b.indexOf('k'), kf = kq & 7, kr = kq >> 3, weiss = s.b.filter(p => p && p === p.toUpperCase());
    if (weiss.includes('Q')) dame++;
    if (motiv === 'grundreihe') { // König auf der 8. Reihe am Flügel, mindestens zwei eigene Bauern direkt davor, Matt auf der 8. Reihe
      const davor = [kf - 1, kf, kf + 1].filter(f => f >= 0 && f < 8 && n.b[F(f, 6)] === 'p').length;
      if (kr === 7 && (kf <= 1 || kf >= 6) && davor >= 2 && (m.to >> 3) === 7 && (stufe > 1 || (s.b[m.from] === 'R' && (m.from >> 3) === 0))) struktur++;
    } else if (motiv === 'treppe') { // König auf der 8. Reihe, Stufe 1 und 2 nur mit zwei Türmen
      const tuerme = weiss.filter(p => p === 'R').length;
      if (kr === 7 && (m.to >> 3) === 7 && (stufe === 3 || (tuerme === 2 && !weiss.includes('Q')))) struktur++;
    } else if (motiv === 'kuss') { // Stufe 1: weißer König, Dame und schwarzer König auf einer Linie
      const wk = n.b.indexOf('K');
      if (stufe > 1 || ((wk & 7) === kf && (m.to & 7) === kf && (wk >> 3) === 5 && (m.to >> 3) === 6 && kr === 7)) struktur++;
    } else if (motiv === 'erstickt') { // König in der Ecke, alle Nachbarfelder mit eigenen Figuren besetzt, Springer setzt matt
      if ([0, 7].includes(kf) && kr === 7 && nachbarn(kq).every(q => n.b[q] && n.b[q] === n.b[q].toLowerCase()) && s.b[m.from] === 'N') struktur++;
    }
  }
  t(gut === N, `${motiv} Stufe ${stufe}: ${gut} von ${N} gültig, eindeutig, ohne Voraussetzungen`);
  t(struktur === N, `${motiv} Stufe ${stufe}: ${struktur} von ${N} mit natürlicher Struktur`);
  t(verschieden.size >= (stufe === 1 ? 5 : 30), `${motiv} Stufe ${stufe}: genug Abwechslung (${verschieden.size} verschiedene Stellungen)`);
  if (motiv === 'treppe') t(stufe === 3 ? dame > 0 : dame === 0, `Treppenmatt Stufe ${stufe}: ${stufe === 3 ? 'jetzt auch mit Dame' : 'nur Türme, wie in der Vorführung'} (${dame} mit Dame)`);
}
// Die Vorführung ist Stufe 1; die Stationen beginnen mit Stufe 1 (nachmachen) und steigern sich
for (const m of ['k5-grundreihe', 'k5-treppe', 'k5-kuss']) { const st = K5.stationen[pos(m)], stufen = st.stufen || [1, 2, 3]; t(stufen[0] === 1 && stufen[stufen.length - 1] === 3 && st.anzahl >= stufen.length, `${m}: erste Aufgabe wie die Vorführung, letzte variiert`); }

// ---------- 4. Fluchtfelder ----------
for (const stufe of [1, 2, 3]) {
  let gut = 0, form = 0; const anzahl = {};
  for (let i = 0; i < 300; i++) {
    const P = M.flucht(stufe, rnd); if (!P) continue;
    const s = C.parseFEN(P.fen), ms = C.legalMoves(s), kq = s.b.indexOf('k');
    const nurKoenig = ms.length > 0 && ms.every(m => m.from === kq && !s.b[m.to]); // nur Königszüge auf leere Felder (kein Schlagen, kein Dazwischenziehen)
    const gleich = ms.map(m => m.to).sort().join() === P.fl.slice().sort().join();
    const falle = nachbarn(kq).some(q => !s.b[q] && !P.fl.includes(q)); // mindestens ein leeres, aber angegriffenes Nachbarfeld
    const geber = C.checkers(s).length;
    if (s.turn === 'b' && C.inCheck(s) && geber === 1 && nurKoenig && gleich && falle && !C.positionProblems(s).length && P.fl.length <= 5) gut++;
    anzahl[P.fl.length] = (anzahl[P.fl.length] || 0) + 1;
    const steine = s.b.filter(Boolean).length, eigene = nachbarn(kq).filter(q => s.b[q] === 'p').length;
    if ((stufe === 1 && steine === 3) || (stufe === 2 && steine === 4) || (stufe === 3 && eigene >= 1 && (kq >> 3) === 7)) form++;
  }
  t(gut === 300, `Fluchtfelder Stufe ${stufe}: ${gut} von 300 erfüllen alle Regeln (ein Schachgeber, nur Königszüge auf leere Felder, mindestens eine Falle)`);
  t(form === 300, `Fluchtfelder Stufe ${stufe}: Aufbau wie geplant (${form} von 300; Anzahl Fluchtfelder ${JSON.stringify(anzahl)})`);
}

// ---------- 5. Pflichtweg „Schachpfad 1“: feste Auswahl ----------
const vorrat = [...D.pfad.flatMap(p => p.aufgaben), ...D.bonus];
const listen = ['k5-pfad1-1', 'k5-pfad1-2', 'k5-pfad1-3'].map(id => K5.stationen[pos(id)].liste || []);
const alleBretter = listen.flat();
t(listen.every(l => l.length === 5) && new Set(alleBretter).size === 15, 'Pflichtweg: dreimal fünf verschiedene Aufgaben');
let gefunden = 0, sauber = 0, eindeutig = 0; const figuren = [];
for (const x of alleBretter) {
  const a = vorrat.find(v => brett(v.fen) === x); if (!a) { console.log('      fehlt im Vorrat:', x); continue; } gefunden++;
  const s = C.parseFEN(a.fen), ms = matts(s);
  if (ms.length === 1 && uci(ms[0]) === a.loesung) eindeutig++;
  if (!M.voraussetzungen(s, a.loesung).length) sauber++;
  figuren.push(s.b.filter(Boolean).length);
}
t(gefunden === 15, `Pflichtweg: alle 15 Aufgaben stehen im geprüften Vorrat (${gefunden})`);
t(eindeutig === 15, `Pflichtweg: jede Aufgabe hat genau einen Mattzug (${eindeutig})`);
t(sauber === 15, `Pflichtweg: keine Aufgabe braucht Abzug, Fesselung, Doppelschach oder Umwandlung (${sauber} von 15)`);
t(Math.max(...figuren.slice(0, 5)) <= 6 && Math.max(...figuren) <= 12, `Pflichtweg: Teil 1 höchstens 6 Figuren, insgesamt höchstens 12 (${figuren.join(',')})`);
t(listen[0].every(x => { const a = vorrat.find(v => brett(v.fen) === x), s = C.parseFEN(a.fen); return 'RQ'.includes(s.b[C.sqIdx(a.loesung.slice(0, 2))]); }), 'Pflichtweg Teil 1: nur Turm- und Damenmatts');
// Zum Vergleich der alte Pflichtweg (Pfad 1 nach Figurenzahl): dort setzten 4 von 15 ein späteres Motiv voraus
const altVoraus = D.pfad[0].aufgaben.filter(a => M.voraussetzungen(a.fen, a.loesung).length).length;
t(altVoraus === 4, `Vergleich: im alten Pflichtweg brauchten ${altVoraus} von 15 Aufgaben Abzug, Fesselung oder Doppelschach`);

// ---------- 6. Prüfungsvorrat ----------
const PV = M.pruefungsVorrat(vorrat, new Set(alleBretter));
const pv = [...PV.leicht, ...PV.mittel];
t(PV.leicht.length >= 6 && PV.mittel.length >= 6, `Prüfung: genug Auswahl (${PV.leicht.length} leichte, ${PV.mittel.length} mittlere Aufgaben)`);
t(pv.every(a => !M.voraussetzungen(a.fen, a.loesung).length), 'Prüfung: keine Aufgabe mit Abzug, Fesselung, Doppelschach oder Umwandlung');
t(pv.every(a => !alleBretter.includes(brett(a.fen))), 'Prüfung: keine Aufgabe aus dem Pflichtweg wiederholt');
t(pv.every(a => { const z = M.kennzahlen(a.fen, a.loesung); return z.schachs <= 6 && z.figuren <= 16 && !['leicht', 'erstickt'].includes(z.motiv); }), 'Prüfung: höchstens 16 Figuren und sechs Schachgebote, kein Springer- oder Läufermatt');
t(pv.every(a => matts(C.parseFEN(a.fen)).some(m => uci(m) === a.loesung)), 'Prüfung: jede Lösung setzt matt');
const altPruefung = D.bonus.filter(a => M.voraussetzungen(a.fen, a.loesung).length).length;
t(altPruefung === 17, `Vergleich: im alten Prüfungsvorrat (86 Aufgaben) brauchten ${altPruefung} ein späteres Motiv`);

// ---------- 7. Texte ----------
const quell = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
t(!/Fluchtfeld\. Tippe sie an|\$\{need\.size\} \$\{need\.size === 1/.test(quell('k5.js')), 'Fluchtfelder: kein „1 Fluchtfeld. Tippe sie an!“ mehr');
t(!/steht für \$\{DER\[/.test(quell('notation-stationen.js')), 'Notation: kein „steht für der Springer“ mehr');
t(M.MOTIVE.kuss.name === 'Todeskuss' && /Kussmatt/.test(K5.stationen[pos('k5-kuss')].intro), 'Todeskuss heißt so, der alte Name Kussmatt bleibt in der Erklärung erkennbar');

console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

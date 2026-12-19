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
for (const f of ['content-k5.js', 'content-k5b.js', 'content-k5t.js', 'content-k5d.js', 'k5-daten.js']) vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), { window: win });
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
// Lehrkraft 12.12. (zweite Runde): Kapitel 5 nur noch „Was ist Matt?“ und einfache Matt-in-1-Aufgaben; Treppenmatt und
// Damenmatt sind eigene Kapitel (Katzentreppe, Damenschloss); Patt erst im Damenschloss; Erstickt und „für Starke“ im Parkplatz.
const ids = K5.stationen.map(s => s.id), pos = id => ids.indexOf(id);
const K5B = win.KAPITEL_MATT2;
const ALLE5 = [...win.KAPITEL5.stationen, ...K5B.stationen, ...win.KAPITEL_TREPPE.stationen, ...win.KAPITEL_DAME.stationen], stat = id => ALLE5.find(x => x.id === id);
const KT = win.KAPITEL_TREPPE, KD = win.KAPITEL_DAME, idsT = KT.stationen.map(s => s.id), idsD = KD.stationen.map(s => s.id);
// Lehrkraft 18.12.: Fluchtfelder, vier Mattbilder (Grundreihe, Todeskuss, Treppe, König+Dame/Turm), Matt oder nicht?, Prüfung
t(K5.stationen.map(s => s.id).join() === ['k5-flucht', 'k5-grundreihe', 'k5-todeskuss', 'k5-treppe', 'k5-einfach', 'k5-matt-schach', 'k5-boss'].join() && !K5.stationen.some(s => s.bonus), 'Kapitel 5 (18.12.): Fluchtfelder, vier Mattbilder mit Vorführung, Matt oder nicht?, Prüfung');
t(['k5-grundreihe', 'k5-todeskuss', 'k5-treppe', 'k5-einfach'].every(id => stat(id).erklaeren), 'Jedes Mattbild wird geführt erklärt (Lehrkraft 18.12.: das Kind macht den Mattzug selbst)');
{ // Die Lehrstellungen: genau der angesagte Zug setzt matt, nur Turm, Dame und Könige (und beim Grundreihenmatt drei Bauern)
  global.window = global.window || global; const G = (() => { const src = require('fs').readFileSync(require('path').join(__dirname, '../js/k5.js'), 'utf8'); const m = src.match(/const GEFUEHRT = (\{[\s\S]*?\n  \});/); const reihe = r => Array.from({ length: 8 }, (_, f) => C.sqName(r * 8 + f)); return eval('(' + m[1] + ')'); })();
  const alle = Object.values(G).flat();
  const gut = alle.every(B => { const s = C.parseFEN(B.fen); const m = C.legalMoves(s).find(x => C.sqName(x.from) + C.sqName(x.to) === B.zug); if (!m) return false; const n = C.makeMove(s, m); return C.inCheck(n) && !C.legalMoves(n).length; });
  t(gut && alle.length === 5, `Geführte Mattbilder: ${alle.length} Lehrstellungen, der angesagte Zug setzt jeweils matt`);
  t(['grundreihe', 'kuss', 'treppe'].every(k => G[k].length === 1) && G.einfach.length === 2 && /Dame/.test(G.einfach[0].zieh) && /Turm/.test(G.einfach[1].zieh), 'Je Mattbild ein Beispiel; Matt am Rand: erst die Dame, dann der Turm');
t(alle.filter(B => !B.ohneCheck).every(B => B.weg && B.schlagen && B.dazwischen && /^Nein/.test(B.weg) && /^Nein/.test(B.schlagen) && /^Nein/.test(B.dazwischen)), 'Miras Matt-Check: zu jedem Mattbild die Antworten auf die drei Rettungswege (wegziehen, schlagen, dazwischen)');
}
t(stat('k5-grundreihe').stufen.every(x => x === 1), 'Grundreihenmatt so simpel wie möglich (nur Stufe 1)');
t(K5B.stationen.map(s => s.id).join() === ['k5b-mattbilder', 'k5-matt-turm', 'k5-matt-dame', 'k5-matt-laeufer', 'k5-matt-springer', 'k5-matt-bauer', 'k5-pfad1-1', 'k5b-boss'].join(), 'Mattturm II: Mattbilder wiederholen, Matt mit jeder Figur, Schachpfad, Prüfung');
// Lehrkraft 12.12. (abends): je Figur 4–5 Buchaufgaben, nur diese Figur setzt matt, freiwillig
{
  const FIG = { 'k5-matt-turm': 'R', 'k5-matt-laeufer': 'B', 'k5-matt-dame': 'Q', 'k5-matt-springer': 'N', 'k5-matt-bauer': 'P' };
  for (const [id, fig] of Object.entries(FIG)) {
    const st = K5B.stationen.find(x => x.id === id);
    const frei = ['k5-matt-laeufer', 'k5-matt-springer', 'k5-matt-bauer'].includes(id); // Lehrkraft 18.12.: Turm und Dame Pflicht
    const gut = st && (frei ? st.bonus : !st.bonus) && st.fest.length >= 4 && st.fest.length <= 5 && st.fest.every(([fen, l]) => {
      const s = C.parseFEN(fen + ' w - - 0 1'), ms = matts(s);
      return !C.positionProblems(s).length && !C.inCheck(s, 'b') && ms.length === 1 && uci(ms[0]) === l && s.b[ms[0].from] === fig && s.b.filter(Boolean).length <= 6; // nur leichte Stellungen
    });
    t(gut, `${id}: Mattturm II (${frei ? 'freiwillig' : 'Hauptweg'}), ${st ? st.fest.length : 0} leichte Aufgaben (höchstens 6 Figuren), je genau ein Matt und nur mit ${fig}`);
  }
}
t(pos('k5-matt-schach') > pos('k5-einfach') && K5.stationen[pos('k5-matt-schach')].arten.join() === 'matt,schach', 'Erst Mattbilder vorführen und setzen, dann Matt erkennen (ohne Patt; Lehrkraft 18.12.)');
t(K5.stationen[pos('k5-einfach')].einfach.every(([f, bl]) => 'QR'.includes(f) && bl === 0), 'König und Dame/Turm: nur die Könige und die eine Figur (Lehrkraft 18.12.)');
t(!K5.stationen.some(s => /Patt/.test(s.intro || '') || s.typ === 'pattfalle' || (s.arten || []).includes('patt')), 'In Kapitel 5 kein Patt mehr');
{ const b = K5B.stationen.map(s => s.id); t(new Set([...ids, ...b, ...idsT, ...idsD]).size === ids.length + b.length + idsT.length + idsD.length, 'keine Kennung doppelt'); }
t(pos('k5-flucht') === 0 && K5.stationen[0].demo === true, 'Einstieg: Fluchtfelder, mit Vorführung');
t(ids[ids.length - 1] === 'k5-boss' && K5.stationen[pos('k5-boss')].typ === 'mate' && K5.stationen[pos('k5-boss')].boss, 'Prüfung des Mattturms: nur Matt in 1');
{ const src = require('fs').readFileSync(require('path').join(__dirname, '../js/k5.js'), 'utf8');
  const zeile = (src.match(/if \(!pruefungII\) return shuffle\(\[([^\n]*)\]\);/) || [])[1] || '';
  t((zeile.match(/einfachAufgabe\(/g) || []).length === 5 && !/motivAufgabe/.test(zeile) && /Dame und Turm/.test(K5.stationen[pos('k5-boss')].intro), 'Prüfung des Mattturms (18.12.): fünf Aufgaben mit Dame und Turm, keine Mattbild-Aufgaben (die prüft der Mattturm II)'); }
t(idsT.join() === ['kt-treppe', 'kt-gefahr', 'kt-zwei', 'kt-allein', 'kt-boss'].join(), 'Katzentreppe (19.12.): Riegel und Schubs, Turm in Gefahr, Die letzten zwei Stufen, Kür Drei Treppen allein, Prüfung');
t(KT.stationen.find(s => s.id === 'kt-treppe').vorfuehrung && KT.stationen.find(s => s.id === 'kt-boss').art === 'voll', 'Treppe: Vorführung von Anfang an, Prüfung von Anfang an');
t(idsD.join() === ['k5-kuss', 'k5-damen-1', 'k5-erkennen', 'k5-pattfalle', 'k5-damen-2', 'k5-damen-3', 'k5-damenmatt', 'k5-umwandlung-kurz', 'k5-umwandlung', 'kd-boss'].join(), 'Damenschloss: Todeskuss, Phase 1, Patt, Phase 2, Phase 3, allein, Welche Figur wird es? (Audit), Kür Unterverwandlung, Prüfung');
t(['k5-damen-1', 'k5-damen-2', 'k5-damen-3'].every(id => { const st = KD.stationen.find(x => x.id === id); return st.typ === 'mattlehrgang' && !st.ohneVorfuehrung && st.hilfen.length === 2; }), 'Damenmatt 1 bis 3: mit Vorführung, je zwei Runden');
t(KD.stationen.find(x => x.id === 'k5-damenmatt').hilfen.join() === 'kasten,ohne', 'Damenmatt allein: erst mit Kasten, dann ohne Hilfe');
t(KD.stationen.find(x => x.id === 'kd-boss').typ === 'damenpruefung', 'Prüfung des Damenschlosses: Damenmatt ohne Hilfe');
t(!/#/.test(K5.stationen[pos('k5-grundreihe')].intro), 'kein Notationszeichen im Pflichtweg');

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
for (const m of ['k5-treppe', 'k5-kuss']) { const st = stat(m), stufen = st.stufen || [1, 2, 3]; t(stufen[0] === 1 && stufen[stufen.length - 1] !== 1 && (m !== 'k5-kuss' ? stufen[stufen.length - 1] === 3 : stufen.includes('laeufer')) && st.anzahl >= stufen.length, `${m}: erste Aufgabe wie die Vorführung, letzte variiert${m === 'k5-kuss' ? ' (Todeskuss: einfache Varianten, Läufer als Beschützer)' : ''}`); }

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
const P11 = stat('k5-pfad1-1'); // seit 18.12. im Mattturm II
const listen = [P11.liste.slice(0, 5), P11.liste.slice(5), ['4qrk1/5ppp/8/8/8/6P1/1Q4K1/B7', '1N3rk1/5p2/1Q3Bp1/8/8/8/6K1/7R', 'k1b5/p2R4/1pN5/8/8/1K6/8/8', '6k1/5p1p/1r4N1/8/8/1P2P2q/1Q3P1P/6K1', '5rk1/5N1p/6p1/8/8/8/6K1/B7']]; // k5-mehr steht seit 12.12. im Parkplatz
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
t(M.MOTIVE.kuss.name === 'Todeskuss' && /Kussmatt/.test(stat('k5-kuss').intro), 'Todeskuss heißt so, der alte Name Kussmatt bleibt in der Erklärung erkennbar');

console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

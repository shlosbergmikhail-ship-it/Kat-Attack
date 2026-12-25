// Lernpfad-Umbau ab dem Fischmarkt (Lehrkraft 14.12.2026): Fischmarkt nur Werte, neues Turnierlager.
// Seit 19.12.2026: Stern der fünf Orden (Pflichtweg bis Fischmarkt, fünf Sternorte in freier Reihenfolge, Turniertor).
// Aufruf: node tests/test-lernpfad.js
global.window = global;
for (const f of ['content-k1', 'content-k2', 'content-k3', 'content-k4', 'content-k5', 'content-k5c', 'content-k5b', 'content-k5t', 'content-k5d', 'content-k6', 'content-k7', 'content-k8', 'content-k9', 'content-k10', 'content-kl', 'kompetenzen']) require('../js/' + f + '.js');
let ok = 0, fehl = 0;
const t = (c, s) => { if (c) { ok++; console.log('OK   ', s); } else { fehl++; console.log('FEHL ', s); } };
// dieselbe Reihenfolge wie in app.js
const KAPITEL = [window.KAPITEL1, window.KAPITEL2, window.KAPITEL3, window.KAPITEL4, window.KAPITEL5, window.KAPITEL_CAFE, window.KAPITEL_MATT2, window.KAPITEL6, window.KAPITEL7, window.KAPITEL_TREPPE, window.KAPITEL_DAME, window.KAPITEL8, window.KAPITEL9, window.KAPITEL_LAGER, window.KAPITEL10];
const app = require('fs').readFileSync(require('path').join(__dirname, '../js/app.js'), 'utf8');
t(/const PFLICHTWEG = \[window\.KAPITEL1, window\.KAPITEL2, window\.KAPITEL3, window\.KAPITEL4, window\.KAPITEL5, window\.KAPITEL_CAFE, window\.KAPITEL_MATT2, window\.KAPITEL6\]/.test(app), 'app.js (19.12.): Pflichtweg Katzendorf … Mattturm II, Fischmarkt');
t(KAPITEL.length === 15 && KAPITEL.every(Boolean), '15 Kapitel (seit 18.12. mit Mattturm II)');
t(/const STERN = \[window\.KAPITEL7, window\.KAPITEL_TREPPE, window\.KAPITEL_DAME, window\.KAPITEL8, window\.KAPITEL9\]/.test(app) && /const ZIELWEG = \[window\.KAPITEL_LAGER, window\.KAPITEL10\]/.test(app), 'app.js (19.12.): fünf Sternorte (Miras Empfehlung: Zirkuswiese zuerst), dahinter Turnierlager und Turnier');
t(KAPITEL.map(k => k.id).join() === 'k1,k2,k3,k4,k5,k5c,k5b,k6,k7,k5t,k5d,k8,k9,kl,k10', 'Reihenfolge: 8 Kapitel Pflichtweg, 5 Sternorte, Turnierlager, Turnier');
const ids = id => KAPITEL.find(k => k.id === id).stationen.map(s => s.id);
// Kapitel 1–8 unverändert
t(ids('k5c').join() === 'kc-platz,kc-partie,kc-frei,kc-mira' && window.KAPITEL_CAFE.stationen[3].ab === 'k6' && window.KAPITEL_CAFE.stationen[3].bonus, 'Schachcafé: Nimm Platz!, Krümel gegen dich, Revanche; seit 19.12. Kür „Training mit Mira“ ab dem Fischmarkt');
t(ids('k5t').join() === 'kt-treppe,kt-gefahr,kt-zwei,kt-allein,kt-boss' && window.KAPITEL_TREPPE.stationen.find(s => s.id === 'kt-allein').bonus && ids('k5d')[0] === 'k5-kuss' && window.KAPITEL_DAME.stationen[0].bonus, 'Katzentreppe (Paket 4): Riegel und Schubs, Turm in Gefahr, Die letzten zwei Stufen, Kür Drei Treppen allein, Prüfung; Damenschloss: Todeskuss ist Kür');
// Fischmarkt
const K6 = KAPITEL.find(k => k.id === 'k6').stationen, pflicht6 = K6.filter(s => !s.bonus).map(s => s.id);
t(pflicht6.join() === 'k2-werte,k6-wippe,k2-tausch,k6-rechnen,k6-einkauf,k6-markt1,k6-boss', 'Fischmarkt-Hauptweg: Werte, Wippe, Tausch, Wer hat mehr?, Genau passend, Kleiner Markttag, Prüfung');
t(['k6-preise', 'k6-rechnen2', 'k6-tausch', 'k6-markt2', 'k6-automaten'].every(id => K6.find(s => s.id === id).bonus), 'Fischmarkt freiwillig: Was kostet was?, Um wie viel?, Guter Tausch?, Großer Markttag, Spielautomaten');
t(!K6.some(s => /Notation|Sonderregeln|Brett/.test(s.gruppe)) && !K6.some(s => ['special', 'zuglesen', 'zugschreiben', 'quiz', 'buchstaben', 'aufbau', 'zaehlen', 'aim'].includes(s.typ)), 'Im Fischmarkt keine Rochade, kein en passant, keine Feldnamen, keine Notation');
t(K6.find(s => s.id === 'k6-boss').mix.join() === 'wer,schlag', 'Fischmarkt-Prüfung fragt nur Hauptweg-Stoff ab, Tausch im selben Brett-Format wie „Lohnt sich der Tausch?“');
t(K6.find(s => s.id === 'k2-tausch').beispiele[0].zug === 'd3e4', 'Tausch-Vorführung: erst ein Schlag, der sich lohnt, dann einer, der sich nicht lohnt');
t(!/e4 bleibt ungeschützt/.test(JSON.stringify(window.KAPITEL_LAGER.stationen.find(s => s.id === 'k10-regeln'))), 'Goldene Regeln: keine falsche Begründung zu Sg5 (der Springer deckt e4)');
// Turnierlager
const KL = window.KAPITEL_LAGER.stationen, pflichtL = KL.filter(s => !s.bonus).map(s => s.id);
t(pflichtL.join() === 'k1-brett1,k1-buchstaben,k2-zuglesen,k2-zugschreiben,k1-aufbau,k4-rochade,k4-rochade2,k4-ep,k10-regeln,k10-schaefer,kl-wiederholung,k10-diplom', 'Turnierlager (Paket 4): drei Zelte, alles fürs Bauerndiplom Pflicht, Prüfung = Probe-Bauerndiplom');
{ const R = KAPITEL.find(k => k.id === 'k9').stationen.find(s => s.id === 'k9-regeln'); t(/Patt/.test(R.runden[0].erklaerung) && /retten/.test(R.runden[0].erklaerung) && /Q/.test(R.runden[0].fen) && R.runden[0].antwort === false, 'Wann ist es unentschieden?: Patt kommt zuerst, mit der Dame, aus der Sicht dessen, der sich retten will'); }
{ const K9 = KAPITEL.find(k => k.id === 'k9').stationen; t(K9.filter(s => !s.bonus).map(s => s.id).join() === 'k9-regeln,k9-remis,k9-dauerschach,k9-boss' && K9.filter(s => s.bonus).map(s => s.id).join() === 'k9-schwarz-matt,k9-alleschach', 'Nebelwald (19.12.): Pflicht Remis-Regeln, Ist das Remis?, Dauerschach, Prüfung; Kür Schwarz am Zug und alle Schachgebote'); }
t(['kc-partiebuch', 'k1-brett2', 'k4-notation', 'k4-notation2'].every(id => (KL.find(s => s.id === id) || {}).bonus) && KL.every(s => /^Zelt [123]|^Prüfung/.test(s.gruppe)), 'Turnierlager Kür: Partiebuch, Fische finden, Notation mit + und 0-0; alle Stationen in Zelt 1–3');
t(KL.find(s => s.id === 'k4-rochade').runden.length === 6 && KL.find(s => s.id === 'k4-rochade2').runden.length === 4, 'Rochade gekürzt (6 Runden), Sonderfälle als eigene freiwillige Station (4 Runden) – keine Runde gelöscht');
t(KL.find(s => s.boss).id === 'k10-diplom' && !KL.find(s => s.boss).aufgaben && window.PARKPLATZ.stationen.some(s => s.id === 'kl-boss'), 'Turnierlager-Prüfung: das ganze Probe-Bauerndiplom (8 Aufgaben); die alte Prüfung liegt im Parkplatz');
// Feldkontrolle als freiwilliges Aufwärmen in der Zirkuswiese
const K7 = KAPITEL.find(k => k.id === 'k7').stationen;
t(!K7.some(s => s.id === 'k1-zaehlen') && (K7.find(s => s.id === 'k2-kontrolle') || {}).bonus, '„Das Feld erobern“ bleibt Kür-Aufwärmen in der Zirkuswiese; „Worauf passt die Figur auf?“ ist in den Mäusehafen gezogen');
// Turnier: Eröffnung und Diplom im Turnierlager; seit 15.12. Baron-Partie zuerst, Matt-Stationen freiwillig
const K10 = window.KAPITEL10.stationen.map(s => s.id);
t(K10.join() === 'k10-viertel,k10-halb,k10-damenmatt,k10-partie' && window.KAPITEL10.stationen.filter(s => !s.bonus).map(s => s.id).join() === 'k10-viertel,k10-halb,k10-partie' && window.KAPITEL10.stationen.find(s => s.boss).id === 'k10-partie' && /Damenschloss/.test(window.KAPITEL10.stationen[2].intro), 'Turnier (20.12.): K.-o.-Turnier mit drei Partien (Makrele, Tatze, Baron = Prüfung); Damenmatt-Wiederholung freiwillig');
// Kennungen eindeutig, Kompetenzen und Abzeichen vollständig
const alle = KAPITEL.flatMap(k => k.stationen.map(s => s.id)), park = window.PARKPLATZ.stationen.map(s => s.id);
t(new Set([...alle, ...park]).size === alle.length + park.length, 'Jede Stationskennung gibt es genau einmal (Kapitel und Parkplatz)');
t(alle.filter(id => !['k4-blitz1', 'k4-blitz2', 'k6-automaten'].includes(id)).every(id => window.KOMPETENZ[id]), 'Jede Station hat einen Eintrag in den Kompetenzen (außer Blitz und Spielautomaten, wie bisher)');
const abz = window.ABZEICHEN.flatMap(a => a.stationen);
t(abz.every(id => alle.includes(id)), 'Jedes Abzeichen verlangt nur Stationen aus den Kapiteln (keine aus dem Parkplatz)');
t(['feldkenner', 'schreiber', 'sonderregeln'].every(id => window.ABZEICHEN.some(a => a.id === id)), 'Feldkenner, Schachschreiber und Regelkenner sind wieder da');
t(park.includes('k2-angegriffen') && !park.includes('k1-brett1') && !park.includes('k2-kontrolle') && ['k8-abzug', 'k8-matt2', 'k8-matt2b', 'k9-schwarz-gabel', 'k10-turm-1', 'k10-turm-2', 'k10-turm-3', 'k10-turmmatt', 'k10-quadrat'].every(id => park.includes(id)), 'Parkplatz: die bisherigen ausgeklammerten Stationen und seit 19.12. Abzug, Matt in 2, Schwarz am Zug: Gabel, Turmmatt, Quadratregel (für die Schachuniversität)');
// Stern der fünf Orden (19.12.): Sternorte unabhängig, Prüfungen nur mit Pflichtstoff, kein Abzug und kein Matt in 2 mehr
const K7b = window.KAPITEL7.stationen, K8 = window.KAPITEL8.stationen;
t(K7b.filter(s => !s.bonus).map(s => s.id).join() === 'k7-gabelfeld1,k7-springer,k7-bauer,k7-dame,k7-boss', 'Zirkuswiese Pflicht: Zwei auf einmal, Springer-, Bauern-, Damengabel, Prüfung');
t(K7b.find(s => s.boss).pools.join() === 'gabel.n,gabel.p,gabel.q', 'Zirkuswiese-Prüfung: Gabeln mit Springer, Bauer, Dame (kein Familienschach, das ist Kür)');
t(K8.filter(s => !s.bonus).map(s => s.id).join() === 'k8-spiessfeld,k8-spiess,k8-fesselfeld,k8-fessel,k8-gefesselt,k8-boss' && K8.find(s => s.id === 'k8-mix').bonus, 'Sternwarte Pflicht: Spieß und Fesselung; Taktik gemischt ist Kür');
t(K8.every(s => !(s.pools || []).some(p => /^(gabel|abzug|matt2)/.test(p))), 'Sternwarte ohne Gabel (Zirkuswiese), Abzug und Matt in 2');
t(KAPITEL.every(k => k.stationen.every(s => !(s.pools || []).some(p => p === 'abzug' || p === 'matt2'))), 'Nirgends mehr Abzug oder Matt in 2 in einer sichtbaren Station');
t(window.KAPITEL9.stationen.every(s => !(s.pools || []).some(p => /^gabel/.test(p))), 'Nebelwald ohne Gabel-Aufgaben (Sternorte unabhängig)');
{ const P = window.KAPITEL10.stationen; t(P.filter(s => s.typ === 'partie').map(s => (s.gegner || 'baron') + ':' + s.level + '/' + s.zufall).join() === 'makrele:1/0.35,tatze:1.5/0.45,baron:1.5/0.3' && window.PARKPLATZ.stationen.some(s => s.id === 'k10-boss'), 'Turnier: Gegner werden stärker (Makrele, Tatze, Baron); das Aufgaben-Finale liegt im Parkplatz'); }
{ const nt = KAPITEL.flatMap(k => k.stationen.flatMap(s => Object.values(s.nachtraining || {}).flat())); t(nt.every(id => alle.includes(id)), 'Nachtraining verweist nur auf sichtbare Stationen'); }
t(window.ORDEN.map(o => o.kap).join() === 'k1,k2,k3,k4,k5,k6,k5t,k5d,k7,k8,k9' && window.ORDEN.find(o => o.kap === 'k5t').titel[0] === 'Turmmeister' && window.ORDEN.find(o => o.kap === 'k5d').titel[1] === 'Kronenhüterin', 'Elf Orden: sechs Pflichtweg, fünf Sternorte (Turmmeister, Kronenhüter)');
// Paket 4 (19.12.): Bauerndiplom-Grundlagen in passenden Kapiteln, neue Stationen
const st = id => KAPITEL.flatMap(k => k.stationen.map(s => ({ ...s, kap: k.id }))).find(s => s.id === id);
t(st('k2-aepfel').kap === 'k2' && st('k2-aepfel').bonus && ['k2-nachtwache', 'k1-zaehlen'].every(id => window.PARKPLATZ.stationen.some(s => s.id === id)), 'Seepferdchen-Duell: Kür im Mäusehafen; Nachtwache und lange Fassung von „Worauf passt die Figur auf?“ liegen im Parkplatz');
t(st('k4-raus2').kap === 'k4' && st('k4-raus2').bonus && !park.includes('k4-raus2'), 'Alle Wege aus dem Schach (Diplom Nr. 5): Kür im Königshof, nicht mehr im Parkplatz');
t(st('k5-umwandlung').kap === 'k5d' && st('k5-umwandlung').bonus, 'Unterverwandlung (Diplom Nr. 6): Kür im Damenschloss (dort wird Patt gelehrt)');
t(st('kt-zwei').kap === 'k5t' && !st('kt-zwei').bonus && st('kt-zwei').je.map(([p, n]) => p[0] + n).join() === 'treppe23,treppe2.gefahr3', 'Die letzten zwei Stufen (Diplom Nr. 7): Pflicht, 3 normale Treppen, 3 mit Turm in Gefahr');
t(st('k8-gefesselt').kap === 'k8' && !st('k8-gefesselt').bonus && st('k8-welches').bonus, 'Sternwarte: „Achtung, gefesselt!“ Pflicht, „Spieß oder Fesselung?“ Kür');
t(st('kl-wiederholung').aufgaben.join() === 'felder,koenig,auswege,umwandlung,matt2', 'Gemischte Wiederholung im Turnierlager: Felder zählen, Königszüge, Auswege, Umwandlung, Matt in 2');
{ const C = require('../js/chess.js'); require('../js/treppe2-pool.js'); require('../js/gefesselt-pool.js');
  const T2 = [...window.TAKTIK.treppe2, ...window.TAKTIK['treppe2.gefahr']];
  const matt = s => C.inCheck(s) && !C.legalMoves(s).length;
  const uci = m => 'abcdefgh'[m.from & 7] + (1 + (m.from >> 3)) + 'abcdefgh'[m.to & 7] + (1 + (m.to >> 3));
  const ok2 = P => { const s = C.parseFEN(P.fen); const gut = C.legalMoves(s).filter(m => { const n = C.makeMove(s, m); return C.legalMoves(n).length && C.legalMoves(n).every(r => C.legalMoves(C.makeMove(n, r)).some(z => matt(C.makeMove(C.makeMove(n, r), z)))); }); return gut.length === 1 && uci(gut[0]) === P.loesung && !C.legalMoves(s).some(m => matt(C.makeMove(s, m))) && s.b.filter(Boolean).join('').replace(/[Kk]/g, '') === 'RR'; };
  t(T2.length >= 20 && T2.every(ok2), `Treppenmatt in 2: ${T2.length} Aufgaben, jede mit genau einem ersten Zug, kein Matt in 1, nur zwei Türme`);
  t(window.GEFESSELT.length >= 20 && window.GEFESSELT.every(P => { const s = C.parseFEN(P.fen); const b = s.b.slice(); b[P.figur] = ''; return !C.inCheck(s) && C.inCheck({ ...s, b }) && !C.legalMoves(s).some(m => m.from === P.figur); }), 'Achtung, gefesselt!: In jeder Stellung ist die Figur wirklich gefesselt und hat keinen Zug'); }
// Audit 19.12.2026 (GPT-6.3 Astra)
t(st('k2-zaehlen-kurz').kap === 'k2' && !st('k2-zaehlen-kurz').bonus && st('k4-wege-kurz').kap === 'k4' && !st('k4-wege-kurz').bonus && st('k5-umwandlung-kurz').kap === 'k5d' && !st('k5-umwandlung-kurz').bonus, 'Audit 2: kurze Pflichtübungen zu Felder zählen (Mäusehafen), Alle Wege (Königshof), Unterverwandlung (Damenschloss)');
t(st('k5-umwandlung-kurz').runden.map(r => r.ziel.slice(-1)).join() === 'r,n', 'Audit 2: Unterverwandlung kurz = einmal Turm statt Dame (Patt), einmal Springer-Matt');
t(window.KAPITEL9.stationen.find(s => s.boss).arten.filter(a => a === 'dauer').length === 2, 'Audit 7: Nebelwald-Prüfung mit zwei Dauerschach-Aufgaben');
t(!/Baron/.test(st('k3-baron').intro + st('k3-baron').titel) || /Tribüne/.test(st('k3-baron').intro), 'Audit 5: In der Arena spielt Trainerin Tatze, der Baron schaut nur zu');
t(/linie nicht verlassen/i.test(st('k8-fesselfeld').runden ? JSON.stringify(st('k8-fesselfeld')) : st('k8-fesselfeld').intro) && /darf sie zwar weg/.test(st('k8-fesselfeld').intro), 'Audit 4: Fesselung richtig erklärt (vor dem König Linie nicht verlassen, vor Dame/Turm darf sie weg)');
console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

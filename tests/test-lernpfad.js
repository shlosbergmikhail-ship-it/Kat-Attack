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
t(ids('k5c').join() === 'kc-platz,kc-partie,kc-frei', 'Schachcafé unverändert: Nimm Platz!, Krümel gegen dich, Revanche');
t(ids('k5t').join() === 'kt-treppe,kt-gefahr,kt-boss' && ids('k5d')[0] === 'k5-kuss' && window.KAPITEL_DAME.stationen[0].bonus, 'Katzentreppe unverändert; Damenschloss: Todeskuss ist Kür (19.12.)');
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
t(pflichtL.join() === 'k1-brett1,k1-buchstaben,k2-zuglesen,k4-rochade,k4-ep,k10-regeln,k10-schaefer,kl-boss', 'Turnierlager-Hauptweg: Felder, Buchstaben, Züge lesen, Rochade, en passant, goldene Regeln, Schäfermatt, Prüfung (Remis-Regeln seit 19.12. im Nebelwald)');
{ const R = KAPITEL.find(k => k.id === 'k9').stationen.find(s => s.id === 'k9-regeln'); t(/Patt/.test(R.runden[0].erklaerung) && /retten/.test(R.runden[0].erklaerung) && /Q/.test(R.runden[0].fen) && R.runden[0].antwort === false, 'Wann ist es unentschieden?: Patt kommt zuerst, mit der Dame, aus der Sicht dessen, der sich retten will'); }
{ const K9 = KAPITEL.find(k => k.id === 'k9').stationen; t(K9.filter(s => !s.bonus).map(s => s.id).join() === 'k9-regeln,k9-remis,k9-dauerschach,k9-boss' && K9.filter(s => s.bonus).map(s => s.id).join() === 'k9-schwarz-matt,k9-alleschach', 'Nebelwald (19.12.): Pflicht Remis-Regeln, Ist das Remis?, Dauerschach, Prüfung; Kür Schwarz am Zug und alle Schachgebote'); }
t(['kc-partiebuch', 'k1-brett2', 'k2-zugschreiben', 'k4-rochade2', 'k4-notation', 'k4-notation2', 'k1-aufbau', 'k5-umwandlung', 'k10-diplom'].every(id => (KL.find(s => s.id === id) || {}).bonus), 'Turnierlager freiwillig: Partiebuch, Fische finden, ausführliche Notation, Sonderfälle, Stellung aufbauen, Probe-Diplom');
t(KL.find(s => s.id === 'k4-rochade').runden.length === 6 && KL.find(s => s.id === 'k4-rochade2').runden.length === 4, 'Rochade gekürzt (6 Runden), Sonderfälle als eigene freiwillige Station (4 Runden) – keine Runde gelöscht');
t(KL.find(s => s.id === 'kl-boss').boss && KL.find(s => s.id === 'kl-boss').aufgaben.join() === 'feldname,rochade,ep,feldname', 'Turnierlager-Prüfung: Feld finden, Rochade, en passant, Feld finden');
// Feldkontrolle als freiwilliges Aufwärmen in der Zirkuswiese
const K7 = KAPITEL.find(k => k.id === 'k7').stationen;
t(['k1-zaehlen', 'k2-kontrolle'].every(id => (K7.find(s => s.id === id) || {}).bonus), '„Worauf passt die Figur auf?“ und „Das Feld erobern“: freiwilliges Aufwärmen in der Zirkuswiese');
// Turnier: Eröffnung und Diplom im Turnierlager; seit 15.12. Baron-Partie zuerst, Matt-Stationen freiwillig
const K10 = window.KAPITEL10.stationen.map(s => s.id);
t(K10.join() === 'k10-partie,k10-damenmatt,k10-boss' && window.KAPITEL10.stationen.filter(s => !s.bonus).map(s => s.id).join() === 'k10-partie,k10-boss' && /Damenschloss/.test(window.KAPITEL10.stationen[1].intro), 'Turnier (19.12.): Partie gegen den Baron und Finale, Damenmatt-Wiederholung (aus dem Damenschloss) freiwillig; Turmmatt und Quadratregel entfernt');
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
t(K8.filter(s => !s.bonus).map(s => s.id).join() === 'k8-spiessfeld,k8-spiess,k8-fesselfeld,k8-fessel,k8-boss' && K8.find(s => s.id === 'k8-mix').bonus, 'Sternwarte Pflicht: Spieß und Fesselung; Taktik gemischt ist Kür');
t(K8.every(s => !(s.pools || []).some(p => /^(gabel|abzug|matt2)/.test(p))), 'Sternwarte ohne Gabel (Zirkuswiese), Abzug und Matt in 2');
t(KAPITEL.every(k => k.stationen.every(s => !(s.pools || []).some(p => p === 'abzug' || p === 'matt2'))), 'Nirgends mehr Abzug oder Matt in 2 in einer sichtbaren Station');
t(window.KAPITEL9.stationen.every(s => !(s.pools || []).some(p => /^gabel/.test(p))), 'Nebelwald ohne Gabel-Aufgaben (Sternorte unabhängig)');
t(window.KAPITEL10.stationen.find(s => s.boss).pools.join() === 'gabel.n,gabel.q,spiess.b,fesselung.b,matt1', 'Finale: Gabel, Spieß, Fesselung, Matt in 1');
{ const nt = KAPITEL.flatMap(k => k.stationen.flatMap(s => Object.values(s.nachtraining || {}).flat())); t(nt.every(id => alle.includes(id)), 'Nachtraining verweist nur auf sichtbare Stationen'); }
t(window.ORDEN.map(o => o.kap).join() === 'k1,k2,k3,k4,k5,k6,k5t,k5d,k7,k8,k9' && window.ORDEN.find(o => o.kap === 'k5t').titel[0] === 'Turmmeister' && window.ORDEN.find(o => o.kap === 'k5d').titel[1] === 'Kronenhüterin', 'Elf Orden: sechs Pflichtweg, fünf Sternorte (Turmmeister, Kronenhüter)');
console.log(`\n${ok} OK, ${fehl} FEHL`);
process.exit(fehl ? 1 : 0);

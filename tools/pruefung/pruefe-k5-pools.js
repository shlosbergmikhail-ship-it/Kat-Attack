// Prüft alle Matt-in-1-Aufgaben von Kapitel 5 (Pfad 1–3, Bonusvorrat) auf Korrektheit und fachliche Voraussetzungen.
// Aufruf: node tools/pruefung/pruefe-k5-pools.js [repo] [ausgabe.json]
'use strict';
const fs = require('fs');
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const K = require('./lade.js')(repo);
const A = require('./mattanalyse.js')(K.C);
const MB = K.Mattbilder;
const D = K.K5DATEN;

function zeile(a, ort) {
  const R = A.analysiere(a.fen, a.loesung);
  const s = K.C.parseFEN(a.fen);
  const L = K.C.legalMoves(s).find(m => A.uci(m) === R.loesung);
  let motiv = '?';
  try { motiv = MB.classify(s, L); } catch (e) { motiv = 'Fehler:' + e.message; }
  const mattsDaten = (a.matts || []).slice().sort().join(',');
  const mattsIst = R.matts.slice().sort().join(',');
  return {
    ort, quelle: a.quelle || '', fen: a.fen, loesung: R.loesung, ok: R.ok && R.loesungIstMatt,
    mattsStimmen: mattsDaten === mattsIst, mattsIst, mattsDaten,
    figuren: R.figuren, schwierigkeit: a.schwierigkeit, motiv,
    mattfigur: R.mattfigur, schlagzug: R.schlagzug, voraussetzungen: R.voraussetzungen, fessel: R.fesselDetails,
    helfer: R.helfer, helferOhneKoenig: R.helferOhneKoenig, koenigHilft: R.koenigHilft,
    koenig: R.koenig, rand: R.koenigRand, grundreihe: R.koenigGrundreihe,
    schachs: R.schachs, zuege: R.zuege, patt: R.pattzuege, kulisse: R.kulisse, probleme: K.C.positionProblems(s)
  };
}

const alle = [];
D.pfad.forEach((p, i) => p.aufgaben.forEach((a, j) => alle.push(zeile(a, `Pfad ${i + 1} / Teil ${Math.floor(j / 5) + 1} / Nr. ${j % 5 + 1}`))));
D.bonus.forEach((a, j) => alle.push(zeile(a, `Bonus ${j + 1}`)));

const fehler = alle.filter(z => !z.ok || !z.mattsStimmen || z.probleme.length);
console.log(`Aufgaben gesamt: ${alle.length}; fachlich fehlerhaft (Lösung/Mattliste/Stellung): ${fehler.length}`);
for (const z of fehler) console.log('  FEHLER', z.ort, z.fen, z.loesung, 'ist:', z.mattsIst, 'Daten:', z.mattsDaten, z.probleme.join(';'));

function tabelle(titel, zs) {
  console.log(`\n### ${titel} (${zs.length})`);
  console.log('| Ort | Quelle | Fig. | Motiv (Spiel) | Mattfigur | Helfer | Voraussetzungen | Schachs/Züge | FEN | Lösung |');
  console.log('|---|---|---|---|---|---|---|---|---|---|');
  for (const z of zs) console.log(`| ${z.ort} | ${z.quelle} | ${z.figuren} | ${z.motiv} | ${z.mattfigur}${z.schlagzug ? 'x' : ''} | ${z.helfer.join(' ') || '–'} | ${z.voraussetzungen.join(', ') || '–'} | ${z.schachs}/${z.zuege} | \`${z.fen.split(' ')[0]}\` | ${z.loesung} |`);
}
for (let i = 0; i < 3; i++) tabelle(`Pfad ${i + 1}`, alle.filter(z => z.ort.startsWith(`Pfad ${i + 1} `)));

function statistik(titel, zs) {
  const n = zs.length, c = f => zs.filter(f).length, pct = x => `${x} (${Math.round(100 * x / n)} %)`;
  console.log(`\n**${titel}** n=${n}`);
  console.log(`- Abzugs-/Doppelschach nötig: ${pct(c(z => z.voraussetzungen.some(v => /Abzug|Doppel/.test(v))))}`);
  console.log(`- Fesselung nötig: ${pct(c(z => z.voraussetzungen.includes('Fesselung')))}`);
  console.log(`- Umwandlung/e. p./Rochade: ${pct(c(z => z.voraussetzungen.some(v => /Umwandlung|passant|Rochade/.test(v))))}`);
  console.log(`- irgendeine noch nicht gelehrte Voraussetzung: ${pct(c(z => z.voraussetzungen.length > 0))}`);
  console.log(`- Motiv laut Spiel: ` + Object.entries(zs.reduce((o, z) => (o[z.motiv] = (o[z.motiv] || 0) + 1, o), {})).map(([k, v]) => `${k} ${v}`).join(', '));
  console.log(`- Figurenzahl: min ${Math.min(...zs.map(z => z.figuren))}, Median ${zs.map(z => z.figuren).sort((a, b) => a - b)[Math.floor(n / 2)]}, max ${Math.max(...zs.map(z => z.figuren))}`);
  console.log(`- zwei oder mehr Helfer außer dem König nötig: ${pct(c(z => z.helferOhneKoenig >= 2))}`);
  console.log(`- König nicht am Rand: ${pct(c(z => !z.rand))}`);
  console.log(`- mehr als 5 mögliche Schachgebote (viele Verführungen): ${pct(c(z => z.schachs > 5))}`);
}
for (let i = 0; i < 3; i++) statistik(`Pfad ${i + 1}`, alle.filter(z => z.ort.startsWith(`Pfad ${i + 1} `)));
statistik('Bonusvorrat (Quelle der Kapitelprüfung und von „Noch mehr Matt“)', alle.filter(z => z.ort.startsWith('Bonus')));

// Kapitelprüfung simulieren: gleiche Auswahlregel wie js/k5.js (nach Figurenzahl dritteln, je 2 ziehen)
{
  const bonus = alle.filter(z => z.ort.startsWith('Bonus'));
  const sorted = bonus.slice().sort((a, b) => a.figuren - b.figuren);
  const third = Math.ceil(sorted.length / 3);
  let seed = 4711; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const N = 20000; let mitFremd = 0, summe = 0, mitZwei = 0, hist = [0, 0, 0, 0, 0, 0, 0];
  for (let t = 0; t < N; t++) {
    const out = [];
    for (let k = 0; k < 3; k++) out.push(...shuffle(sorted.slice(k * third, (k + 1) * third)).slice(0, 2));
    const fremd = out.filter(z => z.voraussetzungen.length > 0).length;
    summe += fremd; hist[fremd]++; if (fremd >= 1) mitFremd++; if (fremd >= 2) mitZwei++;
  }
  console.log(`\n**Simulation Kapitelprüfung „Kann ich das?“ (${N} Ziehungen, Regel aus js/k5.js)**`);
  console.log(`- Drittelgrenzen nach Figurenzahl: leicht ≤ ${sorted[third - 1].figuren}, mittel ≤ ${sorted[2 * third - 1].figuren}, schwer ≤ ${sorted[sorted.length - 1].figuren}`);
  console.log(`- Prüfungen mit mindestens einer Aufgabe, die Abzug/Fesselung/Umwandlung voraussetzt: ${(100 * mitFremd / N).toFixed(1)} %`);
  console.log(`- Prüfungen mit zwei oder mehr solchen Aufgaben (bei Bestehensgrenze 5 von 6 kritisch): ${(100 * mitZwei / N).toFixed(1)} %`);
  console.log(`- Verteilung Anzahl solcher Aufgaben 0..6: ${hist.map(h => (100 * h / N).toFixed(1) + ' %').join(' | ')}`);
}

const ziel = process.argv[3];
if (ziel) { fs.writeFileSync(ziel, JSON.stringify(alle, null, 1)); console.log('\nJSON geschrieben:', ziel); }

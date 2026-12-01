// Wählt je Station 01–24 etwa 15 Kernaufgaben (Pflichtweg) aus.
// Eingaben: aufgaben.json (import-pfad.js), pruef.txt (pruefe-aufgaben.js), sf.json (sfcheck.js)
// Ausgabe: kern.json mit Auswahl, Bonus und aussortierten Aufgaben samt Grund.
const fs = require('fs');
const C = require('../js/chess.js');
const path = require('path');
// Im Ordner mit aufgaben.json, sf.json und pruef.txt ausführen (z. B. daten/): node ../tools/auswahl.js
const tasks = require(path.resolve('aufgaben.json'));
const sf = require(path.resolve('sf.json'));
const ZIEL = 15;

// Befunde des Aufgaben-Prüfers je Station + Buch + Nummer
const befund = {};
let sect = '';
for (const line of fs.readFileSync('pruef.txt', 'utf8').split('\n')) {
  if (/^=== Harte Fehler/.test(line)) sect = 'hart';
  else if (/^=== Mehrere/.test(line)) sect = 'mehrere';
  else if (/^=== Hinweise/.test(line)) sect = 'hinweis';
  else if (/^===/.test(line)) sect = '';
  const m = line.match(/^\s+(\d\d) · [^|]*\| (\S+) Nr\. (\d+): (.*)$/);
  if (m && sect) (befund[`${m[1]}|${m[2]}|${m[3]}`] ||= []).push({ art: sect, text: m[4] });
}

const uci = m => C.sqName(m.from) + C.sqName(m.to) + (m.promo || '');
function metriken(t) {
  const s = C.parseFEN(t.fen);
  const ms = C.legalMoves(s);
  const checks = ms.filter(m => C.inCheck(C.makeMove(s, m))).length;
  const key = ms.find(m => uci(m) === t.loesung[0]);
  const nach = key ? C.makeMove(s, key) : null;
  return {
    zuege: ms.length,
    schachzuege: checks,
    schluesselSchach: nach ? C.inCheck(nach) : false,
    antworten: nach ? C.legalMoves(nach).length : 0,
    schlaegt: key ? !!key.cap : false
  };
}
const GENERISCH = /^(Matt in [12]|Matt in 2 (–|·)|Turmgewinn|Springergewinn|Läufergewinn|Damengewinn|Fesselung$|Doppelangriff mit zwei Figuren)/;

const out = [];
const stations = [...new Set(tasks.map(t => t.station))].filter(s => +s.slice(0, 2) <= 24).sort();
for (const st of stations) {
  const nr = st.slice(0, 2);
  const art = +nr <= 3 ? 'matt1' : +nr <= 13 ? 'material' : 'matt2';
  const alle = tasks.filter(t => t.station === st);
  const rows = alle.map(t => {
    const b = befund[`${nr}|${t.buch}|${t.nr}`] || [];
    const s = sf[`${nr}|${t.schluessel}`];
    const mt = metriken(t);
    const motive = (t.thema || '').split(/,\s*/).filter(Boolean);
    let grund = null;
    if (t.schnelltest) grund = 'Schnelltest (bleibt für Überspringen und Abschlusstest)';
    else if (t.probleme.length) grund = t.probleme.join('; ');
    else if (b.some(x => x.art === 'hart')) grund = b.find(x => x.art === 'hart').text;
    else if (b.some(x => /Halbzügen notiert|endet nicht/.test(x.text))) grund = 'Lösung unvollständig notiert';
    else if (art === 'matt2' && !t.endetMatt) grund = 'Lösung unvollständig notiert';
    else if (b.some(x => /nur mit Umwandlung möglich/.test(x.text))) grund = 'ungewöhnliche Stellung (nur mit Umwandlung möglich)';
    else if (b.some(x => /^Schlüsselzüge/.test(x.text))) grund = 'mehrere Schlüsselzüge';
    else if (art === 'material' && s && !s.sfBest) grund = `Stockfish bevorzugt ${s.sfZug} (notiert ${s.notiert})`;
    else if (art === 'material' && s && s.abstand < 150) grund = `zweiter Zug fast gleich gut (${s.zweiterZug})`;
    // Schwierigkeit: höher = schwerer
    let diff;
    if (art === 'matt1') diff = mt.schachzuege * 2 + mt.zuege / 10 + (motive.some(m => !GENERISCH.test(m)) ? 3 : 0);
    else if (art === 'material') diff = t.halbzuege * 2 + (mt.schluesselSchach ? 0 : 3) + mt.zuege / 10 + (motive.includes('Opfer') ? 2 : 0);
    else diff = (mt.schluesselSchach ? 0 : 6) + mt.antworten / 3 + mt.zuege / 10 + (motive.some(m => /Opfer/.test(m)) ? 2 : 0);
    return { t, b, s, mt, motive, grund, diff: Math.round(diff * 10) / 10, stockfish: t.stockfish };
  });
  let pool = rows.filter(r => !r.grund).sort((a, b) => a.diff - b.diff);
  if (pool.filter(r => !r.stockfish).length >= ZIEL) pool = pool.filter(r => !r.stockfish); // Buchlösungen bevorzugen
  const pick = new Set();
  // 1. jedes besondere Motiv mindestens einmal (seltene zuerst), mittlere Schwierigkeit innerhalb des Motivs
  const motivZahl = {};
  for (const r of pool) for (const m of r.motive) if (!GENERISCH.test(m)) motivZahl[m] = (motivZahl[m] || 0) + 1;
  for (const m of Object.keys(motivZahl).sort((a, b) => motivZahl[a] - motivZahl[b])) {
    if (pick.size >= Math.min(7, ZIEL)) break;
    const cand = pool.filter(r => r.motive.includes(m) && !pick.has(r));
    if (cand.length) pick.add(cand[Math.floor((cand.length - 1) / 2)]);
  }
  // 2. auffüllen gleichmäßig über die Schwierigkeit
  const rest = pool.filter(r => !pick.has(r));
  const need = Math.min(ZIEL, pool.length) - pick.size;
  for (let i = 0; i < need; i++) pick.add(rest[Math.round(i * (rest.length - 1) / Math.max(1, need - 1))]);
  const kern = [...pick].filter(Boolean).sort((a, b) => a.diff - b.diff);
  const begr = r => {
    const x = [];
    const sonder = r.motive.filter(m => !GENERISCH.test(m));
    if (sonder.length) x.push(`Motiv: ${sonder.join(', ')}`);
    if (art === 'matt1') x.push(r.mt.schachzuege === 1 ? 'nur ein Schachzug möglich' : `${r.mt.schachzuege} Schachzüge zur Auswahl`);
    if (art === 'matt2') x.push(r.mt.schluesselSchach ? 'Schlüsselzug gibt Schach' : `stiller Schlüsselzug, ${r.mt.antworten} Antworten`);
    if (art === 'material') x.push(`${r.t.halbzuege} ${r.t.halbzuege === 1 ? 'Halbzug' : 'Halbzüge'}${r.mt.schluesselSchach ? ', beginnt mit Schach' : ''}${r.s ? `, Stockfish bestätigt${r.s.abstand >= 1000 ? ', eindeutig' : ` (Vorsprung ${(r.s.abstand / 100).toFixed(1)} Bauern)`}` : ''}`);
    if (r.b.some(y => y.art === 'mehrere')) x.push(art === 'matt1' ? 'zwei Mattzüge, beide gelten' : 'mehrere Mattzüge im 2. Zug, alle gelten');
    return x.join('; ');
  };
  out.push({
    station: st, art,
    gesamt: alle.length,
    kern: kern.map((r, i) => ({ pos: i + 1, schluessel: r.t.schluessel, nr: r.t.nr, buch: r.t.buch, fen: r.t.fen, loesung: r.t.loesung, aufgabe: r.t.aufgabe, motive: r.motive, schwierigkeit: r.diff, stockfishLoesung: r.stockfish, begruendung: begr(r) })),
    bonus: rows.filter(r => !r.grund && !kern.includes(r)).map(r => r.t.schluessel),
    aussortiert: rows.filter(r => r.grund && !r.t.schnelltest).map(r => ({ schluessel: r.t.schluessel, fen: r.t.fen, loesung: r.t.loesung, grund: r.grund })),
    schnelltest: rows.filter(r => r.t.schnelltest).map(r => r.t.schluessel)
  });
}
fs.writeFileSync('kern.json', JSON.stringify(out, null, 1));
for (const o of out) console.log(o.station.padEnd(52), 'gesamt', String(o.gesamt).padStart(2), '| Kern', String(o.kern.length).padStart(2), '| Bonus', String(o.bonus.length).padStart(2), '| aussortiert', String(o.aussortiert.length).padStart(2), '| Schnelltest', o.schnelltest.length);
console.log('Kern gesamt:', out.reduce((a, o) => a + o.kern.length, 0), '| Stockfish-Lösungen im Kern:', out.reduce((a, o) => a + o.kern.filter(k => k.stockfishLoesung).length, 0));

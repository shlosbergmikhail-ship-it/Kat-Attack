// Rechnet die 47 Stellungen aus den Lehrer-Screenshots mit der Schachlogik des Spiels nach
// und sucht sie in den Aufgabenvorräten. Aufruf: node tools/pruefung/pruefe-screenshots.js [repo]
'use strict';
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const K = require('./lade.js')(repo);
const { C, Taktik: T, Mattbilder: MB } = K;
const A = require('./mattanalyse.js')(C);
const bilder = require('./screenshots.json');
const brett = fen => fen.split(' ')[0];

// Vorräte nach Brettstellung indizieren
const index = new Map();
const merk = (fen, ort) => { const k = brett(fen); if (!index.has(k)) index.set(k, []); index.get(k).push(ort); };
K.K5DATEN.pfad.forEach((p, i) => p.aufgaben.forEach((a, j) => merk(a.fen, `K5DATEN.pfad[${i}] Nr. ${j + 1} (${a.quelle})`)));
K.K5DATEN.bonus.forEach((a, j) => merk(a.fen, `K5DATEN.bonus Nr. ${j + 1} (${a.quelle})`));
for (const [pool, liste] of Object.entries(K.win.TAKTIK)) liste.forEach((a, j) => merk(a.fen, `TAKTIK['${pool}'] Nr. ${j + 1}`));

const uci = A.uci, name = C.sqName;
const W = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function zugText(s, m) { const p = s.b[m.from].toLowerCase(); return (p === 'p' ? '' : A.NAME[p]) + name(m.from) + (s.b[m.to] ? 'x' : '-') + name(m.to) + (m.promo ? '=' + A.NAME[m.promo] : ''); }
// Hauptvariante mit der Materialsuche des Spiels
function variante(s, erster, tiefe = 5) {
  const out = [zugText(s, erster)]; let n = C.makeMove(s, erster);
  for (let i = 0; i < tiefe; i++) { if (!C.legalMoves(n).length) break; const m = T.besterZug(n, 4); if (!m) break; out.push(zugText(n, m)); n = C.makeMove(n, m); }
  return out.join(' ');
}

let fehler = 0;
for (const B of bilder) {
  const zeilen = [];
  let s;
  try { s = C.parseFEN(B.fen); } catch (e) { console.log(`Bild ${B.bild}: FEN nicht lesbar (${e.message})`); fehler++; continue; }
  const ort = index.get(brett(B.fen));
  const ms = C.legalMoves(s);
  const find = u => ms.find(m => uci(m) === u || (uci(m).slice(0, 4) === u.slice(0, 4) && (!u[4] || m.promo === u[4])));
  if (B.typ === 'matt1' || B.typ === 'umwandlung') {
    const R = A.analysiere(B.fen, B.loesung[0]);
    const ok = R.ok && R.loesungIstMatt;
    if (!ok) fehler++;
    zeilen.push(`Lösung ${B.loesung[0]}: ${ok ? 'MATT bestätigt' : 'KEIN MATT!'}; alle Mattzüge: ${R.matts.join(', ') || '–'}; Pattzüge: ${(R.pattzuege || []).join(', ') || '–'}; Voraussetzungen: ${(R.voraussetzungen || []).join(', ') || 'keine'}; Helfer: ${(R.helfer || []).join(' ') || '–'}; Schachgebote ${R.schachs} von ${R.zuege} Zügen`);
    const L = find(B.loesung[0]); if (L) zeilen.push(`Mattbild laut Spiel (Mattbilder.classify): ${MB.classify(s, L)}`);
  } else if (B.typ === 'urteil' || B.typ === 'mattbild') {
    const st = A.istMatt(s) ? 'matt' : A.istPatt(s) ? 'patt' : C.inCheck(s) ? 'schach' : 'nichts';
    if (st !== B.loesung[0]) fehler++;
    zeilen.push(`Stellung ist: ${st} (erwartet ${B.loesung[0]}) ${st === B.loesung[0] ? 'bestätigt' : 'ABWEICHUNG'}`);
    if (st === 'matt' && s.prev == null) {
      // Mattbild der Endstellung: letzten Zug nicht bekannt – nur Lage des Königs festhalten
      const kq = s.b.indexOf('k'); zeilen.push(`schwarzer König auf ${name(kq)}; Linie/Reihe: ${'abcdefgh'[kq & 7]}-Linie, ${(kq >> 3) + 1}. Reihe`);
    }
  } else if (B.typ === 'fluchtfelder') {
    const kq = s.b.indexOf('k');
    const kz = ms.filter(m => m.from === kq);
    zeilen.push(`Schwarz im Schach: ${C.inCheck(s)}; legale Königszüge: ${kz.map(m => name(m.to) + (s.b[m.to] ? ' (schlägt ' + A.NAME[s.b[m.to].toLowerCase()] + ')' : ' (freies Feld)')).join(', ') || 'keine'}; andere legale Züge: ${ms.length - kz.length}`);
  } else if (B.typ === 'taktik') {
    const L = find(B.loesung[0]);
    if (!L) { fehler++; zeilen.push('Lösungszug nicht legal!'); }
    else {
      const n = C.makeMove(s, L);
      const g2 = T.gewinn(s, L, 2), g4 = T.gewinn(s, L, 4), g6 = T.gewinn(s, L, 6);
      const schlagbar = C.legalMoves(n).filter(m => m.to === L.to).map(m => zugText(n, m));
      zeilen.push(`Lösung ${zugText(s, L)}${C.inCheck(n) ? '+' : ''}: Gewinn laut Materialsuche Tiefe 2/4/6 = ${g2}/${g4}/${g6}; Motive laut Spiel: ${T.motive(s, L).join(', ') || '–'}; angegriffene Ziele: ${T.ziele(n.b, L.to).map(q => A.NAME[n.b[q].toLowerCase()] + name(q)).join(', ')}`);
      zeilen.push(`Kann die Gabelfigur geschlagen werden? ${schlagbar.length ? 'JA: ' + schlagbar.join(', ') : 'nein'}; Hauptvariante: ${variante(s, L)}`);
      const andere = ms.filter(m => m !== L).map(m => ({ m, g: T.gewinn(s, m, 4) })).filter(x => x.g >= 1).map(x => zugText(s, x.m) + ' (+' + x.g + ')');
      zeilen.push(`Andere Züge mit Materialgewinn (Tiefe 4): ${andere.join(', ') || 'keine'}`);
    }
  } else if (B.typ === 'gabelfeld') {
    const L = find(B.loesung[0]);
    if (!L) { fehler++; zeilen.push('Lösungszug nicht legal!'); }
    else {
      const n = C.makeMove(s, L);
      const g = [2, 4, 6].map(d => T.gewinn(s, L, d));
      zeilen.push(`Gabelzug ${zugText(s, L)}: greift an ${T.ziele(n.b, L.to).map(q => A.NAME[n.b[q].toLowerCase()] + name(q)).join(' und ')}; Materialgewinn bei bester Verteidigung (Tiefe 2/4/6): ${g.join('/')}; beste Verteidigung: ${variante(s, L, 3)}`);
      if (g[2] <= 0) zeilen.push('⇒ KEIN Materialgewinn: Die Aussage „Schwarz kann nur eine retten“ stimmt in dieser Stellung nicht.');
    }
  } else if (B.typ === 'zug') {
    const L = find(B.loesung[0]); zeilen.push(`Zug ${B.loesung[0]}: ${L ? 'legal' : 'NICHT legal'}; Figuren auf dem Brett: ${s.b.filter(Boolean).length}`); if (!L) fehler++;
  } else if (B.typ === 'endspiel') {
    const st = A.istMatt(s) ? 'matt' : A.istPatt(s) ? 'patt' : C.inCheck(s) ? 'Schach' : 'ruhig';
    zeilen.push(`Am Zug: ${s.turn === 'w' ? 'Weiß' : 'Schwarz'}; Zustand: ${st}; Mattzüge: ${A.mattZuege(s).map(uci).join(', ') || '–'}; Pattzüge: ${ms.filter(m => A.istPatt(C.makeMove(s, m))).map(uci).join(', ') || '–'}`);
  } else if (B.typ === 'rechnen') {
    let w = 0, b = 0; for (const p of s.b) if (p) { if (p === p.toUpperCase()) w += W[p.toLowerCase()]; else b += W[p]; }
    zeilen.push(`Materialsumme Weiß ${w}, Schwarz ${b}, Unterschied ${Math.abs(w - b)} (erwartet ${B.loesung[0]})`);
    if (String(Math.abs(w - b)) !== B.loesung[0]) fehler++;
  } else {
    zeilen.push(`(keine Rechnung nötig; Typ ${B.typ}) Figuren: ${s.b.filter(Boolean).length}`);
  }
  console.log(`\nBild ${B.bild} · ${B.kapitel} · ${B.station}${B.zaehler ? ' · ' + B.zaehler : ''}\n  FEN: ${B.fen}\n  Herkunft: ${ort ? 'fester Vorrat: ' + ort.join('; ') : 'nicht in den festen Vorräten ⇒ zur Laufzeit erzeugt (Generator) oder fest im Stationstext'}`);
  for (const z of zeilen) console.log('  ' + z);
}
console.log(`\nAbweichungen zwischen meiner Abschrift/Handlösung und der Rechnung: ${fehler}`);

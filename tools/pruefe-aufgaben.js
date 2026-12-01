// Prüft importierte Aufgaben (Ausgabe von import-pfad.js) auf das, was ein Kind allein stören würde.
// Aufruf: node pruefe-aufgaben.js aufgaben.json        Ende mit Fehlercode 1 bei harten Fehlern.
// Geprüft wird: Stellung möglich? Matt in 1: alle Mattzüge. Matt in 2: erzwungen? mehrere Schlüsselzüge?
// mehrere Mattzüge am Ende? stiller Schlüsselzug? Dazu: Schwarz am Zug, doppelte Schlüssel (Buch + Nummer).
const { C, uci, isMate, mateIn1 } = require('../tests/hilfen.js');
const { parseFEN, legalMoves, makeMove, inCheck } = C;
const tasks = require(require('path').resolve(process.argv[2] || 'aufgaben.json'));
const other = c => (c === 'w' ? 'b' : 'w');

function stellungPruefen(fen) {
  const out = [];
  if (typeof fen !== 'string') return ['FEN fehlt'];
  const [pos, , castle = '-'] = fen.split(/\s+/);
  const rows = pos.split('/');
  if (rows.length !== 8) return ['nicht 8 Reihen'];
  rows.forEach((r, i) => { let n = 0; for (const ch of r) n += /\d/.test(ch) ? +ch : 1; if (n !== 8) out.push(`Reihe ${8 - i} hat ${n} Felder`); });
  if (/[^pnbrqkPNBRQK1-8/]/.test(pos)) out.push('unbekanntes Zeichen');
  if (out.length) return out;
  const z = {}; for (const ch of pos) if (/[a-zA-Z]/.test(ch)) z[ch] = (z[ch] || 0) + 1;
  if (z.K !== 1) out.push(`weiße Könige: ${z.K || 0}`);
  if (z.k !== 1) out.push(`schwarze Könige: ${z.k || 0}`);
  if (/[Pp]/.test(rows[0]) || /[Pp]/.test(rows[7])) out.push('Bauer auf Reihe 1 oder 8');
  for (const [seite, P, N, B, T, D] of [['Weiß', 'P', 'N', 'B', 'R', 'Q'], ['Schwarz', 'p', 'n', 'b', 'r', 'q']]) {
    const bauern = z[P] || 0;
    if (bauern > 8) out.push(`${seite}: ${bauern} Bauern`);
    const zusatz = Math.max(0, (z[N] || 0) - 2) + Math.max(0, (z[B] || 0) - 2) + Math.max(0, (z[T] || 0) - 2) + Math.max(0, (z[D] || 0) - 1);
    const text = `${seite}: Springer ${z[N] || 0}, Läufer ${z[B] || 0}, Türme ${z[T] || 0}, Damen ${z[D] || 0} bei ${bauern} Bauern`;
    if (zusatz > 8 - bauern) out.push('UNMÖGLICH – ' + text);
    else if (zusatz > 0) out.push('nur mit Umwandlung möglich – ' + text);
  }
  if (out.some(x => /König/.test(x))) return out;
  const s = parseFEN(fen);
  if (inCheck(s, other(s.turn))) out.push('UNMÖGLICH – die Seite, die nicht am Zug ist, steht im Schach');
  const need = { K: [4, 'K', 7, 'R'], Q: [4, 'K', 0, 'R'], k: [60, 'k', 63, 'r'], q: [60, 'k', 56, 'r'] };
  for (const ch of (castle === '-' ? '' : castle)) { const n = need[ch]; if (!n || s.b[n[0]] !== n[1] || s.b[n[2]] !== n[3]) out.push(`Rochaderecht ${ch} passt nicht zur Stellung`); }
  return out;
}

// Erzwingt Zug m Matt im nächsten eigenen Zug? Liefert die Antworten mit allen Mattzügen oder null.
function matt2(s, m) {
  const n = makeMove(s, m), antworten = legalMoves(n);
  if (!antworten.length) return null; // Matt in 1 oder Patt
  const linien = [];
  for (const r of antworten) { const mm = mateIn1(makeMove(n, r)); if (!mm.length) return null; linien.push({ antwort: uci(r), matt: mm.map(uci) }); }
  return linien;
}

const liste = { hart: [], mehrdeutig: [], hinweis: [] }, zahl = {};
const plus = k => { zahl[k] = (zahl[k] || 0) + 1; };
const name = t => `${t.station} | ${t.buch} Nr. ${t.nr}`;
const schluessel = new Map();
for (const t of tasks) {
  plus('Aufgaben');
  const key = `${t.buch} Nr. ${t.nr}`; schluessel.set(key, (schluessel.get(key) || 0) + 1);
  const st = stellungPruefen(t.fen);
  for (const x of st) (/UNMÖGLICH|Könige|Reihe|Zeichen|FEN|Bauer auf/.test(x) ? liste.hart : liste.hinweis).push(`${name(t)}: ${x}`);
  if (st.some(x => /Könige|Reihe|Zeichen|FEN/.test(x))) continue;
  const s = parseFEN(t.fen);
  if (s.turn === 'b') plus('Schwarz am Zug');
  if (t.stockfish) plus('Lösung laut Kommentar von Stockfish');
  const art = /Matt in 1/.test(t.station + ' ' + (t.thema || '')) ? 1 : /Matt in 2/.test(t.station + ' ' + (t.thema || '')) ? 2 : 0;
  if (art === 1) {
    plus('Matt in 1');
    const m = mateIn1(s).map(uci);
    if (!m.length) liste.hart.push(`${name(t)}: kein Matt in 1 in der Stellung`);
    else if (!m.includes(t.loesung[0])) liste.hart.push(`${name(t)}: notiert ${t.loesung[0]}, matt setzt nur ${m.join(' / ')}`);
    if (m.length > 1) { plus('Matt in 1 mit mehreren Mattzügen'); liste.mehrdeutig.push(`${name(t)}: Mattzüge ${m.join(' / ')}`); }
  }
  if (art === 2) {
    plus('Matt in 2');
    const m1 = mateIn1(s).map(uci);
    if (m1.length) liste.hart.push(`${name(t)}: schon Matt in 1 möglich (${m1.join(' / ')})`);
    const keys = []; for (const m of legalMoves(s)) { const l = matt2(s, m); if (l) keys.push({ zug: uci(m), schach: inCheck(makeMove(s, m)), linien: l }); }
    const k = keys.find(x => x.zug === t.loesung[0]);
    if (!k) { liste.hart.push(`${name(t)}: notierter Zug ${t.loesung[0]} erzwingt kein Matt in 2 (Schlüsselzüge laut Suche: ${keys.map(x => x.zug).join(' / ') || 'keiner'})`); continue; }
    if (keys.length > 1) { plus('Matt in 2 mit mehreren Schlüsselzügen'); liste.mehrdeutig.push(`${name(t)}: Schlüsselzüge ${keys.map(x => x.zug).join(' / ')} (notiert ${t.loesung[0]})`); }
    if (!k.schach) { plus('Matt in 2 mit stillem Schlüsselzug'); liste.hinweis.push(`${name(t)}: stiller Schlüsselzug ${k.zug}, ${k.linien.length} Verteidigungen`); }
    if (t.loesung.length < 3) { plus('Matt in 2 unvollständig notiert'); liste.hinweis.push(`${name(t)}: nur ${t.loesung.length} von 3 Halbzügen notiert; vollständig: ${k.linien.map(l => `${l.antwort} ${l.matt[0]}`).join(' | ')}`); }
    else {
      const l = k.linien.find(x => x.antwort === t.loesung[1]);
      if (!l || !l.matt.includes(t.loesung[2])) liste.hart.push(`${name(t)}: notierte Fortsetzung ${t.loesung.slice(1).join(' ')} endet nicht im Matt`);
      else if (l.matt.length > 1) { plus('Matt in 2 mit mehreren Mattzügen am Ende'); liste.mehrdeutig.push(`${name(t)}: nach ${l.antwort} setzen matt: ${l.matt.join(' / ')}`); }
    }
    if (new Set(k.linien.map(l => l.matt.join(','))).size > 1) plus('Matt in 2, Verteidigungen verlangen verschiedene Mattzüge');
  }
  if (art === 0) plus('ohne automatische Lösungsprüfung (kein Matt)');
}
const doppelt = [...schluessel].filter(([, n]) => n > 1);
console.log('=== Zahlen ==='); for (const [k, v] of Object.entries(zahl)) console.log(`${String(v).padStart(5)}  ${k}`);
console.log(`${String(doppelt.length).padStart(5)}  Schlüssel "Buch + Nummer" mehrfach vergeben${doppelt.length ? ': ' + doppelt.slice(0, 8).map(([k, n]) => `${k} (${n}×)`).join(', ') + (doppelt.length > 8 ? ' …' : '') : ''}`);
for (const [titel, l] of [['Harte Fehler (Aufgabe sperren oder korrigieren)', liste.hart], ['Mehrere richtige Lösungen (alle gelten lassen)', liste.mehrdeutig], ['Hinweise', liste.hinweis]]) {
  console.log(`\n=== ${titel}: ${l.length} ===`); l.forEach(x => console.log('  ' + x)); }
process.exitCode = liste.hart.length || doppelt.length ? 1 : 0;

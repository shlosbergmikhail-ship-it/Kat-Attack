// Import des Schachpfads (Lichess-PGN) in das Aufgabenformat von Cat-Attack.
// Aufruf: node import-pfad.js <pgn-datei> [weitere ...] > aufgaben.json
// Jede Aufgabe: Station, Buch, Nummer, Quellenart, FEN, Lösung (UCI), Motive, Prüfergebnis.
// Seit Prüfung Runde 2 (29.11.2026): nutzt direkt chess.js (keine Kopie rules.js mehr),
// liest alle Kommentare, Motive aus "Motive: …", Quelle bis zum Satzende, prüft die Stellung
// mit positionProblems() und meldet fehlende Nummern auf stderr.
const fs = require('fs');
const path = require('path');
const { parseFEN, positionProblems, legalMoves, makeMove, inCheck } = require('../js/chess.js');

const FILES = 'abcdefgh';
const sq = i => FILES[i & 7] + ((i >> 3) + 1);

// SAN-Zug in einen legalen Zug der Stellung übersetzen
function sanToMove(s, san) {
  const clean = san.replace(/[+#!?]+$/g, '').replace(/^0-0-0$/, 'O-O-O').replace(/^0-0$/, 'O-O');
  const ms = legalMoves(s);
  if (clean === 'O-O') return ms.find(m => m.castle === 'k');
  if (clean === 'O-O-O') return ms.find(m => m.castle === 'q');
  const mm = clean.match(/^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBN]))?$/);
  if (!mm) return null;
  const [, pc, ff, fr, to, promo] = mm;
  const hits = ms.filter(m => {
    const t = m.piece.toUpperCase();
    if ((pc || 'P') !== t) return false;
    if (sq(m.to) !== to) return false;
    if (ff && sq(m.from)[0] !== ff) return false;
    if (fr && sq(m.from)[1] !== fr) return false;
    if ((m.promo || '') !== (promo ? promo.toLowerCase() : '')) return false;
    return true;
  });
  return hits.length === 1 ? hits[0] : null;
}

const isMate = s => inCheck(s) && legalMoves(s).length === 0;
const uci = m => sq(m.from) + sq(m.to) + (m.promo || '');

// Alle Züge, die sofort matt setzen (für Matt in 1: Alternativlösungen)
function mateInOneMoves(s) { return legalMoves(s).filter(m => isMate(makeMove(s, m))); }

// Wert eines Feldes im Kommentar, z. B. "Quelle: M. Tal – M. Botwinnik, Moskau 1960."
// Endet am Zeilenende oder vor dem nächsten bekannten Feld; ein Punkt allein beendet ihn nicht.
const FIELDS = ['Quelle', 'Motive', 'Lösung', 'Hinweis', 'Stockfish'];
function field(comment, name) {
  const re = new RegExp(`${name}:\\s*([\\s\\S]*?)(?=\\n|\\s(?:${FIELDS.filter(f => f !== name).join('|')}):|$)`);
  const m = comment.match(re);
  let v = m ? m[1].trim() : '';
  // Motive sind eine Liste; danach folgt oft ein neuer Satz ("Lösungszug von Stockfish bestätigt …")
  if (name === 'Motive') v = v.split(/\.\s+(?=[A-ZÄÖÜ])/)[0];
  return v.replace(/\.$/, '').trim();
}

// Band bei Kostrow (sechs Bände, Nummern beginnen in jedem Band neu bei 1)
const BAND = { 'Отвлечение': 'Ablenkung', 'Завлечение': 'Hinlenkung', 'Связка': 'Fesselung', 'Двойной удар': 'Doppelangriff', 'Комбинации': 'Kombinationen', 'Цугцванг': 'Zugzwang' };
function band(site) { const m = site.match(/reschebnik: ([^(]+?) \(/); return m ? (BAND[m[1].trim()] || m[1].trim()) : null; }

// Quellenart aus Kopfzeilen und Kommentar
function sourceKind(site, comment) {
  const q = field(comment, 'Quelle');
  if (/\b\d{4}\b/.test(q) && /[–-]/.test(q)) return { kind: 'Partie', detail: q };
  if (/^Wariant|Variante/i.test(q)) return { kind: 'Eröffnung', detail: q };
  if (q) return { kind: 'Lehrbeispiel', detail: q };
  return { kind: 'Buchaufgabe', detail: site };
}

function parseGames(text) {
  return text.replace(/\r/g, '').split(/\n+(?=\[Event )/).map(g => g.trim()).filter(Boolean).map(g => {
    const tags = {};
    for (const [, k, v] of g.matchAll(/^\[(\w+) "([^"]*)"\]$/gm)) tags[k] = v;
    const body = g.replace(/^\[.*\]$/gm, '').trim();
    // alle Kommentare, nicht nur der erste
    const comments = [...body.matchAll(/\{([^}]*)\}/g)].map(x => x[1].trim());
    const comment = comments.join('\n');
    let t = body.replace(/\{[^}]*\}/g, ' ');
    let prev; do { prev = t; t = t.replace(/\([^()]*\)/g, ' '); } while (t !== prev);
    const sans = t.replace(/\$\d+/g, ' ').split(/\s+/)
      .filter(x => x && !/^\d+\.+$/.test(x) && !/^(\*|1-0|0-1|1\/2-1\/2)$/.test(x))
      .map(x => x.replace(/^\d+\.+/, ''));
    return { tags, comment, sans };
  });
}

function importFile(file) {
  const games = parseGames(fs.readFileSync(file, 'utf8'));
  const station = (games[0].tags.StudyName || path.basename(file, '.pgn').replace(/_-_/, ' · ').replace(/_/g, ' ')).replace(/^Schachpfad /, '');
  const out = [];
  for (const g of games) {
    const ev = g.tags.Event || '';
    if (/^Start:/.test(ev) || !g.sans.length) continue; // Einleitungskapitel
    const m = ev.match(/^(?:⭐\s*Schnelltest · )?(\S+) Nr\. (\d+)(?: · (.*))?$/);
    const motive = field(g.comment, 'Motive');
    const task = {
      station,
      buch: m ? m[1] : null,
      nr: m ? +m[2] : null,
      // Kapiteltitel sind auf Lichess nach 100 Zeichen abgeschnitten: Motive aus dem Kommentar haben Vorrang
      thema: motive || (m && m[3] ? m[3] : null),
      band: band(g.tags.Site || ''),
      klasse: g.tags.Annotator ? +(g.tags.Annotator.match(/\d+/) || [])[0] || null : null, // Schwierigkeitsklasse aus dem Buch (Iwaschtschenko)
      aufgabe: g.comment.split(/\s*(?:Motive|Quelle):/)[0].split('\n')[0].trim(), // z. B. "Weiß am Zug. Turmgewinn."
      schnelltest: ev.includes('⭐') || (g.tags.ChapterName || '').includes('⭐'),
      fen: g.tags.FEN,
      quelle: sourceKind(g.tags.Site || '', g.comment),
      stockfish: /Stockfish/i.test(g.comment),
      loesung: [],
      probleme: []
    };
    let s;
    try { s = parseFEN(task.fen); } catch (e) { task.probleme.push(`FEN ungültig: ${e.message}`); out.push(task); continue; }
    for (const p of positionProblems(s)) task.probleme.push(`Stellung unmöglich: ${p}`);
    const start = s;
    for (const san of g.sans) {
      const mv = sanToMove(s, san);
      if (!mv) { task.probleme.push(`Zug ${san} nicht legal/eindeutig`); break; }
      task.loesung.push(uci(mv));
      s = makeMove(s, mv);
    }
    task.halbzuege = task.loesung.length;
    task.schluessel = [task.buch, task.band, task.nr].filter(x => x != null).join(' ');
    task.endetMatt = task.probleme.length === 0 && isMate(s);
    if (/Matt in 1/.test(ev + station)) {
      const alts = mateInOneMoves(start).map(uci);
      task.alleMattzuege = alts;
      if (!task.endetMatt) task.probleme.push('Lösung setzt nicht matt');
      if (alts.length > 1) task.hinweis = `${alts.length} Mattzüge – alle gelten lassen`;
    }
    out.push(task);
  }
  return out;
}

// Lücken in der Nummerierung je Station und Buch melden (z. B. fehlt Nr. 500 in Station 14)
function reportGaps(tasks) {
  const groups = {};
  for (const t of tasks) if (t.nr != null) (groups[`${t.station} · ${t.buch}${t.band ? ' ' + t.band : ''}`] ||= []).push(t.nr);
  for (const [k, nrs] of Object.entries(groups)) {
    nrs.sort((a, b) => a - b);
    const gaps = [];
    for (let i = 1; i < nrs.length; i++) for (let n = nrs[i - 1] + 1; n < nrs[i]; n++) gaps.push(n);
    if (gaps.length && gaps.length <= 5) console.error(`Hinweis: ${k}: Nr. ${gaps.join(', ')} fehlt`);
  }
}

if (require.main === module) {
  const all = process.argv.slice(2).flatMap(importFile);
  reportGaps(all);
  const bad = all.filter(t => t.probleme.length).length;
  console.error(`${all.length} Aufgaben gelesen, ${bad} mit Problemen.`);
  process.stdout.write(JSON.stringify(all, null, 1));
}
module.exports = { importFile, parseGames, sourceKind, field, sanToMove, reportGaps };

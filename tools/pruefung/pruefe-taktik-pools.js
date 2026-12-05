// Prüft die vorab erzeugten Taktikaufgaben (js/taktik-pools.js) für Kapitel 7–9:
// 1. Stimmt die Lösung (eindeutig, Gewinn hält auch tiefer gerechnet – mit eigener Materialsuche)?
// 2. Entsteht der Gewinn wirklich DURCH das genannte Motiv (Gabel/Spieß/Fesselung/Abzug)?
// 3. Kann die angreifende Figur einfach geschlagen werden? Gibt der Zug Schach?
// Aufruf: node tools/pruefung/pruefe-taktik-pools.js [repo] [ausgabe.json]
'use strict';
const fs = require('fs');
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const K = require('./lade.js')(repo);
const { C, Taktik: T } = K;
const M = require('./material.js')(C);
const A = require('./mattanalyse.js')(C);
const NAME = { k: 'K', q: 'D', r: 'T', b: 'L', n: 'S', p: 'B' };
const sq = C.sqName, isW = p => p === p.toUpperCase();
const zt = (s, m) => NAME[s.b[m.from].toLowerCase()] + sq(m.from) + (s.b[m.to] || m.ep ? 'x' : '-') + sq(m.to) + (m.promo ? '=' + NAME[m.promo] : '');
const pools = K.win.TAKTIK;
const alle = [];

function dahinter(b, q, t) {
  const df = Math.sign((t & 7) - (q & 7)), dr = Math.sign((t >> 3) - (q >> 3));
  let f = (t & 7) + df, r = (t >> 3) + dr;
  while (f >= 0 && f < 8 && r >= 0 && r < 8) { if (b[r * 8 + f]) return r * 8 + f; f += df; r += dr; }
  return -1;
}

function pruefeMaterial(pool, a, nr) {
  const s = C.parseFEN(a.fen), ms = C.legalMoves(s);
  const L = ms.find(m => A.uci(m).slice(0, 4) === a.loesung.slice(0, 4) && (!m.promo || m.promo === (a.loesung[4] || 'q')));
  const Z = { pool, nr, fen: a.fen, loesung: a.loesung, motiv: a.motiv, figur: a.figur, gewinnDaten: a.gewinn, flags: [] };
  if (!L) { Z.flags.push('LÖSUNG NICHT LEGAL'); return Z; }
  const n = C.makeMove(s, L);
  Z.figuren = s.b.filter(Boolean).length;
  Z.schach = C.inCheck(n);
  Z.g6 = M.gewinn(s, L, 6);
  // Eindeutigkeit mit eigener Suche (Tiefe 4): andere Züge mit Gewinn >= 1?
  Z.andere = ms.filter(m => m !== L).map(m => ({ z: zt(s, m), g: M.gewinn(s, m, 4) })).filter(x => x.g >= 1);
  // Ziele des gezogenen Steins und der „dahinter“ stehenden; bei Abzug zusätzlich neue Ziele der freigelegten Figur
  const ziele = new Set(T.ziele(n.b, L.to));
  for (const t of [...ziele]) { const h = dahinter(n.b, L.to, t); if (h >= 0 && !isW(n.b[h]) && 'rbq'.includes(n.b[L.to].toLowerCase())) ziele.add(h); }
  for (let x = 0; x < 64; x++) if (x !== L.to && n.b[x] && isW(n.b[x]) && 'rbq'.includes(n.b[x].toLowerCase())) { const vor = new Set(T.ziele(s.b, x)); for (const t of T.ziele(n.b, x)) if (!vor.has(t)) ziele.add(t); }
  Z.ziele = [...ziele].map(q => NAME[n.b[q].toLowerCase()] + sq(q));
  Z.schlagbar = C.legalMoves(n).filter(m => m.to === L.to).map(m => zt(n, m));
  // Ablauf wie im Spiel: Baron antwortet mit T.besterZug(…, 3), das Kind soll danach den besten Schlag finden
  const r = T.besterZug(n, 3);
  Z.antwort = r ? zt(n, r) : '–';
  if (r) {
    const n2 = C.makeMove(n, r);
    const zielNach = new Set([...ziele].map(q => (q === r.from ? r.to : q)).filter(q => !(q === r.to && r.from !== q && !ziele.has(r.from) && ziele.has(r.to)) || true));
    const w = T.besterZug(n2, 2);
    Z.zweiter = w ? zt(n2, w) : '–';
    Z.antwortSchlaegtAngreifer = r.to === L.to;
    if (!w) Z.gewinnweg = 'kein Zug';
    else if (n2.b[w.to] && zielNach.has(w.to)) Z.gewinnweg = 'Ziel geschlagen';
    else if (n2.b[w.to]) Z.gewinnweg = 'anderer Schlag';
    else if (w.promo) Z.gewinnweg = 'Umwandlung';
    else Z.gewinnweg = 'kein Schlag';
    Z.geschlagen = w && n2.b[w.to] ? NAME[n2.b[w.to].toLowerCase()] : '';
    Z.schlaeger = w ? NAME[n2.b[w.from].toLowerCase()] : '';
  }
  if (Z.g6 < 2) Z.flags.push(`Gewinn hält tiefer gerechnet nicht (Tiefe 6: ${Z.g6})`);
  if (Z.andere.length) Z.flags.push(`nicht eindeutig: ${Z.andere.map(x => x.z + ' +' + x.g).join(', ')}`);
  if (Z.schlagbar.length) Z.flags.push(`Angreifer kann geschlagen werden (${Z.schlagbar.join(', ')})`);
  if (Z.gewinnweg && Z.gewinnweg !== 'Ziel geschlagen') Z.flags.push(`Gewinn nicht durch Schlagen eines Motiv-Ziels (${Z.gewinnweg}: ${Z.zweiter})`);
  if (Z.antwortSchlaegtAngreifer) Z.flags.push('beste Antwort des Barons schlägt die angreifende Figur');
  return Z;
}

function pruefeMatt2(pool, a, nr) {
  const s = C.parseFEN(a.fen), ms = C.legalMoves(s);
  const Z = { pool, nr, fen: a.fen, loesung: a.loesung, motiv: 'matt2', flags: [] };
  const L2 = T.mattIn2(s).map(A.uci), m1 = A.mattZuege(s).map(A.uci);
  Z.figuren = s.b.filter(Boolean).length;
  Z.eindeutig = L2.length === 1 && L2[0].slice(0, 4) === a.loesung.slice(0, 4);
  const L = ms.find(m => A.uci(m) === a.loesung || A.uci(m).slice(0, 4) === a.loesung.slice(0, 4));
  if (!L) { Z.flags.push('LÖSUNG NICHT LEGAL'); return Z; }
  const n = C.makeMove(s, L);
  Z.schach = C.inCheck(n);
  Z.antworten = C.legalMoves(n).length;
  Z.opfer = C.legalMoves(n).some(m => m.to === L.to);
  Z.schluesselfigur = NAME[s.b[L.from].toLowerCase()];
  // verschiedene Mattzüge je nach Antwort?
  const mattz = new Set(); for (const r of C.legalMoves(n)) for (const m of A.mattZuege(C.makeMove(n, r))) mattz.add(A.uci(m));
  Z.verschiedeneMatts = mattz.size;
  if (!Z.eindeutig) Z.flags.push('nicht eindeutig oder Lösung falsch: ' + L2.join(','));
  if (m1.length) Z.flags.push('Matt in 1 vorhanden: ' + m1.join(','));
  if (!Z.schach) Z.flags.push('stiller erster Zug (kein Schach)');
  return Z;
}

for (const [pool, liste] of Object.entries(pools)) {
  liste.forEach((a, i) => {
    if (pool === 'matt2') alle.push(pruefeMatt2(pool, a, i + 1));
    else if (pool === 'matt1') { const R = A.analysiere(a.fen, a.loesung); alle.push({ pool, nr: i + 1, fen: a.fen, loesung: a.loesung, motiv: 'matt1', figuren: R.figuren, ok: R.ok && R.loesungIstMatt, matts: R.matts, voraussetzungen: R.voraussetzungen, rand: R.koenigRand, flags: [...(R.ok && R.loesungIstMatt ? [] : ['KEIN MATT']), ...(R.matts.length !== 1 ? ['mehrere Mattzüge'] : []), ...R.voraussetzungen] }); }
    else if (pool === 'dauerschach') { const s = C.parseFEN(a.fen); alle.push({ pool, nr: i + 1, fen: a.fen, motiv: 'dauerschach', figuren: s.b.filter(Boolean).length, zuege: T.dauerschachZuege(s, 6).map(A.uci), flags: [] }); }
    else alle.push(pruefeMaterial(pool, a, i + 1));
  });
}

const pct = (x, n) => `${x}/${n} (${n ? Math.round(100 * x / n) : 0} %)`;
console.log('| Vorrat | n | Fig. (Median) | mit Schach | Angreifer schlagbar | Gewinn NICHT durch Motiv-Ziel | Baron schlägt Angreifer | nicht eindeutig | hält Tiefe 6 nicht |');
console.log('|---|---|---|---|---|---|---|---|---|');
for (const pool of Object.keys(pools)) {
  const zs = alle.filter(z => z.pool === pool), n = zs.length;
  if (['matt2', 'matt1', 'dauerschach'].includes(pool)) continue;
  const med = zs.map(z => z.figuren).sort((a, b) => a - b)[Math.floor(n / 2)];
  const c = f => zs.filter(f).length;
  console.log(`| ${pool} | ${n} | ${med} | ${pct(c(z => z.schach), n)} | ${pct(c(z => z.schlagbar && z.schlagbar.length), n)} | ${pct(c(z => z.gewinnweg && z.gewinnweg !== 'Ziel geschlagen'), n)} | ${pct(c(z => z.antwortSchlaegtAngreifer), n)} | ${pct(c(z => z.andere && z.andere.length), n)} | ${pct(c(z => z.g6 < 2), n)} |`);
}
{
  const zs = alle.filter(z => z.pool === 'matt2'), n = zs.length, c = f => zs.filter(f).length;
  console.log(`\n**matt2** n=${n}: eindeutig ${pct(c(z => z.eindeutig), n)}; erster Zug mit Schach ${pct(c(z => z.schach), n)}; stiller erster Zug ${pct(c(z => !z.schach), n)}; erster Zug ist ein Opfer (Figur schlagbar) ${pct(c(z => z.opfer), n)}; Figurenzahl Median ${zs.map(z => z.figuren).sort((a, b) => a - b)[Math.floor(n / 2)]}; Antworten des Barons: Median ${zs.map(z => z.antworten).sort((a, b) => a - b)[Math.floor(n / 2)]}, max ${Math.max(...zs.map(z => z.antworten))}; Schlüsselfigur: ${Object.entries(zs.reduce((o, z) => (o[z.schluesselfigur] = (o[z.schluesselfigur] || 0) + 1, o), {})).map(([k, v]) => k + ' ' + v).join(', ')}`);
  const m1 = alle.filter(z => z.pool === 'matt1');
  console.log(`**matt1** (Kapitel 9, wird für Schwarz gespiegelt) n=${m1.length}: korrekt ${pct(m1.filter(z => z.ok).length, m1.length)}; genau ein Mattzug ${pct(m1.filter(z => z.matts.length === 1).length, m1.length)}; Abzug/Fesselung/Umwandlung nötig ${pct(m1.filter(z => z.voraussetzungen.length).length, m1.length)}; König am Rand ${pct(m1.filter(z => z.rand).length, m1.length)}`);
  const ds = alle.filter(z => z.pool === 'dauerschach');
  console.log(`**dauerschach** n=${ds.length}: Anzahl haltender Schachzüge je Aufgabe: ${ds.map(z => z.zuege.length).join(', ')}`);
}
console.log('\n### Auffällige Aufgaben (Gabel/Spieß/Fesselung/Abzug)');
for (const z of alle.filter(z => z.flags.length && !['matt2', 'matt1', 'dauerschach'].includes(z.pool))) console.log(`- ${z.pool} Nr. ${z.nr}: \`${z.fen.split(' ')[0]}\` ${z.loesung}${z.schach ? '+' : ''} · Antwort ${z.antwort} · dann ${z.zweiter} · ${z.flags.join(' · ')}`);
const ziel = process.argv[3];
if (ziel) { fs.writeFileSync(ziel, JSON.stringify(alle, null, 1)); console.log('\nJSON geschrieben:', ziel); }

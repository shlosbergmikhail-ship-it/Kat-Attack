// Ergänzung zu pruefe-taktik-pools.js: Wie oft ist der Lösungszug einer Taktikaufgabe schon selbst ein Schlagzug,
// und wie oft schlägt er einfach eine ungeschützte Figur („nimm, was hängt“ statt Gabel/Spieß/Fesselung/Abzug)?
// Außerdem: Wie viele Gabel-Aufgaben kommen ohne Schach aus? (Ein Kind, das nur „Schach suchen“ gelernt hat, löst sonst alles.)
// Aufruf: node pruefe-pool-schlagzuege.js <repo>
'use strict';
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const K = require('./lade.js')(repo);
const { C } = K;
const M = require('./material.js')(C);
const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }, NAME = { k: 'K', q: 'D', r: 'T', b: 'L', n: 'S', p: 'B' };
const isW = p => p === p.toUpperCase();
const pools = K.win.TAKTIK;
const zeilen = [], auffaellig = [];
for (const [name, liste] of Object.entries(pools)) {
  if (!Array.isArray(liste) || !liste.length || !liste[0].loesung || /matt|dauerschach/.test(name)) continue;
  let schlag = 0, haengt = 0, schach = 0, nurSchachzug = 0, n = 0;
  liste.forEach((a, i) => {
    const s = C.parseFEN(a.fen), ms = C.legalMoves(s);
    const L = ms.find(m => C.sqName(m.from) + C.sqName(m.to) === a.loesung.slice(0, 4) && (!m.promo || m.promo === (a.loesung[4] || 'q')));
    if (!L) return; n++;
    const nach = C.makeMove(s, L), opfer = s.b[L.to];
    if (C.inCheck(nach)) schach++;
    // Wie viele Schachgebote hat Weiß überhaupt? Ist die Lösung das einzige Schach, das keine Figur einstellt?
    const schachs = ms.filter(m => C.inCheck(C.makeMove(s, m)));
    const guteSchachs = schachs.filter(m => M.gewinn(s, m, 2) >= 0);
    if (C.inCheck(nach) && guteSchachs.length === 1) nurSchachzug++;
    if (opfer) {
      schlag++;
      // „hängt“: Der Schlagzug allein gewinnt schon (zwei Halbzüge tief gerechnet) mindestens den Wert der geschlagenen Figur minus 1
      const sofort = M.gewinn(s, L, 2);
      if (sofort >= WERT[opfer.toLowerCase()] - 1 && sofort >= 2) {
        haengt++;
        auffaellig.push(`- ${name} Nr. ${i + 1}: \`${a.fen.split(' ')[0]}\` ${a.loesung}: Lösung schlägt ${NAME[opfer.toLowerCase()]} auf ${C.sqName(L.to)} (Gewinn schon nach dem ersten Zug: +${sofort})`);
      }
    }
  });
  zeilen.push(`| ${name} | ${n} | ${schach} (${Math.round(100 * schach / n)} %) | ${nurSchachzug} (${Math.round(100 * nurSchachzug / n)} %) | ${schlag} (${Math.round(100 * schlag / n)} %) | ${haengt} (${Math.round(100 * haengt / n)} %) |`);
}
console.log('# Taktikvorräte: Schach, einziges brauchbares Schach, Schlagzug als Lösung\n');
console.log('| Vorrat | n | Lösung gibt Schach | Lösung ist das einzige Schach, das nichts einstellt | Lösung ist selbst ein Schlagzug | davon: schlägt einfach eine hängende Figur |');
console.log('|---|---|---|---|---|---|');
console.log(zeilen.join('\n'));
console.log('\n## Aufgaben, deren Lösung eine hängende Figur schlägt\n');
console.log(auffaellig.join('\n') || '- keine');

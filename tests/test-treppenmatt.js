// Aufruf: node tests/test-treppenmatt.js (läuft in npm test)
// Treppenmatt mit zwei Türmen (Lehrkraft 12.12.2026): Startstellungen, Miras Methode (Riegel und Schubs), Beurteilung der Kinderzüge.
const C = require('../js/chess.js'), T = require('../js/treppenmatt.js');
const { rng } = require('./hilfen.js');
let ok = 0, fehl = 0;
const t = (c, s) => { if (c) { ok++; console.log('OK   ', s); } else { fehl++; console.log('FEHL ', s); } };
const rnd = rng(20261212);
const t0 = Date.now();

// 1. Startstellungen: regelgerecht, Weiß am Zug, Schwarz nicht im Schach, nichts hängt, die Methode setzt matt
for (const art of ['voll', 'stufe', 'gefahr']) {
  let gut = 0, n = 0; const zuege = [];
  for (let i = 0; i < 60; i++) {
    const P = T.start(art, rnd); n++; if (!P) continue;
    const s = C.parseFEN(P.fen);
    if (C.positionProblems(s).length || C.inCheck(s, 'b') || C.inCheck(s, 'w')) continue;
    if (s.b.filter(p => p === 'R').length !== 2 || s.b.filter(p => p).length !== 4) continue;
    if (art === 'gefahr' && T.tipp(s).rolle !== 'retten') continue;
    const z = T.durchspielen(s, rnd); if (!z) continue;
    gut++; zuege.push(z);
  }
  zuege.sort((a, b) => a - b);
  t(gut === n, `Startstellungen ${art}: ${gut}/${n} regelgerecht und mit der Methode matt (Median ${zuege[zuege.length >> 1]}, längstens ${zuege[zuege.length - 1]} Züge)`);
}

// 2. Die Methode gewinnt sicher gegen die zähe Verteidigung (verschiedener Zufall), ohne Patt und ohne Turmverlust
{
  let spiele = 0, matt = 0, max = 0;
  for (let i = 0; i < 150; i++) { const P = T.start('voll', rnd); for (let k = 0; k < 2; k++) { spiele++; const z = T.durchspielen(P.s, rnd); if (z) { matt++; max = Math.max(max, z); } } }
  t(matt === spiele && max <= 25, `Methode: ${matt}/${spiele} Partien matt, längstens ${max} Züge (Grenze 25; die Prüfung erlaubt 30)`);
}

// 3. Miras Tipp wird nie als Fehler beurteilt; Kinderzüge, die als gut gelten, führen mit Tipps weiter sicher zum Matt
{
  let tippSchlecht = 0, ohneMatt = 0;
  for (let i = 0; i < 80; i++) {
    let s = T.start('voll', rnd).s, matt = false;
    for (let z = 0; z < 60; z++) {
      const tp = T.tipp(s); if (!tp) break;
      if (!T.beurteile(s, tp.m).gut) tippSchlecht++;
      let m = tp.m;
      if (rnd() < 0.35) { const alt = C.legalMoves(s).filter(x => T.beurteile(s, x).gut); m = alt[Math.floor(rnd() * alt.length)]; }
      const n = C.makeMove(s, m); if (T.matt(n)) { matt = true; break; }
      s = C.makeMove(n, T.antwort(n, rnd));
    }
    if (!matt) ohneMatt++;
  }
  t(tippSchlecht === 0, `Miras Tipp gilt immer als guter Zug (${tippSchlecht} Ausnahmen)`);
  t(ohneMatt === 0, `Gemischtes Spiel (Kind und Tipp): alle 80 Partien enden matt (${ohneMatt} ohne Matt)`);
}

// 4. Beurteilung fester Fälle
{
  // Riegel auf der 4. Reihe (a4), König auf d5: Schubs b1-b5 ist Schach und gut
  const s = C.parseFEN('8/8/8/3k4/R7/8/8/1R4K1 w - - 0 1');
  const zug = (a, b) => C.legalMoves(s).find(m => C.sqName(m.from) + C.sqName(m.to) === a + b);
  t(T.riegel(s.b, 0) === C.sqIdx('a4') && T.rollen(s.b).namen[C.sqIdx('a4')] === 'Riegel' && T.rollen(s.b).namen[C.sqIdx('b1')] === 'Schubs', 'Rollen: a4 ist Riegel, b1 ist Schubs');
  t(T.tipp(s).rolle === 'schubs' && T.beurteile(s, zug('b1', 'b5')).gut, 'Schubs Tb5+ ist Miras Zug und gut');
  t(T.beurteile(s, zug('a4', 'a1')).art === 'rueckschritt', 'Den Riegel aufgeben (Ta4-a1) ist ein Rückschritt');
  t(T.beurteile(s, zug('a4', 'c4')).art === 'haengt', 'Turm neben den König (Tc4) hängt');
  // König greift den Riegel an: der Turm geht ans andere Ende
  const g = C.parseFEN('8/8/8/1k6/R7/8/8/7R w - - 0 1'), tg = T.tipp(g);
  t(tg.rolle === 'retten' && C.sqName(tg.m.to) === 'h4' ? true : tg.rolle === 'retten' && (tg.m.to >> 3) === 3 && Math.abs((tg.m.to & 7) - 1) >= 3, 'Turm in Gefahr: Mira zieht ihn auf seiner Reihe ans andere Ende (' + C.sqName(tg.m.to) + ')');
  // Matt in 1 wird gefunden
  const m1 = C.parseFEN('4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1');
  t(T.tipp(m1).rolle === 'matt', 'Matt in 1 (Tb8#) wird als Matt erkannt');
}
console.log(`\n${ok} OK, ${fehl} FEHL (${Math.round((Date.now() - t0) / 1000)} s)`);
process.exit(fehl ? 1 : 0);

// ===== Das große Pferderennen (Lehrkraft 21.12.2026) =====
// Stein 4 im Springer-Land: Vertiefung des Springerzugs, ein Rennen gegen Krümel, „keine Riesensache“.
// Zwei Springer je Seite. Weiß startet unten (b1, g1) und will in die oberste Reihe, Krümel startet oben (b8, g8) und will
// nach unten. Wer die Zielreihe erreicht, ist im Ziel und verlässt das Brett. Landet ein Springer auf einem gegnerischen,
// muss dieser zurück in seinen Stall (Startreihe). Im Stall wird nicht geschlagen. Auf Heuballen darf niemand landen,
// darüber springen ist erlaubt. Wer nicht ziehen kann, setzt aus. Nach höchstens GRENZE Zügen je Seite entscheidet das
// Zielfoto (mehr Springer im Ziel, sonst weniger fehlende Sprünge). Die Strecke ist punktsymmetrisch, also für beide gleich.
// Läuft im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const SPR = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const sq = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const GRENZE = 40; // Züge je Seite bis zum Zielfoto
  const anders = t => (t === 'w' ? 'b' : 'w');
  const zielReihe = t => (t === 'w' ? 7 : 0), stallReihe = t => (t === 'w' ? 0 : 7);
  const START = { w: [sq('b1'), sq('g1')], b: [sq('b8'), sq('g8')] };
  function spruenge(q) {
    const out = [];
    for (const [df, dr] of SPR) { const f = (q & 7) + df, r = (q >> 3) + dr; if (f >= 0 && f < 8 && r >= 0 && r < 8) out.push(r * 8 + f); }
    return out;
  }
  // echte Springer-Entfernung zur Zielreihe (Breitensuche, Heuballen sind keine Landefelder)
  function abstaende(t, ballen) {
    const d = new Array(64).fill(99), Q = [];
    for (let f = 0; f < 8; f++) { const q = zielReihe(t) * 8 + f; if (!ballen.includes(q)) { d[q] = 0; Q.push(q); } }
    while (Q.length) { const q = Q.shift(); for (const z of spruenge(q)) if (!ballen.includes(z) && d[z] > d[q] + 1) { d[z] = d[q] + 1; Q.push(z); } }
    return d;
  }
  // Strecke: vier Heuballen in den Reihen 3 bis 6, punktsymmetrisch; jeder Startspringer muss das Ziel erreichen
  function strecke(rnd = Math.random) {
    for (let v = 0; v < 500; v++) {
      const ballen = [];
      while (ballen.length < 4) {
        const q = (2 + Math.floor(rnd() * 2)) * 8 + Math.floor(rnd() * 8);
        if (!ballen.includes(q) && !ballen.includes(63 - q)) ballen.push(q, 63 - q);
      }
      const dw = abstaende('w', ballen), db = abstaende('b', ballen);
      if (START.w.every(q => dw[q] < 99 && dw[q] >= 4) && START.b.every(q => db[q] < 99)) return ballen;
    }
    return [];
  }
  function start(rnd) { const ballen = strecke(rnd); return { w: START.w.slice(), b: START.b.slice(), ziel: { w: 0, b: 0 }, ballen, turn: 'w', zuege: { w: 0, b: 0 }, d: { w: abstaende('w', ballen), b: abstaende('b', ballen) } }; }
  function zuege(s, t = s.turn) {
    const out = [], g = anders(t);
    for (const von of s[t]) for (const nach of spruenge(von)) {
      if (s.ballen.includes(nach) || s[t].includes(nach)) continue;
      const schlag = s[g].includes(nach);
      if (schlag && (nach >> 3) === stallReihe(g)) continue; // im Stall wird nicht geschlagen
      out.push({ von, nach, schlag, ziel: (nach >> 3) === zielReihe(t) });
    }
    return out;
  }
  // freies Stallfeld möglichst nah am Startfeld des zurückgeschickten Springers
  function stallfeld(s, g, alt) {
    const r = stallReihe(g), frei = q => !s[g].includes(q) && !s.ballen.includes(q);
    const heim = START[g].find(q => frei(q) && Math.abs((q & 7) - (alt & 7)) <= 3) ?? START[g].find(frei);
    if (heim != null) return heim;
    for (let k = 0; k < 8; k++) for (const f of [(alt & 7) - k, (alt & 7) + k]) if (f >= 0 && f < 8 && frei(r * 8 + f)) return r * 8 + f;
    return null;
  }
  function ziehe(s, m) {
    const t = s.turn, g = anders(t), n = { ...s, w: s.w.slice(), b: s.b.slice(), ziel: { ...s.ziel }, zuege: { ...s.zuege, [t]: s.zuege[t] + 1 }, turn: g };
    n[t] = n[t].filter(q => q !== m.von);
    let zurueck = null;
    if (m.schlag) { n[g] = n[g].filter(q => q !== m.nach); zurueck = stallfeld(n, g, m.nach); if (zurueck != null) n[g].push(zurueck); }
    if (m.ziel) n.ziel[t]++; else n[t].push(m.nach);
    n.zurueck = zurueck;
    return n;
  }
  const fehlt = (s, t) => s[t].reduce((n, q) => n + s.d[t][q], 0);
  // Ergebnis: 'w', 'b', 'remis' oder null (läuft noch)
  function ergebnis(s) {
    if (s.ziel.w === 2) return 'w'; if (s.ziel.b === 2) return 'b';
    if (!zuege(s, 'w').length && !zuege(s, 'b').length) return 'remis';
    if (s.zuege.w >= GRENZE && s.zuege.b >= GRENZE) { // Zielfoto
      if (s.ziel.w !== s.ziel.b) return s.ziel.w > s.ziel.b ? 'w' : 'b';
      const fw = fehlt(s, 'w'), fb = fehlt(s, 'b');
      return fw === fb ? 'remis' : fw < fb ? 'w' : 'b';
    }
    return null;
  }
  // Krümel: will vorankommen, schlägt gern, meidet Felder, auf denen er geschlagen werden kann.
  // Mit niveau 0 spielt er ziemlich planlos, mit 1 und 2 immer gezielter (nach Siegen des Kindes).
  function krumelZug(s, niveau = 0, rnd = Math.random, gesehen = new Set()) {
    const t = s.turn, g = anders(t), ms = zuege(s); if (!ms.length) return null;
    const bedroht = new Set(); for (const q of s[g]) for (const z of spruenge(q)) bedroht.add(z);
    const bew = ms.map(m => {
      let v = m.ziel ? 100 : 10 * (s.d[t][m.von] - s.d[t][m.nach]);
      if (m.schlag) v += 25 + 3 * (s.d[g][m.nach] < 99 ? 6 - Math.min(6, s.d[g][m.nach]) : 0);
      if (!m.ziel && bedroht.has(m.nach) && (m.nach >> 3) !== stallReihe(t)) v -= 18;
      if (gesehen.has(m.von + '-' + m.nach)) v -= 6;
      return { m, v };
    }).sort((a, b) => b.v - a.v);
    const spiel = [24, 10, 0][Math.min(2, niveau)];
    const pool = bew.filter(x => x.v >= bew[0].v - spiel);
    return pool[Math.floor(rnd() * pool.length)].m;
  }
  // Tipp für das Kind: der Zug, der am meisten voranbringt (Ziel, dann Schlag, dann kürzerer Weg, sicheres Feld)
  function tipp(s) {
    const t = s.turn, g = anders(t), ms = zuege(s); if (!ms.length) return null;
    const bedroht = new Set(); for (const q of s[g]) for (const z of spruenge(q)) bedroht.add(z);
    return ms.map(m => ({ m, v: (m.ziel ? 100 : 10 * (s.d[t][m.von] - s.d[t][m.nach])) + (m.schlag ? 15 : 0) - (bedroht.has(m.nach) && !m.ziel ? 12 : 0) })).sort((a, b) => b.v - a.v)[0].m;
  }
  const API = { start, strecke, zuege, ziehe, ergebnis, krumelZug, tipp, abstaende, spruenge, GRENZE, START };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Pferderennen = API;

  // ---------- Station ----------
  const CA = root.CatAttack; if (!CA) return;
  CA.TYPES.pferderennen = (ctx, st) => {
    const b = ctx.board;
    let s, busy = false, gewaehlt = -1, gesehen = new Set(), rennen = 0, siege = 0, zurueckGeschickt = 0; // nach Siegen spielt Krümel gezielter (nur in dieser Sitzung)
    function draw() {
      const items = {}; s.ballen.forEach(q => { items[q] = 'heu'; });
      const marks = {};
      if (s.turn === 'w' && !busy) {
        if (gewaehlt >= 0) zuege(s).filter(m => m.von === gewaehlt).forEach(m => { marks[m.nach] = m.schlag ? 'cap' : m.ziel ? 'goal' : 'dot'; });
        else for (let f = 0; f < 8; f++) { const q = 56 + f; if (!s.b.includes(q) && !s.ballen.includes(q)) marks[q] = 'goal'; }
      }
      b.set({ pieces: s.w.map((q, j) => ({ id: 1 + j, p: 'N', sq: q })).concat(s.b.map((q, j) => ({ id: 11 + j, p: 'n', sq: q }))), items, marks });
      b.select(s.turn === 'w' && !busy ? gewaehlt : -1);
      // Lehrkraft 21.12.: weder Zahlen noch Buchstaben, auch nicht in der Anzeige
      const pferde = n => (n ? '🐴'.repeat(n) : '–');
      ctx.counter(`Im Ziel: du ${pferde(s.ziel.w)} · Krümel ${pferde(s.ziel.b)}`);
    }
    function ende() {
      const e = ergebnis(s); if (!e) return false;
      busy = true; rennen++; draw();
      if (e === 'w') {
        siege++;
        ctx.say('Gewonnen! Beide Pferde sind im Ziel.', 'good');
        ctx.later(() => ctx.finish(3, 'Gewonnen! Beide Pferde sind im Ziel.' + (zurueckGeschickt ? ' Und Krümel musste sogar zurück in den Stall.' : '')), 900);
      } else if (e === 'remis') {
        ctx.say('Unentschieden! Das Zielfoto zeigt keinen Sieger.');
        ctx.later(() => ctx.finish(2, 'Unentschieden. Krümel will sofort eine Revanche!'), 900);
      } else {
        ctx.say('Krümel ist zuerst im Ziel!', 'bad');
        ctx.later(() => ctx.finish(1, 'Krümel war diesmal schneller. Revanche? Tipp: Landest du auf seinem Pferd, muss es zurück in den Stall.'), 900);
      }
      return true;
    }
    function weiterMitKruemel() {
      if (ende()) return;
      if (!zuege(s, 'b').length) { s = { ...s, turn: 'w' }; ctx.say('Krümel kann nicht springen und setzt aus. Du bist noch einmal dran.'); busy = false; draw(); return; }
      busy = true; draw();
      ctx.later(() => {
        const m = krumelZug(s, Math.min(2, siege), Math.random, gesehen);
        gesehen.add(m.von + '-' + m.nach);
        s = ziehe(s, m); b.arrow(m.von, m.nach, 'bad', 900);
        if (ende()) return;
        if (!zuege(s, 'w').length) { s = { ...s, turn: 'b' }; ctx.say('Du kannst nicht springen und setzt aus.', 'bad'); weiterMitKruemel(); return; }
        busy = false; draw();
        ctx.say(m.ziel ? 'Krümels Pferd ist im Ziel!' : m.schlag ? 'Autsch! Krümel hat dich zurück in den Stall geschickt.' : 'Du bist dran.', m.schlag || m.ziel ? 'bad' : '');
      }, 650);
    }
    function neu() {
      ctx.bump(); s = start(); busy = false; gewaehlt = -1; gesehen = new Set(); zurueckGeschickt = 0; draw();
      ctx.say(rennen ? 'Neues Rennen auf einer neuen Strecke. Du startest unten!' : 'Deine Pferde starten unten, Krümels oben. Bring beide in die oberste Reihe! Tippe ein Pferd an.');
    }
    ctx.select(q => !busy && s.turn === 'w' && s.w.includes(q), (von, nach) => zuege(s).some(m => m.von === von && m.nach === nach));
    b.on('select', q => { gewaehlt = q; draw(); });
    b.on('move', (von, nach) => {
      if (busy || s.turn !== 'w') return;
      const m = zuege(s).find(x => x.von === von && x.nach === nach);
      if (!m) {
        ctx.shake();
        const sprung = spruenge(von).includes(nach);
        ctx.say(!sprung ? 'Zwei Felder gerade, eines zur Seite!' : s.ballen.includes(nach) ? 'Über den Heuballen darfst du springen. Darauf landen darfst du nicht.'
          : s.w.includes(nach) ? 'Da steht schon dein anderes Pferd.' : 'Krümels Pferd steht im Stall. Im Stall wird nicht geschlagen.', 'bad');
        gewaehlt = von; draw(); return; // ein ungültiger Zug kostet keinen Zug
      }
      s = ziehe(s, m); gewaehlt = -1;
      if (m.schlag) { zurueckGeschickt++; ctx.say('Zurück in den Stall, Krümel!', 'good'); }
      else if (m.ziel) ctx.say('Im Ziel!', 'good');
      else ctx.say('');
      weiterMitKruemel();
    });
    ctx.buttons({
      restart: neu,
      tip: () => {
        if (busy || s.turn !== 'w') return; const m = tipp(s); if (!m) return;
        b.arrow(m.von, m.nach, 'good', 2500);
        ctx.say(m.ziel ? 'Dieses Pferd kommt mit dem nächsten Sprung ins Ziel!' : m.schlag ? 'Spring auf Krümels Pferd, dann muss es zurück in den Stall!' : 'Der grüne Pfeil zeigt einen guten Sprung. Manchmal lohnt sich ein kleiner Umweg.');
      }
    });
    neu();
  };
})(typeof window !== 'undefined' ? window : globalThis);

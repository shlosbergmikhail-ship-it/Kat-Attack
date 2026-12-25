// ===== Pferdeäpfel 2: zwei Springer je Seite, und jetzt darf geschlagen werden =====
// Fortsetzung des Spiels aus Kapitel 1 (Rückmeldung 3.12.): Jedes verlassene Feld bekommt einen Pferdeapfel.
// Auf Pferdeäpfel darf niemand springen. Wer am Zug ist und nicht mehr springen kann (oder keinen Springer mehr hat), verliert.
// Läuft im Browser und in Node.
(function (root) {
  'use strict';
  const SPR = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const sq = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const start = () => ({ w: [sq('b1'), sq('g1')], b: [sq('b8'), sq('g8')], aepfel: [], turn: 'w' });
  const anders = t => (t === 'w' ? 'b' : 'w');
  function zuege(s) {
    const out = [], eigene = s[s.turn];
    for (const von of eigene) for (const [df, dr] of SPR) {
      const f = (von & 7) + df, r = (von >> 3) + dr; if (f < 0 || f > 7 || r < 0 || r > 7) continue;
      const nach = r * 8 + f;
      if (eigene.includes(nach) || s.aepfel.includes(nach)) continue;
      out.push({ von, nach, schlag: s[anders(s.turn)].includes(nach) });
    }
    return out;
  }
  function ziehe(s, m) {
    const t = s.turn, g = anders(t);
    return { ...s, [t]: s[t].map(q => (q === m.von ? m.nach : q)), [g]: s[g].filter(q => q !== m.nach), aepfel: s.aepfel.concat(m.von), farbe: { ...(s.farbe || {}), [m.von]: t }, turn: g };
  }
  const vorbei = s => !s[s.turn].length || !zuege(s).length;
  // Bewertung aus Sicht der Seite am Zug: Springer zählen viel, Bewegungsfreiheit entscheidet
  function wert(s) {
    const ich = zuege(s).length, du = zuege({ ...s, turn: anders(s.turn) }).length;
    return 30 * (s[s.turn].length - s[anders(s.turn)].length) + ich - du;
  }
  function suche(s, d, a, b) {
    if (vorbei(s)) return -1000 - d;
    if (d === 0) return wert(s);
    const ms = zuege(s).sort((x, y) => y.schlag - x.schlag);
    for (const m of ms) { const v = -suche(ziehe(s, m), d - 1, -b, -a); if (v >= b) return v; if (v > a) a = v; }
    return a;
  }
  function besterZug(s, stufe = 1, rnd = Math.random) {
    const ms = zuege(s); if (!ms.length) return null;
    // Schlagen, wenn es geht und nicht sofort verliert: der Baron lässt sich keinen Springer schenken
    const tiefe = stufe === 1 ? 2 : 3;
    const sc = ms.map(m => ({ m, v: -suche(ziehe(s, m), tiefe - 1, -1e9, 1e9) })).sort((x, y) => y.v - x.v);
    const schlag = sc.find(x => x.m.schlag && x.v > -500); if (schlag) return schlag.m; // schlagen geht vor (außer es verliert sofort)
    const pool = sc.filter(x => x.v >= sc[0].v - (stufe === 1 ? 4 : 0));
    return pool[Math.floor(rnd() * pool.length)].m;
  }
  const API = { start, zuege, ziehe, vorbei, besterZug };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Pferdeaepfel = API;

  // ---------- Station ----------
  const CA = root.CatAttack; if (!CA) return;
  CA.TYPES.apples2 = (ctx, st) => {
    const b = ctx.board;
    let s, busy = false, gewaehlt = -1, spiele = 0, niederlagen = 0;
    function draw() {
      const items = {}; s.aepfel.forEach(q => { items[q] = (s.farbe || {})[q] === 'b' ? 'appleG' : 'apple'; }); // Weiß rot, Schwarz grün (Lehrkraft 7.12.)
      const marks = {}; if (s.turn === 'w' && gewaehlt >= 0) zuege(s).filter(m => m.von === gewaehlt).forEach(m => { marks[m.nach] = m.schlag ? 'cap' : 'dot'; });
      b.set({ pieces: s.w.map((q, j) => ({ id: 1 + j, p: 'N', sq: q })).concat(s.b.map((q, j) => ({ id: 11 + j, p: 'n', sq: q }))), items, marks });
      b.select(s.turn === 'w' && !busy ? gewaehlt : -1);
    }
    function pruefen() {
      if (!vorbei(s)) return false;
      busy = true; spiele++;
      if (s.turn === 'b') { ctx.say(s.b.length ? 'Gewonnen! Die schwarzen Springer können nicht mehr springen.' : 'Gewonnen! Du hast beide schwarzen Springer geschlagen.', 'good'); ctx.later(() => ctx.finish(spiele === 1 ? 3 : 2, 'Pferdeäpfel mit Schlagen gewonnen.'), 900); }
      else {
        niederlagen++;
        ctx.say(s.w.length ? 'Deine Springer können nicht mehr springen. Schwarz gewinnt.' : 'Beide Springer geschlagen. Schwarz gewinnt.', 'bad');
        ctx.later(async () => { const k = await ctx.overlay('<h3>Noch mal?</h3><p>Tipp: Stell deine Springer nicht dorthin, wo ein schwarzer Springer hinspringen kann. Und schlag, wenn es geht!</p>', ['Noch mal', 'Übersicht']); if (k === 0) neu(); else if (k === 1) (ctx.heim || CA.showHome)(); }, 900); // zurück auf die Hafenkarte, nicht auf die Weltkarte
      }
      return true;
    }
    function neu() { ctx.bump(); s = start(); busy = false; gewaehlt = -1; draw(); ctx.say(spiele ? 'Neues Spiel. Du bist Weiß!' : st.auftrag); }
    ctx.select(q => !busy && s.turn === 'w' && s.w.includes(q), (von, nach) => zuege(s).some(m => m.von === von && m.nach === nach));
    b.on('select', q => { gewaehlt = q; draw(); });
    b.on('move', (von, nach) => {
      if (busy || s.turn !== 'w') return;
      const m = zuege(s).find(x => x.von === von && x.nach === nach);
      if (!m) { ctx.shake(); ctx.say(s.aepfel.includes(nach) ? 'Da liegt ein Pferdeapfel!' : 'Da kann der Springer nicht hin.', 'bad'); draw(); return; }
      s = ziehe(s, m); gewaehlt = -1; busy = true; draw();
      if (m.schlag) ctx.say('Geschlagen!', 'good');
      if (pruefen()) return;
      ctx.later(() => {
        const schwach = niederlagen >= 3 && Math.random() < 0.4;
        const z = schwach ? zuege(s)[Math.floor(Math.random() * zuege(s).length)] : besterZug(s, st.stufe || 1);
        s = ziehe(s, z); b.arrow(z.von, z.nach, 'bad', 800); busy = false; draw();
        if (!pruefen()) ctx.say(z.schlag ? 'Autsch, Schwarz hat einen Springer geschlagen!' : 'Du bist dran.', z.schlag ? 'bad' : '');
      }, 700);
    });
    ctx.buttons({ restart: neu });
    neu();
  };
})(typeof window !== 'undefined' ? window : globalThis);

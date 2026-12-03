// ===== Maus in der Falle: eine Figur fangen („einknasten“) =====
// Weiß greift eine schwarze Figur so an, dass sie nirgends mehr sicher hinkann: Jedes Fluchtfeld ist von Weiß
// angegriffen, und schlagen kann sie nur Figuren, die weniger wert sind als sie selbst und gedeckt sind.
// Ohne Könige wie in Kapitel 2. Der Generator läuft im Browser und in Node; die Station hängt sich im Browser an CatAttack.
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./chess.js') : root;
  const { pseudoMoves, attacked } = C;
  const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const st8 = (b, turn) => ({ b, turn, castle: '', ep: -1, half: 0, full: 1, noEp: true });
  const isWhite = p => p && p === p.toUpperCase();

  // Fluchtzüge der schwarzen Figur auf x; sicher = dort nicht angegriffen, oder Schlag einer wertvolleren/ungedeckten weißen Figur
  function fluchten(b, x) {
    const out = [];
    for (const m of pseudoMoves(st8(b, 'b'))) {
      if (m.from !== x) continue;
      const n = b.slice(), opfer = n[m.to]; n[m.to] = n[x]; n[x] = '';
      const angegriffen = attacked(n, m.to, 'w');
      const lohnt = opfer && (!angegriffen || WERT[opfer.toLowerCase()] >= WERT[b[x]]);
      out.push({ to: m.to, sicher: !angegriffen || lohnt });
    }
    return out;
  }
  const gefangen = (b, x) => attacked(b, x, 'w') && fluchten(b, x).every(f => !f.sicher);

  // Weiße Züge, die die Figur fangen
  function fangzuege(b, x) {
    const out = [];
    for (const m of pseudoMoves(st8(b, 'w'))) {
      if (m.to === x || (b[m.to] && !isWhite(b[m.to]))) continue;
      const n = b.slice(); n[m.to] = m.promo ? m.promo.toUpperCase() : n[m.from]; n[m.from] = '';
      if (gefangen(n, x)) out.push(m);
    }
    return out;
  }

  function generate(rnd = Math.random, opts = {}) {
    const ziele = opts.ziele || ['n', 'b', 'r', 'q'];
    for (let t = 0; t < 6000; t++) {
      const b = Array(64).fill(''), x0 = ziele[Math.floor(rnd() * ziele.length)];
      const frei = () => { let q; do q = Math.floor(rnd() * 64); while (b[q]); return q; };
      let x;
      if (x0 === 'n' && rnd() < 0.7) { const rand = [...Array(64).keys()].filter(q => (q & 7) === 0 || (q & 7) === 7 || q >> 3 === 0 || q >> 3 === 7); x = rand[Math.floor(rnd() * rand.length)]; }
      else x = frei();
      b[x] = x0;
      const pool = x0 === 'q' ? ['R', 'B', 'N', 'R', 'B'] : ['R', 'B', 'N', 'Q', 'P'];
      const anz = 2 + (rnd() < 0.4 ? 1 : 0);
      for (let i = 0; i < anz; i++) { const p = pool[Math.floor(rnd() * pool.length)], q = frei(); if (p === 'P' && (q >> 3 === 0 || q >> 3 >= 6)) { i--; continue; } /* kein Bauer auf der 7. Reihe: die Station kennt keine Umwandlung */ b[q] = p; }
      if (attacked(b, x, 'w')) continue; // vorher nicht angegriffen
      // keine weiße Figur hängt schon vorher (sonst schlägt Schwarz einfach)
      if (fluchten(b, x).some(f => b[f.to] && f.sicher)) continue;
      const fz = fangzuege(b, x);
      if (fz.length < 1 || fz.length > (opts.max || 2)) continue;
      return { b, x, loesung: fz };
    }
    return null;
  }

  const API = { generate, gefangen, fluchten, fangzuege, WERT };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Falle = API;

  // ---------- Station (Browser) ----------
  const CA = root.CatAttack; if (!CA) return;
  const { TYPES, DER, shuffle } = CA;
  TYPES.falle = (ctx, st) => {
    const b = ctx.board;
    let k = 0, hearts = CA.VERSUCHE, lost = 0, failed = false, tips = 0, busy = false, P, cur, ids, sel = -1, showFlucht = false;
    function draw(extra = {}) {
      const pieces = []; cur.forEach((p, q) => { if (p) pieces.push({ id: ids[q], p, sq: q }); });
      const marks = { ...extra };
      if (showFlucht) { const xq = cur.findIndex(p => p && !isWhite(p)); if (xq >= 0) for (const f of fluchten(cur, xq)) marks[f.to] = f.sicher ? 'dot' : 'danger'; }
      b.set({ pieces, items: {}, marks }); b.select(sel);
    }
    function reset(text) { cur = P.b.slice(); ids = cur.map((p, q) => (p ? 100 + q : null)); busy = false; sel = -1; draw(); if (text) ctx.say(text); }
    function load() {
      P = generate(Math.random, st.opts || {}) || generate(Math.random, {});
      hearts = CA.VERSUCHE; ctx.hearts(hearts);
      showFlucht = st.help === 1 && k === 0;
      ctx.counter(`${k + 1}/${st.anzahl}`);
      reset(k === 0 ? st.intro : `Fang ${DER[P.b[P.x]].replace('der ', 'den ')}! Greif ihn so an, dass er nirgends mehr sicher hinkann.`);
    }
    const legal = (from, to) => pseudoMoves(st8(cur, 'w')).some(m => m.from === from && m.to === to);
    ctx.select(q => !busy && cur[q] && isWhite(cur[q]), (from, to) => legal(from, to));
    b.on('select', q => { sel = q; });
    async function miss(text, arrow) {
      busy = true; hearts--; lost++; ctx.hearts(hearts); ctx.say(text, 'bad');
      if (arrow) b.arrow(arrow[0], arrow[1], 'bad', 2200);
      if (!await ctx.wait(2600)) return;
      if (hearts <= 0) {
        failed = true; reset('Schau, so geht es:'); busy = true;
        const m = P.loesung[0]; b.arrow(m.from, m.to, 'good', 2200);
        if (!await ctx.wait(2600)) return;
        hearts = CA.VERSUCHE; ctx.hearts(hearts);
      }
      reset('Noch einmal, gleiche Stellung.');
    }
    b.on('move', async (from, to) => {
      if (busy || !legal(from, to)) { if (!busy && cur[from] && isWhite(cur[from])) { ctx.shake(); ctx.say(`So zieht ${DER[cur[from].toLowerCase()]} nicht.`, 'bad'); } return; }
      const n = cur.slice(); n[to] = n[from]; n[from] = ''; ids[to] = ids[from]; ids[from] = null; cur = n; sel = -1; draw();
      const x = P.x, name = DER[cur[x].toLowerCase()];
      if (gefangen(cur, x)) {
        busy = true;
        const fl = fluchten(cur, x);
        const m = {}; fl.forEach(f => { m[f.to] = 'danger'; }); m[x] = 'threat';
        draw(m); ctx.say(`Gefangen! Egal wohin ${name} flieht, du schlägst ${name.startsWith('die') ? 'sie' : 'ihn'}.`, 'good');
        if (!await ctx.wait(1500)) return;
        // Vorführung: Schwarz versucht zu fliehen, Weiß schlägt
        const ziel = fl.length ? shuffle(fl)[0].to : x;
        if (ziel !== x) { b.arrow(x, ziel, 'bad', 700); const n2 = cur.slice(); n2[ziel] = n2[x]; n2[x] = ''; ids[ziel] = ids[x]; ids[x] = null; cur = n2; draw(); if (!await ctx.wait(800)) return; }
        const fang = pseudoMoves(st8(cur, 'w')).filter(mm => mm.to === ziel).sort((a, c) => WERT[cur[a.from].toLowerCase()] - WERT[cur[c.from].toLowerCase()])[0]; // mit der billigsten Figur schlagen
        if (fang) { b.arrow(fang.from, fang.to, 'good', 700); const n3 = cur.slice(); n3[fang.to] = n3[fang.from]; n3[fang.from] = ''; ids[fang.to] = ids[fang.from]; ids[fang.from] = null; cur = n3; draw(); }
        if (!await ctx.wait(1100)) return;
        k++;
        if (k < st.anzahl) load();
        else ctx.finish(failed ? 1 : Math.max(1, (lost === 0 ? 3 : lost <= 2 ? 2 : 1) - (tips > 2 ? 1 : 0)), lost ? `${lost} ${lost === 1 ? 'Fehlversuch' : 'Fehlversuche'}.` : 'Jede Figur beim ersten Versuch gefangen!');
        return;
      }
      if (!attacked(cur, x, 'w')) { miss(`Damit greifst du ${name.replace('der ', 'den ')} gar nicht an.`); return; }
      const raus = fluchten(cur, x).find(f => f.sicher);
      if (raus) miss(`Angegriffen, aber ${name} kann noch fliehen. Schau, wohin!`, [x, raus.to]);
      else miss('Fast! Aber so ist die Figur noch nicht gefangen. Versuch einen anderen Angriff.');
    });
    ctx.buttons({
      tip: () => {
        if (busy) return;
        tips++;
        if (!showFlucht) { showFlucht = true; draw(); ctx.say('Die Punkte zeigen, wohin die schwarze Figur jetzt fliehen kann. Rote Punkte: Dort würdest du sie schlagen.'); return; }
        const m = P.loesung[0]; b.arrow(m.from, m.to, 'good', 2500); ctx.say('Der grüne Pfeil zeigt den Fangzug.');
      },
      restart: () => { if (!busy) reset('Neu aufgestellt.'); }
    });
    load();
  };
})(typeof window !== 'undefined' ? window : globalThis);

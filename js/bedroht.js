// ===== Wer ist bedroht? (nach Fritz & Fertig) =====
// Auf Zeit: Tippe alle Figuren an, die geschlagen werden könnten, egal ob beschützt. Sind alle gefunden, kommt sofort die
// nächste Stellung. Seit 7.12.2026 (Lehrkraft): nur aus Sicht von Weiß (nur weiße Figuren zählen) und mit beiden Königen.
// Generator läuft im Browser und in Node; die Station hängt sich im Browser an CatAttack.
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./chess.js') : root;
  const KG = (typeof module !== 'undefined' && module.exports) ? require('./koenige.js') : root.Koenige;
  const { attacked, pseudoMoves } = C;
  const isW = p => p && p === p.toUpperCase();
  const st8 = (b, turn) => ({ b, turn, castle: '', ep: -1, half: 0, full: 1, noEp: true });

  // Alle bedrohten Figuren: Felder, auf denen eine Figur steht, die eine gegnerische Figur schlagen kann
  function bedrohte(b) {
    const out = [];
    for (let q = 0; q < 64; q++) if (b[q] && isW(b[q]) && b[q] !== 'K' && attacked(b, q, 'b')) out.push(q);
    return out;
  }
  // Wer greift q an? (für den Pfeil nach einem richtigen Tipp)
  function angreifer(b, q) {
    const farbe = isW(b[q]) ? 'b' : 'w';
    const m = pseudoMoves(st8(b, farbe)).find(x => x.to === q);
    return m ? m.from : -1;
  }
  // Stellung mit beiden Königen und 6–8 weiteren Figuren, davon 1–3 weiße bedroht (stufe 2: mehr Figuren, 2–4 bedroht)
  function generate(rnd = Math.random, stufe = 1) {
    const pool = 'RBNQPPP';
    for (let t = 0; t < 4000; t++) {
      const n = stufe === 1 ? 6 + Math.floor(rnd() * 3) : 8 + Math.floor(rnd() * 3);
      const w = [], sw = [];
      for (let i = 0; i < n; i++) { const p = pool[Math.floor(rnd() * pool.length)]; if (i % 2) sw.push(p.toLowerCase()); else w.push(p); }
      const b = KG.stellung(w.join(''), sw.join(''), rnd);
      if (!b || !C.plausibel(b)) continue;
      const x = bedrohte(b);
      const [min, max] = stufe === 1 ? [1, 3] : [2, 4];
      if (x.length < min || x.length > max) continue;
      return { b, bedroht: x };
    }
    return null;
  }

  const API = { generate, bedrohte, angreifer };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Bedroht = API;

  // ---------- Station (Browser) ----------
  const CA = root.CatAttack; if (!CA) return;
  CA.TYPES.bedroht = async (ctx, st) => {
    const b = ctx.board, zeit = st.zeit || 60, cap = s => s[0].toUpperCase() + s.slice(1);
    let P, gefunden, ids, bretter = 0, treffer = 0, fehler = 0, vorbei = false, t0 = 0;
    ctx.select(() => false);
    function draw(extra = {}) {
      const pieces = []; P.b.forEach((p, q) => { if (p) pieces.push({ id: ids[q], p, sq: q }); });
      const marks = { ...extra }; gefunden.forEach(q => { marks[q] = 'good'; });
      b.set({ pieces, items: {}, marks });
    }
    let nid = 1;
    function neu() {
      P = Bedroht.generate(Math.random, st.stufe || 1) || Bedroht.generate(Math.random, 1);
      ids = P.b.map(p => (p ? nid++ : null)); gefunden = new Set(); draw();
      ctx.counter(`${gefunden.size}/${P.bedroht.length}`);
    }
    const k0 = await ctx.overlay(`<h3>${st.titel}</h3><p>${st.intro}</p>`, ['Los!']);
    if (k0 < 0 || !ctx.alive()) return;
    neu(); t0 = Date.now();
    ctx.say(`Tippe alle bedrohten Figuren an! Noch ${P.bedroht.length}.`);
    const tick = setInterval(() => {
      if (!ctx.alive()) return clearInterval(tick);
      const left = Math.max(0, zeit - Math.floor((Date.now() - t0) / 1000));
      ctx.timer(left + ' s', left <= 10);
      if (left > 0 || vorbei) return;
      vorbei = true; clearInterval(tick); b.clearArrows();
      // nicht gefundene zeigen
      const offen = {}; P.bedroht.forEach(q => { if (!gefunden.has(q)) offen[q] = 'threat'; }); draw(offen);
      const punkte = Math.max(0, treffer - fehler), [a, b2, c] = st.sterne || [5, 10, 15];
      const stars = punkte >= c ? 3 : punkte >= b2 ? 2 : punkte >= a ? 1 : 0;
      ctx.say('Zeit um!' + (Object.keys(offen).length ? ' Rot umrandet: Diese hast du noch nicht gefunden.' : ''), 'good');
      ctx.later(() => ctx.finish(stars, `${treffer} bedrohte ${treffer === 1 ? 'Figur' : 'Figuren'} gefunden, ${bretter} ${bretter === 1 ? 'Brett' : 'Bretter'} ganz geschafft` + (fehler ? `, ${fehler} falsch getippt (zählt minus)` : '') + '.' + (stars ? '' : ` Für einen Stern brauchst du ${a} Punkte.`)), 1800);
    }, 250);
    b.on('tap', q => {
      if (vorbei || !P.b[q]) return;
      if (gefunden.has(q)) return;
      if (!isW(P.b[q])) { ctx.say('Hier zählen nur deine weißen Figuren.', 'bad'); return; }
      if (P.b[q] === 'K') { ctx.say('Der König steht sicher. Such die anderen weißen Figuren ab.', 'bad'); return; }
      if (P.bedroht.includes(q)) {
        gefunden.add(q); treffer++; draw();
        const von = Bedroht.angreifer(P.b, q); if (von >= 0) b.arrow(von, q, 'bad', 700);
        ctx.counter(`${gefunden.size}/${P.bedroht.length}`);
        if (gefunden.size === P.bedroht.length) {
          bretter++; ctx.say('Alle gefunden! Nächstes Brett …', 'good');
          ctx.later(() => { if (!vorbei) { neu(); ctx.say(`Neues Brett! Noch ${P.bedroht.length}.`); } }, 600);
        } else ctx.say(`Richtig! Noch ${P.bedroht.length - gefunden.size}.`, 'good');
        return;
      }
      fehler++; b.flash(q, 'bad', 700);
      // Befund A-09: früher „Der Bauer kann gerade niemand schlagen“ (liest sich wie das Gegenteil)
      ctx.say(`${cap({ k: 'den König', q: 'die Dame', r: 'den Turm', b: 'den Läufer', n: 'den Springer', p: 'den Bauern' }[P.b[q].toLowerCase()])} kann gerade niemand schlagen.`, 'bad');
    });
    ctx.buttons({});
  };
})(typeof window !== 'undefined' ? window : globalThis);

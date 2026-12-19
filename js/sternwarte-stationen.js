// ===== Sternwarte: neue Stationen (Lehrkraft 19.12.2026, Umsetzungspaket 4) =====
// gefesselt: „Achtung, gefesselt!“ – eine eigene Figur ist an den König gefesselt; das Kind tippt sie an (js/gefesselt-pool.js).
//   Hilft in echten Partien: Kinder wollen oft gefesselte Figuren ziehen und wundern sich, dass es nicht geht.
// motivquiz: „Spieß oder Fesselung?“ – Weiß zieht (Pfeil), das Kind sagt, welcher Trick das ist (Aufgaben aus taktik-pools.js).
// Braucht app.js und k4.js (position).
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { shuffle } = CA;
  const sqName = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1);
  const isW = p => p && p === p.toUpperCase();
  const knopf = (t, a, w = 120) => `<button class="btn" data-a="${a}" style="width:auto;height:auto;min-width:${w}px">${t}</button>`;
  const DIE = { N: 'Der Springer', B: 'Der Läufer', R: 'Der Turm', Q: 'Die Dame', P: 'Der Bauer' };
  const VON = { b: 'vom schwarzen Läufer', r: 'vom schwarzen Turm', q: 'von der schwarzen Dame' };

  TYPES.gefesselt = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board, runden = st.runden || 6;
    const liste = shuffle((window.GEFESSELT || []).slice()).slice(0, runden);
    let k = 0, P, busy = false; const fehlerIn = new Set();
    ctx.select(() => false);
    function laden() {
      P = liste[k]; busy = false; b.clearArrows(); pos.load(P.fen); pos.draw();
      ctx.counter(`${k + 1}/${liste.length}`);
      ctx.say(k === 0 ? (st.auftrag || 'Eine deiner Figuren ist gefesselt. Tippe sie an!') : 'Welche deiner Figuren ist hier gefesselt?');
    }
    b.on('tap', q => {
      if (busy) return;
      const p = pos.s.b[q];
      if (!p || !isW(p)) { ctx.say('Tippe eine deiner weißen Figuren an.'); return; }
      if (p === 'K') { ctx.say('Der König selbst ist nie gefesselt. Welche Figur steht zwischen ihm und einem Angreifer?'); return; }
      busy = true;
      const ok = q === P.figur, f = pos.s.b[P.figur];
      if (!ok) fehlerIn.add(k);
      pos.draw({ [P.figur]: 'good', [P.koenig]: 'hint', ...(ok ? {} : { [q]: 'bad' }) });
      b.arrow(P.fessler, P.koenig, 'bad', 0);
      ctx.say((ok ? 'Richtig! ' : 'Nicht diese. ') + `${DIE[f]} auf ${sqName(P.figur)} ist gefesselt ${VON[pos.s.b[P.fessler]] || ''}: Dahinter steht dein König. Zöge ${DIE[f].replace(/^(Der|Die) /, m => m.toLowerCase())} weg, stünde dein König im Schach. Darum darf ${f === 'Q' ? 'sie' : 'er'} gar nicht ziehen.`, ok ? 'good' : 'bad');
      k++; ctx.later(() => (k < liste.length ? laden() : ctx.finish(...CA.quizResult(fehlerIn.size, liste.length, true))), ok ? 3600 : 5200);
    });
    ctx.buttons({});
    laden();
  };

  TYPES.motivquiz = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board, runden = st.runden || 8;
    const ziehe = (pools, n) => shuffle(pools.flatMap(p => (window.TAKTIK[p] || []).map(x => ({ ...x, pool: p })))).slice(0, n);
    const halb = Math.ceil(runden / 2);
    const liste = shuffle([...ziehe(['spiess.b', 'spiess.r', 'spiess.q'], halb), ...ziehe(['fesselung.b', 'fesselung.r', 'fesselung.q'], runden - halb)]);
    let k = 0, P, busy = false; const fehlerIn = new Set();
    ctx.select(() => false);
    const ERKL = {
      spiess: 'Ein Spieß: Vorne steht die wertvollere Figur (oft der König). Sie muss weg, dann schlägst du die Figur dahinter.',
      fesselung: 'Eine Fesselung: Vorne steht die schwächere Figur, dahinter die wertvollere oder der König. Die vordere darf nicht weg.'
    };
    function laden() {
      P = liste[k]; busy = false; b.clearArrows(); pos.load(P.fen); pos.draw();
      const von = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].indexOf(P.loesung[0]) + (P.loesung[1] - 1) * 8;
      const nach = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].indexOf(P.loesung[2]) + (P.loesung[3] - 1) * 8;
      b.arrow(von, nach, 'good', 0);
      ctx.counter(`${k + 1}/${liste.length}`);
      ctx.say(k === 0 ? (st.auftrag || 'Weiß zieht, wie der grüne Pfeil zeigt. Ist das ein Spieß oder eine Fesselung?') : 'Spieß oder Fesselung?');
      ctx.tray(knopf('Spieß', 'spiess') + knopf('Fesselung', 'fesselung')).querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => {
        if (busy) return; busy = true; ctx.tray(null);
        const ok = x.dataset.a === P.motiv; if (!ok) fehlerIn.add(k);
        ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + ERKL[P.motiv], ok ? 'good' : 'bad');
        k++; ctx.later(() => (k < liste.length ? laden() : ctx.finish(...CA.quizResult(fehlerIn.size, liste.length, true))), ok ? 3000 : 4800);
      }));
    }
    ctx.buttons({});
    laden();
  };
})();

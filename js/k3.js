// ===== Kapitel 3: Mini-Partien gegen den Computer =====
// Braucht app.js (playGame) und k2.js (blackGains für den Gefahren-Tipp).
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES;
  const REASON = {
    army: { w: 'Du hast gewonnen!', b: 'Schwarz hat gewonnen.' },
    stuck: { w: 'Schwarz kann nicht mehr ziehen. Du hast gewonnen!', b: 'Du kannst nicht mehr ziehen. Schwarz gewinnt.' }
  };
  function endText(s, r) {
    if (r.result === 'draw') return 'Unentschieden: Die Partie hat zu lange gedauert.';
    if (s.lastPromo) return r.result === 'w' ? 'Dein Bauer hat die letzte Reihe erreicht. Gewonnen!' : 'Ein schwarzer Bauer hat seine letzte Reihe erreicht. Schwarz gewinnt.';
    if (r.reason === 'stuck') return REASON.stuck[r.result];
    const left = c => s.b.some(p => p && (c === 'w' ? p === p.toUpperCase() : p === p.toLowerCase()));
    if (r.result === 'w' && !left('b')) return 'Alle schwarzen Figuren geschlagen. Gewonnen!';
    if (r.result === 'b' && !left('w')) return 'Schwarz hat alle deine Figuren geschlagen.';
    return REASON.army[r.result] || '';
  }

  TYPES.minigame = async (ctx, st) => {
    const ch = CA.KAPITEL.find(c => c.stationen.includes(st));
    let games = 0, tips = 0, g = null, tipStage = 0;
    if (ch && ch.regeln) {
      const k = await ctx.overlay(`<h3>${st.titel}</h3><p>${st.intro}</p><p style="font-size:16px;color:var(--muted)">${ch.regeln}</p>`, ['Los geht es!']);
      if (k < 0 || !ctx.alive()) return;
    }
    let losses = 0;
    // Prüfung (seit 1.12.2026): Der Baron wird nicht von selbst schwächer. Nach zwei Niederlagen bietet Mira ein
    // Nachtraining an; erst nach jedem abgeschlossenen Training spielt er etwas leichter.
    const hilfe = st.boss ? ((CA.progress().nachtraining || {})[st.id] || 0) : 0;
    const NACH = ['k2-sicher', 'k2-tausch', 'k3-dame2'];
    const opts = {
        state: { variant: 'army', noEp: true, castle: '' }, level: 1, randomShare: Math.min(0.55, (st.zufall || 0) + 0.15 * hilfe), maxPly: st.maxZuege || 150,
        onEnd: async r => {
          games++;
          if (r.result !== 'w') {
            losses++;
            // nach drei Niederlagen wird der Computer Schritt für Schritt leichter
            if (!st.boss && losses >= 3) opts.randomShare = Math.min(0.95, (st.zufall || 0) + 0.15 * (losses - 2));
          }
          const text = endText(g.s, r);
          if (r.result === 'w') {
            ctx.say(text, 'good');
            const stars = Math.max(1, (games === 1 && !hilfe ? 3 : 2) - (tips > 3 ? 1 : 0));
            ctx.later(() => ctx.finish(stars, text), 900);
            return;
          }
          ctx.say(text, 'bad');
          if (!await ctx.wait(1200)) return;
          if (st.boss && losses >= 2) {
            const k = await ctx.overlay(`<h3>Noch mal?</h3><p>${text}</p><p>Mira: „Lass uns kurz üben, was dir gegen den Baron hilft: Was ist sicher, lohnt sich der Tausch, und wie stoppt man Bauern? Danach spielt der Baron nicht mehr ganz so stark.“</p>`, ['Mit Mira üben', 'Noch mal', 'Übersicht']);
            if (k === 0) CA.startTraining(NACH, 'Nachtraining', { ci: CA.KAPITEL.indexOf(ch), i: ch.stationen.indexOf(st) });
            else if (k === 1) { ctx.say('Neues Spiel. Du bist Weiß.'); g.restart(); tipStage = 0; } else if (k === 2) CA.showHome();
            return;
          }
          const k = await ctx.overlay(`<h3>Noch mal?</h3><p>${text}</p><p>Tipp: ${st.tipp}</p>${!st.boss && losses >= 3 ? '<p>Dein Gegner spielt jetzt etwas leichter.</p>' : ''}`, ['Noch mal', 'Übersicht']);
          if (k === 0) { ctx.say('Neues Spiel. Du bist Weiß.'); g.restart(); tipStage = 0; } else if (k === 1) CA.showHome();
        }
    };
    function start() {
      tipStage = 0;
      g = CA.playGame(ctx, st.fen, opts);
      ctx.say(st.intro + ' Du bist Weiß.');
    }
    ctx.buttons({
      tip: () => {
        if (!g || g.busy || g.s.turn !== 'w') return;
        tips++; tipStage++;
        if (tipStage % 2 === 1) {
          const danger = {};
          for (const m of CA.k2.blackGains(g.s.b)) danger[m.to] = 'threat';
          // schwarze Bauern, die im nächsten Zug unten ankommen (dann gewinnt Schwarz sofort)
          const promo = legalMoves({ ...g.s, turn: 'b', ep: -1 }).filter(m => m.promo).map(m => m.from);
          promo.forEach(q => danger[q] = 'threat');
          g.mark(danger);
          const n = Object.keys(danger).length - new Set(promo).size;
          let text = n ? `Rot umrandet: ${n === 1 ? 'Diese Figur kann' : 'Diese Figuren können'} gerade lohnend geschlagen werden.` : 'Gerade kann Schwarz keine Figur von dir lohnend schlagen.';
          if (promo.length) text += ' Achtung: Ein schwarzer Bauer kommt im nächsten Zug unten an!';
          ctx.say(text + (n || promo.length ? '' : ' Tipp noch mal für einen Zugvorschlag.'));
          return;
        }
        const m = bestMove(g.s, 2);
        if (m) { ctx.board.arrow(m.from, m.to, 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
      },
      restart: () => { if (g && !g.busy) { ctx.say('Neues Spiel. Du bist Weiß.'); g.restart(); tipStage = 0; } }
    });
    start();
  };
})();

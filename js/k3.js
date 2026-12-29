// ===== Kapitel 3: Mini-Partien gegen den Computer =====
// Braucht app.js (playGame) und k2.js (blackGains für den Gefahren-Tipp).
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES;
  const REASON = {
    army: { w: 'Du hast gewonnen!', b: 'Schwarz hat gewonnen.' },
    // Fehlerliste 18.12. (L2): Die Arena-Regel „wer nicht ziehen kann, verliert“ gilt im echten Schach nicht – das sagen wir gleich dazu.
    stuck: { w: 'Schwarz kann nicht mehr ziehen. In der Katzenarena hast du damit gewonnen! Aber merk dir: Im echten Schach heißt das Patt, und Patt ist unentschieden.',
      b: 'Du kannst nicht mehr ziehen. In der Katzenarena gewinnt damit Schwarz. Aber merk dir: Im echten Schach heißt das Patt, und Patt ist unentschieden.' }
  };
  function endText(s, r) {
    if (r.result === 'draw') return r.reason === 'stalemate' ? 'Unentschieden! Wer am Zug ist, kann nicht mehr ziehen, aber sein König wird nicht angegriffen. Wenn Könige mitspielen, ist das kein Sieg. Das heißt Patt. Mehr dazu lernst du später im Damenschloss und im Nebelwald.' : 'Unentschieden: Die Partie hat zu lange gedauert.';
    if (s.lastPromo && !s.weiter) return r.result === 'w' ? 'Dein Bauer hat die letzte Reihe erreicht. Gewonnen!' : 'Ein schwarzer Bauer hat seine letzte Reihe erreicht. Schwarz gewinnt.';
    if (r.reason === 'stuck') return REASON.stuck[r.result];
    // Fable 20.12. (D5): Mit Königen kann eine Partie durch Matt enden. Dann sagen wir es so, wie es Kinder ab dem Mattturm kennen.
    if (r.reason === 'mate') return r.result === 'w' ? 'Der schwarze König kann sich nicht mehr retten. Das heißt Matt. Du hast gewonnen!' : 'Dein König kann sich nicht mehr retten. Das heißt Matt. Schwarz hat gewonnen.';
    const left = c => s.b.some(p => p && p.toLowerCase() !== 'k' && (c === 'w' ? p === p.toUpperCase() : p === p.toLowerCase()));
    if (r.result === 'w' && !left('b')) return 'Alle schwarzen Figuren geschlagen. Gewonnen!';
    if (r.result === 'b' && !left('w')) return 'Schwarz hat alle deine Figuren geschlagen.';
    return REASON.army[r.result] || '';
  }

  // Seit 8.12.2026 (Katzenarena der Lehrkraft): st.runden = mehrere Stellungen nacheinander ([{ fen, zufall, intro }]),
  // st.weiter = ein Bauer auf der letzten Reihe wird zur Dame, gewonnen erst, wenn alle gegnerischen Figuren weg sind;
  // st.regeln ersetzt die Regeln des Kapitels für diese Station.
  TYPES.minigame = async (ctx, st) => {
    const ch = CA.KAPITEL.find(c => c.stationen.includes(st));
    const runden = st.runden || [{ fen: st.fen }];
    let games = 0, tips = 0, g = null, tipStage = 0, ri = 0, zug = 0; // zug: Halbzüge der laufenden Partie
    // Mitten in einer Partie wird vor „Neu“ und vor dem Verlassen nachgefragt (29.12.), sonst ist sie mit einem Tipp weg
    let fragt = false;
    const sicher = async (text, ja) => { if (zug < 4) return true; if (fragt) return false; fragt = true; const k = await ctx.overlay(`<h3>${text}</h3><p>Deine Partie ist dann weg.</p>`, ['Weiterspielen', ja]); fragt = false; return k === 1 && ctx.alive(); };
    ctx.vorHeim(() => sicher('Willst du aufhören?', 'Aufhören'));
    const regeln = st.regeln || (ch && ch.regeln);
    if (regeln) {
      // Ganze Regeln nur beim ersten Mal (je Kapitel, bei eigenen Regeln je Station), danach kurz mit „Alle Regeln“
      const I = CA.intern, key = 'regeln-' + (st.regeln ? st.id : ch.id), kopf = `<h3>${st.titel}</h3><p>${st.intro}</p>`;
      const ganz = regeln.startsWith('<') ? regeln : `<p style="font-size:16px;color:var(--muted)">${regeln}</p>`;
      let k;
      if (I.seen(key)) {
        k = await ctx.overlay(kopf + (st.regeln ? '' : `<p style="font-size:16px;color:var(--muted)">${ch.regelnKurz || ''}</p>`), ['Los geht es!', 'Alle Regeln']);
        if (k === 1) k = await ctx.overlay(kopf + ganz, ['Los geht es!']);
      } else { k = await ctx.overlay(kopf + ganz, ['Los geht es!']); if (k >= 0) I.markSeen(key); }
      if (k < 0 || !ctx.alive()) return;
    }
    const anpfiff = () => { if (ch && ch.id === 'k3' && !ctx.nurDemo) window.ARENA?.anpfiff?.(); }; // Ringglocke bei jeder neuen Partie
    let losses = 0, lob7 = false, tippKoenig = false;
    // Prüfung (seit 1.12.2026): Der Baron wird nicht von selbst schwächer. Nach zwei Niederlagen bietet Mira ein
    // Nachtraining an; erst nach jedem abgeschlossenen Training spielt er etwas leichter.
    const hilfe = st.boss ? ((CA.progress().nachtraining || {})[st.id] || 0) : 0;
    const NACH = ['k2-koenig', 'k3-koenige']; // seit 8.12.: Prüfung mit Königen und Bauern
    const opts = {
        state: { variant: 'army', noEp: true, castle: '', weiter: !!st.weiter }, level: st.stufe || 1,
        // Lehrkraft 12.12.: Das Kind wählt die Umwandlung selbst; Schwarz wird nur zum Springer; Lob und Tipps während der Partie
        umwandlungWahl: true, schwarzSpringer: true,
        onMove: (s, ply, m) => {
          zug = ply;
          if (m) { // Klänge: Klatschen nur für Besonderes (neue Dame, Turm oder Dame geschlagen), sonst nervt es
            ctx.arena?.(m.cap ? 'schlagen' : 'setzen');
            if (ply % 2 && (m.promo || /[rq]/.test(m.cap))) ctx.arena?.('jubel');
          }
          if (ply <= 1) { lob7 = false; tippKoenig = false; }
          if (m && s.b[m.to] === 'R' && (m.to >> 3) === 6 && st.lob7 && !lob7) { lob7 = true; return 'Dein Turm steht auf der siebten Reihe. Ist er dort sicher?'; }
          if (st.koenigTipp && !tippKoenig && ply >= 8 && ply % 2 === 0 && (s.b.indexOf('K') >> 3) === 0) { tippKoenig = true; return 'Tipp von Mira: Bring doch deinen König in die Mitte. Er kann deine Bauern unterstützen.'; }
          return null;
        }, randomShare: Math.min(0.8, (runden[0].zufall ?? st.zufall ?? 0) + 0.15 * hilfe), maxPly: st.maxZuege || 150,
        onEnd: async r => {
          games++; zug = 0;
          if (r.result === 'b') ctx.later(() => ctx.arena?.('niederlage'), 350);
          if (r.result !== 'w') {
            losses++;
            // 29.12.: Auch in der Prüfung wird der Gegner nach jeder Niederlage etwas leichter, damit niemand hier stecken bleibt (Simulation: 40 % → 60 % → 75 % Siege)
            if (st.boss && r.result === 'b') opts.randomShare = Math.min(0.8, (st.zufall ?? 0) + 0.15 * (hilfe + losses));
            // nach drei Niederlagen wird der Computer Schritt für Schritt leichter
            if (!st.boss && losses >= 3) opts.randomShare = Math.min(0.95, (runden[ri].zufall ?? st.zufall ?? 0) + 0.15 * (losses - 2));
          }
          const text = endText(g.s, r);
          if (r.result === 'w') {
            ctx.say(text, 'good');
            if (ri + 1 < runden.length) {
              // nächste Runde: neue Stellung, Computer wieder in der Stärke dieser Runde
              ri++; losses = 0; ctx.arena?.('jubel');
              if (!await ctx.wait(1600)) return;
              const k = await ctx.overlay(`<h3>Runde ${ri} geschafft!</h3><p>${text}</p><p>${runden[ri].intro || 'Jetzt kommt die nächste Stellung.'}</p>`, ['Weiter']);
              if (k < 0 || !ctx.alive()) return;
              opts.randomShare = runden[ri].zufall ?? st.zufall ?? 0;
              start();
              return;
            }
            const stars = Math.max(1, (games === runden.length && !hilfe ? 3 : games <= runden.length + 2 ? 2 : 1) - (tips > 3 ? 1 : 0));
            ctx.later(() => ctx.finish(stars, text), 900);
            return;
          }
          if (st.remisGilt && r.result === 'draw') { // Prüfung: Unentschieden ist geschafft, für mehr Sterne muss ein Sieg her
            ctx.say(text, 'good'); ctx.later(() => ctx.finish(1, text + ' Das reicht: Geschafft! Mit einem Sieg bekommst du mehr Sterne.'), 900); return;
          }
          ctx.say(text, 'bad');
          if (!await ctx.wait(1200)) return;
          if (st.boss && losses >= 2) {
            const k = await ctx.overlay(`<h3>Noch mal?</h3><p>${text}</p><p>Mira: „Lass uns kurz üben, was dir gegen Tatze hilft: Wie dein König sicher schlägt und wie König und Bauern zusammen kämpfen. Danach spielt Tatze nicht mehr ganz so stark.“</p>`, ['Mit Mira üben', 'Noch mal', 'Übersicht']);
            if (k === 0) CA.startTraining(NACH, 'Nachtraining', { ci: CA.KAPITEL.indexOf(ch), i: ch.stationen.indexOf(st) });
            else if (k === 1) { ctx.say('Neues Spiel. Du bist Weiß.'); g.restart(); anpfiff(); tipStage = 0; } else if (k === 2) CA.showHome();
            return;
          }
          const k = await ctx.overlay(`<h3>Noch mal?</h3><p>${text}</p><p>Tipp: ${st.tipp}</p>${(st.boss || losses >= 3) ? '<p>Dein Gegner spielt jetzt etwas leichter.</p>' : ''}`, ['Noch mal', 'Übersicht']);
          if (k === 0) { ctx.say('Neues Spiel. Du bist Weiß.'); g.restart(); anpfiff(); tipStage = 0; } else if (k === 1) CA.showHome();
        }
    };
    function start() {
      tipStage = 0; zug = 0;
      g = CA.playGame(ctx, runden[ri].fen, opts);
      if (runden.length > 1) ctx.counter(`Runde ${ri + 1}/${runden.length}`); else anpfiff();
      ctx.say(st.boss ? 'Du hast Weiß. Was ist dein erster Zug?' : (ri === 0 ? st.intro : runden[ri].intro || '') + ' Du bist Weiß.');
    }
    ctx.buttons({
      tip: () => {
        if (!g || g.busy || g.s.turn !== 'w') return;
        tips++; tipStage++;
        if (tipStage % 2 === 1) {
          const danger = {};
          for (const m of CA.k2.blackGains(g.s.b)) danger[m.to] = 'threat';
          // schwarze Bauern, die im nächsten Zug unten ankommen (dann gewinnt Schwarz sofort bzw. bekommt eine Dame)
          const promo = legalMoves({ ...g.s, turn: 'b', ep: -1 }).filter(m => m.promo).map(m => m.from);
          promo.forEach(q => danger[q] = 'threat');
          g.mark(danger);
          const n = Object.keys(danger).length - new Set(promo).size;
          let text = n ? `Rot umrandet: ${n === 1 ? 'Diese Figur kann' : 'Diese Figuren können'} gerade lohnend geschlagen werden.` : 'Gerade kann Schwarz keine Figur von dir lohnend schlagen.';
          if (promo.length) text += st.weiter ? ' Achtung: Ein schwarzer Bauer wird im nächsten Zug zur Dame!' : ' Achtung: Ein schwarzer Bauer kommt im nächsten Zug unten an!';
          ctx.say(text + (n || promo.length ? '' : ' Tipp noch mal für einen Zugvorschlag.'));
          return;
        }
        const m = bestMove(g.s, 2);
        if (m) { ctx.board.arrow(m.from, m.to, 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
      },
      restart: async () => { if (!g || g.busy || !await sicher('Von vorn anfangen?', 'Von vorn') || g.busy) return; zug = 0; ctx.say('Neues Spiel. Du bist Weiß.'); g.restart(); anpfiff(); tipStage = 0; }
    });
    start();
  };
})();

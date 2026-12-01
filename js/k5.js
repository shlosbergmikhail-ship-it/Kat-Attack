// ===== Kapitel 5: Matt in 1 – Stationsarten =====
// mattquiz (Matt oder nur Schach?), mate (Matt in 1: erzeugt, Schachpfad, Bonus, Prüfung).
// Braucht k4.js (series, position) und k5-daten.js.
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { pick, shuffle, S } = CA;
  const { series, position, retry } = CA.k4;
  const uci = m => sqName(m.from) + sqName(m.to) + (m.promo || '');
  const isMate = s => inCheck(s) && !legalMoves(s).length;

  // ---------- Matt oder nur Schach? ----------
  TYPES.mattquiz = (ctx, st) => {
    const pos = position(ctx), b = ctx.board;
    let k = 0, errors = 0;
    ctx.select(() => false);
    function gen(mate) {
      for (let t = 0; t < 200; t++) {
        const [pc, bl, kg] = pick([['Q', 2, true], ['R', 2, true], ['RR', 0, true], ['N', 3, true], ['QN', 2, true]]);
        const P = matePuzzleGenerate(pc, bl, 1, Math.random, kg); if (!P) continue;
        const s = parseFEN(P.fen);
        const ms = legalMoves(s).filter(m => { const n = makeMove(s, m); return inCheck(n) && (mate ? !legalMoves(n).length : legalMoves(n).length > 0); });
        if (!ms.length) continue;
        const n = makeMove(s, pick(ms)); n.prev = null;
        return toFEN(n);
      }
    }
    const answers = shuffle(Array.from({ length: st.runden }, (_, i) => i % 2 === 0));
    function show() {
      // Absicherung: Findet der Generator nichts, nochmal versuchen; als Notnagel feste Stellungen
      const fen = gen(answers[k]) || gen(answers[k]) || (answers[k] ? 'R5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1' : 'R5k1/6pp/8/8/8/8/5PPP/6K1 b - - 0 1');
      pos.load(fen); b.clearArrows(); pos.draw();
      ctx.counter(`${k + 1}/${st.runden}`);
      ctx.say(k === 0 ? st.intro : 'Ist der schwarze König matt?');
      const e = ctx.tray('<button class="btn" data-v="1" style="width:auto;height:auto;min-width:110px">Matt</button><button class="btn" data-v="0" style="width:auto;height:auto;min-width:110px">Nur Schach</button>');
      e.querySelectorAll('[data-v]').forEach(x => x.addEventListener('click', () => answer(x.dataset.v === '1')));
    }
    function answer(v) {
      const s = pos.s, mate = isMate(s);
      ctx.tray(null);
      const kq = s.b.indexOf('k');
      for (const c of checkers(s)) b.arrow(c, kq, 'bad', 2600);
      if (!mate) { const esc = legalMoves(s)[0]; b.arrow(esc.from, esc.to, 'good', 2600); }
      const why = mate ? 'Matt: Der König kann nicht weg, nichts kann dazwischen und niemand schlägt den Angreifer.' : 'Nur Schach: Der grüne Pfeil zeigt, wie Schwarz sich rettet.';
      if (v === mate) ctx.say('Richtig! ' + why, 'good'); else { errors++; ctx.say('Nicht ganz. ' + why, 'bad'); }
      k++;
      ctx.later(() => { if (k < st.runden) show(); else ctx.finish(...CA.quizResult(errors, st.runden)); }, v === mate ? 2200 : 3400);
    }
    ctx.buttons({});
    show();
  };

  // ---------- Wo kann der König hin? Alle Fluchtfelder antippen ----------
  TYPES.flight = (ctx, st) => {
    const pos = position(ctx), b = ctx.board;
    let k = 0, errors = 0, need, found, busy = false;
    ctx.select(() => false);
    function gen() {
      for (let t = 0; t < 500; t++) {
        const [pc, bl] = pick([['Q', 2], ['R', 2], ['RR', 0], ['N', 3], ['RB', 2]]);
        const P = matePuzzleGenerate(pc, bl, 1, Math.random, true); if (!P) continue;
        const s = parseFEN(P.fen), sb = { ...s, turn: 'b', ep: -1 }, kq = s.b.indexOf('k');
        const fl = [...new Set(legalMoves(sb).filter(m => m.from === kq).map(m => m.to))];
        if (fl.length >= 1 && fl.length <= 4) return { fen: P.fen, kq, fl };
      }
    }
    function load() {
      const P = gen() || gen() || { fen: '6k1/5p1p/8/8/8/8/8/R5K1 w - - 0 1', kq: sqIdx('g8'), fl: [sqIdx('f8'), sqIdx('g7'), sqIdx('h8')] }; pos.load(P.fen); need = new Set(P.fl); found = new Set(); busy = false; b.clearArrows();
      pos.draw({ [P.kq]: 'threat' });
      ctx.counter(`${k + 1}/${st.runden}`);
      ctx.say((k === 0 ? st.intro + ' ' : '') + `Der schwarze König hat ${need.size} ${need.size === 1 ? 'Fluchtfeld' : 'Fluchtfelder'}. Tipp sie an!`);
      P0 = P;
    }
    let P0;
    function marks() { const m = { [P0.kq]: 'threat' }; found.forEach(q => m[q] = 'good'); return m; }
    b.on('tap', q => {
      if (busy || found.has(q)) return;
      if (need.has(q)) {
        found.add(q); pos.draw(marks());
        if (found.size === need.size) { busy = true; k++; ctx.say('Richtig, alle Fluchtfelder gefunden!', 'good'); ctx.later(() => { if (k < st.runden) load(); else ctx.finish(...CA.quizResult(errors, st.runden)); }, 1400); }
        else ctx.say(`Gut! Noch ${need.size - found.size}.`, 'good');
        return;
      }
      errors++;
      const s = pos.s, dr = Math.abs((q >> 3) - (P0.kq >> 3)), df = Math.abs((q & 7) - (P0.kq & 7));
      let why = 'Dort kann der König nicht hin.';
      if (q === P0.kq) why = 'Das ist der König selbst. Tipp auf die Felder um ihn herum.';
      else if (dr > 1 || df > 1) why = 'Der König geht nur ein Feld weit.';
      else if (s.b[q] && s.b[q] === s.b[q].toLowerCase()) why = 'Da steht eine eigene schwarze Figur.';
      else { const n = s.b.slice(); n[P0.kq] = ''; n[q] = 'k'; const att = pseudoMoves({ ...s, b: n, turn: 'w', ep: -1 }).find(m => m.to === q); if (att) { b.arrow(att.from, q, 'bad', 2000); why = 'Dieses Feld wird angegriffen (roter Pfeil). Da wäre der König im Schach.'; } }
      b.flash(q, 'bad', 700); ctx.say(why, 'bad');
    });
    ctx.buttons({});
    load();
  };

  // ---------- Matt in 1 ----------
  // motiv: ein Mattbild (erzeugt) · mix + nennen: gemischte Mattbilder, danach benennen
  // pfad + von/bis: Teil einer Schachpfad-Serie (auswahl: n zufällige daraus, für das Training)
  // zufall: n Aufgaben aus dem Bonus-Vorrat · boss: Prüfung mit je zwei leichten, mittleren und schweren Aufgaben
  const MB = window.Mattbilder;
  const figuren = fen => fen.split(' ')[0].replace(/[^a-zA-Z]/g, '').length;
  function motivAufgabe(m) {
    const P = MB.generate(m) || MB.generate(m, Math.random, 2000);
    if (P) return P;
    const Q = retry(() => matePuzzleGenerate('Q', 2, 1, Math.random, true), () => null); // Notnagel, praktisch nie gebraucht
    return { fen: Q.fen, loesung: Q.mates[0], matts: Q.mates, motiv: 'andere' };
  }
  // Prüfung: Vorrat nach Figurenzahl in drei Drittel teilen, aus jedem zwei ziehen
  function pruefungsAufgaben(pool, n) {
    const sorted = pool.slice().sort((a, b) => figuren(a.fen) - figuren(b.fen));
    const third = Math.ceil(sorted.length / 3), out = [];
    for (let t = 0; t < 3; t++) out.push(...shuffle(sorted.slice(t * third, (t + 1) * third)).slice(0, Math.round(n / 3)));
    return out; // von leicht nach schwer
  }
  TYPES.mate = (ctx, st) => {
    const D = window.K5DATEN;
    let list;
    if (st.motiv) list = Array.from({ length: st.anzahl }, () => () => motivAufgabe(st.motiv));
    else if (st.mix) { const order = shuffle(Array.from({ length: st.anzahl }, (_, i) => st.mix[i % st.mix.length])); list = order.map(m => () => motivAufgabe(m)); }
    else if (st.pfad != null) {
      let part = D.pfad[st.pfad].aufgaben.slice(st.von || 0, st.bis || undefined);
      if (st.auswahl) part = shuffle(part).slice(0, st.auswahl);
      list = part.map(a => () => a);
    }
    else if (st.boss) list = pruefungsAufgaben(D.bonus, 6).map(a => () => a);
    else list = shuffle(D.bonus).slice(0, st.zufall).map(a => () => a);
    const nameOf = m => MB.MOTIVE[m].name;
    series(ctx, st, {
      count: list.length, boss: !!st.boss, bossText: 'Kapitel 5 geschafft!',
      make: k => list[k](),
      task: () => 'Setz den schwarzen König matt!',
      judge: (P, m, before, after) => {
        if (isMate(after)) {
          const motiv = MB.classify(before, m);
          if (st.nennen) {
            const andere = shuffle(st.mix.filter(x => x !== motiv)).slice(0, 2);
            const optionen = shuffle([motiv, ...andere]).map(x => ({ label: MB.MOTIVE[x].name, richtig: x === motiv }));
            return { ok: true, blitzKing: true, text: 'Matt!', frage: { text: 'Welches Mattbild war das?', optionen, erklaerung: `Das war ein ${nameOf(motiv)}. ${MB.MOTIVE[motiv].erklaerung}` } };
          }
          const bild = motiv && !['andere', 'leicht'].includes(motiv) && !st.motiv ? ` Das war ein ${nameOf(motiv)}.` : '';
          return { ok: true, blitzKing: true, text: 'Matt!' + bild };
        }
        if (inCheck(after)) {
          const esc = legalMoves(after)[0];
          const how = esc.piece === 'k' ? 'Der König kann noch weg.' : esc.cap && checkers(after).includes(esc.to) ? 'Schwarz kann deine Figur schlagen.' : 'Schwarz kann etwas dazwischenstellen.';
          return { ok: false, heart: true, blitzKing: true, text: `Schach, aber kein Matt. ${how}`, arrow: [esc.from, esc.to] };
        }
        return { ok: false, heart: true, text: 'Das ist kein Schach. Für ein Matt musst du den König angreifen.' };
      },
      solution: P => P.loesung,
      lensRescue: 'b',
      tip1: (P, s) => { const L = CA.k4.kingLens(s, 'b'); return { lens: 'b', text: CA.k4.lensText(L ? L.n : 0) }; },
      // Nachtraining nach der Prüfung: Fluchtfelder, Matt erkennen und das Mattbild der verpassten Aufgabe
      art: P => { const m = MB.classify(P.fen, P.loesung); return { grundreihe: 'k5-grundreihe', treppe: 'k5-treppe', kuss: 'k5-kuss', erstickt: 'k5-erstickt', leicht: 'k5-leicht' }[m] || 'k5-flucht'; },
      nachtraining: { 'k5-grundreihe': ['k5-grundreihe'], 'k5-treppe': ['k5-treppe'], 'k5-kuss': ['k5-kuss'], 'k5-erstickt': ['k5-erstickt'], 'k5-leicht': ['k5-leicht'], 'k5-flucht': ['k5-flucht', 'k5-erkennen'] }
    });
  };
})();

// ===== Kapitel 5: Matt in 1 – Stationsarten =====
// mattquiz (Matt oder nur Schach?), mate (Matt in 1: erzeugt, Schachpfad, Bonus, Prüfung).
// Braucht k4.js (series, position) und k5-daten.js.
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { pick, shuffle, S } = CA;
  const { series, position, retry } = CA.k4;
  const uci = m => sqName(m.from) + sqName(m.to) + (m.promo || '');
  const isMate = s => inCheck(s) && !legalMoves(s).length;
  const MB = window.Mattbilder;
  const brett = fen => fen.split(' ')[0];
  // Knopf „Weiter“/„Jetzt du!“ für Vorführungen; liefert false, wenn die Station inzwischen verlassen wurde
  const knopf = (ctx, text) => new Promise(res => {
    const e = ctx.tray(`<button class="btn primary" style="width:auto;height:auto;min-width:110px">${text}</button>`);
    e.querySelector('button').addEventListener('click', () => { ctx.tray(null); res(ctx.alive()); });
  });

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
    const fehlerIn = new Set();
    ctx.select(() => false);
    // Didaktik-Pilot (Dez. 2026): natürliche Stellungen in drei Stufen aus js/mattbilder.js (Mattbilder.flucht).
    // Stufe 1: ein Turm oder die Dame gibt aus der Ferne Schach · Stufe 2: eine zweite Figur nimmt Felder weg ·
    // Stufe 3: eigene Bauern stehen im Weg. Fluchtfelder sind immer leere Felder; Schlagen und Dazwischenziehen
    // kommen hier nicht vor (ein Lernzweck je Aufgabe, siehe docs/pruefungen/fable-2026-12-04-didaktik-pilot.md).
    const FEST = { fen: '4k3/8/8/8/8/8/6K1/4R3 b - - 0 1', kq: sqIdx('e8'), fl: ['d8', 'f8', 'd7', 'f7'].map(sqIdx) };
    const stufe = i => Math.min(3, 1 + Math.floor(3 * i / st.runden));
    const gen = i => MB.flucht(stufe(i)) || MB.flucht(1) || FEST;
    function load() {
      const P = gen(k); pos.load(P.fen); need = new Set(P.fl); found = new Set(); busy = false; b.clearArrows(); b.set({ lens: null });
      pos.draw({ [P.kq]: 'threat' });
      ctx.counter(`${k + 1}/${st.runden}`);
      ctx.say(`Schach! Wohin kann der schwarze König fliehen? Tippe ${need.size === 1 ? 'sein einziges Fluchtfeld' : `alle ${need.size} Fluchtfelder`} an.`);
      P0 = P;
    }
    // Vorführung vor der ersten Aufgabe: ein einfaches Turmschach, die Lupe zeigt Fluchtfelder und verbotene Felder
    async function vorfuehrung() {
      busy = true; P0 = FEST; pos.load(FEST.fen); pos.draw({ [FEST.kq]: 'threat' }); ctx.counter('Schau zu');
      ctx.say('Schau zu: Der weiße Turm gibt Schach. Er greift die ganze Linie an, auf der der König steht.');
      b.arrow(sqIdx('e1'), sqIdx('e8'), 'bad', 2600);
      if (!await ctx.wait(2800)) return false;
      b.set({ lens: CA.k4.kingLens(pos.s, 'b') });
      ctx.say('Der König muss weg! Die Lupe zeigt seine Nachbarfelder: Grün ✓ sind Fluchtfelder. Auf ✗ darf er nicht, dort steht er wieder im Schach.');
      const ok = await knopf(ctx, 'Jetzt du!'); b.set({ lens: null }); return ok;
    }
    let P0;
    function marks() { const m = { [P0.kq]: 'threat' }; found.forEach(q => m[q] = 'good'); return m; }
    b.on('tap', q => {
      if (busy || found.has(q)) return;
      if (need.has(q)) {
        found.add(q); pos.draw(marks());
        if (found.size === need.size) { busy = true; k++; ctx.say('Richtig, alle Fluchtfelder gefunden!', 'good'); ctx.later(() => { if (k < st.runden) load(); else ctx.finish(...CA.quizResult(fehlerIn.size, st.runden, true)); }, 1400); }
        else ctx.say(`Gut! Noch ${need.size - found.size}.`, 'good');
        return;
      }
      if (q !== P0.kq) { errors++; fehlerIn.add(k); } // ein Tippe auf den König selbst ist kein Fehler
      const s = pos.s, dr = Math.abs((q >> 3) - (P0.kq >> 3)), df = Math.abs((q & 7) - (P0.kq & 7));
      let why = 'Dort kann der König nicht hin.';
      if (q === P0.kq) why = 'Das ist der König selbst. Tippe auf die Felder um ihn herum.';
      else if (dr > 1 || df > 1) why = 'Der König geht nur ein Feld weit.';
      else if (s.b[q] && s.b[q] === s.b[q].toLowerCase()) why = 'Da steht eine eigene schwarze Figur.';
      else { const n = s.b.slice(); n[P0.kq] = ''; n[q] = 'k'; const att = pseudoMoves({ ...s, b: n, turn: 'w', ep: -1 }).find(m => m.to === q); if (att) { b.arrow(att.from, q, 'bad', 2000); why = 'Dieses Feld wird angegriffen (roter Pfeil). Da wäre der König im Schach.'; } }
      b.flash(q, 'bad', 700); ctx.say(why, 'bad');
    });
    ctx.buttons({});
    if (st.demo) vorfuehrung().then(ok => { if (ok) load(); }); else load();
  };

  // ---------- Patt: Matt, Patt oder keins von beiden? ----------
  TYPES.pattquiz = (ctx, st) => {
    const pos = position(ctx), E = window.Einkasten;
    let k = 0, errors = 0, P;
    const ARTEN = st.arten || ['matt', 'patt', 'keins'];
    // Didaktik-Pilot: Mit st.einstieg ist die Reihenfolge am Anfang fest (Patt kommt nie als erste Frage), danach gemischt.
    const gemischt = n => shuffle(Array.from({ length: Math.max(0, n) }, (_, i) => ARTEN[i % ARTEN.length]));
    const arten = st.einstieg ? [...st.einstieg, ...gemischt(st.runden - st.einstieg.length)].slice(0, st.runden) : gemischt(st.runden);
    // Vorführung: Matt, nur Schach und Patt je an einer natürlichen Stellung, mit der Königs-Lupe erklärt
    const SCHAU_ALLE = [
      ['3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', 'Das ist MATT: Der König steht im Schach und hat keinen Ausweg. Er kann nicht weg, niemand kann den Turm schlagen, nichts kann dazwischen. Weiß hat gewonnen!'],
      ['3R2k1/5pp1/7p/8/8/8/5PPP/6K1 b - - 0 1', 'Das ist NUR SCHACH: Der König steht im Schach, aber er hat ein Fluchtfeld (grün ✓). Die Partie geht weiter.'],
      ['7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', 'Das ist PATT: Der König steht NICHT im Schach. Aber er hat kein freies Feld, und Schwarz hat keine andere Figur, die ziehen kann. Dann endet die Partie unentschieden. Ärgerlich für Weiß!']
    ];
    // Lehrkraft 12.12.: Die Vorführung zeigt nur, was neu ist (st.schau), z. B. erst Matt und Schach, später nur das Patt
    const SCHAU = SCHAU_ALLE.filter((x, i) => (st.schau || ARTEN).includes(['matt', 'schach', 'patt'][i]));
    async function vorfuehrung() {
      for (let i = 0; i < SCHAU.length; i++) {
        pos.load(SCHAU[i][0]); pos.draw(); ctx.board.set({ lens: CA.k4.kingLens(pos.s, 'b') });
        ctx.counter(`Schau zu ${i + 1}/${SCHAU.length}`); ctx.say(SCHAU[i][1]);
        if (!await knopf(ctx, i < SCHAU.length - 1 ? 'Weiter' : 'Jetzt du!')) return false;
      }
      ctx.board.set({ lens: null }); return true;
    }
    const ERKL = { matt: 'Matt: Der König steht im Schach und kann nicht entkommen.', patt: 'Patt: Der König steht NICHT im Schach, aber Schwarz kann keinen Zug machen. Das ist unentschieden!', schach: 'Nur Schach: Der König steht im Schach, kann sich aber noch retten.', keins: 'Nichts davon: Der König steht nicht im Schach, und Schwarz kann ganz normal weiterziehen.' };
    const LABEL = { matt: 'Matt', patt: 'Patt', schach: 'Nur Schach', keins: 'Nichts davon' };
    ctx.select(() => false);
    // Lehrkraft 14.12.: zuerst eindeutige, feste Beispiele (st.fest: [fen, art, Erklärung]), dann gemischt
    const FEST = st.fest || [];
    FEST.forEach((f, i) => { if (i < arten.length) arten[i] = f[1]; });
    function show() {
      P = k < FEST.length ? { fen: FEST[k][0], art: FEST[k][1], erkl: FEST[k][2] } : E.pattQuiz(arten[k]) || E.pattQuiz(arten[k]) || { fen: arten[k] === 'patt' ? 'k7/2Q5/1K6/8/8/8/8/8 b - - 0 1' : 'k7/1Q6/1K6/8/8/8/8/8 b - - 0 1', art: arten[k] === 'patt' ? 'patt' : 'matt' };
      pos.load(P.fen); ctx.board.set({ lens: null }); pos.draw();
      ctx.counter(`${k + 1}/${st.runden}`);
      // Miras Matt-Check (Lehrkraft 12.12.): die ersten Runden steht die Denkstrategie dabei, dann verschwindet sie
      const check = st.mattCheck && k < st.mattCheck ? ' Miras Matt-Check: 🏃 fliehen? ⚔️ schlagen? 🛡️ dazwischenstellen? Hilft nichts davon, ist es Matt.' + (st.koenigeErinnern && k === 2 ? ' Und denk dran: Die Könige stehen nie nebeneinander.' : '') : '';
      ctx.say((k === 0 && !st.demo ? st.intro : `Schwarz ist am Zug. ${ARTEN.map((a, i) => (i ? LABEL[a][0].toLowerCase() + LABEL[a].slice(1) : LABEL[a])).join(', ').replace(/, ([^,]*)$/, ' oder $1')}?`) + check);
      const e = ctx.tray(ARTEN.map(a => `<button class="btn" data-a="${a}" style="width:auto;height:auto;min-width:96px">${LABEL[a]}</button>`).join(''));
      e.querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => answer(x.dataset.a)));
    }
    function answer(a) {
      ctx.tray(null);
      const ok = a === P.art; if (!ok) errors++;
      if (st.demo) ctx.board.set({ lens: CA.k4.kingLens(pos.s, 'b') }); // die Lupe zeigt, warum
      ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + (P.erkl || ERKL[P.art]), ok ? 'good' : 'bad');
      const w = ctx.tray('<button class="btn primary" style="width:auto;height:auto;min-width:110px">Weiter</button>');
      w.querySelector('button').addEventListener('click', () => {
        ctx.tray(null); k++; ctx.board.set({ lens: null });
        const weiter = () => { if (k < st.runden) show(); else ctx.finish(...CA.quizResult(errors, st.runden)); }, faellt = P.art === 'matt' && CA.koenigFaellt ? CA.koenigFaellt() : 0;
        if (faellt) ctx.later(weiter, faellt); else weiter();
      });
    }
    ctx.buttons({});
    if (st.demo) vorfuehrung().then(ok => { if (ok) show(); }); else show();
  };

  // ---------- Vorsicht, Patt! Matt in 1, aber ein verlockender Zug setzt patt ----------
  TYPES.pattfalle = (ctx, st) => {
    const E = window.Einkasten;
    series(ctx, st, {
      count: st.anzahl,
      make: () => { const F = E.pattFalle(); return F ? { fen: F.fen, loesung: uci(F.matts[0]) } : { fen: 'k7/8/K7/8/8/8/8/7R w - - 0 1', loesung: 'h1h8' }; },
      task: () => 'Setz matt, aber pass auf: nicht patt!',
      judge: (P, m, before, after) => {
        if (isMate(after)) return { ok: true, text: 'Matt! Gut aufgepasst.' };
        if (!legalMoves(after).length) return { ok: false, heart: true, text: 'Patt! Der König steht nicht im Schach und kann nicht ziehen. Das ist nur unentschieden.' };
        if (inCheck(after)) return { ok: false, heart: true, text: 'Schach, aber kein Matt. Der König kann noch weg.' };
        return { ok: false, heart: true, text: 'Das ist kein Matt.' };
      },
      solution: P => P.loesung,
      tip1: (P, s) => { const L = CA.k4.kingLens(s, 'b'); return { lens: 'b', text: CA.k4.lensText(L ? L.n : 0) }; },
      lensRescue: 'b'
    });
  };

  // ---------- Einkasten: Matt mit König und Dame / König und Turm ----------
  // Der goldene Kasten zeigt, wohin der schwarze König noch kann. Jeder gute Zug macht ihn kleiner.
  TYPES.boxmate = (ctx, st) => {
    const pos = position(ctx), b = ctx.board, E = window.Einkasten;
    const NAME = st.figur === 'Q' ? 'Dame' : 'Turm', DIE = st.figur === 'Q' ? 'die Dame' : 'den Turm';
    const ZIEL = st.figur === 'Q' ? 12 : 20, GRENZE = 50;
    let k = 0, fen, moves = 0, busy = false, tips = 0, fails = 0, sel = -1, box = 0, extra = 0;
    const zeigen = () => st.kasten !== false;
    function marks() { const m = {}; if (zeigen()) for (const q of E.kasten(pos.s.b)) if (pos.s.b[q] !== 'k') m[q] = 'zone'; return m; }
    function draw() { pos.draw(marks(), sel); }
    function start(text) { pos.load(fen); moves = 0; busy = false; sel = -1; box = E.kasten(pos.s.b).size; draw(); ctx.say(text); }
    function load() {
      fen = E.generate(st.figur, Math.random, st.minKasten || 16);
      ctx.counter(`${k + 1}/${st.runden}`);
      start(k === 0 ? st.intro : `Neue Stellung. Mach den Kasten kleiner und setz matt.`);
    }
    ctx.select(q => !busy && pos.s.turn === 'w' && pos.s.b[q] && pos.s.b[q] === pos.s.b[q].toUpperCase(),
      (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => { sel = q; });
    async function fail(text) {
      busy = true; fails++; ctx.say(text, 'bad');
      if (!await ctx.wait(2600)) return;
      start('Noch einmal von vorn, gleiche Stellung.');
    }
    b.on('move', (from, to) => {
      if (busy || pos.s.turn !== 'w') return;
      const m = legalMoves(pos.s).find(x => x.from === from && x.to === to && (!x.promo || x.promo === 'q'));
      if (!m) { ctx.shake(); ctx.say(pos.s.b[from] === 'K' && pseudoMoves(pos.s).some(x => x.from === from && x.to === to) ? 'Die Könige treffen sich nie!' : CA.k4.whyIllegal(pos.s, from, to), 'bad'); sel = -1; draw(); return; }
      pos.apply(m); moves++; sel = -1; b.clearArrows();
      const after = legalMoves(pos.s);
      if (!after.length) {
        if (inCheck(pos.s)) {
          busy = true; draw(); k++; extra += Math.max(0, moves - ZIEL);
          ctx.say(`Matt in ${moves} Zügen!`, 'good');
          if (k < st.runden) ctx.later(load, 1600);
          else {
            const stars = Math.max(1, (extra === 0 ? 3 : extra <= 10 ? 2 : 1) - (fails ? 1 : 0) - (tips > 4 ? 1 : 0));
            ctx.later(() => ctx.finish(stars, extra === 0 ? `Schnell und sicher eingekastet!` : `Geschafft! Profis schaffen es mit ${NAME} in etwa ${ZIEL} Zügen.`), 1000);
          }
          return;
        }
        draw(); fail('Patt! Der König kann nicht ziehen, steht aber nicht im Schach. Das ist unentschieden. Lass ihm immer ein Feld, bis du matt setzen kannst.');
        return;
      }
      if (moves >= GRENZE) { draw(); fail(`Schon ${GRENZE} Züge ohne Matt: Dann ist die Partie unentschieden (50-Züge-Regel).`); return; }
      busy = true; draw();
      ctx.later(() => {
        const bm = E.blackMove(pos.s);
        b.arrow(bm.from, bm.to, 'bad', 700);
        const geschlagen = pos.s.b[bm.to] === st.figur;
        pos.apply(bm); busy = false;
        if (geschlagen) { draw(); fail(`Oh nein, der König hat ${DIE} geschlagen! Pass auf, dass ${DIE} immer beschützt ist oder weit genug weg steht.`); return; }
        const nb = E.kasten(pos.s.b).size;
        const msg = !zeigen() ? 'Du bist dran.' : nb < box ? 'Der Kasten ist kleiner geworden!' : nb > box ? 'Oh, der Kasten ist größer geworden. Hol ihn wieder ein!' : 'Du bist dran.';
        const gut = zeigen() && nb < box; box = nb; draw(); ctx.say(msg, gut ? 'good' : '');
      }, 500);
    });
    ctx.buttons({
      tip: () => {
        if (busy) return;
        tips++;
        const m = E.whiteHint(pos.s);
        if (m) { b.arrow(m.from, m.to, 'good', 2600); ctx.say(tips === 1 ? `Der grüne Pfeil zeigt einen guten Zug. Er macht den Kasten kleiner oder bringt deinen König näher.` : 'Der grüne Pfeil zeigt einen guten Zug.'); }
      },
      restart: () => { if (!busy) start('Neu aufgestellt.'); }
    });
    load();
  };

  // ---------- Matt in 1 ----------
  // motiv: ein Mattbild (erzeugt) · mix + nennen: gemischte Mattbilder, danach benennen
  // pfad + von/bis: Teil einer Schachpfad-Serie (auswahl: n zufällige daraus, für das Training)
  // zufall: n Aufgaben aus dem Bonus-Vorrat · Prüfung des Mattturms: TYPES.mattturm (unten)
  const figuren = fen => brett(fen).replace(/[^a-zA-Z]/g, '').length;
  // Didaktik-Pilot: Mattbild-Aufgaben kommen als Lehrbuch-Stellung in drei Stufen (Mattbilder.lehrbuch):
  // 1 = wie in der Vorführung, 2 = mit etwas Kulisse, 3 = Varianten. Der alte Zufallserzeuger bleibt als Ersatz
  // (für „Springer und Läufer“ gibt es noch keine Lehrbuch-Stellungen).
  function motivAufgabe(m, stufe = 2) {
    const P = MB.lehrbuch(m, stufe) || MB.generate(m) || MB.generate(m, Math.random, 2000);
    if (P) return P;
    const Q = retry(() => matePuzzleGenerate('Q', 2, 1, Math.random, true), () => null); // Notnagel, praktisch nie gebraucht
    return { fen: Q.fen, loesung: Q.mates[0], matts: Q.mates, motiv: 'andere' };
  }
  // Lehrkraft 12.12.: „Eine Figur setzt matt“ – wenige Figuren (König und Dame oder Turm gegen König, höchstens ein
  // schwarzer Bauer), die gezogene Figur gibt selbst Schach (kein Abzugsschach, kein Doppelschach), höchstens zwei Lösungen.
  // Effektwissen: Das Kind lernt, wie ein Matt aussieht, bevor Motive dazukommen.
  function einfachAufgabe(fig = 'Q', blocker = 0) {
    for (let t = 0; t < 400; t++) {
      const Q = matePuzzleGenerate(fig, blocker, 2, Math.random, true); if (!Q) continue;
      const s = parseFEN(Q.fen);
      if (s.b.some(p => p === 'r')) continue; // nur Bauern als schwarze Steine
      const ok = Q.mates.every(u => { const m = legalMoves(s).find(x => uci(x) === u); const n = makeMove(s, m); const ch = checkers(n); return ch.length === 1 && ch[0] === m.to && s.b[m.from] === fig; });
      if (ok) return { fen: Q.fen, loesung: Q.mates[0], matts: Q.mates, motiv: 'einfach', einfach: true };
    }
    return { fen: fig === 'Q' ? 'k7/8/1K6/8/8/8/8/3Q4 w - - 0 1' : 'k7/8/1K6/8/8/8/8/3R4 w - - 0 1', loesung: fig === 'Q' ? 'd1d8' : 'd1d8', motiv: 'einfach', einfach: true };
  }
  CA.k5einfach = einfachAufgabe;
  // Vorführung zu „Eine Figur setzt matt“: König und Dame gegen König
  async function vorfuehrungEinfach(ctx) {
    const pos = position(ctx), b = ctx.board;
    ctx.select(() => false); ctx.counter('Beispiel');
    pos.load('6k1/8/6K1/8/8/8/8/3Q4 w - - 0 1'); pos.draw();
    ctx.say('Schau zu! Der schwarze König steht am Rand. Dein König steht vor ihm und versperrt ihm die Felder nach vorn.');
    if (!await ctx.wait(3200)) return false;
    const m = legalMoves(pos.s).find(x => uci(x) === 'd1d8');
    b.arrow(m.from, m.to, 'good', 1400); if (!await ctx.wait(1200)) return false;
    pos.apply(m); pos.draw({ [pos.s.b.indexOf('k')]: 'bad' });
    ctx.say('Die Dame zieht auf die letzte Reihe: Schach! Der König kann nicht weg, nichts kann dazwischen, und die Dame ist zu weit weg zum Schlagen. Matt!', 'good');
    if (!await ctx.wait(1200)) return false;
    return knopf(ctx, 'Jetzt du!');
  }
  // Alle festen Matt-in-1-Aufgaben (Schachpfad-Kern und Bonus) und die Bretter, die in Pflichtlisten stehen
  const vorrat = () => { const D = window.K5DATEN; return [...D.pfad.flatMap(p => p.aufgaben), ...D.bonus]; };
  const inListen = () => new Set([window.KAPITEL5, window.KAPITEL_MATT2].filter(Boolean).flatMap(K => K.stationen.flatMap(x => x.liste || [])));
  // Prüfung (Didaktik-Pilot): nur Aufgaben, die mit dem Stoff von Kapitel 5 lösbar sind – kein Abzugsschach, keine
  // Fesselung, keine Umwandlung, kein Matt mit Springer oder Läufer, höchstens sechs mögliche Schachgebote.
  // Zwei Mattbilder aus dem Kapitel, zwei leichte (bis 8 Figuren) und zwei mittlere (9 bis 16 Figuren) Stellungen;
  // Aufgaben aus den Pflichtlisten kommen nicht noch einmal. Vorher: Drittel nach Figurenzahl bis 32 Figuren.
  // Prüfung des Mattturms, Teil 1 (Entscheidung der Lehrkraft, 6.12.2026): vier übersichtliche Matt-in-1-Aufgaben, zwei
  // Mattbilder aus dem Kapitel, eine leichte Vorratsaufgabe (bis 8 Figuren) und eine Matt-in-1-Aufgabe mit Pattfalle.
  // Bestanden mit 3 von 4. Die mittleren Aufgaben (9 bis 16 Figuren) entfallen, weil ihr Stoff jetzt Bonus ist.
  function pruefungsAufgaben(pruefungII) {
    const V = MB.pruefungsVorrat(vorrat(), inListen());
    // Lehrkraft 12.12.: nur einfache Aufgaben – eine Figur setzt matt, dazu das Grundreihenmatt und eine leichte Vorratsaufgabe
    const leicht = shuffle(V.leicht.filter(a => figuren(a.fen) <= 7))[0] || shuffle(V.leicht)[0];
    // Lehrkraft 18.12. (mittags): Die Mattbilder Grundreihe, Todeskuss und Treppe werden im Mattturm nur noch erklärt, nicht
    // geübt. Geprüft wird, was geübt wurde: König und Dame, König und Turm (Könige in Opposition), auch mit einem schwarzen
    // Bauern als Kulisse. Die drei Mattbilder prüft der Mattturm II, nachdem sie dort geübt wurden.
    if (!pruefungII) return shuffle([einfachAufgabe('Q'), einfachAufgabe('R'), einfachAufgabe('Q'), einfachAufgabe('R'), einfachAufgabe(Math.random() < 0.5 ? 'Q' : 'R', 1)]);
    // Mattturm II: Mattbilder in schwererer Form und zwei leichte Vorratsaufgaben. Fable 20.12. (D3): nur Matt mit Dame oder
    // Turm, denn Läufer, Springer und Bauer sind dort Extra-Stationen (der Vorrat enthielt auch Bauernmatts).
    const dameTurm = a => 'QR'.includes(parseFEN(a.fen).b[sqIdx(a.loesung.slice(0, 2))]);
    const zwei = shuffle(V.leicht.filter(a => figuren(a.fen) <= 8 && dameTurm(a))).slice(0, 2);
    while (zwei.length < 2) zwei.push(einfachAufgabe(zwei.length ? 'R' : 'Q'));
    return [motivAufgabe('grundreihe', 2), motivAufgabe('kuss', 2), motivAufgabe('treppe', 2), ...zwei];
  }
  // Kurzer Hinweis für Bonus-Aufgaben, die ein noch nicht gelehrtes Motiv brauchen (erscheint mit dem Tipp-Knopf)
  const HINWEIS = {
    abzug: 'Hier gibt nicht die Figur Schach, die du ziehst, sondern eine Figur dahinter (Abzugsschach).',
    doppelschach: 'Hier geben zwei deiner Figuren gleichzeitig Schach (Doppelschach).',
    fesselung: 'Nicht jede schwarze Figur darf schlagen: Eine muss stehen bleiben, weil sonst ihr König im Schach steht (sie ist gefesselt).',
    umwandlung: 'Denk an die Umwandlung: Ein Bauer kommt auf die letzte Reihe.',
    enpassant: 'Denk an das Schlagen im Vorbeigehen (en passant).'
  };
  // Vorführung eines Mattbilds: Beispielstellung, Mattzug als Pfeil, dann ausgeführt, mit Erklärung (Wunsch aus dem Test)
  async function vorfuehrung(ctx, motiv, extra) {
    const P = MB.lehrbuch(motiv, extra ? extra.stufe : 1) || MB.generate(motiv); if (!P) return true;
    const pos = position(ctx), b = ctx.board;
    ctx.select(() => false);
    pos.load(P.fen); pos.draw();
    ctx.say(extra ? extra.text : `Schau zu: So sieht ein ${MB.MOTIVE[motiv].name} aus.`);
    if (!await ctx.wait(extra ? 4200 : 1600)) return false;
    // Lehrkraft 14.12.: zeigen, WER die Dame beschützt (gestrichelter Weg vom Beschützer zum Mattfeld)
    if (extra && extra.schuetzer) {
      const ziel = S(P.loesung.slice(2, 4)), wer = pos.s.b.findIndex((p, q) => p === extra.schuetzer);
      if (wer >= 0) { b.arrow(wer, ziel, 'good', 3600); ctx.say(extra.schutzText); if (!await ctx.wait(3800)) return false; }
    }
    const m = legalMoves(pos.s).find(x => uci(x) === P.loesung);
    b.arrow(m.from, m.to, 'good', 1400);
    if (!await ctx.wait(1500)) return false;
    pos.apply(m); pos.draw();
    b.set({ lens: CA.k4.kingLens(pos.s, 'b') }); // die Lupe zeigt: kein Fluchtfeld mehr
    ctx.say(extra && extra.matt ? extra.matt : `Matt! ${MB.MOTIVE[motiv].erklaerung}`, 'good');
    const ok = await knopf(ctx, 'Jetzt du!'); b.set({ lens: null }); return ok;
  }
  // ---------- Geführte Erklärung der Mattbilder (Lehrkraft 18.12.) ----------
  // „Das Mattbild nur erklären, keine Übungen dazu. Die Kinder vervollständigen das Mattbild selbst: Mira sagt, wie das
  // Kind mit der Figur ziehen soll, und das Kind zieht genau auf das Feld.“ Feste, übersichtliche Lehrstellungen.
  const reihe = r => Array.from({ length: 8 }, (_, f) => sqName(r * 8 + f));
  const GEFUEHRT = {
    grundreihe: [{ fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', zug: 'a1a8', zone: ['f7', 'g7', 'h7'],
      schau: 'Schau dir den schwarzen König an. Er steht ganz hinten auf seiner Grundreihe, und direkt vor ihm stehen seine eigenen Bauern. Nach vorn kann er nicht.',
      zieh: 'Jetzt du! Zieh deinen Turm ganz nach oben auf die letzte Reihe, auf das leuchtende Feld.',
      matt: 'Matt! Dein Turm greift die ganze letzte Reihe an. Zur Seite kann der König nicht, und nach vorn versperren ihm seine eigenen Bauern den Weg. Das ist das Grundreihenmatt.',
      weg: 'Nein. Zur Seite greift der Turm die ganze Reihe an, und nach vorn stehen seine eigenen Bauern im Weg.',
      schlagen: 'Nein. Keine schwarze Figur kommt an deinen Turm heran.',
      dazwischen: 'Nein. Zwischen Turm und König sind zwar Felder frei, aber keine schwarze Figur kann dorthin: Bauern ziehen nur nach vorn.' }],
    kuss: [{ fen: '4k3/8/4K3/8/7Q/8/8/8 w - - 0 1', zug: 'h4e7', gut: ['e6'], zone: ['e7'],
      schau: 'Der schwarze König steht am Rand. Dein König steht ihm genau gegenüber, ein Feld ist dazwischen frei.',
      zieh: 'Jetzt du! Zieh die Dame auf das leuchtende Feld, direkt vor den schwarzen König. Dein König steht dahinter und beschützt sie.',
      matt: 'Matt! Die Dame gibt Schach und greift alle Felder um den König an. Schlagen kann er sie nicht, denn dein König beschützt sie. Das ist der Todeskuss.',
      weg: 'Nein. Die Dame steht direkt vor ihm und greift alle Felder um ihn herum an.',
      schlagen: 'Nein! Der König möchte die Dame schlagen, aber dann steht er direkt neben deinem König. Dein König beschützt die Dame.',
      dazwischen: 'Nein. Die Dame steht direkt neben dem König, da ist kein Feld dazwischen.' }],
    treppe: [{ fen: '4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1', zug: 'b1b8', zone: reihe(6),
      schau: 'Dein erster Turm steht auf der Reihe direkt vor dem schwarzen König. Diese ganze Reihe ist gesperrt, da kann der König nicht hin. Das ist die erste Stufe der Treppe.',
      zieh: 'Jetzt du! Zieh den anderen Turm ganz nach oben auf die letzte Reihe, auf das leuchtende Feld. Das ist die zweite Stufe.',
      matt: 'Matt! Ein Turm sperrt die Reihe davor, der andere greift die letzte Reihe an, wie zwei Stufen einer Treppe. Das ist das Treppenmatt.',
      weg: 'Nein. Die letzte Reihe greift der neue Turm an, die Reihe davor der erste Turm.',
      schlagen: 'Nein. Der Turm ist zu weit weg, und Schwarz hat keine andere Figur.',
      dazwischen: 'Nein. Schwarz hat nur seinen König, da kann keine Figur dazwischen.' }],
    einfach: [{ fen: '6k1/8/6K1/8/8/8/8/3Q4 w - - 0 1', zug: 'd1d8', gut: ['g6'], zone: ['f7', 'g7', 'h7'],
      schau: 'Hier sind nur die beiden Könige und deine Dame. Die Könige stehen sich genau gegenüber, ein Feld dazwischen. Das nennt man Opposition. So versperrt dein König dem schwarzen König alle Felder nach vorn.',
      zieh: 'Jetzt du! Zieh die Dame ganz nach oben auf die letzte Reihe, auf das leuchtende Feld.',
      matt: 'Matt! Die Dame greift die letzte Reihe an, und dein König versperrt die Felder davor. Der schwarze König kann nirgendwohin. Das ist das Matt am Rand.',
      weg: 'Nein. Die Dame greift die letzte Reihe an, und die Felder davor bewacht dein König.',
      schlagen: 'Nein. Die Dame ist zu weit weg vom König, und Schwarz hat keine andere Figur.',
      dazwischen: 'Nein. Schwarz hat nur seinen König, da kann keine Figur dazwischen.' },
    { fen: '6k1/8/6K1/8/8/8/8/R7 w - - 0 1', zug: 'a1a8', gut: ['g6'], zone: ['f7', 'g7', 'h7'],
      schau: 'Das geht auch mit dem Turm. Wieder stehen sich die Könige genau gegenüber.',
      zieh: 'Zieh den Turm ganz nach oben auf die letzte Reihe, auf das leuchtende Feld.',
      matt: 'Matt! Genau wie mit der Dame: Der Turm greift die letzte Reihe an, dein König versperrt die Felder davor. Auch das ist ein Matt am Rand.', ohneCheck: true }]
  };
  CA.k5gefuehrt = GEFUEHRT;
  // Miras Matt-Check (Lehrkraft 18.12. nachmittags): „Anhand der Mattbilder soll das Matt an sich thematisiert werden.“
  // Nach dem Mattzug fragt Mira die drei Rettungswege ab; das Kind antwortet Ja/Nein, das Brett zeigt die Antwort.
  // Fehlerliste 18.12. (F3): Nach einer falschen Antwort bleibt die Frage stehen; nach 2 Fehlversuchen zeigt Mira die Antwort.
  const MATTCHECK_VERSUCHE = 2;
  const frage = (ctx, text, richtig, gut, falsch) => new Promise(res => {
    let fehler = 0, fertig = false;
    ctx.say(text);
    const e = ctx.tray(['Ja', 'Nein'].map(a => `<button class="btn" data-a="${a}" style="width:auto;height:auto;min-width:96px">${a}</button>`).join(''));
    e.querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => {
      if (fertig) return;
      if (x.dataset.a === richtig) { fertig = true; ctx.tray(null); ctx.say('Richtig! ' + gut, 'good'); res(ctx.alive()); return; }
      fehler++;
      if (fehler < MATTCHECK_VERSUCHE) { ctx.say('Schau noch einmal genau hin. ' + falsch + ' ' + text, 'bad'); return; }
      fertig = true; ctx.tray(null);
      ctx.say(`Die richtige Antwort ist „${richtig}“. ` + gut.replace(/^(Ja|Nein)[!.]? ?/, ''), 'bad'); res(ctx.alive());
    }));
  });
  async function mattCheck(ctx, pos, B) {
    const b = ctx.board, k = pos.s.b.indexOf('k'), ang = checkers(pos.s)[0];
    ctx.counter('Miras Matt-Check');
    b.set({ lens: null }); pos.draw({ [ang]: 'good' }); b.arrow(ang, k, 'bad', 2600);
    if (!await frage(ctx, 'Miras Matt-Check, Frage 1: Steht der schwarze König im Schach?', 'Ja', 'Deine Figur greift ihn an (roter Pfeil). Jetzt prüfen wir die drei Rettungswege.', 'Folge dem roten Pfeil: Deine Figur greift den König an.')) return false;
    if (!await knopf(ctx, 'Weiter')) return false;
    b.set({ lens: CA.k4.kingLens(pos.s, 'b') }); pos.draw();
    if (!await frage(ctx, '🏃 Frage 2: Kann der König wegziehen?', 'Nein', B.weg + ' Die Lupe zeigt: kein freies Feld (✗).', 'Die Lupe zeigt alle Felder um den König: Jedes ist angegriffen (✗) oder besetzt.')) return false;
    if (!await knopf(ctx, 'Weiter')) return false;
    b.set({ lens: null }); pos.draw({ [ang]: 'good' });
    if (!await frage(ctx, '⚔️ Frage 3: Kann Schwarz die Figur schlagen, die Schach gibt?', 'Nein', B.schlagen, 'Welche schwarze Figur könnte die leuchtende Figur erreichen? ' + B.schlagen.replace(/^Nein!?\.? ?/, ''))) return false;
    if (!await knopf(ctx, 'Weiter')) return false;
    if (!await frage(ctx, '🛡️ Frage 4: Kann Schwarz etwas dazwischenstellen?', 'Nein', B.dazwischen, B.dazwischen.replace(/^Nein\. ?/, ''))) return false;
    if (!await knopf(ctx, 'Weiter')) return false;
    b.set({ lens: CA.k4.kingLens(pos.s, 'b') }); pos.draw({ [k]: 'bad' });
    ctx.say('Der König steht im Schach, und keiner der drei Rettungswege hilft: nicht wegziehen, nicht schlagen, nicht dazwischenstellen. Genau das ist MATT! ' + B.matt.replace(/^Matt! /, ''), 'good');
    return true;
  }
  // Ein Beispiel: Stellung zeigen und erklären, dann leuchten Figur und Zielfeld, das Kind zieht selbst, dann „Matt!“
  async function gefuehrt(ctx, beispiele, schluss, ab = 0, W = {}) { // ab: ab welchem Beispiel; W.vor(n) vor, W.nach(n) nach jedem Beispiel
    const pos = position(ctx), b = ctx.board;
    for (let n = ab; n < beispiele.length; n++) {
      if (W.vor && !await W.vor(n)) return false;
      const B = beispiele[n], von = S(B.zug.slice(0, 2)), nach = S(B.zug.slice(2, 4));
      const mk = extra => { const m = {}; (B.zone || []).forEach(q => { m[S(q)] = 'zone'; }); (B.gut || []).forEach(q => { m[S(q)] = 'good'; }); return { ...m, ...extra }; };
      ctx.counter(W.zaehler ? W.zaehler(n) : beispiele.length > 1 ? `Beispiel ${n + 1}/${beispiele.length}` : 'Erklärung');
      ctx.select(() => false); pos.load(B.fen); pos.draw(mk()); ctx.say(B.schau);
      if (!await knopf(ctx, 'Weiter')) return false;
      pos.draw(mk({ [von]: 'good', [nach]: 'gruen' })); ctx.say(B.zieh);
      const ok = await new Promise(res => {
        let fertig = false;
        const stop = setInterval(() => { if (!ctx.alive()) { clearInterval(stop); res(false); } }, 400);
        ctx.select(q => !fertig && q === von, (from, to) => !fertig && from === von && to === nach, () => (fertig ? -1 : von));
        const versuch = (from, to) => {
          if (fertig) return;
          if (from === von && to === nach) {
            fertig = true; clearInterval(stop); ctx.select(() => false);
            const m = legalMoves(pos.s).find(x => x.from === von && x.to === nach);
            pos.apply(m); pos.draw();
            if (B.ohneCheck || !B.weg) { b.set({ lens: CA.k4.kingLens(pos.s, 'b') }); ctx.say(B.matt, 'good'); }
            else ctx.say('Schach! Ist das schon Matt? Das prüfen wir jetzt zusammen.', 'good');
            res(true); return;
          }
          // Fehlerliste 18.12. (F1): Ein anderer Mattzug ist kein Fehler, ein bloßes Schach bekommt eine eigene Antwort.
          const anders = to >= 0 && legalMoves(pos.s).find(x => x.from === from && x.to === to && (!x.promo || x.promo === 'q'));
          const danach = anders && makeMove(pos.s, anders);
          if (danach && isMate(danach)) { ctx.say('Auch Matt, gut gesehen! Hier üben wir aber dieses Mattbild. Zieh auf das leuchtende Feld.', 'good'); b.flash(to, 'good'); }
          else if (danach && inCheck(danach)) { ctx.say('Das ist Schach, aber noch kein Matt: Der König kann sich retten. Zieh genau auf das leuchtende Feld.', 'bad'); b.flash(to, 'bad'); }
          else { ctx.say('Fast! Zieh genau auf das leuchtende Feld.', 'bad'); if (to >= 0) b.flash(to, 'bad'); }
          pos.draw(mk({ [von]: 'good', [nach]: 'gruen' }), -1);
        };
        b.on('move', versuch); b.on('tap', sq => versuch(von, sq)); b.on('select', () => {});
      });
      if (!ok) return false;
      if (!B.ohneCheck && B.weg) { if (!await knopf(ctx, 'Prüfen')) return false; if (!await mattCheck(ctx, pos, B)) return false; }
      if (W.nach) W.nach(n);
      if (!await knopf(ctx, n + 1 < beispiele.length ? 'Weiter' : schluss)) return false;
      b.set({ lens: null });
      const faellt = CA.koenigFaellt ? CA.koenigFaellt() : 0; if (faellt && !await ctx.wait(faellt)) return false; // erst die Erklärung lesen, dann kullert er
    }
    return true;
  }
  CA.k5fuehren = gefuehrt;
  // Alle Mattbilder in einer Station (Johannes 27.12.): Jedes Bild stellt sich vor; der Stand bleibt gespeichert, bis alle geschafft sind
  async function mattbilder(ctx, st) {
    const liste = st.erklaeren.flatMap(m => GEFUEHRT[m].map((B, i) => ({ ...B, bild: m, erstes: i === 0 }))), P = CA.progress(), ab = Math.min(liste.length - 1, Math.max(0, Math.round(Number(P.mattbild)) || 0));
    const ok = await gefuehrt(ctx, liste, 'Verstanden', ab, {
      zaehler: n => `Mattbild ${st.erklaeren.indexOf(liste[n].bild) + 1}/${st.erklaeren.length}`, // vier Bilder, eins davon mit zwei Beispielen
      async vor(n) { if (!liste[n].erstes || !n) return true; const [name, text] = st.einleitung[liste[n].bild]; const k = await ctx.overlay(`<h3>${name}</h3><p>${text}</p>`, ['Los!']); return ctx.alive() && k >= 0; },
      nach(n) { P.mattbild = n + 1 < liste.length ? n + 1 : 0; CA.store.save(P); }
    });
    if (ok) ctx.finish(3, st.fertigText);
  }
  TYPES.mate = async (ctx, st) => {
    // Lehrkraft 18.12.: Mattbilder im Mattturm werden nur erklärt, das Kind macht den Mattzug selbst (keine Übungsserie).
    // Im Training (kurz) gibt es stattdessen drei kurze Aufgaben zum Mattbild.
    if (Array.isArray(st.erklaeren) && !st.kurz) return mattbilder(ctx, st);
    if (st.erklaeren && !st.kurz) {
      // Lehrkraft 18.12. nachmittags: auch „Matt am Rand“ nur erklären; geübt wird danach mit „Matt oder nur Schach?“
      if (!await gefuehrt(ctx, GEFUEHRT[st.erklaeren], 'Verstanden')) return;
      ctx.finish(3, st.fertigText || (st.motiv ? `Jetzt kennst du das ${MB.MOTIVE[st.motiv].name}.` : 'Jetzt kennst du das Matt am Rand.')); return;
    }
    const mitVorfuehrung = st.demo && (st.motiv || st.einfach) && !st.kurz && !st.erklaeren;
    if (mitVorfuehrung && !await (st.einfach ? vorfuehrungEinfach(ctx) : vorfuehrung(ctx, st.motiv))) return;
    const D = window.K5DATEN;
    let list;
    const stufen = st.stufen || [1, 2, 3]; // Stufe je Aufgabe: erst wie in der Vorführung, dann variieren
    if (Array.isArray(st.erklaeren)) list = [() => einfachAufgabe('Q', 0), () => einfachAufgabe('R', 0), ...['grundreihe', 'kuss', 'treppe'].map(m => () => motivAufgabe(m, 1))]; // Training: jedes Mattbild einmal
    else if (st.einfach) list = st.einfach.map(([f, bl]) => () => einfachAufgabe(f, bl));
    // feste Buchaufgaben mit Lösung (Lehrkraft 12.12. abends: „Matt mit dem Turm“ usw. als freiwillige Vertiefung)
    else if (st.fest) list = st.fest.map(([fen, loesung]) => () => ({ fen: fen.includes(' ') ? fen : fen + ' w - - 0 1', loesung, matts: [loesung], motiv: 'fest' }));
    else if (st.motiv) list = Array.from({ length: st.anzahl }, (_, i) => () => motivAufgabe(st.motiv, stufen[Math.min(i, stufen.length - 1)]));
    else if (st.mix) { const order = shuffle(Array.from({ length: st.anzahl }, (_, i) => st.mix[i % st.mix.length])); list = order.map((m, i) => () => motivAufgabe(m, 2 + (i % 2))); }
    else if (st.liste) list = st.liste.map(x => vorrat().find(a => brett(a.fen) === x)).filter(Boolean).map(a => () => a); // feste, geprüfte Auswahl (Pflichtweg)
    else if (st.pfad != null) {
      let part = D.pfad[st.pfad].aufgaben.slice(st.von || 0, st.bis || undefined);
      if (st.auswahl) part = shuffle(part).slice(0, st.auswahl);
      list = part.map(a => () => a);
    }
    else if (st.boss) list = pruefungsAufgaben(st.pruefung === 'II').map(a => () => a);
    else { // Bonus-Vorrat plus die Kernaufgaben aus Pfad 1, die nicht mehr im Pflichtweg stehen
      const schon = inListen();
      // „Matt in 1 für Starke“ (Lehrkraft 12.12.): eine Station statt sieben – alle Pfade, der Bonus-Vorrat und die früheren Teil-3-Aufgaben
      const extra = (st.extra || []).map(x => vorrat().find(a => brett(a.fen) === x)).filter(Boolean);
      const pool = st.stark ? [...D.pfad[1].aufgaben, ...D.pfad[2].aufgaben, ...D.bonus, ...D.pfad[0].aufgaben, ...extra] : [...D.bonus, ...D.pfad[0].aufgaben];
      list = shuffle(pool.filter(a => !schon.has(brett(a.fen)))).slice(0, st.zufall).map(a => () => a);
    }
    const profi = P => (P.lehrbuch || st.boss || st.liste || st.fest ? [] : MB.voraussetzungen(P.fen, P.loesung));
    const nameOf = m => MB.MOTIVE[m].name;
    series(ctx, st, {
      count: list.length, boss: !!st.boss, bossText: 'Kapitel geschafft!', firstText: mitVorfuehrung || (st.erklaeren && !st.kurz) ? 'Jetzt du! Setz den schwarzen König matt.' : null,
      zwischen: st.zwischenDemo && !st.kurz ? k => (k === st.zwischenDemo.vor ? vorfuehrung(ctx, st.motiv, st.zwischenDemo) : null) : null,
      make: k => list[k](),
      task: P => (profi(P).length ? 'Profi-Aufgabe: ' : '') + 'Setz den schwarzen König matt!',
      judge: (P, m, before, after) => {
        if (isMate(after)) {
          const motiv = MB.classify(before, m);
          if (st.nennen) {
            const andere = shuffle(st.mix.filter(x => x !== motiv)).slice(0, 2);
            const optionen = shuffle([motiv, ...andere]).map(x => ({ label: MB.MOTIVE[x].name, richtig: x === motiv }));
            return { ok: true, blitzKing: true, text: 'Matt!', frage: { text: 'Welches Mattbild war das?', optionen, erklaerung: `Das war ein ${nameOf(motiv)}. ${MB.MOTIVE[motiv].erklaerung}` } };
          }
          const bild = motiv && !['andere', 'leicht'].includes(motiv) && !st.motiv ? ` Das war ein ${nameOf(motiv)}.` : '';
          return { ok: true, matt: true, blitzKing: true, text: 'Matt!' + bild };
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
      tip1: (P, s) => { const L = CA.k4.kingLens(s, 'b'), v = profi(P); return { lens: 'b', text: CA.k4.lensText(L ? L.n : 0) + (v.length ? ' ' + HINWEIS[v[0]] : '') }; },
      // Nachtraining nach der Prüfung: Fluchtfelder, Matt erkennen und das Mattbild der verpassten Aufgabe
      art: P => { if (P.einfach) return 'k5-mattbilder'; const m = MB.classify(P.fen, P.loesung); return { grundreihe: 'k5-mattbilder', treppe: 'k5-mattbilder', kuss: 'k5-mattbilder', erstickt: 'k5-erstickt', leicht: 'k5-pfad1-1' }[m] || 'k5-flucht'; },
      nachtraining: { 'k5-mattbilder': ['k5-mattbilder'], 'k5-erstickt': ['k5-erstickt'], 'k5-pfad1-1': ['k5-pfad1-1'], 'k5-flucht': ['k5-flucht', 'k5-matt-schach'] }
    });
  };

  // ---------- Prüfung des Mattturms (Kapitel 5) ----------
  // Teil 1: vier Matt-in-1-Aufgaben ohne Tipps, der erste Zug zählt, bestanden mit 3 von 4. Die Aufgabe mit Pattfalle
  // hat denselben Auftrag wie die anderen, ohne Warnung (Entscheidung 6.12.); ein Pattzug wird danach erklärt.
  // Teil 2: König und Dame gegen König aus einer nachweislich gewonnenen Stellung, ohne Hilfen und ohne Zurücknehmen,
  // matt innerhalb von 50 eigenen Zügen (mattlehrgang-station.js, CA.damenmattPruefung).
  // Ein bestandener Teil wird gespeichert und bei einem neuen Versuch nicht noch einmal geprüft; beide Teile werden
  // immer gespielt, damit jeder Teil für sich nachgewiesen werden kann. Nach dem Bestehen wird der Speicher geleert.
  const TEIL1_NACH = { 'k5-grundreihe': ['k5-mattbilder'], 'k5-treppe': ['k5-mattbilder'], 'k5-kuss': ['k5-kuss'], 'k5-pattfalle': ['k5-pattfalle'], 'k5-flucht': ['k5-flucht', 'k5-erkennen'] };
  function teil1(ctx, st) {
    return new Promise(res => {
      const list = pruefungsAufgaben();
      series(ctx, st, {
        count: list.length, boss: true,
        make: k => list[k],
        task: () => 'Setz den schwarzen König matt!', // keine Warnung vor der Pattfalle: in einer echten Partie warnt auch niemand
        judge: (P, m, before, after) => {
          if (isMate(after)) return { ok: true, blitzKing: true, text: 'Matt!' };
          if (!legalMoves(after).length) return { ok: false, heart: true, text: 'Patt! Der König steht nicht im Schach und kann nicht ziehen. Das ist nur unentschieden.' };
          if (inCheck(after)) return { ok: false, heart: true, blitzKing: true, text: 'Schach, aber kein Matt. Der König kann sich noch retten.' };
          return { ok: false, heart: true, text: 'Das ist kein Schach. Für ein Matt musst du den König angreifen.' };
        },
        solution: P => P.loesung,
        art: P => P.patt ? 'k5-pattfalle' : ({ grundreihe: 'k5-grundreihe', treppe: 'k5-treppe', kuss: 'k5-kuss' }[MB.classify(P.fen, P.loesung)] || 'k5-flucht'),
        onExamEnd: results => res(results)
      });
    });
  }
  // Prüfung des Damenmatt-Kapitels (Lehrkraft 12.12.): König und Dame gegen König ohne Hilfe, 50 Züge
  TYPES.damenpruefung = async (ctx, st) => {
    const R2 = await CA.damenmattPruefung(ctx, st); if (!R2 || !ctx.alive()) return;
    if (R2.ok) { ctx.finish(R2.zuege <= 20 ? 3 : 2, `Matt in ${R2.zuege} Zügen. Kapitel geschafft!`); return; }
    const ids = [...new Set(R2.nachtraining)].slice(0, 3);
    const namen = ids.map(id => { const f = CA.findStation(id); return f ? `„${f.st.titel}“` : ''; }).filter(Boolean).join(', ');
    ctx.finish(0, `${R2.grund}.` + (namen ? ` Mira hat ein kurzes Training für dich: ${namen}.` : ''), { nachtraining: ids });
  };
  TYPES.mattturm = async (ctx, st) => {
    const prog = CA.progress(); prog.pruefungsteile = prog.pruefungsteile || {};
    const merk = prog.pruefungsteile[st.id] = prog.pruefungsteile[st.id] || {};
    const speichern = () => CA.store.save(prog);
    const nach = [];
    let t1 = merk.teil1 || null, t1text;
    if (!t1) {
      const R = await teil1(ctx, st); if (!R || !ctx.alive()) return;
      const right = R.filter(r => r.ok).length;
      if (right >= R.length - 1) { t1 = merk.teil1 = { right, n: R.length }; speichern(); t1text = `Teil 1: ${right} von ${R.length} richtig, bestanden.`; }
      else {
        t1text = `Teil 1: ${right} von ${R.length} richtig. Zum Bestehen brauchst du ${R.length - 1}.`;
        for (const r of R) if (!r.ok && r.art) nach.push(...(TEIL1_NACH[r.art] || []));
      }
      if (!await ctx.wait(400)) return;
      const k = await ctx.overlay(`<h3>${t1 ? 'Teil 1 bestanden' : 'Teil 1 vorbei'}</h3><p>${t1text}</p><p>Jetzt kommt Teil 2: König und Dame gegen König. Setz ohne Hilfe matt. Du hast 50 Züge Zeit, Umwege sind erlaubt.</p>`, ['Weiter zu Teil 2']);
      if (k < 0) return;
    } else {
      t1text = `Teil 1: schon bestanden (${t1.right} von ${t1.n}).`;
      const k = await ctx.overlay(`<h3>Nur noch Teil 2</h3><p>Die Matt-in-1-Aufgaben hast du schon bestanden. Jetzt nur noch das Damenmatt: König und Dame gegen König, ohne Hilfe. Du hast 50 Züge Zeit, Umwege sind erlaubt.</p>`, ['Los!']);
      if (k < 0) return;
    }
    let t2 = !!merk.teil2, t2text;
    if (!t2) {
      const R2 = await CA.damenmattPruefung(ctx, st); if (!R2 || !ctx.alive()) return;
      if (R2.ok) { t2 = merk.teil2 = true; speichern(); t2text = `Teil 2: Matt in ${R2.zuege} Zügen.`; }
      else { t2text = `Teil 2: ${R2.grund}.`; nach.push(...R2.nachtraining); }
    } else t2text = 'Teil 2: schon bestanden.';
    if (t1 && t2) {
      prog.pruefungsteile[st.id] = {}; speichern();
      ctx.finish(t1.right === t1.n ? 3 : 2, `${t1text} ${t2text} Kapitel 5 geschafft!`);
      return;
    }
    const offen = !t1 && !t2 ? 'beide Teile' : !t1 ? 'nur Teil 1' : 'nur Teil 2';
    const ids = [...new Set(nach)].slice(0, 3);
    const namen = ids.map(id => { const f = CA.findStation(id); return f ? `„${f.st.titel}“` : ''; }).filter(Boolean).join(', ');
    ctx.finish(0, `${t1text} ${t2text} Beim nächsten Versuch wiederholst du ${offen}.` + (namen ? ` Mira hat ein kurzes Training für dich: ${namen}.` : ''), { nachtraining: ids });
  };
})();

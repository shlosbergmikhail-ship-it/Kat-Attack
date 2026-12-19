// ===== Station „Damen- und Turmmatt in drei Phasen“ (Paket A1) =====
// Ablauf: kommentierte Vorführung → Aufgaben aus verschiedenen Startstellungen → Hilfen werden weniger.
// Hilfestufen je Aufgabe (st.hilfen): 'voll' = Kasten, Zielfelder und Tipp · 'kasten' = Kasten und Tipp · 'ohne' = nichts.
// Fehler sind nur Patt und eine Figur, die der König schlagen kann; dann wird der Zug zurückgenommen.
// Ein Umweg wird benannt, kostet aber nichts. Logik: mattlehrgang.js, Bewertung: endspiel.js.
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES;
  const { position } = CA.k4;
  const ML = window.Mattlehrgang, T = window.Endspiel;
  const knopf = (ctx, text) => new Promise(res => {
    const e = ctx.tray(`<button class="btn primary" style="width:auto;height:auto;min-width:110px">${text}</button>`);
    e.querySelector('button').addEventListener('click', () => { ctx.tray(null); res(ctx.alive()); });
  });
  const name = ML.name;
  const AUFTRAG = {
    Q1: 'Kaste den König mit der Dame ein, bis er am Rand steht. Am schnellsten geht es mit dem Springerabstand. Steht der König am Rand, sperr ihn sofort dort ein: Das ist die halbe Miete!',
    Q2: 'Mach den Käfig kleiner, bis der König nur noch zwei Felder hat. Dann Stopp! Der König muss immer noch ziehen können, sonst wäre es Patt.',
    Q3: 'Die Dame hält den König fest. Hol deinen König heran und setz matt, am besten mit dem Todeskuss.',
    Q: 'Setz mit König und Dame matt: einkasten, am Rand sofort einsperren, zwei Felder lassen, König holen, Todeskuss.',
    R1: 'Bau mit dem Turm eine Wand und mach den Kasten Schritt für Schritt kleiner. Pass auf deinen Turm auf.',
    R2: 'Hol deinen König dazu: Opposition, dann Schach mit dem Turm. Passt es nicht, mach einen Wartezug.',
    R3: 'Der König steht am Rand. Setz ihn matt, notfalls mit einem Wartezug.',
    R: 'Setz mit König und Turm matt: Wand bauen, König holen, Opposition, Schach, matt.'
  };

  TYPES.mattlehrgang = async (ctx, st) => {
    const phase = st.phase, P = ML.PHASEN[phase], fig = P.fig;
    const pos = position(ctx), b = ctx.board;
    const hilfen = st.hilfen || ['voll', 'kasten', 'kasten'];
    const runden = st.runden || hilfen.length;
    let k = 0, hilfe = hilfen[0], busy = true, sel = -1, fehler = 0, tipps = 0, zuege = 0;
    let startFen = null, verlauf = [], gesehen = new Set(), umwegOffen = false;

    function marks(extra = {}) {
      const m = {};
      if (hilfe !== 'ohne') for (const q of ML.kasten(pos.s.b)) if (pos.s.b[q] !== 'k') m[q] = 'zone';
      if (hilfe === 'voll' && pos.s.turn === 'w') {
        if ((phase === 'Q1' || phase === 'Q') && ML.kasten(pos.s.b).size > 2) for (const q of ML.springerFelder(pos.s)) m[q] = ((m[q] || '') + ' goal').trim();
        if (phase === 'R2') for (const q of ML.oppositionsFelder(pos.s)) m[q] = ((m[q] || '') + ' goal').trim();
      }
      // Lehrkraft 12.12.: Steht die Dame im Springerabstand, rahmen ihre zwei Linien den Käfig ein (mit Hilfe; im
      // Damenmatt allein nur, solange der Tipp eingeschaltet ist). Hat der König nur noch zwei Felder, leuchten sie grün.
      if (fig === 'Q' && hilfe !== 'ohne') {
        const b0 = pos.s.b, qd = b0.indexOf('Q'), bk = b0.indexOf('k'), ks = ML.kasten(b0);
        if (qd >= 0 && bk >= 0 && ML.springer(qd, bk) && ks.size > 2) {
          for (let x = 0; x < 8; x++) for (const q of [(qd >> 3) * 8 + x, x * 8 + (qd & 7)]) if (!b0[q] && !ks.has(q)) m[q] = ((m[q] || '') + ' linie').trim();
        }
        if ((phase === 'Q2' || phase === 'Q3' || phase === 'Q') && ks.size === 2) for (const q of ks) m[q] = ((m[q] || '').replace('zone', '') + ' gruen').trim();
      }
      for (const q in extra) m[q] = ((m[q] || '') + ' ' + extra[q]).trim();
      return m;
    }
    // Vorschlag 12.12. (abends): Beim Damenmatt bleiben die drei Phasen sichtbar: 📦 Käfig verkleinern · ✋ Anhalten · 👑 König holen und mattsetzen
    function phasenText() {
      if (fig !== 'Q' || hilfe === 'ohne' || !pos.s) return '';
      const n = ML.kasten(pos.s.b).size, p = n > 2 ? 0 : 1, wk = pos.s.b.indexOf('K'), bk = pos.s.b.indexOf('k');
      const nah = Math.max(Math.abs((wk & 7) - (bk & 7)), Math.abs((wk >> 3) - (bk >> 3))) <= 2;
      const aktiv = p === 0 ? 0 : nah ? 2 : 1;
      return ' · ' + ['📦 Käfig verkleinern', '✋ Anhalten, König holen', '👑 Mattsetzen'].map((x, i) => (i === aktiv ? x : x.split(' ')[0])).join(' → ');
    }
    const draw = extra => { pos.draw(marks(extra), sel); if (fig === 'Q' && k < runden && pos.s) ctx.counter(`${k + 1}/${runden}` + phasenText()); };
    const kurz = ms => ctx.wait(ms);

    // ---------- Vorführung ----------
    async function vorfuehrung() {
      const V = ML.VORFUEHRUNG[phase]; if (!V) return true;
      busy = true; ctx.select(() => false); ctx.counter(null);
      const alt = hilfe; hilfe = 'kasten';
      for (const sz of V.szenen) {
        pos.load(sz.fen); b.clearArrows();
        const ziele = () => (phase === 'Q1' && pos.s.turn === 'w') ? Object.fromEntries(ML.springerFelder(pos.s).map(q => [q, 'goal'])) : {};
        draw(ziele()); ctx.say(sz.start);
        if (!await knopf(ctx, 'Weiter')) return false;
        for (const sch of sz.schritte) {
          const zug = sch.patt || sch.z;
          if (sch.patt) {
            const m = legalMoves(pos.s).find(x => name(x.from) + name(x.to) === zug);
            b.arrow(m.from, m.to, 'bad', 1500); if (!await kurz(1200)) return false;
            const vorher = pos.s; pos.apply(m); draw({ [pos.s.b.indexOf('k')]: 'bad' });
            ctx.say(sch.t, 'bad');
            if (!await knopf(ctx, 'Zurück')) return false;
            pos.load(C_toFEN(vorher)); draw(); continue;
          }
          if (zug) {
            const m = legalMoves(pos.s).find(x => name(x.from) + name(x.to) === zug);
            b.arrow(m.from, m.to, pos.s.turn === 'w' ? 'good' : 'bad', 1100);
            if (!await kurz(1000)) return false;
            pos.apply(m); b.clearArrows();
            const matt = !legalMoves(pos.s).length && inCheck(pos.s);
            draw(matt ? { [pos.s.b.indexOf('k')]: 'bad' } : ziele());
          }
          if (sch.t) { ctx.say(sch.t, /Matt!/.test(sch.t) ? 'good' : ''); if (!await knopf(ctx, 'Weiter')) return false; }
          else if (!await kurz(900)) return false;
        }
        ctx.say(sz.ende, 'good');
        if (!await knopf(ctx, sz === V.szenen[V.szenen.length - 1] ? 'Jetzt du!' : 'Weiter')) return false;
      }
      hilfe = alt; return true;
    }
    const C_toFEN = s => toFEN(s);

    // ---------- Aufgaben ----------
    function zeigeZurueck(an) {
      umwegOffen = an;
      if (!an) { ctx.tray(null); return; }
      const e = ctx.tray('<button class="btn" style="width:auto;height:auto;min-width:150px">Zug zurücknehmen</button>');
      e.querySelector('button').addEventListener('click', () => { if (!busy) zurueck('Zurückgenommen. Versuch einen anderen Zug.'); });
    }
    function zurueck(text) {
      const v = verlauf.pop(); if (!v) return;
      pos.load(v); sel = -1; b.clearArrows(); zeigeZurueck(false); draw(); ctx.say(text); busy = false;
    }
    function aufgabe(text) {
      hilfe = hilfen[Math.min(k, hilfen.length - 1)];
      pos.load(startFen); verlauf = []; gesehen = new Set(); zuege = 0; sel = -1; busy = false;
      b.clearArrows(); zeigeZurueck(false); draw();
      ctx.counter(`${k + 1}/${runden}`);
      knoepfe();
      ctx.say(text || (AUFTRAG[phase] + (hilfe === 'ohne' ? ' Jetzt ganz ohne Hilfe!' : hilfe === 'kasten' && k > 0 ? ' Jetzt ohne umrandete Felder.' : '')));
    }
    function neueAufgabe() { startFen = toFEN(ML.start(phase, k)); aufgabe(); }
    async function fertigRunde(text) {
      busy = true; zeigeZurueck(false); k++;
      ctx.say(text, 'good');
      if (k < runden) { if (!await kurz(2200)) return; neueAufgabe(); return; }
      if (!await kurz(1500)) return;
      const sterne = fehler === 0 && tipps <= 1 ? 3 : fehler <= 2 && tipps <= 4 ? 2 : 1;
      const was = fehler === 0 ? 'Ohne Patt und ohne Figurenverlust.' : `${fehler}-mal musste ein Zug zurückgenommen werden.`;
      ctx.finish(sterne, `${P.name}: geschafft! ${was}`);
    }

    ctx.select(q => !busy && pos.s.turn === 'w' && pos.s.b[q] && pos.s.b[q] === pos.s.b[q].toUpperCase(),
      (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => { sel = q; });
    b.on('move', async (from, to) => {
      if (busy || pos.s.turn !== 'w') return;
      const m = legalMoves(pos.s).find(x => x.from === from && x.to === to);
      if (!m) { ctx.shake(); ctx.say(pos.s.b[from] === 'K' && pseudoMoves(pos.s).some(x => x.from === from && x.to === to) ? 'Die Könige treffen sich nie!' : CA.k4.whyIllegal(pos.s, from, to), 'bad'); sel = -1; draw(); return; }
      const vorher = toFEN(pos.s), r = ML.beurteile(phase, pos.s, m);
      busy = true; sel = -1; zeigeZurueck(false); b.clearArrows();
      pos.apply(m); zuege++;
      if (r.art === 'matt') {
        draw({ [pos.s.b.indexOf('k')]: 'bad' });
        const qq = pos.s.b.indexOf('Q'), kk = pos.s.b.indexOf('k'), kuss = fig === 'Q' && Math.max(Math.abs((qq & 7) - (kk & 7)), Math.abs((qq >> 3) - (kk >> 3))) === 1;
        fertigRunde(`Matt in ${zuege} Zügen! ` + (kuss ? 'Todeskuss! Die Dame steht direkt vor dem König, und dein König beschützt sie.' : fig === 'Q' ? 'König und Dame haben zusammengearbeitet.' : 'König und Turm haben zusammengearbeitet.'));
        return;
      }
      if (r.art === 'patt' || r.art === 'haengt') {
        fehler++;
        if (r.art === 'patt') draw({ [pos.s.b.indexOf('k')]: 'bad' });
        else { draw(); const fang = T.zuege(pos.s).find(x => x.schlaegt); if (fang) b.arrow(fang.from, fang.to, 'bad', 2600); }
        ctx.say(r.text, 'bad');
        if (!await kurz(3200)) return;
        verlauf.push(vorher); zurueck('Der Zug ist zurückgenommen. Versuch einen anderen.');
        return;
      }
      verlauf.push(vorher); gesehen.add(ML.brettKey(pos.s));
      if (r.art === 'ziel') { draw(); fertigRunde(r.text); return; }
      // Lehrkraft 12.12.: Stand der König am Rand und hätte die Dame ihn sofort einsperren können, sagt Mira das
      let text = r.text, art = r.art;
      if (fig === 'Q' && (phase === 'Q1' || phase === 'Q') && !ML.amRand(pos.s.b)) {
        const v = parseFEN(vorher), bk = v.b.indexOf('k'), rand = (bk & 7) === 0 || (bk & 7) === 7 || (bk >> 3) === 0 || (bk >> 3) === 7;
        if (rand && legalMoves(v).some(x => v.b[x.from] === 'Q' && (() => { const n = makeMove(v, x); return legalMoves(n).length && !legalMoves(n).some(y => n.b[y.to] === 'Q') && ML.amRand(n.b); })())) {
          text = 'Der König stand am Rand! Dort hättest du ihn sofort mit der Dame einsperren können. Das ist die halbe Miete.'; art = 'umweg';
        }
      }
      draw(); ctx.say(text, art === 'gut' ? 'good' : '');
      if (zuege >= 50) { // 50-Züge-Regel
        if (!await kurz(1200)) return;
        ctx.say('Schon 50 Züge ohne Matt: Dann ist die Partie unentschieden (50-Züge-Regel). Wir fangen noch einmal an.', 'bad');
        if (!await kurz(3000)) return; aufgabe('Noch einmal von vorn, gleiche Stellung.'); return;
      }
      if (!await kurz(700)) return;
      const a0 = ML.antwort(pos.s), a = legalMoves(pos.s).find(x => x.from === a0.from && x.to === a0.to);
      b.arrow(a.from, a.to, 'bad', 700);
      if (!await kurz(500)) return;
      pos.apply(a); draw(); busy = false;
      if (art === 'umweg' && hilfe !== 'ohne') zeigeZurueck(true);
    });
    function knoepfe() {
      ctx.buttons({
        tip: hilfe === 'ohne' ? null : () => {
          if (busy) return;
          const h = ML.tipp(phase, pos.s, gesehen); if (!h) return;
          tipps++;
          b.arrow(h.from, h.to, 'good', 2800);
          const g = ML.beurteile(phase, pos.s, h);
          ctx.say('Tipp: ' + (h.grund === 'matt' ? 'Hier kannst du matt setzen!' : g.text.replace(/^Gut, /, '').replace(/^./, c => c.toUpperCase())));
        },
        demo: !ML.VORFUEHRUNG[phase] ? null : async () => {
          if (busy) return;
          const merk = toFEN(pos.s), alt = verlauf.slice();
          if (!await vorfuehrung()) return;
          pos.load(merk); verlauf = alt; busy = false; ctx.select(q => !busy && pos.s.turn === 'w' && pos.s.b[q] && pos.s.b[q] === pos.s.b[q].toUpperCase(),
            (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
          ctx.counter(`${k + 1}/${runden}`); draw(); ctx.say('Weiter geht es mit deiner Stellung.');
        },
        restart: () => { if (!busy) aufgabe('Neu aufgestellt, gleiche Stellung.'); }
      });
    }

    ctx.buttons({});
    if (!st.ohneVorfuehrung && !st.kurz) { if (!await vorfuehrung()) return; }
    ctx.select(q => !busy && pos.s.turn === 'w' && pos.s.b[q] && pos.s.b[q] === pos.s.b[q].toUpperCase(),
      (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    neueAufgabe();
  };

  // ---------- Prüfung des Mattturms, Teil 2: Damenmatt ohne Hilfe ----------
  // Startstellung aus ML.start('Q'): nachweislich gewonnen, matt in 7 oder 8 Zügen bei bestem Spiel. Kein Kasten, kein Tipp,
  // kein Zurücknehmen, keine Kommentare zu den Zügen. Umwege sind erlaubt. Nicht bestanden: Patt, die Dame geht verloren,
  // oder 50 eigene Züge ohne Matt. Liefert { ok, zuege } oder { ok: false, grund, nachtraining }.
  CA.damenmattPruefung = (ctx, st) => new Promise(res => {
    const pos = position(ctx), b = ctx.board;
    let zuege = 0, busy = true, sel = -1;
    // Lehrkraft 19.12.: Nach zwei Fehlversuchen darf das Kind den goldenen Kasten einschalten (ctx.mitHilfe, höchstens Silber)
    const kasten = () => { const m = {}; if (ctx.mitHilfe) for (const q of ML.kasten(pos.s.b)) if (pos.s.b[q] !== 'k') m[q] = 'zone'; return m; };
    pos.load(toFEN(ML.start('Q', 0)));
    ctx.buttons({}); ctx.tray(null); ctx.hearts(null); b.clearArrows();
    const zaehler = () => ctx.counter(`Zug ${zuege}/50`);
    zaehler(); pos.draw(kasten());
    ctx.say((st.typ === 'mattturm' ? 'Teil 2: ' : '') + (ctx.mitHilfe ? 'Setz mit König und Dame matt. Der goldene Kasten zeigt dir, wo der König noch hinkann. Mach ihn kleiner! Du hast 50 Züge.' : 'Setz mit König und Dame matt. Kein Kasten, kein Tipp, kein Zurücknehmen. Du hast 50 Züge.'));
    const ende = async (r, text) => {
      ctx.say(text, r.ok ? 'good' : 'bad');
      if (!await ctx.wait(r.ok ? 1800 : 3200)) return;
      res(r);
    };
    ctx.select(q => !busy && pos.s.turn === 'w' && pos.s.b[q] && pos.s.b[q] === pos.s.b[q].toUpperCase(),
      (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => { sel = q; });
    b.on('move', async (from, to) => {
      if (busy || pos.s.turn !== 'w') return;
      const m = legalMoves(pos.s).find(x => x.from === from && x.to === to);
      if (!m) { ctx.shake(); ctx.say(pos.s.b[from] === 'K' && pseudoMoves(pos.s).some(x => x.from === from && x.to === to) ? 'Die Könige treffen sich nie!' : CA.k4.whyIllegal(pos.s, from, to), 'bad'); sel = -1; pos.draw(kasten()); return; }
      busy = true; sel = -1; b.clearArrows();
      pos.apply(m); zuege++; zaehler();
      const w = T.wert(pos.s);
      if (w.art === 'matt') { pos.draw({ [pos.s.b.indexOf('k')]: 'bad' }); ende({ ok: true, zuege }, `Matt in ${zuege} Zügen!`); return; }
      if (w.art === 'patt') { pos.draw({ [pos.s.b.indexOf('k')]: 'bad' }); ende({ ok: false, grund: 'Patt, das ist nur unentschieden', nachtraining: ['k5-damen-2', 'k5-damenmatt'] }, 'Patt! Der König steht nicht im Schach und kann nicht ziehen. Das ist nur unentschieden.'); return; }
      pos.draw(kasten());
      if (w.art === 'remis' && w.schlaegt) {
        if (!await ctx.wait(700)) return;
        const fang = legalMoves(pos.s).find(x => x.cap);
        b.arrow(fang.from, fang.to, 'bad', 1200); if (!await ctx.wait(800)) return;
        pos.apply(fang); pos.draw();
        ende({ ok: false, grund: 'Die Dame ist verloren gegangen', nachtraining: ['k5-damen-1', 'k5-damenmatt'] }, 'Der schwarze König schlägt deine Dame. Jetzt kann niemand mehr gewinnen.');
        return;
      }
      if (zuege >= 50) { ende({ ok: false, grund: '50 Züge ohne Matt', nachtraining: ['k5-damen-1', 'k5-damen-3'] }, 'Schon 50 Züge ohne Matt: Dann ist die Partie unentschieden (50-Züge-Regel).'); return; }
      if (!await ctx.wait(600)) return;
      const a0 = ML.antwort(pos.s), a = legalMoves(pos.s).find(x => x.from === a0.from && x.to === a0.to);
      b.arrow(a.from, a.to, 'bad', 600);
      if (!await ctx.wait(450)) return;
      pos.apply(a); pos.draw(kasten()); busy = false;
    });
    busy = false;
  });
})();

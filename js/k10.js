// ===== Kapitel 10: Das Große Katzenturnier =====
// zugwahl: einen guten Zug finden (Eröffnungsregeln, Schäfermatt abwehren/erkennen); auch für Schwarz am Zug
// quadrat: Quadratregel – schafft es der Bauer zur Dame?
// partie: ganze Partie gegen den Baron (er gibt bei großem Rückstand auf)
// diplom: Probe-Bauerndiplom mit acht Aufgabentypen wie beim DSB, mit Auswertung für die Lehrkraft
// Braucht app.js, k4.js (position, whyIllegal), taktik.js, taktik-pools.js.
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { shuffle, pick, DER, NAME } = CA, T = window.Taktik;
  const isW = p => p && p === p.toUpperCase();
  const farbe = p => (p ? (isW(p) ? 'w' : 'b') : '');
  const sqName = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1);
  const uci = m => sqName(m.from) + sqName(m.to) + (m.promo || '');
  const knopf = (t, a, w = 64) => `<button class="btn" data-a="${a}" style="width:auto;height:auto;min-width:${w}px">${t}</button>`;
  const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9 };

  // ---------- Einen guten Zug finden ----------
  // runden: { fen, gut: [uci, ...], text, erklaerung, falsch: { uci: Text } }
  function warumSchlecht(s, m) {
    const p = s.b[m.from].toLowerCase(), r = m.to >> 3, f = m.to & 7;
    if (p === 'q' && s.full <= 4) return 'Die Dame nicht zu früh herausbringen! Sie wird sonst gejagt, und du verlierst Zeit.';
    if (p === 'p' && (f === 0 || f === 7)) return 'Randbauern bringen in der Eröffnung wenig. Besser: Mitte besetzen oder Figuren entwickeln.';
    if (p === 'k') return 'Der König bleibt in der Eröffnung zu Hause. Am sichersten ist er nach der Rochade.';
    if (p === 'r') return 'Die Türme kommen später ins Spiel. Zuerst Springer und Läufer!';
    return 'Das ist nicht der beste Zug. Denk an die drei goldenen Regeln: Mitte, Figuren entwickeln, König in Sicherheit.';
  }
  TYPES.zugwahl = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board;
    let k = 0, R, busy = false, versuche; const fehlerIn = new Set(), runden = st.mischen ? shuffle(st.runden) : st.runden;
    function load() {
      R = runden[k]; pos.load(R.fen); busy = false; versuche = CA.VERSUCHE; ctx.hearts(versuche);
      b.set({ flipped: pos.s.turn === 'b' }); pos.draw();
      ctx.counter(`${k + 1}/${runden.length}`);
      ctx.say(R.text);
    }
    ctx.select(q => !busy && farbe(pos.s.b[q]) === pos.s.turn, (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => pos.draw({}, q));
    b.on('move', (from, to) => {
      if (busy) return;
      const ms = legalMoves(pos.s).filter(m => m.from === from && m.to === to);
      if (!ms.length) { ctx.shake(); ctx.say(CA.k4.whyIllegal(pos.s, from, to), 'bad'); pos.draw(); return; }
      const m = ms.find(x => !x.promo || x.promo === 'q') || ms[0], u = uci(m).slice(0, 4);
      if (R.gut.includes(u)) {
        busy = true; pos.apply(m); pos.draw(); k++;
        ctx.say('Richtig! ' + ((R.richtig && R.richtig[u]) || R.erklaerung), 'good'); // R.richtig: eigenes Lob je Zug (Fehlerliste 18.12., F2)
        ctx.later(() => { if (k < runden.length) load(); else ctx.finish(...CA.quizResult(fehlerIn.size, runden.length, true)); }, 3200);
        return;
      }
      fehlerIn.add(k); versuche--; ctx.hearts(versuche); ctx.shake();
      const text = (R.falsch && R.falsch[u]) || warumSchlecht(pos.s, m);
      if (versuche > 0) { ctx.say(text, 'bad'); pos.draw(); return; }
      const L = legalMoves(pos.s).find(x => uci(x).slice(0, 4) === R.gut[0]);
      b.arrow(L.from, L.to, 'good', 2600); ctx.say(text + ' Schau, so geht es gut.', 'bad');
      versuche = CA.VERSUCHE; ctx.hearts(versuche);
    });
    ctx.buttons({ tip: () => { if (busy) return; ctx.say(R.tipp || 'Die drei goldenen Regeln: 1. Besetze die Mitte. 2. Bring Springer und Läufer ins Spiel. 3. Bring deinen König mit der Rochade in Sicherheit.'); } });
    load();
  };

  // ---------- Quadratregel ----------
  // Weiß am Zug, nur Bauer gegen König: Läuft der Bauer durch? (einfache Rechnung, wie im Kopf)
  function quadratAufgabe() {
    for (let t = 0; t < 2000; t++) {
      const f = Math.floor(Math.random() * 8), r = 1 + Math.floor(Math.random() * 5); // Bauer auf Reihe 2–6
      const bauer = r * 8 + f, ziel = 56 + f;
      const kq = Math.floor(Math.random() * 64);
      if (kq === bauer || (kq >> 3) <= r - 1) continue;
      const wk = pick([0, 1, 6, 7]); if (wk === bauer || wk === kq) continue;
      const zuege = 7 - r - (r === 1 ? 1 : 0); // Züge bis zur Umwandlung (Doppelschritt von Reihe 2)
      const abst = Math.max(Math.abs((kq & 7) - f), Math.abs((kq >> 3) - 7));
      // Weiß am Zug: König fängt den Bauern, wenn er höchstens so viele Züge braucht wie der Bauer
      const faengt = abst <= zuege;
      if (Math.abs(abst - zuege) > 2) continue; // nicht zu leicht
      if (Math.abs((kq & 7) - (bauer & 7)) <= 1 && Math.abs((kq >> 3) - (bauer >> 3)) <= 1) continue;
      const b = Array(64).fill(''); b[bauer] = 'P'; b[kq] = 'k'; b[wk] = 'K';
      const s = parseFEN(toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
      if (positionProblems(s).length || inCheck(s) || inCheck({ ...s, turn: 'b' })) continue;
      return { fen: toFEN(s), durch: !faengt, bauer, ziel, zuege, kq };
    }
    return null;
  }
  TYPES.quadrat = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board;
    let k = 0, A; const fehlerIn = new Set();
    ctx.select(() => false);
    function show() {
      A = quadratAufgabe(); pos.load(A.fen); pos.draw();
      ctx.counter(`${k + 1}/${st.runden}`);
      ctx.say(k === 0 ? st.auftrag : 'Weiß ist am Zug. Schafft es der Bauer zur Dame?');
      ctx.tray(knopf('Ja, er schafft es', 'ja', 140) + knopf('Nein, der König fängt ihn', 'nein', 140)).querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => {
        ctx.tray(null); const ok = (x.dataset.a === 'ja') === A.durch; if (!ok) fehlerIn.add(k);
        const zone = {}; const f = A.bauer & 7, r0 = Math.max(A.bauer >> 3, 2), seite = 7 - r0;
        for (let r = r0; r <= 7; r++) for (let c = f - seite; c <= f + seite; c++) if (c >= 0 && c < 8) zone[r * 8 + c] = 'zone';
        pos.draw(zone);
        ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + (A.durch ? 'Der König steht außerhalb des Quadrats und kommt zu spät.' : 'Der König erreicht das Quadrat und fängt den Bauern.') + ' Das Quadrat ist markiert: Steht der König darin (oder kommt er mit seinem Zug hinein), fängt er den Bauern.', ok ? 'good' : 'bad');
        k++; ctx.later(() => { if (k < st.runden) show(); else ctx.finish(...CA.quizResult(fehlerIn.size, st.runden, true)); }, ok ? 3200 : 4800);
      }));
    }
    ctx.buttons({});
    show();
  };

  // ---------- Die ganze Partie ----------
  // Lehrkraft 19.12. (Paket 6): st.gegner = 'mira' für die Generalprobe im Turnierlager (gleiche Regeln wie gegen den Baron)
  TYPES.partie = (ctx, st) => {
    // Lehrkraft 20.12.: K.-o.-Turnier – 1. Runde gegen Makrele, 2. Runde gegen Tatze, Finale gegen den Baron (Namen seit 21.12.)
    const G = ({ mira: { der: 'Mira', den: 'Mira' }, makrele: { der: 'Makrele', den: 'Makrele' }, tatze: { der: 'Tatze', den: 'Tatze' } })[st.gegner] || { der: 'Der Baron', den: 'den Baron' };
    let spiele = 0, g;
    const start = () => {
      ctx.bump(); spiele++;
      g = CA.playGame(ctx, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', {
        level: st.level || 1, randomShare: st.zufall || 0.3, maxPly: 200,
        onMove: s => {
          const w = T.material({ ...s, turn: 'w' });
          ctx.counter(`🐟 ${w > 0 ? '+' + w : w}`);
          if (w >= (st.aufgabe || 10) && s.turn === 'w') { // Der Gegner gibt auf
            g && ctx.later(() => ende({ result: 'w', reason: 'aufgabe' }), 300);
          }
        },
        onEnd: ende
      });
      ctx.say(spiele === 1 ? st.auftrag : 'Neue Partie. Denk an die goldenen Regeln!');
    };
    let fertig = false;
    async function ende(r) {
      if (fertig) return; fertig = true;
      if (r.result === 'w') {
        const text = r.reason === 'aufgabe' ? `${G.der} gibt auf! Du hast viel mehr Material.` : `Matt! Du hast ${G.den} besiegt!`;
        ctx.say(text, 'good'); ctx.later(() => ctx.finish(r.reason === 'mate' || spiele === 1 ? 3 : 2, text), 1500); return;
      }
      const unentschieden = r.result !== 'b';
      const ziel = st.gegner === 'mira' ? 'Wir können die Generalprobe wiederholen.'
        : st.boss ? 'Für den Pokal brauchst du einen Sieg.' : 'Mit einem Sieg kommst du weiter.';
      const text = unentschieden ? 'Remis! Das heißt unentschieden. ' + ziel
        : `${G.der} hat gewonnen. ` + (st.gegner === 'mira' ? ziel : 'Mit deinen elf Orden darfst du diese Runde wiederholen.');
      ctx.say(text, unentschieden ? '' : 'bad');
      if (!await ctx.wait(1500)) return;
      const k = await ctx.overlay(`<h3>Noch eine Partie?</h3><p>${text}</p><p>Schau vor deinem Zug, was ${G.der === 'Der Baron' ? 'der Baron' : G.der} angreift. Wenn du schlägst, wer kann zurückschlagen?</p>`, ['Neue Partie', 'Übersicht']);
      if (k === 0) { fertig = false; start(); } else if (k === 1) CA.showHome();
    }
    ctx.buttons({ restart: () => { fertig = false; start(); } });
    start();
  };

  // ---------- Probe-Bauerndiplom ----------
  // Acht Aufgaben wie beim DSB: Felder zählen, Königszüge, en passant, Rochade, Auswege aus dem Schach,
  // Umwandlung mit Matt, Matt in 2, Matt in 1. Jede Aufgabe zählt einmal (erster Versuch).
  const EP = [
    { fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'd7d5', ja: true, frage: 'Schwarz hat gerade d7–d5 gezogen. Darf Weiß en passant schlagen?' },
    { fen: '4k3/5p2/8/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'f7f6', ja: false, frage: 'Schwarz hat gerade f7–f6 gezogen. Darf Weiß en passant schlagen?' },
    { fen: '4k3/2p5/8/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'c7c5', ja: false, frage: 'Schwarz hat gerade c7–c5 gezogen. Darf der Bauer e5 en passant schlagen?' },
    { fen: '4k3/8/3p4/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'd6d5', ja: false, frage: 'Schwarz hat gerade d6–d5 gezogen. Darf Weiß en passant schlagen?' }
  ];
  function rochadeAufgabe() {
    for (let t = 0; t < 3000; t++) {
      const b = Array(64).fill(''); b[4] = 'K'; b[0] = 'R'; b[7] = 'R'; b[60] = 'k';
      [8, 9, 10, 13, 14, 15].forEach(q => { if (Math.random() < 0.7) b[q] = 'P'; });
      // ein, zwei schwarze Angreifer, manchmal eine eigene Figur im Weg
      for (let i = 0; i < 1 + Math.floor(Math.random() * 2); i++) { let q; do q = 16 + Math.floor(Math.random() * 40); while (b[q]); b[q] = pick(['r', 'b', 'q', 'n']); }
      if (Math.random() < 0.3) b[pick([1, 2, 3, 5, 6])] = pick(['N', 'B']);
      const s = parseFEN(toFEN({ b, turn: 'w', castle: 'KQ', ep: -1, half: 0, full: 1 }));
      if (positionProblems(s).length || inCheck({ ...s, turn: 'b' })) continue;
      const ms = legalMoves(s), kurz = ms.some(m => m.castle === 'k'), lang = ms.some(m => m.castle === 'q');
      const antwort = kurz && lang ? 'beide' : kurz ? 'kurz' : lang ? 'lang' : 'keine';
      if (antwort === 'beide' && Math.random() < 0.7) continue; // die spannenden Fälle bevorzugen
      return { fen: toFEN(s), antwort };
    }
    return null;
  }
  function koenigAufgabe() {
    for (let t = 0; t < 3000; t++) {
      const b = Array(64).fill(''), frei = () => { let q; do q = Math.floor(Math.random() * 64); while (b[q]); return q; };
      b[frei()] = 'K'; b[frei()] = 'k';
      for (const p of shuffle(['r', 'b', 'n', 'q', 'p', 'P', 'N']).slice(0, 3)) { const q = frei(); if (p.toLowerCase() === 'p' && [0, 7].includes(q >> 3)) continue; b[q] = p; }
      const s = parseFEN(toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
      if (positionProblems(s).length || inCheck(s) || inCheck({ ...s, turn: 'b' })) continue;
      const kq = s.b.indexOf('K'), z = [...new Set(legalMoves(s).filter(m => m.from === kq).map(m => m.to))];
      if (z.length < 1 || z.length > 3) continue;
      return { fen: toFEN(s), ziele: z, kq };
    }
    return null;
  }
  const AUFGABEN = ['felder', 'koenig', 'ep', 'rochade', 'auswege', 'umwandlung', 'matt2', 'matt1'];
  const AUFG_NAME = { feldname: 'Feld finden', felder: 'Felder zählen', koenig: 'Königszüge', ep: 'En passant', rochade: 'Rochade', auswege: 'Auswege aus dem Schach', umwandlung: 'Umwandlung mit Matt', matt2: 'Matt in 2 mit zwei Türmen', matt1: 'Matt in 1' };
  const UMWANDLUNG = [
    // Fable 20.12. (D2): nicht immer Springer. Zwei Stellungen mit Dame (ein Turm ließe ein Feld frei), zwei mit Springer; alle nachgerechnet.
    { fen: '4K3/3P4/3pkp2/7R/8/8/8/8 w - - 0 1', loesung: 'd7d8n' }, { fen: '1k6/3P4/K7/8/8/8/8/8 w - - 0 1', loesung: 'd7d8q' },
    { fen: '8/7P/7k/5K2/8/8/8/8 w - - 0 1', loesung: 'h7h8q' }, { fen: '1K6/2P5/pk6/pp6/8/2R5/8/8 w - - 0 1', loesung: 'c7c8n' }
  ];
  TYPES.diplom = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board;
    const reihe = st.kurz ? shuffle(st.aufgaben || AUFGABEN).slice(0, 3) : (st.aufgaben || AUFGABEN); // st.aufgaben: Auswahl (Turnierlager-Prüfung, 14.12.)
    let k = 0, A, art, busy = false, gewaehlt; const ergebnis = [];
    const t0 = Date.now();
    function punkt(ok, erkl) {
      busy = true; ergebnis.push({ art, ok }); ctx.score(ergebnis, reihe.length); ctx.tray(null);
      ctx.say((ok ? 'Richtig! ' : 'Leider falsch. ') + (erkl || ''), ok ? 'good' : 'bad');
      k++; ctx.later(() => (k < reihe.length ? load() : auswertung()), ok ? 1800 : 3600);
    }
    function antworten(opts, richtig, erkl) {
      ctx.tray(opts.map(([t, a]) => knopf(t, a, 90)).join('')).querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => { if (!busy) punkt(x.dataset.a === String(richtig), erkl); }));
    }
    function load() {
      art = reihe[k]; busy = false; gewaehlt = new Set(); b.clearArrows(); ctx.tray(null); b.set({ flipped: false });
      ctx.score(ergebnis, reihe.length); ctx.counter(`Aufgabe ${k + 1}/${reihe.length}`);
      if (art === 'feldname') { // Lehrkraft 14.12. (Turnierlager): ein Feld nach seinem Namen antippen, Grundstellung zur Orientierung
        pos.load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'); pos.draw();
        const frei = Array.from({ length: 32 }, (_, i) => i + 16), alt = ergebnis.filter(x => x.ziel != null).map(x => x.ziel);
        A = { ziel: pick(frei.filter(q => !alt.includes(q))) };
        ctx.say(`Tippe auf das Feld ${sqName(A.ziel)}.`);
      } else if (art === 'felder') {
        const t = pick(['b', 'r', 'q', 'n']), q = Math.floor(Math.random() * 64), b2 = Array(64).fill(''); b2[q] = t.toUpperCase();
        const a = T.angriffe(b2, q); const eig = pick(a), fr = pick(a.filter(x => x !== eig));
        if ((eig >> 3) % 7) b2[eig] = 'P'; else b2[eig] = 'N'; b2[fr] = (fr >> 3) % 7 ? 'p' : 'n';
        const n = T.angriffe(b2, q).filter(x => !b2[x] || !isW(b2[x])).length;
        pos.load(toFEN({ b: b2, turn: 'w', castle: '', ep: -1, half: 0, full: 1 })); pos.draw();
        ctx.say(`Auf wie viele Felder kann ${DER[t]} auf ${sqName(q)} ziehen? (Die eigene Figur versperrt den Weg, die schwarze darf geschlagen werden.)`);
        const o = shuffle([...new Set([n, n + 1, Math.max(0, n - 1), n + 2])]); antworten(o.map(x => [String(x), x]), n, `Es sind ${n} Felder.`);
      } else if (art === 'koenig') {
        A = koenigAufgabe(); pos.load(A.fen); pos.draw();
        ctx.say('Auf welche Felder darf der weiße König ziehen? Tippe alle an, dann auf „Fertig“.');
        ctx.tray(knopf('Fertig', 'fertig', 110)).querySelector('[data-a]').addEventListener('click', () => {
          if (busy) return; const ok = gewaehlt.size === A.ziele.length && A.ziele.every(z => gewaehlt.has(z));
          const m = {}; A.ziele.forEach(z => { m[z] = 'good'; }); pos.draw(m);
          punkt(ok, `Der König darf nach ${A.ziele.map(sqName).join(', ')}.`);
        });
      } else if (art === 'ep') {
        A = pick(EP); pos.load(A.fen); const m = legalMoves(pos.s).find(x => uci(x) === A.vorzug); pos.apply(m); pos.draw(); b.arrow(m.from, m.to, 'bad', 2000);
        ctx.say(A.frage); antworten([['Ja', 'ja'], ['Nein', 'nein']], A.ja ? 'ja' : 'nein', A.ja ? 'Ja: Der Bauer zog zwei Felder und steht jetzt neben dem weißen Bauern.' : 'Nein: En passant geht nur, wenn der Bauer gerade zwei Felder gezogen ist und danach direkt neben deinem Bauern steht.');
      } else if (art === 'rochade') {
        A = rochadeAufgabe(); pos.load(A.fen); pos.draw();
        ctx.say('Beide weißen Türme und der König haben noch nicht gezogen. Welche Rochade ist jetzt erlaubt?');
        antworten([['nur kurz', 'kurz'], ['nur lang', 'lang'], ['beide', 'beide'], ['keine', 'keine']], A.antwort, ({ kurz: 'Erlaubt ist nur die kurze Rochade. ', lang: 'Erlaubt ist nur die lange Rochade. ', beide: 'Erlaubt sind beide Rochaden. ', keine: 'Hier ist keine Rochade erlaubt. ' })[A.antwort] + 'Denk daran: Keine Rochade im Schach, nicht über angegriffene Felder, und zwischen König und Turm muss alles frei sein.');
      } else if (art === 'auswege') {
        const P = escapePuzzleGenerate(pick(['R', 'N', 'B']), pick(['R', 'Q', 'B']), 6) || escapePuzzleGenerate('R', 'R', 6); pos.load(P.fen); pos.draw();
        const n = legalMoves(pos.s).length;
        ctx.say('Der weiße König steht im Schach. Wie viele Züge hat Weiß, um das Schach abzuwehren? (König wegziehen, dazwischenstellen, schlagen)');
        const o = shuffle([...new Set([n, n + 1, Math.max(1, n - 1), n + 2])]); antworten(o.map(x => [String(x), x]), n, `Es sind ${n} Züge.`);
      } else {
        // Lehrkraft 19.12.: Matt in 2 wie Aufgabe 7 des Bauerndiploms: zwei Türme, manchmal einer in Gefahr (treppe2-pool.js)
        const vorrat = art === 'matt2' && window.TAKTIK.treppe2 ? [...window.TAKTIK.treppe2, ...(window.TAKTIK['treppe2.gefahr'] || [])] : window.TAKTIK[art];
        A = art === 'umwandlung' ? pick(UMWANDLUNG) : { ...pick(vorrat) };
        pos.load(A.fen); pos.draw();
        ctx.say(art === 'umwandlung' ? 'Weiß setzt mit einer Umwandlung matt. Zieh den Bauern und wähle die Figur!' : art === 'matt2' ? 'Weiß setzt in 2 Zügen matt. Spiel den ersten Zug!' : 'Weiß setzt in 1 Zug matt. Spiel den Mattzug!');
      }
    }
    ctx.select(q => !busy && ['umwandlung', 'matt2', 'matt1'].includes(art) && isW(pos.s.b[q]), (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => { if (['umwandlung', 'matt2', 'matt1'].includes(art)) pos.draw({}, q); });
    b.on('tap', q => {
      if (!busy && art === 'feldname') {
        const ok = q === A.ziel; pos.draw({ [A.ziel]: 'good', ...(ok ? {} : { [q]: 'bad' }) });
        punkt(ok, ok ? `Das ist ${sqName(A.ziel)}.` : `Du hast ${sqName(q)} angetippt. ${sqName(A.ziel)} ist das grüne Feld: erst der Buchstabe unten, dann die Zahl am Rand.`);
        ergebnis[ergebnis.length - 1].ziel = A.ziel; return;
      }
      if (busy || art !== 'koenig') return;
      if (gewaehlt.has(q)) gewaehlt.delete(q); else gewaehlt.add(q);
      const m = {}; gewaehlt.forEach(z => { m[z] = 'hint'; }); pos.draw(m);
    });
    function zugPruefen(m) {
      const ok = uci(m).slice(0, art === 'umwandlung' ? 5 : 4) === A.loesung.slice(0, art === 'umwandlung' ? 5 : 4);
      if (ok) { pos.apply(m); pos.draw(); } else { const L = legalMoves(pos.s).find(x => uci(x).startsWith(A.loesung.slice(0, 4))); if (L) b.arrow(L.from, L.to, 'good', 3000); }
      punkt(ok, ok ? '' : 'Der grüne Pfeil zeigt die Lösung.');
    }
    b.on('move', (from, to) => {
      if (busy || !['umwandlung', 'matt2', 'matt1'].includes(art)) return;
      const ms = legalMoves(pos.s).filter(m => m.from === from && m.to === to);
      if (!ms.length) { ctx.shake(); ctx.say(CA.k4.whyIllegal(pos.s, from, to) + ' Das zählt noch nicht als Fehler.', 'bad'); pos.draw(); return; }
      if (ms.length > 1 && ms[0].promo) {
        ctx.tray(['q', 'r', 'b', 'n'].map(t => `<button data-p="${t}" style="background-image:url('${PIECE_IMG[t.toUpperCase()]}')" aria-label="${NAME[t]}"></button>`).join(''))
          .querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => { if (!busy) zugPruefen(ms.find(mm => mm.promo === x.dataset.p)); }));
        return;
      }
      zugPruefen(ms.find(x => !x.promo || x.promo === 'q') || ms[0]);
    });
    function auswertung() {
      const richtig = ergebnis.filter(x => x.ok).length, n = reihe.length, bestanden = richtig >= Math.ceil(n * 0.75);
      const min = Math.round((Date.now() - t0) / 60000);
      const liste = ergebnis.map(x => `<tr><td>${x.ok ? '✓' : '✗'}</td><td>${AUFG_NAME[x.art]}</td></tr>`).join('');
      const stars = richtig === n ? 3 : bestanden ? 2 : 0;
      const [gutText, nochText] = st.fertigText || ['Damit bist du bereit für das echte Bauerndiplom!', 'Übe die Aufgaben mit ✗ noch einmal, dann klappt es beim echten Diplom.'];
      ctx.finish(stars, `${richtig} von ${n} Aufgaben richtig (${min} ${min === 1 ? 'Minute' : 'Minuten'}). ` + (bestanden ? gutText : nochText),
        { html: `<table class="diplom-tabelle">${liste}</table><p class="ch-sub">Für die Lehrkraft: ${richtig}/${n}, ${bestanden ? 'bestanden' : 'noch nicht bestanden'}.</p>` });
    }
    ctx.buttons({});
    load();
  };
  CA.k10 = { quadratAufgabe, rochadeAufgabe, koenigAufgabe, EP, UMWANDLUNG, AUFGABEN };
  // Lehrkraft 20.12.2026: Turnierbaum des K.-o.-Turniers (Kapitelseite des Turniers). Die anderen Partien stehen fest:
  // Der Baron wirft Krümel raus und gewinnt seine zweite Runde; ihre Ergebnisse erscheinen, sobald das Kind seine Runde gewonnen hat.
  CA.turnierbaum = () => {
    const g = id => CA.starsOf(id) > 0, name = ((CA.progress().kaetzchen || {}).name || '').trim() || 'Du';
    const vf = g('k10-viertel'), hf = g('k10-halb'), fin = g('k10-partie');
    const spiel = (a, b, sieger) => `<div class="tb-spiel"><span class="${sieger === a ? 'tb-sieg' : sieger ? 'tb-raus' : ''}">${a}</span><span class="${sieger === b ? 'tb-sieg' : sieger ? 'tb-raus' : ''}">${b}</span></div>`;
    return `<div class="turnierbaum" aria-label="Turnierbaum">
      <div class="tb-runde"><b>Erste Runde</b>${spiel(name, 'Makrele', vf ? name : '')}${spiel('Baron', 'Krümel', vf ? 'Baron' : '')}${spiel('Tatze', 'Pirouette', vf ? 'Tatze' : '')}${spiel('Komet', 'Moos', vf ? 'Komet' : '')}</div>
      <div class="tb-runde"><b>Zweite Runde</b>${spiel(vf ? name : '?', vf ? 'Tatze' : '?', hf ? name : '')}${spiel(vf ? 'Baron' : '?', vf ? 'Komet' : '?', hf ? 'Baron' : '')}</div>
      <div class="tb-runde"><b>Finale</b>${spiel(hf ? name : '?', hf ? 'Baron' : '?', fin ? name : '')}${fin ? '<div class="tb-pokal">🏆</div>' : ''}</div>
    </div>`;
  };
})();

// ===== Stationen zur Notation (Vorbereitung auf das Bauerndiplom) =====
// buchstaben: Figurenbuchstaben · aufbau: Stellung nach Text aufbauen · zaehlen: Wie viele Felder?
// zuglesen: Zug in Notation lesen und ausführen · zugschreiben: gezeigten Zug richtig aufschreiben
// nachspielen: berühmte Partie Zug für Zug nachspielen (Mira gegen den Baron)
// Braucht app.js, k4.js (position), notation.js.
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { shuffle, pick, S, DER, NAME } = CA;
  const N = window.Notation;
  const isW = p => p && p === p.toUpperCase();
  const knopf = (t, a) => `<button class="btn" data-a="${a}" style="width:auto;height:auto;min-width:64px">${t}</button>`;
  const BILD = p => (window.PIECE_IMG && window.PIECE_IMG[p]) || '';
  const sqName = N.sqName;

  // Zufällige Stellung mit beiden Königen (legal, Seite am Zug nicht im Schach des Gegners)
  function zufallsStellung(anzahl, turn = 'w', opts = {}) {
    const pool = opts.pool || 'QRRBBNNPPPPqrrbbnnpppp';
    for (let t = 0; t < 2000; t++) {
      const b = Array(64).fill(''), frei = () => { let q; do q = Math.floor(Math.random() * 64); while (b[q]); return q; };
      b[frei()] = 'K'; b[frei()] = 'k';
      for (let i = 0; i < anzahl; i++) {
        const p = pool[Math.floor(Math.random() * pool.length)], q = frei();
        if (p.toLowerCase() === 'p' && ((q >> 3) === 0 || (q >> 3) === 7)) { i--; continue; }
        b[q] = p;
      }
      if (!plausibel(b)) continue; // keine zwei gleichfarbigen Läufer usw.
      const fen = toFEN({ b, turn, castle: '', ep: -1, half: 0, full: 1 }), s = parseFEN(fen);
      if (positionProblems(s).length || !legalMoves(s).length) continue;
      if (opts.ohneSchach && (inCheck(s, 'w') || inCheck(s, 'b'))) continue; // Lehrkraft 6.12.: kein König im Schach
      return s;
    }
    return parseFEN('4k3/8/8/8/8/8/8/4K2R w - - 0 1');
  }
  // Wörter zu einem Zug: „Sbd7“ → „Springer (von der b-Linie) zieht nach d7“
  function inWorten(t) {
    if (t.startsWith('0-0-0')) return 'lange Rochade';
    if (t.startsWith('0-0')) return 'kurze Rochade';
    const m = t.match(/^([KDTLS])?([a-h])?([1-8])?(x)?([a-h][1-8])(=[DTLS])?( e\.p\.)?([+#])?$/);
    if (!m) return t;
    const fig = m[1] ? NAME[N.VON_BUCHSTABE[m[1]]] : 'Bauer';
    let s = fig + (m[2] && m[3] ? ` von ${m[2]}${m[3]}` : m[2] ? ` von der ${m[2]}-Linie` : m[3] ? ` von der ${m[3]}. Reihe` : '');
    s += m[4] ? ` schlägt auf ${m[5]}` : ` zieht nach ${m[5]}`;
    if (m[6]) s += `, wird zu${{ '=D': 'r Dame', '=T': 'm Turm', '=L': 'm Läufer', '=S': 'm Springer' }[m[6]]}`;
    if (m[7]) s += ' (en passant)';
    if (m[8]) s += m[8] === '#' ? ', matt!' : ', Schach!';
    return s;
  }
  CA.notation = { inWorten, zufallsStellung };

  const cap = x => x[0].toUpperCase() + x.slice(1);
  // ---------- Figurenbuchstaben ----------
  // Merkhilfe „T wie Turm“ (Lehrkraft 6.12.): erst alle fünf Buchstaben nacheinander, nach jeder Antwort die passende Karte
  const MERK = { k: ['K', 'König'], q: ['D', 'Dame'], r: ['T', 'Turm'], b: ['L', 'Läufer'], n: ['S', 'Springer'] };
  const merkKarte = t => t === 'p'
    ? `<div class="merk"><span class="merk-bild" style="background-image:url('${(window.PIECE_IMG || {}).P}')"></span><span><b>–</b> Der Bauer hat keinen Buchstaben: nur das Feld, zum Beispiel e4</span></div>`
    : `<div class="merk"><span class="merk-bild" style="background-image:url('${(window.PIECE_IMG || {})[t.toUpperCase()]}')"></span><span><b>${MERK[t][0]}</b> wie <b class="merk-wort">${MERK[t][1]}</b></span></div>`;
  TYPES.buchstaben = (ctx, st) => {
    const b = ctx.board; let k = 0, errors = 0, R;
    const typen = ['k', 'q', 'r', 'b', 'n', 'p'];
    // mit der Erklärung beginnen (Fable W2) und nie zweimal hintereinander dieselbe Figur (Johannes 6.12.)
    // Johannes 9.12.: keine Frage doppelt – jede Kombination aus Art und Figur höchstens einmal
    const alle = ['nennen', 'zeigen'].flatMap(art => typen.map(t => ({ art, t })));
    let runden = alle.slice(0, st.runden);
    for (let v = 0; v < 500; v++) {
      runden = shuffle(alle).slice(0, Math.min(st.runden, alle.length));
      const n0 = runden.findIndex(r => r.art === 'nennen'); if (n0 > 0) [runden[0], runden[n0]] = [runden[n0], runden[0]];
      if (runden.every((r, x) => x === 0 || r.t !== runden[x - 1].t)) break;
    }
    ctx.select(() => false);
    function show() {
      R = runden[k]; ctx.counter(`${k + 1}/${st.runden}`);
      if (R.art === 'nennen') {
        b.set({ pieces: [{ id: 1, p: R.t.toUpperCase(), sq: S('d4') }], items: {}, marks: {} });
        ctx.say(k === 0 && !st.merkhilfe ? st.intro : `Welcher Buchstabe steht für ${({ k: 'den König', q: 'die Dame', r: 'den Turm', b: 'den Läufer', n: 'den Springer', p: 'den Bauern' })[R.t]}?`);
        ctx.tray(['K', 'D', 'T', 'L', 'S', 'kein'].map(x => knopf(x === 'kein' ? 'kein Buchstabe' : x, x)).join(''))
          .querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => antwort(x.dataset.a === (N.BUCHSTABE[R.t] || 'kein'))));
      } else {
        const felder = ['b4', 'c6', 'd3', 'e5', 'f4', 'g6'].map(S), ps = shuffle(typen);
        b.set({ pieces: ps.map((t, j) => ({ id: 10 + j, p: t.toUpperCase(), sq: felder[j] })), items: {}, marks: {} });
        ctx.tray(null);
        ctx.say(R.t === 'p' ? 'Welche Figur hat keinen Buchstaben? Tippe sie an!' : `In der Notation steht „${N.BUCHSTABE[R.t]}“. Tippe die Figur an!`);
        b.on('tap', q => { if (R.art !== 'zeigen') return; const j = felder.indexOf(q); if (j >= 0) antwort(ps[j] === R.t); });
      }
    }
    function antwort(ok) {
      ctx.tray(null); if (!ok) errors++;
      const erkl = R.t === 'p' ? 'Bauern haben keinen Buchstaben: Man schreibt nur das Feld, zum Beispiel e4.' : `${N.BUCHSTABE[R.t]} steht für ${NAME[R.t]}.`;
      ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + erkl, ok ? 'good' : 'bad');
      if (st.merkhilfe) ctx.tray(merkKarte(R.t));
      R.art = 'fertig'; k++;
      ctx.later(() => { if (k < st.runden) show(); else ctx.finish(...CA.quizResult(errors, st.runden)); }, ok ? 1400 : 2600);
    }
    ctx.buttons({});
    if (!st.merkhilfe) { show(); return; }
    (async () => {
      // langsamer (Lehrkraft 6.12.: „wenn das eingesprochen wird, zu schnell“): jede Karte 3,2 s, der Satz steht auch oben
      ctx.say(st.intro);
      if (!await ctx.wait(3500)) return;
      for (const t of ['k', 'q', 'r', 'b', 'n', 'p']) {
        b.set({ pieces: [{ id: 1, p: t.toUpperCase(), sq: S('d4') }], items: {}, marks: {} });
        ctx.tray(merkKarte(t));
        ctx.say(t === 'p' ? 'Der Bauer hat keinen Buchstaben. Man schreibt nur das Feld, zum Beispiel e4.' : `${MERK[t][0]} wie ${MERK[t][1]}.`);
        if (!await ctx.wait(t === 'p' ? 4500 : 3200)) return;
      }
      ctx.tray(null); show();
    })();
  };

  // ---------- Stellung nach Text aufbauen (wie im Diplom) ----------
  TYPES.aufbau = (ctx, st) => {
    const b = ctx.board; let k = 0, errors = 0, ziel, placed, chosen = null, nid = 1, busy = false, gezeigtBauer = false;
    const groessen = st.groessen || [2, 3, 4, 5];
    function neu() {
      // bauernAb: die ersten Stellungen ohne Bauern, danach mit (Johannes 6.12.; im Diplom stehen Bauern nur als Feld da)
      const pool = k < (st.bauernAb || 0) ? (st.pool || 'QRRBBNNPPPPqrrbbnnpppp').replace(/[Pp]/g, '') : st.pool;
      const s = zufallsStellung(groessen[Math.min(k, groessen.length - 1)], 'w', { pool, ohneSchach: true });
      ziel = new Map(); s.b.forEach((p, q) => { if (p) ziel.set(q, p); });
      const T = N.stellungText(s);
      return `Weiß: ${T.weiss}\nSchwarz: ${T.schwarz}`;
    }
    let text;
    function tray() {
      const fig = ['K', 'Q', 'R', 'B', 'N', 'P', 'k', 'q', 'r', 'b', 'n', 'p'];
      const e = ctx.tray(`<div class="aufbau-text">${text.replace('\n', '<br>')}</div><div class="aufbau-fig">${fig.map(p => `<button data-p="${p}" class="${chosen === p ? 'on' : ''}" style="background-image:url('${BILD(p)}')" aria-label="${isW(p) ? 'weiß' : 'schwarz'} ${NAME[p.toLowerCase()]}"></button>`).join('')}${knopf('Fertig!', 'fertig')}</div>`);
      e.querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => { chosen = x.dataset.p; tray(); }));
      e.querySelector('[data-a=fertig]').addEventListener('click', pruefen);
    }
    function draw(marks = {}) { b.set({ pieces: [...placed].map(([q, p]) => ({ id: p.id, p: p.p, sq: q })), items: {}, marks }); }
    function load() {
      text = neu(); placed = new Map(); chosen = null; busy = false;
      ctx.counter(`${k + 1}/${st.runden}`); draw(); tray();
      const bauern = [...ziel.values()].some(p => p === 'P' || p === 'p');
      ctx.say(k === 0 ? st.intro : bauern && !gezeigtBauer ? (gezeigtBauer = true, 'Jetzt sind auch Bauern dabei: Ein Feld ohne Buchstaben ist ein Bauer, zum Beispiel e4.') : 'Bau die nächste Stellung auf.');
    }
    ctx.select(() => false);
    b.on('tap', q => {
      if (busy) return;
      if (placed.has(q)) { placed.delete(q); draw(); return; } // antippen = wegnehmen
      if (!chosen) { ctx.say('Tippe zuerst unten auf eine Figur, dann auf das Feld.'); return; }
      placed.set(q, { id: nid++, p: chosen }); draw();
    });
    function pruefen() {
      const falsch = [], fehlt = [];
      placed.forEach((v, q) => { if (ziel.get(q) !== v.p) falsch.push(q); });
      ziel.forEach((p, q) => { if (!placed.has(q) || placed.get(q).p !== p) fehlt.push(q); });
      if (!falsch.length && !fehlt.length) {
        busy = true; ctx.say('Genau so steht es da!', 'good'); k++;
        ctx.later(() => { if (k < st.runden) load(); else ctx.finish(errors === 0 ? 3 : errors <= 2 ? 2 : 1, errors ? `${errors} ${errors === 1 ? 'Korrektur' : 'Korrekturen'}.` : 'Alles auf Anhieb richtig!'); }, 1300);
        return;
      }
      errors++;
      const m = {}; falsch.forEach(q => m[q] = 'bad'); fehlt.filter(q => !falsch.includes(q)).forEach(q => m[q] = 'hint');
      draw(m);
      ctx.say(`Noch nicht ganz: ${falsch.length ? `${falsch.length} ${falsch.length === 1 ? 'Figur steht' : 'Figuren stehen'} falsch (rot)` : ''}${falsch.length && fehlt.length ? ', ' : ''}${fehlt.length ? `${fehlt.length} ${fehlt.length === 1 ? 'Feld fehlt noch' : 'Felder fehlen noch'} (gelb)` : ''}. Antippen nimmt eine Figur wieder weg.`, 'bad');
    }
    ctx.buttons({ restart: () => { if (!busy) { placed = new Map(); draw(); } } });
    load();
  };

  // ---------- Wie viele Felder? ----------
  TYPES.zaehlen = (ctx, st) => {
    const b = ctx.board; let k = 0, errors = 0;
    const typen = shuffle(['b', 'r', 'q', 'n', 'k', 'b', 'n', 'q']);
    ctx.select(() => false);
    function show() {
      // Lehrkraft 22.12.: als einzelne Stufe (rundeAb, von) gilt die Runde der alten Station
      const kk = k + (st.rundeAb || 0), N = st.von || st.runden, t = typen[k % typen.length], mitHindernis = kk >= N / 2;
      const q = Math.floor(Math.random() * 64);
      // Zweite Hälfte wie im Lehrbuch (Fable W9): eine eigene Figur versperrt den Weg, eine schwarze darf geschlagen werden
      let eigene = -1, fremd = -1;
      if (mitHindernis) for (let v = 0; v < 200; v++) {
        const a = soloMoves(t, q, new Set(), new Set()); if (a.length < 3) break;
        const e1 = pick(a), f1 = pick(a.filter(x => x !== e1));
        eigene = e1; fremd = f1; break;
      }
      const ziele = soloMoves(t, q, new Set(eigene >= 0 ? [eigene] : []), new Set(fremd >= 0 ? [fremd] : [])), n = ziele.length;
      const pieces = [{ id: 1, p: t.toUpperCase(), sq: q }];
      if (eigene >= 0) pieces.push({ id: 2, p: pick(((eigene >> 3) % 7 ? ['P', 'N', 'B'] : ['N', 'B']).filter(x => !(x === 'B' && t === 'b'))), sq: eigene }); // kein zweiter Läufer (könnte dieselbe Feldfarbe haben)
      if (fremd >= 0) pieces.push({ id: 3, p: pick((fremd >> 3) % 7 ? ['p', 'n', 'r'] : ['n', 'r']), sq: fremd });
      b.set({ pieces, items: {}, marks: {} });
      ctx.counter(`${k + 1}/${st.runden}`);
      const zusatz = eigene >= 0 ? ' Die eigene weiße Figur versperrt den Weg, die schwarze darfst du schlagen.' : '';
      ctx.say((k === 0 ? st.intro + ' ' : '') + `${NAME[t]} auf ${sqName(q)}: Auf wie viele Felder kann ${DER[t]} ziehen?` + (eigene >= 0 && kk === Math.ceil(N / 2) ? zusatz : ''));
      if (st.antippen) { antippen(t, q, ziele, pieces); return; }
      const opts = shuffle([...new Set([n, n + 1, Math.max(1, n - 1), n + 2, Math.max(1, n - 2)])].slice(0, 4));
      if (!opts.includes(n)) opts[0] = n;
      ctx.tray(shuffle(opts).map(x => knopf(String(x), x)).join('')).querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => {
        ctx.tray(null); const ok = +x.dataset.a === n; if (!ok) errors++;
        const marks = {}; ziele.forEach(z => marks[z] = 'dot'); b.set({ marks });
        ctx.say((ok ? 'Richtig! ' : `Nicht ganz: Es sind ${n}. `) + 'Die Punkte zeigen alle Felder.', ok ? 'good' : 'bad');
        k++; ctx.later(() => { if (k < st.runden) show(); else ctx.finish(...CA.quizResult(errors, st.runden)); }, ok ? 1800 : 3000);
      }));
    }
    // Lehrkraft 6.12.: Felder antippen statt zählen. Angetippte Felder leuchten; „Fertig“ prüft: grün richtig,
    // rot zu viel, gelb vergessen. Danach steht die Anzahl dabei.
    function antippen(t, q, ziele, pieces) {
      const soll = new Set(ziele), gewaehlt = new Set(); let fertig = false, nurRot = new Set();
      let offen = []; // Nachbessern: vergessene Felder bleiben markiert, bis das Kind sie antippt
      const zeichne = (m = null) => { const marks = m || {}; if (!m) { offen.forEach(z => marks[z] = 'fehlt'); gewaehlt.forEach(z => marks[z] = 'gewaehlt'); } b.set({ pieces, items: {}, marks }); };
      const knopfZeile = () => ctx.tray(`<button class="fertig-knopf" data-a="fertig">Fertig<small>${gewaehlt.size} ${gewaehlt.size === 1 ? 'Feld' : 'Felder'} angetippt</small><span>✓</span></button>`).querySelector('[data-a]').addEventListener('click', pruefe);
      b.on('tap', z => {
        if (fertig || pieces.some(p => p.sq === z && p.p === p.p.toUpperCase())) return;
        if (gewaehlt.has(z)) gewaehlt.delete(z); else gewaehlt.add(z);
        nurRot.delete(z); offen = offen.filter(x => x !== z); zeichne(); if (nurRot.size) { const mm = {}; offen.forEach(x => mm[x] = 'fehlt'); gewaehlt.forEach(x => mm[x] = nurRot.has(x) ? 'zuviel' : 'gewaehlt'); zeichne(mm); } knopfZeile();
      });
      function pruefe() {
        fertig = true; ctx.tray(null);
        const zuviel = [...gewaehlt].filter(z => !soll.has(z)), vergessen = ziele.filter(z => !gewaehlt.has(z)), ok = !zuviel.length && !vergessen.length;
        if (!ok) errors++;
        const m = {}; ziele.forEach(z => m[z] = gewaehlt.has(z) ? 'good' : 'fehlt'); zuviel.forEach(z => m[z] = st.nachbessern ? 'zuviel' : 'bad');
        zeichne(m);
        // Mike 25.12.: „Fast geschafft!“ statt „0 von 1 richtig“. Das Kind bessert auf demselben Brett nach, bis alles stimmt
        if (st.nachbessern && !ok) {
          const f = vergessen.length, v = zuviel.length;
          ctx.say(f && v ? 'Fast geschafft! Gelb fehlt noch, Rot ist zu viel.' : f === 1 ? 'Fast geschafft! Ein Feld fehlt noch. Schau mal auf die Markierung.' : f ? 'Fast geschafft! Ein paar Felder fehlen noch. Schau mal auf die Markierungen.' : v === 1 ? 'Fast geschafft! Ein Feld ist zu viel. Tippe das rote Feld noch einmal an.' : 'Fast geschafft! Tippe die roten Felder noch einmal an.', 'bad');
          offen = vergessen; fertig = false; nurRot = new Set(zuviel); knopfZeile(); return;
        }
        ctx.say(ok ? `Richtig, alle ${ziele.length} Felder!${pieces.length > 1 ? '' : ` ${cap(DER[t])} kontrolliert ${ziele.length} Felder.`}` : `Es sind ${ziele.length} Felder.${vergessen.length ? ` Gelb: ${vergessen.length} vergessen.` : ''}${zuviel.length ? ` Rot: ${zuviel.length} zu viel.` : ''}`, ok ? 'good' : 'bad');
        k++; const weiter = () => { if (k < st.runden) { if (ctx.buehne) b.neueAufgabe(); show(); } else if (st.nachbessern) ctx.finish(CA.sterneNachFehlern(errors), errors ? 'Am Ende stimmt jedes Feld!' : 'Alles auf Anhieb richtig!'); else ctx.finish(...CA.quizResult(errors, st.runden)); };
        if (ctx.buehne) ctx.pfeil().then(da => da && weiter()); // hier gibt es etwas anzuschauen: Das Kind tippt selbst weiter
        else ctx.later(weiter, ok ? 1800 : 3400);
      }
      zeichne(); knopfZeile();
      // Lehrkraft 6.12.: ohne Hindernisse „aufpassen/kontrollieren“; mit eigener und schwarzer Figur bleibt es bei „ziehen“
      const mitFiguren = pieces.length > 1;
      if (ctx.buehne) ctx.say(`Tippe alle Felder an, auf die ${DER[t]} ziehen kann.${mitFiguren ? ' Die weiße Figur steht im Weg, die schwarze darfst du schlagen.' : ''}`);
      else ctx.say((k === 0 ? `${st.intro} Los geht es mit: ${NAME[t]} auf ${sqName(q)}.` : mitFiguren ? `${NAME[t]} auf ${sqName(q)}: Auf welche Felder kann ${DER[t]} ziehen? Tippe sie alle an.` : `${NAME[t]} auf ${sqName(q)}: Auf welche Felder passt ${DER[t]} auf?`) + (mitFiguren && k === Math.ceil(st.runden / 2) ? ' Jetzt stehen noch andere Figuren da: Die eigene weiße Figur versperrt den Weg, dorthin kann sie nicht ziehen, aber sie beschützt sie. Die schwarze darf sie schlagen.' : ''));
    }
    ctx.buttons({});
    show();
  };

  // ---------- Zug lesen ----------
  // st.arten: welche Züge vorkommen: 'zug', 'schlag', 'schach', 'rochade', 'ep', 'umwandlung'
  function passtArt(s, m, art) {
    const n = makeMove(s, m);
    if (art === 'rochade') return !!m.castle;
    if (art === 'ep') return !!m.ep;
    if (art === 'umwandlung') return !!m.promo;
    if (art === 'schach') return inCheck(n) && !m.castle;
    if (art === 'schlag') return !!s.b[m.to] && !inCheck(n);
    return !s.b[m.to] && !m.castle && !m.promo && !inCheck(n);
  }
  const SONDER = {
    rochade: () => pick(['r3k2r/ppp2ppp/2n2n2/8/8/2N2N2/PPP2PPP/R3K2R w KQkq - 0 1', 'r3k2r/pp3ppp/8/8/8/8/PP3PPP/R3K2R w KQkq - 0 1', '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1']),
    ep: () => pick(['4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', '4k3/8/8/1Pp5/8/8/8/4K3 w - c6 0 1', '4k3/8/8/5pP1/8/8/8/4K3 w - f6 0 1']),
    umwandlung: () => pick(['4k3/1P6/8/8/8/8/8/4K3 w - - 0 1', '7k/5P2/8/8/8/8/8/K7 w - - 0 1', '1r2k3/P7/8/8/8/8/8/4K3 w - - 0 1'])
  };
  function aufgabe(art, groesse) {
    for (let t = 0; t < 400; t++) {
      const s = SONDER[art] ? parseFEN(SONDER[art]()) : zufallsStellung(groesse);
      const ms = legalMoves(s).filter(m => passtArt(s, m, art) && (!m.promo || art === 'umwandlung'));
      if (ms.length) { const m = pick(ms); return { s, m, text: N.san(s, m) }; }
    }
    return null;
  }
  // Lehrkraft 7.12.: „bitte normale Schachstellungen … warum sollte jemand Lxg2 spielen?“ Mit st.partien kommen Stellung und
  // Zug aus echten Eröffnungen (geprüft in tests/test-notation.js); gezeigt werden die bisherigen Züge wie auf einem Partieformular.
  const EROEFFNUNGEN = window.EROEFFNUNGEN; // js/eroeffnungen.js
  function partieAufgabe(art) {
    for (let t = 0; t < 80; t++) {
      const E = pick(EROEFFNUNGEN), P = N.partie(E.zuege);
      const kand = P.zuege.map((z, i) => ({ ...z, i })).filter(z => z.i >= 2 && z.vorher.turn === 'w' && passtArt(z.vorher, z.m, art));
      if (kand.length) { const z = pick(kand); return { s: z.vorher, m: z.m, text: N.san(z.vorher, z.m), eroeffnung: E.name, bisher: E.zuege.slice(0, z.i) }; }
    }
    return aufgabe(art, 5);
  }
  // Partieformular: Zugnummer, Weiß, Schwarz. ziel = der Zug, der jetzt gespielt wird (hervorgehoben); letzte = so viele Zeilen
  function formular(bisher, ziel, letzte = 3, kopf = '') {
    const zeilen = []; for (let i = 0; i < bisher.length; i += 2) zeilen.push([i / 2 + 1, bisher[i], bisher[i + 1] || '']);
    if (ziel) { if (bisher.length % 2 === 0) zeilen.push([bisher.length / 2 + 1, `<b style="background:#ffe9a8;padding:0 4px;border-radius:4px">${ziel}</b>`, '']); }
    const gezeigt = zeilen.slice(-letzte), td = 'style="padding:2px 10px;border-bottom:1px solid #d9cba8"';
    return `<div style="margin:0 auto;font:15px/1.5 system-ui,sans-serif;background:#fffdf5;border:2px solid #c9b48a;border-radius:10px;padding:6px 10px;max-width:320px">${kopf}<table style="border-collapse:collapse;width:100%"><tr><th ${td}>Nr.</th><th ${td}>Weiß</th><th ${td}>Schwarz</th></tr>${zeilen.length > gezeigt.length ? `<tr><td ${td}>…</td><td ${td}></td><td ${td}></td></tr>` : ''}${gezeigt.map(([n, w, sw]) => `<tr><td ${td}>${n}.</td><td ${td}>${w}</td><td ${td}>${sw}</td></tr>`).join('')}</table></div>`;
  }
  // Lehrkraft 7.12.: „den gespielten Zug noch mal in groß erscheinen lassen“ – kurz groß über dem Brett
  function grossZeigen(text) {
    const brett = document.querySelector('#board'); if (!brett) return;
    const d = document.createElement('div');
    d.textContent = text; d.className = 'zug-gross';
    d.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(1);font:800 64px/1 system-ui,sans-serif;color:#1d5e3a;background:rgba(255,253,245,.92);border:3px solid #c9b48a;border-radius:18px;padding:10px 26px;pointer-events:none;z-index:20;transition:opacity .5s';
    if (getComputedStyle(brett).position === 'static') brett.style.position = 'relative';
    brett.appendChild(d);
    setTimeout(() => { d.style.opacity = '0'; }, 1400); setTimeout(() => d.remove(), 2000);
  }
  TYPES.zuglesen = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board;
    let k = 0, errors = 0, A, busy = false, versuche;
    const fehlerIn = new Set();
    const arten = Array.from({ length: st.runden }, (_, i) => st.arten[i % st.arten.length]);
    ctx.select(q => !busy && isW(pos.s.b[q]), (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => pos.draw({}, q));
    const notiz = () => (A.bisher ? formular(A.bisher, A.text) : `<div class="notiz">${A.text}</div>`);
    function load() {
      A = st.partien ? partieAufgabe(arten[k]) : aufgabe(arten[k], st.groesse || 5); pos.load(toFEN(A.s)); pos.draw(); busy = false; versuche = CA.VERSUCHE; ctx.hearts(versuche);
      ctx.counter(`${k + 1}/${st.runden}`);
      ctx.say((k === 0 && !st.formular ? st.intro + ' ' : '') + (A.eroeffnung ? `${A.eroeffnung}. Weiß ist am Zug. Spiel den markierten Zug: ${A.text}` : `Spiel diesen Zug: ${A.text}`));
      ctx.tray(notiz());
    }
    function weiter(ok) {
      busy = true; k++;
      ctx.later(() => { if (k < st.runden) load(); else ctx.finish(...CA.quizResult(fehlerIn.size, st.runden, true)); }, ok ? 1500 : 3000);
    }
    function ausfuehren(m) {
      const t = N.san(pos.s, m);
      if (t === A.text) { pos.apply(m); pos.draw(); grossZeigen(A.text); ctx.say(`Richtig: ${A.text} heißt ${inWorten(A.text)}.`, 'good'); weiter(true); return; }
      versuche--; ctx.hearts(versuche); errors++; fehlerIn.add(k); ctx.shake();
      if (versuche > 0) { ctx.say(`Das wäre ${t}. Gesucht ist ${A.text}: ${inWorten(A.text)}.`, 'bad'); pos.draw(); return; }
      b.arrow(A.m.from, A.m.to, 'good', 2400); ctx.say(`So geht ${A.text}: ${inWorten(A.text)}.`, 'bad'); weiter(false);
    }
    b.on('move', (from, to) => {
      if (busy) return;
      const ms = legalMoves(pos.s).filter(m => m.from === from && m.to === to);
      if (!ms.length) { ctx.shake(); ctx.say(CA.k4.whyIllegal(pos.s, from, to), 'bad'); return; }
      if (ms.length > 1) { // Umwandlung: Figur wählen
        busy = true;
        ctx.tray(['q', 'r', 'b', 'n'].map(p => `<button class="btn" data-p="${p}" style="width:auto;height:auto;min-width:64px">${N.BUCHSTABE[p]} = ${NAME[p]}</button>`).join(''))
          .querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => { ctx.tray(notiz()); busy = false; ausfuehren(ms.find(m => m.promo === x.dataset.p)); }));
        return;
      }
      ausfuehren(ms[0]);
    });
    ctx.buttons({ tip: () => { if (busy) return; ctx.say(`${A.text} heißt: ${inWorten(A.text)}.`); } });
    // Lehrkraft 7.12.: „hier auf jeden Fall ein Formular aus dem Turnier zeigen“
    if (st.formular) {
      const beispiel = EROEFFNUNGEN[0].zuege.slice(0, 10);
      const kopf = '<div style="text-align:center;font-weight:700;margin-bottom:2px">Partieformular</div><div style="font-size:13px;color:#6b5a3a;margin-bottom:4px">Turnier im Katzendorf · Weiß: Mira · Schwarz: Krümel</div>';
      ctx.overlay(`<h3>${st.titel}</h3><p>${st.intro}</p>${formular(beispiel, '', 5, kopf)}<p style="margin-top:8px">Zug 3 heißt: Weiß spielt Lc4 (Läufer zieht nach c4), Schwarz antwortet Lc5. Jetzt spielst du Züge aus echten Partien nach.</p>`, ['Los!'])
        .then(i => { if (i >= 0 && ctx.alive()) load(); });
    } else load();
  };

  // ---------- Zug schreiben ----------
  function falsche(s, m, richtig) {
    const out = new Set(), p = s.b[m.from].toLowerCase(), ziel = sqName(m.to);
    const buchst = ['K', 'D', 'T', 'L', 'S'];
    if (p !== 'p' && !m.castle) out.add(richtig.replace(/^[KDTLS]/, pick(buchst.filter(x => x !== N.BUCHSTABE[p]))));
    if (!m.castle) { const f = 'abcdefgh'[((m.to & 7) + 1 + Math.floor(Math.random() * 6)) % 8]; out.add(richtig.replace(ziel, f + ziel[1])); }
    if (richtig.includes('x')) out.add(richtig.replace('x', '')); else if (!m.castle && p !== 'p') out.add(richtig.replace(ziel, 'x' + ziel));
    if (/[+#]$/.test(richtig)) out.add(richtig.slice(0, -1)); else if (!m.castle) out.add(richtig + '+');
    if (m.castle) { out.add(m.castle === 'k' ? '0-0-0' : '0-0'); out.add('K' + ziel); }
    if (p === 'p' && !m.castle) out.add('B' + richtig);
    if (m.promo) out.add(richtig.replace(/=[DTLS]/, '=' + pick(['D', 'T', 'L', 'S'].filter(x => x !== N.BUCHSTABE[m.promo]))));
    if (m.ep) out.add(richtig.replace(' e.p.', ''));
    out.delete(richtig);
    return shuffle([...out]).slice(0, 2);
  }
  TYPES.zugschreiben = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board;
    let k = 0, errors = 0, A;
    const arten = Array.from({ length: st.runden }, (_, i) => st.arten[i % st.arten.length]);
    ctx.select(() => false);
    async function load() {
      A = st.partien ? partieAufgabe(arten[k]) : aufgabe(arten[k], st.groesse || 5); pos.load(toFEN(A.s)); pos.draw();
      ctx.counter(`${k + 1}/${st.runden}`); ctx.tray(A.bisher ? formular(A.bisher, '?') : null);
      ctx.say((k === 0 ? st.intro + ' ' : '') + 'Schau genau hin, welcher Zug gespielt wird …');
      if (!await ctx.wait(1300)) return;
      b.arrow(A.m.from, A.m.to, 'good', 1200);
      if (!await ctx.wait(1100)) return;
      pos.apply(A.m); pos.draw({ [A.m.from]: 'hint', [A.m.to]: 'hint' });
      ctx.say('Wie schreibt man diesen Zug?');
      const opts = shuffle([A.text, ...falsche(A.s, A.m, A.text)]);
      // Johannes 7.12.: Knopf „Nochmal zeigen“ spielt den Zug noch einmal vor
      const e = ctx.tray(opts.map((o, j) => `<button class="btn" data-j="${j}" style="width:auto;height:auto;min-width:96px">${o}</button>`).join('') +
        '<div style="width:100%;text-align:center;margin-top:6px"><button class="btn" data-nochmal="1" style="width:auto;height:auto">↺ Nochmal zeigen</button></div>');
      let zeigt = false;
      e.querySelector('[data-nochmal]').addEventListener('click', async () => {
        if (zeigt) return; zeigt = true;
        pos.load(toFEN(A.s)); pos.draw(); if (!await ctx.wait(500)) return;
        b.arrow(A.m.from, A.m.to, 'good', 1200); if (!await ctx.wait(1100)) return;
        pos.apply(A.m); pos.draw({ [A.m.from]: 'hint', [A.m.to]: 'hint' }); zeigt = false;
      });
      e.querySelectorAll('[data-j]').forEach(x => x.addEventListener('click', () => {
          ctx.tray(null); const ok = opts[+x.dataset.j] === A.text; if (!ok) errors++;
          ctx.say((ok ? 'Richtig! ' : `Nicht ganz. Richtig ist ${A.text}. `) + `${A.text} heißt: ${inWorten(A.text)}.`, ok ? 'good' : 'bad');
          k++; ctx.later(() => { if (k < st.runden) load(); else ctx.finish(...CA.quizResult(errors, st.runden)); }, ok ? 2200 : 3600);
        }));
    }
    ctx.buttons({});
    load();
  };

  // ---------- Partie nachspielen ----------
  // st.partie: Liste der Züge in Kurznotation; st.kommentare: { Halbzugnummer (ab 1): Text }; st.letzterSelbst: den Mattzug ohne Notation finden
  TYPES.nachspielen = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board;
    const P = N.partie(st.partie);
    let i = 0, errors = 0, busy = false, tips = 0, versuche;
    const spr = st.sprecher || 'mira';
    function zettel() {
      // Partieformular: je Zeile ein Zugpaar, der aktuelle Zug hervorgehoben
      let h = '<div class="formular">';
      for (let z = 0; z < st.partie.length; z += 2) {
        const zelle = j => j >= st.partie.length ? '' : (st.letzterSelbst && j === st.partie.length - 1 && i <= j) ? '<span class="zug offen">?</span>' : `<span class="zug${j === i ? ' jetzt' : j < i ? ' fertig' : ''}">${st.partie[j]}</span>`;
        h += `<div class="zeile"><span class="nr">${z / 2 + 1}.</span>${zelle(z)}${zelle(z + 1)}</div>`;
      }
      return h + '</div>';
    }
    function zeige() { ctx.tray(zettel()); const e = document.querySelector('.formular .jetzt'); if (e && e.scrollIntoView) try { e.scrollIntoView({ block: 'nearest' }); } catch (x) { /* egal */ } }
    function auftrag() {
      const farbe = i % 2 === 0 ? 'Weiß' : 'Schwarz';
      if (st.letzterSelbst && i === st.partie.length - 1) return `Jetzt du! Finde den letzten Zug von ${farbe} selbst: Er setzt matt!`;
      return `${farbe} zieht ${st.partie[i]}.`;
    }
    function weiter() {
      versuche = CA.VERSUCHE;
      const k = st.kommentare && st.kommentare[i];
      zeige();
      ctx.say((k ? k + ' ' : '') + auftrag(), k ? 'good' : '');
    }
    ctx.select(q => !busy && pos.s.b[q] && isW(pos.s.b[q]) === (pos.s.turn === 'w'), (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => pos.draw({}, q));
    b.on('move', (from, to) => {
      if (busy) return;
      const soll = P.zuege[i].m;
      const ms = legalMoves(pos.s).filter(m => m.from === from && m.to === to);
      if (!ms.length) { ctx.shake(); ctx.say(CA.k4.whyIllegal(pos.s, from, to), 'bad'); return; }
      const m = ms.find(x => !x.promo || x.promo === soll.promo) || ms[0];
      if (m.from !== soll.from || m.to !== soll.to) {
        errors++; versuche--; ctx.shake(); pos.draw();
        const geschrieben = N.san(pos.s, m);
        if (versuche > 0) ctx.say(st.letzterSelbst && i === st.partie.length - 1 ? 'Das ist noch kein Matt. Schau, welche Felder der König noch hat!' : `Das wäre ${geschrieben}. Lies noch einmal: ${st.partie[i]} heißt ${inWorten(st.partie[i])}.`, 'bad');
        else { b.arrow(soll.from, soll.to, 'good', 2400); ctx.say(`Schau, so geht ${st.partie[i]}: ${inWorten(st.partie[i])}.`, 'bad'); versuche = CA.VERSUCHE; }
        return;
      }
      busy = true; pos.apply(m); i++; pos.draw();
      if (i >= st.partie.length) {
        zeige();
        ctx.say(st.schluss || 'Matt! Partie nachgespielt.', 'good');
        // Befund C-03: Der Schlusstext (Merksatz) steht auch in der Ergebniskarte; vorher legte sich die Karte nach 2 s darüber.
        ctx.later(() => ctx.finish(Math.max(1, (errors === 0 ? 3 : errors <= 3 ? 2 : 1) - (tips > 3 ? 1 : 0)), errors ? `${errors} ${errors === 1 ? 'Fehlversuch' : 'Fehlversuche'}.` : 'Ohne einen einzigen Fehler!', st.schluss ? { html: `<p class="ch-sub">${st.schluss}</p>` } : {}), 2200);
        return;
      }
      ctx.later(() => { busy = false; weiter(); }, 450);
    });
    ctx.buttons({
      tip: () => { if (busy) return; tips++; const soll = P.zuege[i].m; if (st.letzterSelbst && i === st.partie.length - 1 && tips < 2) { ctx.say(st.tippLetzter || 'Welcher Zug lässt dem König kein Feld mehr?'); return; } b.arrow(soll.from, soll.to, 'good', 2200); ctx.say(i === st.partie.length - 1 && st.letzterSelbst ? 'Der grüne Pfeil zeigt den Mattzug.' : `${st.partie[i]}: ${inWorten(st.partie[i])}.`); },
      restart: () => { if (busy) return; pos.load(P.zuege[0].vorher ? toFEN(P.zuege[0].vorher) : 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'); i = 0; pos.draw(); weiter(); }
    });
    pos.load(toFEN(P.zuege[0].vorher)); pos.draw();
    ctx.say(st.intro);
    ctx.later(weiter, 900); // die Erklärung stand schon im Einführungsfenster
  };
})();

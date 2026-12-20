// ===== Damen- und Turmmatt in drei Phasen: Regeln, Startstellungen, Tipps, Vorführungen =====
// Nach der Unterrichtsmethodik der Lehrkraft (Gedanken zu Schachdidaktik, Bild 25 bis 33; Paket A1):
// Damenmatt  1 Einkasten mit dem Springerabstand · 2 an den Rand drängen, bis der König nur noch zwei Felder hat (sonst Patt)
//            3 der eigene König kommt und hilft beim Matt (Todeskuss)
// Turmmatt   1 einkasten und den Raum Schritt für Schritt verkleinern · 2 der König kommt dazu: Opposition, Schach, Wartezug
//            3 am Rand matt setzen, notfalls mit einem Wartezug
// Jeder Zug wird mit der Endspiel-Tabelle (endspiel.js) geprüft. Ein Zug, der den Gewinn behält, ist nie falsch.
// Fehler sind nur Patt und eine Figur, die der König schlagen kann. Ein Umweg wird benannt, aber nicht bestraft.
// Läuft im Browser (window.Mattlehrgang) und in Node.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const T = node ? require('./endspiel.js') : root.Endspiel;
  const C = node ? require('./chess.js') : root;
  const Ek = node ? require('./einkasten.js') : root.Einkasten;
  const { dist } = T;
  const F = q => q & 7, R = q => q >> 3;
  const rand = (rnd, n) => Math.floor(rnd() * n);
  const name = q => 'abcdefgh'[F(q)] + (R(q) + 1);
  const nameIdx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);

  // ---------- Begriffe ----------
  const kasten = b => Ek.kasten(b); // Felder, die der schwarze König noch erreichen kann (inklusive seines eigenen)
  const springer = (a, b) => { const df = Math.abs(F(a) - F(b)), dr = Math.abs(R(a) - R(b)); return (df === 1 && dr === 2) || (df === 2 && dr === 1); };
  // Steht der König am Rand und kommt dort nicht mehr weg? (alle Kastenfelder auf derselben Randlinie wie der König)
  function amRand(b) {
    const bk = b.indexOf('k'), K = [...kasten(b)].filter(q => !b[q] || b[q] === 'k'); // eine ungeschützte weiße Figur zählt hier nicht mit
    const linien = [];
    if (R(bk) === 0) linien.push(q => R(q) === 0); if (R(bk) === 7) linien.push(q => R(q) === 7);
    if (F(bk) === 0) linien.push(q => F(q) === 0); if (F(bk) === 7) linien.push(q => F(q) === 7);
    return linien.some(l => K.every(l));
  }
  // Opposition: Die Könige stehen sich auf einer Linie oder Reihe gegenüber, ein Feld dazwischen
  const opposition = b => { const a = b.indexOf('K'), c = b.indexOf('k'); return dist(a, c) === 2 && (F(a) === F(c) || R(a) === R(c)); };
  const figurFeld = b => b.findIndex(p => p === 'Q' || p === 'R');

  // ---------- Die sechs Phasen ----------
  // ziel(s): ist das Ziel der Phase nach dem weißen Zug erreicht? (s: Schwarz am Zug)
  const PHASEN = {
    'Q1': { fig: 'Q', name: 'Einkasten', ziel: s => amRand(s.b), zielText: 'Phase 1 geschafft: Der König steht am Rand und kommt nicht mehr weg.' },
    'Q2': { fig: 'Q', name: 'An den Rand, ohne Patt', ziel: s => kasten(s.b).size === 2, zielText: 'Stopp! Lass dem König jetzt seine zwei Felder. Deine Dame bleibt stehen, bis dein König zur Hilfe kommt.' },
    'Q3': { fig: 'Q', name: 'Der König hilft', ziel: () => false, zielText: '' },
    'R1': { fig: 'R', name: 'Einkasten', ziel: s => kasten(s.b).size <= 12, zielText: 'Phase 1 geschafft: Der Kasten ist schon ganz klein.' },
    'R2': { fig: 'R', name: 'Opposition und Wartezug', ziel: s => amRand(s.b), zielText: 'Phase 2 geschafft: Der König steht am Rand und kommt nicht mehr weg.' },
    'R3': { fig: 'R', name: 'Am Rand matt setzen', ziel: () => false, zielText: '' },
    'Q': { fig: 'Q', name: 'Damenmatt', ziel: () => false, zielText: '' },
    'R': { fig: 'R', name: 'Turmmatt', ziel: () => false, zielText: '' }
  };

  // ---------- Startstellungen (Weiß am Zug, Gewinn geprüft) ----------
  const leer = () => Array(64).fill('');
  const stellung = b => ({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: null, prev: null });
  const fen = s => C.toFEN(s);
  function zufall(fig, rnd, ok) {
    for (let t = 0; t < 20000; t++) {
      const b = leer(), wk = rand(rnd, 64), wp = rand(rnd, 64), bk = rand(rnd, 64);
      if (new Set([wk, wp, bk]).size < 3 || dist(wk, bk) < 2) continue;
      b[wk] = 'K'; b[wp] = fig; b[bk] = 'k';
      const s = stellung(b);
      if (T.greift(fig, wp, bk, wk)) continue;          // Schwarz steht nicht im Schach
      if (T.wert(s).art !== 'sieg') continue;
      if (dist(wp, bk) < 2) continue;                   // die Figur steht nicht gleich neben dem König
      if (ok(s, { wk, wp, bk })) return s;
    }
    return null;
  }
  const rand2 = q => Math.min(F(q), 7 - F(q), R(q), 7 - R(q));
  const START = {
    // König in der Mitte, großer Kasten
    Q1: (rnd) => zufall('Q', rnd, (s, p) => rand2(p.bk) >= 2 && kasten(s.b).size >= 16 && dist(p.wk, p.bk) >= 3 && !springer(p.wp, p.bk) && springerFelder(s).length > 0),
    // König schon am Rand eingesperrt, Kasten noch drei bis sechs Felder
    Q2: (rnd) => zufall('Q', rnd, (s, p) => { const k = kasten(s.b).size; return amRand(s.b) && k >= 4 && k <= 7 && dist(p.wk, p.bk) >= 4; }),
    // König hat nur noch zwei Felder, der weiße König ist weit weg
    Q3: (rnd) => zufall('Q', rnd, (s, p) => kasten(s.b).size === 2 && dist(p.wk, p.bk) >= 4 && rand2(p.bk) === 0),
    // Damenmatt allein und Prüfung des Mattturms: König in der Mitte, großer Kasten und vergleichbar schwer,
    // bei bestem Spiel beider Seiten matt in 7 oder 8 Zügen (laut Endspiel-Tabelle, also nachweislich gewonnen)
    Q: (rnd) => zufall('Q', rnd, (s, p) => rand2(p.bk) >= 2 && kasten(s.b).size >= 16 && dist(p.wk, p.bk) >= 3 && [13, 15].includes(T.wert(s).halbzuege)),
    R1: (rnd) => zufall('R', rnd, (s, p) => rand2(p.bk) >= 2 && kasten(s.b).size >= 20 && dist(p.wk, p.bk) >= 3),
    // Der Turm sperrt den König auf einer Seite ein, aber er steht noch nicht am Rand; der weiße König steht auf der anderen Seite
    R2: (rnd) => zufall('R', rnd, (s, p) => {
      const k = kasten(s.b).size; if (k > 12 || k < 4 || amRand(s.b) || rand2(p.bk) < 1) return false;
      return !kasten(s.b).has(p.wk) && dist(p.wk, p.bk) >= 3 && dist(p.wk, p.wp) <= 3;
    }),
    // König am Rand eingesperrt, der weiße König ist noch zwei bis vier Felder entfernt
    R3: (rnd) => zufall('R', rnd, (s, p) => amRand(s.b) && dist(p.wk, p.bk) >= 3 && dist(p.wk, p.bk) <= 5 && kasten(s.b).size >= 2),
    R: (rnd) => zufall('R', rnd, (s, p) => rand2(p.bk) >= 2 && kasten(s.b).size >= 20 && dist(p.wk, p.bk) >= 3)
  };
  // Feste Stellungen aus den Bildern der Lehrkraft (Turmmatt mit Wartezug, Bild 31 und 29)
  const FEST = {
    R3: ['8/8/8/8/8/1KR5/8/1k6 w - - 0 1', '8/8/8/8/8/3K4/2R5/k7 w - - 0 1']
  };
  function start(phase, k = 0, rnd = Math.random) {
    const fest = FEST[phase];
    if (fest && k < fest.length && k % 2 === 1) return C.parseFEN(fest[(k - 1) / 2]); // jede zweite Aufgabe aus den Bildern
    return START[phase](rnd) || C.parseFEN(fest ? fest[0] : phase[0] === 'Q' ? '8/8/8/3k4/8/8/8/Q3K3 w - - 0 1' : '8/8/8/3k4/8/8/8/R3K3 w - - 0 1');
  }

  // ---------- Damenmatt, Phase 3: Wie viele Königszüge noch, bis die Dame matt setzen kann? ----------
  // Die Dame bleibt stehen und hält den König auf seinen zwei Feldern fest; der weiße König läuft heran.
  // Ergebnis: kleinste Zahl weißer Königszüge, nach denen Weiß sicher ein Matt in 1 hat (Schwarz wehrt sich bestens),
  // oder Infinity, wenn es mit stehender Dame nicht geht.
  function mattIn1(s) { return T.zuege(s).some(m => T.nachZug(s, m).art === 'matt'); }
  const WEG = new Map(); // Zwischenspeicher über alle Aufrufe: Schlüssel weißer König, Dame, schwarzer König, Resttiefe
  function koenigsweg(s, tiefe = 8) {
    if (WEG.size > 200000) WEG.clear();
    const wp = figurFeld(s.b);
    function weiss(st, d) {
      const wk = st.b.indexOf('K'), bk = st.b.indexOf('k');
      const key = ((wk * 64 + wp) * 64 + bk) * 16 + d;
      const c = WEG.get(key); if (c !== undefined) return c;
      let best;
      if (mattIn1(st)) best = 0;
      else if (d === 0) best = Infinity;
      else {
        WEG.set(key, Infinity); best = Infinity;
        for (const m of T.zuege(st)) {
          if (m.from !== wk) continue;
          const n = T.ziehe(st, m), w = T.wert(n);
          if (w.art !== 'sieg' || kasten(n.b).size > 2) continue;
          let worst = 0;
          for (const a of T.zuege(n)) { const v = weiss(T.ziehe(n, a), d - 1); if (v > worst) worst = v; if (worst >= best - 1) break; }
          if (1 + worst < best) best = 1 + worst;
        }
      }
      WEG.set(key, best); return best;
    }
    return weiss(s, tiefe);
  }

  // Kleinster Kasten, den ein gewinnender weißer Zug erreichen kann (wächst der Kasten bei jedem Zug, ist das kein Umweg)
  function kleinsterKasten(s) {
    let min = Infinity;
    for (const m of T.zuege(s)) { const n = T.ziehe(s, m); if (T.wert(n).art === 'sieg') min = Math.min(min, kasten(n.b).size); }
    return min;
  }
  const brettKey = s => s.b.join(',') + s.turn;

  // ---------- Einen weißen Zug beurteilen ----------
  // Ergebnis: { art, text, gut } mit art = 'matt' | 'patt' | 'haengt' | 'ziel' | 'gut' | 'gleich' | 'umweg'
  function beurteile(phase, s, m, roh = false) {
    const r = beurteileRoh(phase, s, m);
    if (roh || r.art !== 'umweg') return r;
    // Ein Umweg ist es nur, wenn es einen besseren Zug gegeben hätte
    const besser = T.zuege(s).some(x => (x.from !== m.from || x.to !== m.to) && !['umweg', 'patt', 'haengt'].includes(beurteileRoh(phase, s, x).art));
    return besser ? r : { ...r, art: 'gleich', text: 'In Ordnung. Einen besseren Zug gab es hier nicht.' };
  }
  function beurteileRoh(phase, s, m) {
    const fig = PHASEN[phase].fig, DIE = fig === 'Q' ? 'die Dame' : 'den Turm', Die = fig === 'Q' ? 'Die Dame' : 'Der Turm';
    const n = T.ziehe(s, m), w = T.wert(n);
    if (w.art === 'matt') return { art: 'matt', n };
    if (w.art === 'patt') return { art: 'patt', n, text: 'Patt! Der schwarze König kann nicht mehr ziehen, steht aber nicht im Schach. Das ist unentschieden. Lass ihm immer ein Feld, bis du matt setzen kannst.' };
    if (w.art !== 'sieg') return { art: 'haengt', n, text: `Vorsicht: Der schwarze König kann ${DIE} schlagen, weil ihn niemand beschützt. Dann ist nur noch Remis.` };
    const kv = kasten(s.b).size, kn = kasten(n.b).size;
    const wk0 = s.b.indexOf('K'), wk1 = n.b.indexOf('K'), bk = s.b.indexOf('k');
    const koenig = m.from === wk0, naeher = dist(wk1, bk) < dist(wk0, bk);
    if (PHASEN[phase].ziel(n)) return { art: 'ziel', n, gut: true, text: PHASEN[phase].zielText };
    // Fortschritt misst die Tabelle: d0 = Halbzüge bis Matt vorher (Weiß am Zug), d1 = danach (Schwarz am Zug).
    // Bester Zug: d1 = d0 - 1. Rückschritt (Umweg): d1 > d0, das Matt ist danach weiter weg als vorher.
    const d0 = T.wert(s).halbzuege, d1 = w.halbzuege;
    // Umweg: das Matt ist danach klar weiter weg als vorher (in den Turm- und Gesamtaufgaben mit etwas Spielraum)
    const umweg = d1 > d0 + (['R2', 'R3', 'Q', 'R'].includes(phase) ? 2 : 0);
    if ((phase === 'Q3' || (phase === 'Q' && kv <= 2)) && kn <= 2) {
      const vor = koenigsweg(s), nach = vor === Infinity ? Infinity : (() => { let worst = 0; for (const a of T.zuege(n)) { const v = koenigsweg(T.ziehe(n, a)); if (v > worst) worst = v; } return worst; })();
      if (vor < Infinity) {
        if (koenig && nach < vor) return { art: 'gut', n, gut: true, text: 'Gut, dein König kommt näher. Die Dame wartet, bis er hilft.' };
        if (koenig) return { art: 'umweg', n, text: 'Umweg: So kommt dein König nicht näher an den schwarzen König heran. Du kannst den Zug zurücknehmen.' };
        return { art: 'gleich', n, text: 'Die Dame hält den König schon fest. Jetzt ist dein König dran: Hol ihn heran.' };
      }
    }
    const methode = // was die Lehrkraft in der Phase lehrt, ist immer richtig, auch wenn es nicht der kürzeste Weg ist
      ((phase === 'Q1' || phase === 'Q') && !koenig && springer(m.to, bk) && kn <= kv) ? 'springer'
      : (kn < kv && phase !== 'Q3' && phase !== 'R3') ? 'kleiner'
      : (fig === 'R' && !koenig && C.inCheck(n) && opposition(n.b) && kn < kv) ? 'oppSchach'
      : (fig === 'R' && koenig && opposition(n.b) && kn <= kv) ? 'opposition'
      : (koenig && naeher && kn <= Math.max(kv, 2)) ? 'naeher'
      : null;
    let art, text;
    if (methode) {
      art = 'gut';
      text = {
        springer: kn < kv ? 'Springerabstand! Der Kasten ist kleiner geworden.' : 'Springerabstand. Der König muss gleich weiter zurück.',
        kleiner: phase === 'Q2' ? 'Gut, der Kasten ist kleiner geworden. Achte darauf, dass der König noch ein Feld frei hat.' : 'Gut, der Kasten ist kleiner geworden.',
        oppSchach: 'Opposition und Schach! Der König muss eine Reihe zurück.',
        opposition: 'Opposition! Die Könige stehen sich gegenüber, ein Feld dazwischen.',
        naeher: fig === 'Q' ? 'Gut, dein König kommt näher und hilft der Dame.' : 'Gut, dein König kommt näher und hilft dem Turm.'
      }[methode];
    } else if (umweg || ((phase === 'R1' || phase === 'R2') && kn > kv && kleinsterKasten(s) <= kv)) {
      art = 'umweg';
      text = kn > kv ? 'Umweg: Der König hat wieder mehr Platz. Das ist kein Fehler, aber du kannst den Zug zurücknehmen.'
        : 'Umweg: Dieser Zug bringt dich dem Matt nicht näher. Das ist kein Fehler, aber du kannst den Zug zurücknehmen.';
    } else if (!koenig && fig === 'R' && kn === kv && d1 < d0) {
      art = 'gut'; text = 'Ein Wartezug: Der Turm bleibt auf seiner Linie und wartet, bis der schwarze König in die Opposition gehen muss.';
    } else if (d1 < d0) {
      art = 'gut'; text = 'Guter Zug, du kommst dem Matt näher.';
    } else {
      art = 'gleich'; text = phase === 'Q1' ? 'Der Zug ist in Ordnung. Schneller geht es mit dem Springerabstand.' : 'Der Zug ist in Ordnung.';
    }
    return { art, n, text, gut: art === 'gut' };
  }

  // ---------- Tipp: ein guter Zug, passend zur Phase ----------
  // Nur Züge, die den Gewinn behalten; geordnet nach dem Ziel der Phase, dann nach dem kürzesten Weg zum Matt
  function tipp(phase, s, gesehen = null) {
    const d0 = T.wert(s).halbzuege;
    // In den Phasen mit fester Methode (Springerabstand, Kasten verkleinern, König heranführen) zählt zuerst die Methode,
    // auch wenn der Weg dadurch ein paar Halbzüge länger wird; sonst nie ein Umweg.
    const methode = ['Q1', 'Q2', 'Q3', 'R1'].includes(phase);
    const ms = T.weisseZuege(s).filter(m => m.w.art === 'matt' || (m.w.art === 'sieg' && (methode || m.w.halbzuege <= d0 + 2)));
    if (!ms.length) return null;
    const matt = ms.find(m => m.w.art === 'matt'); if (matt) return { ...matt, grund: 'matt' };
    const bk = s.b.indexOf('k'), wk = s.b.indexOf('K'), kv = kasten(s.b).size;
    const best = ms[0].w.halbzuege;
    const punkte = m => {
      const n = T.ziehe(s, m), kn = kasten(n.b).size, koenig = m.from === wk;
      const umweg = m.w.halbzuege - best; // wie viele Halbzüge länger als der kürzeste Weg
      if (phase === 'Q1') return (springer(m.to, bk) && !koenig && kn <= kv ? 0 : 20) + kn + umweg * 2;
      if (phase === 'Q2') return (koenig ? 20 : 0) + kn * 6 + umweg;
      if (phase === 'Q3' || (phase === 'Q' && kv <= 2)) {
        if (kn > Math.max(2, kv)) return 1000 + umweg;
        if (!koenig) return 500 + umweg; // die Dame zieht nur, wenn es mit dem König allein nicht weitergeht
        let worst = 0; for (const a of T.zuege(n)) { const v = koenigsweg(T.ziehe(n, a)); if (v > worst) worst = v; }
        return worst === Infinity ? 800 + umweg : worst * 10 + umweg;
      }
      if (phase === 'R1' || phase === 'R2') return umweg * 4 + kn + (kn > kv ? 20 : 0);
      return umweg; // R3, Q, R: der kürzeste Weg, die Erklärung kommt aus beurteile()
    };
    // Der Tipp zeigt nie einen Zug, den beurteile() einen Umweg nennen würde
    let kand = ms.filter(m => beurteile(phase, s, m).art !== 'umweg');
    if (!kand.length) kand = T.weisseZuege(s).filter(m => m.w.art === 'sieg' && beurteile(phase, s, m).art !== 'umweg');
    let b = null, bv = Infinity;
    for (const m of (kand.length ? kand : ms)) { const v = punkte(m) + (gesehen && gesehen.has(brettKey(T.ziehe(s, m))) ? 60 : 0); if (v < bv) { bv = v; b = m; } }
    return { ...b, grund: beurteile(phase, s, b).art };
  }
  // Antwort von Schwarz: längster Widerstand, bei Gleichstand der größte Kasten
  const antwort = (s, rnd = Math.random) => T.schwarzZug(s, n => kasten(n.b).size, rnd);
  // Felder im Springerabstand, auf die die Dame sicher ziehen kann (Hilfe in Phase 1)
  function springerFelder(s) {
    const bk = s.b.indexOf('k'), wp = figurFeld(s.b);
    return T.zuege(s).filter(m => m.from === wp && springer(m.to, bk) && T.nachZug(s, m).art === 'sieg').map(m => m.to);
  }
  // Felder, auf denen der weiße König in Opposition stünde (Hilfe im Turmmatt, Phase 2)
  function oppositionsFelder(s) {
    const bk = s.b.indexOf('k'), K = kasten(s.b), out = [];
    for (const [df, dr] of [[0, 2], [0, -2], [2, 0], [-2, 0]]) {
      const f = F(bk) + df, r = R(bk) + dr; if (f < 0 || f > 7 || r < 0 || r > 7) continue;
      const q = r * 8 + f; if (!K.has(q) && !s.b[q]) out.push(q);
    }
    return out;
  }

  // ---------- Vorführungen ----------
  // Feste, geprüfte Zugfolgen mit Erklärungen (tests/test-mattlehrgang.js spielt sie nach).
  // Schritt: { z: 'd1d3', t: 'Text' } – Weiß und Schwarz abwechselnd; ohne z nur ein Satz zur Stellung.
  // { patt: 'f3f2' } zeigt kurz, welcher Zug Patt wäre, und nimmt ihn sofort wieder zurück.
  const VORFUEHRUNG = {
    Q1: { szenen: [{
      fen: '8/8/8/4k3/8/8/8/1K1Q4 w - - 0 1',
      start: 'Schau zu. Der goldene Kasten zeigt alle Felder, die der schwarze König noch erreichen kann. Er soll immer kleiner werden.',
      schritte: [
        { z: 'd1d7', t: 'Die Dame zieht dem grünen Pfeil nach auf d7. Dort steht sie genau einen Springersprung vom König entfernt: Springerabstand. Ihre zwei Linien (rot gestreift) rahmen den Käfig ein.' },
        { z: 'e5e4', t: 'Der König weicht aus. Sieh dir den Kasten an: Er ist schon kleiner.' },
        { z: 'd7d6', t: 'Wieder Springerabstand. Die Dame folgt dem König wie ein Schatten.' },
        { z: 'e4e3', t: 'Der König muss weiter zurück.' },
        { z: 'd6d5', t: 'Springerabstand. Der Kasten schrumpft.' },
        { z: 'e3e2', t: 'Gleich ist der König am Rand.' },
        { z: 'd5d4', t: 'Springerabstand. Der König hat kaum noch Platz.' },
        { z: 'e2f1', t: 'Jetzt steht er am Rand.' },
        { z: 'd4d2', t: 'Der König steht am Rand, also sofort einsperren! Dame auf die zweite Reihe: Jetzt kommt er nicht mehr weg. Das ist die halbe Miete.' }
      ],
      ende: 'Phase 1 geschafft: Mit dem Springerabstand hat die Dame den König an den Rand gedrängt.'
    }] },
    Q2: { szenen: [{
      fen: '8/8/8/8/8/8/3Q4/1K4k1 w - - 0 1',
      start: 'Der König steht am Rand. Jetzt macht die Dame den Kasten noch kleiner, aber vorsichtig.',
      schritte: [
        { z: 'd2e2', t: 'Die Dame zieht nach e2. Jetzt hat der König nur noch zwei Felder: g1 und h1 (grün).' },
        { t: 'Stopp! Hat der König nur noch zwei Felder, macht die Dame den Kasten nicht noch kleiner.' },
        { z: 'g1h1', t: 'Der König pendelt zwischen g1 und h1.' },
        { patt: 'e2f2', t: 'Achtung, Falle! Zieht die Dame nach f2, kann der König nicht mehr ziehen. Er steht aber nicht im Schach. Das ist Patt, und Patt ist unentschieden.' },
        { t: 'Deshalb bleibt die Dame auf e2 stehen. Sie hält den König fest, bis dein König zum Helfen kommt.' }
      ],
      ende: 'Merke: Lass dem König zwei Felder. Noch enger ist Patt.'
    }] },
    Q3: { szenen: [{
      fen: '8/8/8/8/8/8/4Q3/1K5k w - - 0 1',
      start: 'Die Dame hält den König auf zwei Feldern fest. Jetzt kommt der weiße König zum Helfen. Die Dame bleibt stehen.',
      schritte: [
        { z: 'b1c1', t: 'Dein König geht los.' },
        { z: 'h1g1', t: 'Der schwarze König pendelt hin und her.' },
        { z: 'c1d2', t: 'Schritt für Schritt näher.' },
        { z: 'g1h1' },
        { z: 'd2e3', t: 'Noch näher.' },
        { z: 'h1g1' },
        { z: 'e3f3', t: 'Jetzt steht dein König auf f3. Von dort beschützt er das Feld g2.' },
        { z: 'g1h1', t: 'Der schwarze König muss wieder nach h1.' },
        { z: 'e2g2', t: 'Dame nach g2: Schach! Der König kann die Dame nicht schlagen, weil dein König sie beschützt. Matt!' }
      ],
      ende: 'Das ist der Todeskuss: Die Dame steht direkt vor dem König, und dein König beschützt sie.'
    }] },
    R1: { szenen: [{
      fen: '8/8/8/3k4/8/8/8/1K5R w - - 0 1',
      start: 'Der Turm baut eine Wand. Über diese Wand darf der schwarze König nicht.',
      schritte: [
        { z: 'h1e1', t: 'Der Turm zieht auf die e-Linie. Rechts davon darf der König nicht mehr hin. Der Kasten wird kleiner.' },
        { z: 'd5c5', t: 'Der König weicht nach links aus.' },
        { z: 'e1d1', t: 'Die Wand rückt eine Linie näher: jetzt die d-Linie.' },
        { z: 'c5b4', t: 'Der König hat schon weniger Platz.' },
        { z: 'd1c1', t: 'Noch eine Linie näher. Der Turm steht neben deinem König, so ist er beschützt.' }
      ],
      ende: 'Phase 1 geschafft. Wichtig: Der Turm bleibt weit weg vom schwarzen König, oder dein König beschützt ihn.'
    }] },
    R2: { szenen: [{
      fen: '8/8/3k4/7R/8/4K3/8/8 w - - 0 1',
      start: 'Der Turm hält die Wand auf der fünften Reihe. Allein schafft er nicht mehr. Jetzt hilft dein König.',
      schritte: [
        { z: 'e3e4', t: 'Dein König kommt näher, bis direkt unter die Wand.' },
        { z: 'd6e6', t: 'Der schwarze König steht deinem König gegenüber, ein Feld dazwischen. Das heißt Opposition.' },
        { z: 'h5h6', t: 'Jetzt gibt der Turm Schach! Nach vorn kann der König nicht, dort wacht dein König. Er muss eine Reihe zurück.' },
        { z: 'e6d7', t: 'Der König weicht zurück. Die Wand steht jetzt auf der sechsten Reihe.' }
      ],
      ende: 'So geht es Reihe für Reihe: König in die Opposition, dann Schach mit dem Turm.'
    }, {
      fen: '8/3k4/7R/4K3/8/8/8/8 w - - 0 1',
      start: 'Und wenn die Könige nicht gegenüberstehen? Dann macht der Turm einen Wartezug.',
      schritte: [
        { z: 'h6g6', t: 'Wartezug: Der Turm bleibt auf seiner Reihe und verrät nichts. Jetzt muss Schwarz ziehen.' },
        { z: 'd7e7', t: 'Der schwarze König geht in die Opposition.' },
        { z: 'g6g7', t: 'Schach! Der König muss auf die letzte Reihe.' },
        { z: 'e7d8', t: 'Jetzt steht der König am Rand.' }
      ],
      ende: 'Phase 2 geschafft: Opposition, Schach und, wenn nötig, ein Wartezug.'
    }] },
    R3: { szenen: [{
      fen: '8/8/8/8/8/3K4/2R5/k7 w - - 0 1',
      start: 'Der König steht am Rand und hat nur noch zwei Felder. Jetzt geht dein König vor.',
      schritte: [
        { z: 'd3c3', t: 'Dein König kommt näher.' },
        { z: 'a1b1', t: 'Der schwarze König hat nur noch b1 und a1.' },
        { z: 'c3b3', t: 'Opposition: Dein König steht dem schwarzen König gegenüber.' },
        { z: 'b1a1' },
        { z: 'c2c1', t: 'Turm nach c1: Schach, und der König kann nirgends mehr hin. Matt!' }
      ],
      ende: 'Die Könige stehen sich gegenüber, der Turm gibt am Rand Schach: Matt.'
    }, {
      fen: '8/8/8/8/8/1KR5/8/1k6 w - - 0 1',
      start: 'Hier stehen sich die Könige schon gegenüber. Aber Turm nach c1 wäre kein Matt: Der König würde den Turm schlagen.',
      schritte: [
        { z: 'c3c7', t: 'Darum ein Wartezug: Der Turm bleibt auf der c-Linie, aber weit weg.' },
        { z: 'b1a1', t: 'Der schwarze König muss nach a1, ein anderes Feld hat er nicht.' },
        { z: 'c7c1', t: 'Jetzt Turm nach c1. Matt!' }
      ],
      ende: 'Merke: Passt es noch nicht, hilft ein Wartezug mit dem Turm. Aber Vorsicht: Lass dem König immer ein Feld, bis zum Matt.'
    }] }
  };

  function vorfuehrungPruefen(key) {
    const V = VORFUEHRUNG[key]; if (!V) return { fehler: ['fehlt'], enden: [] };
    const fehler = [], enden = [];
    for (const sz of V.szenen) {
      let s = C.parseFEN(sz.fen);
      if (C.positionProblems(s).length) fehler.push('Stellung unmöglich: ' + sz.fen);
      for (const sch of sz.schritte) {
        const zug = sch.patt || sch.z; if (!zug) continue;
        const m = C.legalMoves(s).find(x => name(x.from) + name(x.to) === zug);
        if (!m) { fehler.push('unmöglich: ' + zug + ' in ' + fen(s)); break; }
        if (sch.patt) { if (T.nachZug(s, m).art !== 'patt') fehler.push('kein Patt: ' + zug); continue; }
        if (s.turn === 'w') { const w = T.nachZug(s, m).art; if (w !== 'sieg' && w !== 'matt') fehler.push('verschenkt den Gewinn: ' + zug); }
        s = C.makeMove(s, m);
      }
      enden.push(s);
    }
    return { fehler, enden };
  }

  const API = { brettKey, kleinsterKasten, koenigsweg, PHASEN, kasten, springer, amRand, opposition, start, beurteile, tipp, antwort, springerFelder, oppositionsFelder, VORFUEHRUNG, vorfuehrungPruefen, name, nameIdx, START, FEST };
  if (node) module.exports = API; else root.Mattlehrgang = API;
})(typeof window !== 'undefined' ? window : globalThis);

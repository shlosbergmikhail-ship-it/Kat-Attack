// ===== Das große Erdbeben und das Nachbeben (Lehrkraft 21.12.2026, Idee nach „Owlys Überquerung“) =====
// Zusatzstufen zur Grundstellung auf dem Dorfplatz. Die acht weißen Figuren der ersten Reihe (ohne Bauern) liegen über das
// Brett verstreut. Das Kind bringt sie mit echten Zügen zurück in die Grundstellung, in selbst gewählter Reihenfolge.
// Beim Nachbeben liegen zusätzlich Hindernisse (Felsbrocken, Pfützen, Baumstämme, Kisten) auf dem Brett: Nur der Springer
// springt darüber, alle anderen Figuren müssen außen herum. Die eigenen Figuren können sich gegenseitig im Weg stehen.
// Lösbar ist jede Aufgabe garantiert: Sie entsteht aus der Grundstellung durch zufällige regelgerechte Züge (nach dem
// Legen der Hindernisse), und jeder Zug lässt sich genau so zurückziehen.
// Kein Zeitdruck. Zugzähler, Rückgängig, abschaltbare Hilfspunkte, dieselbe Aufgabe noch einmal mit weniger Zügen.
// Läuft im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const HOME = { R: [0, 7], N: [1, 6], B: [2, 5], Q: [3], K: [4] };
  const GRUND = 'RNBQKBNR'.split('');
  const ART = ['trFels', 'trPfuetze', 'trStamm', 'trKiste', 'trTopf', 'trZiegel']; // gemalte Trümmer (Lehrkraft 24.12.): Felsbrocken, Pfütze, Baumstamm, Kiste, Blumentopf, Dachziegel
  const on = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
  const RICHT = { R: [[1, 0], [-1, 0], [0, 1], [0, -1]], B: [[1, 1], [1, -1], [-1, 1], [-1, -1]] };
  RICHT.Q = RICHT.R.concat(RICHT.B);
  const SPR = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const KOE = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  // Zielfelder einer Figur von dort aus; besetzt = Hindernisse und die anderen eigenen Figuren
  function ziele(p, von, besetzt) {
    const f0 = von & 7, r0 = von >> 3, out = [];
    if (p === 'N' || p === 'K') {
      for (const [df, dr] of p === 'N' ? SPR : KOE) { const f = f0 + df, r = r0 + dr; if (on(f, r) && !besetzt.has(r * 8 + f)) out.push(r * 8 + f); }
      return out;
    }
    for (const [df, dr] of RICHT[p]) {
      let f = f0 + df, r = r0 + dr;
      while (on(f, r) && !besetzt.has(r * 8 + f)) { out.push(r * 8 + f); f += df; r += dr; }
    }
    return out;
  }
  const istDaheim = st => HOME[st.p].includes(st.sq);
  const geloest = figuren => figuren.every(istDaheim);
  // kleinste Zugzahl einer Figur zu einem Feld, nur um die Hindernisse herum (andere Figuren zählen nicht)
  function weite(p, von, ballen) {
    const d = new Map([[von, 0]]), Q = [von];
    while (Q.length) { const q = Q.shift(); for (const z of ziele(p, q, ballen)) if (!d.has(z)) { d.set(z, d.get(q) + 1); Q.push(z); } }
    return d;
  }
  // Untergrenze: Summe der kleinsten Zugzahlen; bei Türmen und Springern die bessere Verteilung auf die zwei Felder
  function untergrenze(figuren, hindernisse) {
    const ballen = new Set(hindernisse); let summe = 0;
    for (const p of Object.keys(HOME)) {
      const fs = figuren.filter(x => x.p === p), D = fs.map(x => weite(p, x.sq, ballen)), w = (i, z) => (D[i].has(z) ? D[i].get(z) : 99);
      if (fs.length === 1) summe += Math.min(...HOME[p].map(z => w(0, z)));
      else if (p === 'B') summe += fs.reduce((n, x, i) => n + Math.min(...HOME.B.filter(z => ((z & 7) + (z >> 3)) % 2 === ((x.sq & 7) + (x.sq >> 3)) % 2).map(z => w(i, z))), 0);
      else summe += Math.min(w(0, HOME[p][0]) + w(1, HOME[p][1]), w(0, HOME[p][1]) + w(1, HOME[p][0]));
    }
    return summe;
  }
  const mischen = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Aufgabe würfeln: Hindernisse legen (nicht in Reihe 1), dann aus der Grundstellung mit zufälligen Zügen verstreuen.
  // Gesucht ist eine Lage, in der alle Figuren die erste Reihe verlassen haben und die Untergrenze im gewünschten Bereich liegt.
  function aufgabe(stufe = 2, rnd = Math.random) {
    const anzahl = stufe >= 3 ? 9 : 0, [lo, hi] = stufe >= 3 ? [16, 26] : [14, 22];
    for (let v = 0; v < 400; v++) {
      const hindernisse = [], arten = {}, versatz = Math.floor(rnd() * ART.length);
      for (const q of mischen([...Array(56).keys()].map(i => i + 8), rnd)) {
        if (hindernisse.length >= anzahl) break;
        if ((q >> 3) === 1 && hindernisse.filter(h => (h >> 3) === 1).length >= 2) continue; // Reihe 2 nicht zumauern
        hindernisse.push(q); arten[q] = ART[(hindernisse.length - 1 + versatz) % ART.length]; // reihum, damit alle Sorten vorkommen
      }
      const ballen = new Set(hindernisse);
      let fig = GRUND.map((p, j) => ({ id: 600 + j, p, sq: j })), weg = [];
      for (let k = 0; k < 160 && !fig.every(x => (x.sq >> 3) >= 2); k++) {
        const besetzt = new Set([...ballen, ...fig.map(x => x.sq)]);
        // Figuren, die noch tief stehen, ziehen öfter; nie zurück in Reihe 1, gern weit nach oben
        const kand = [];
        fig.forEach((x, i) => { besetzt.delete(x.sq); for (const z of ziele(x.p, x.sq, besetzt)) if ((z >> 3) >= 1) kand.push({ i, von: x.sq, nach: z, w: 1 + (x.sq >> 3 < 2 ? 4 : 0) + ((z >> 3) > (x.sq >> 3) ? 2 : 0) }); besetzt.add(x.sq); });
        if (!kand.length) break;
        let r = rnd() * kand.reduce((n, c) => n + c.w, 0), c = kand[0];
        for (const x of kand) { r -= x.w; if (r <= 0) { c = x; break; } }
        fig = fig.map((x, i) => (i === c.i ? { ...x, sq: c.nach } : x)); weg.push({ von: c.von, nach: c.nach });
      }
      if (!fig.every(x => (x.sq >> 3) >= 2)) continue;
      const lb = untergrenze(fig, hindernisse);
      if (lb < lo || lb > hi) continue;
      return { stufe, figuren: fig, hindernisse, arten, untergrenze: lb, weg };
    }
    return null;
  }
  const API = { HOME, GRUND, ziele, aufgabe, untergrenze, geloest, istDaheim, weite };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Erdbeben = API;

  // ---------- Station ----------
  const CA = root.CatAttack; if (!CA) return;
  const DER = { R: 'der Turm', N: 'der Springer', B: 'der Läufer', Q: 'die Dame', K: 'der König' };
  const letzte = {}; // dieselbe Aufgabe noch einmal (nur in dieser Sitzung)
  CA.TYPES.erdbeben = (ctx, st) => {
    const b = ctx.board, stufe = st.stufe || 2;
    let A, fig, zuege, verlauf, sel = -1, busy = true, hilfe = true, tippGenutzt = false;
    // Risse im Brett (Lehrkraft 24.12.): Beim großen Beben reißt es Stoß für Stoß auf, im Nachbeben kommt ein zweiter Riss dazu
    const brett = document.querySelector('#board'), riss = n => { if (brett) { brett.dataset.riss = n; brett.classList.toggle('riss2', stufe >= 3); } };
    const besetztOhne = i => new Set([...A.hindernisse, ...fig.filter((_, j) => j !== i).map(x => x.sq)]);
    function draw() {
      const items = {}; A.hindernisse.forEach(q => { items[q] = A.arten[q]; });
      const marks = {};
      if (sel >= 0 && hilfe && !busy) { const i = fig.findIndex(x => x.sq === sel); if (i >= 0) ziele(fig[i].p, sel, besetztOhne(i)).forEach(z => { marks[z] = 'dot'; }); }
      b.set({ pieces: fig, items, marks });
      b.select(busy ? -1 : sel);
      ctx.counter(`Züge: ${zuege}`);
    }
    function leiste() {
      const e = ctx.tray(`<button class="btn" data-z="zurueck" ${verlauf.length && !busy ? '' : 'disabled'} style="width:auto;height:auto">↶ Zug zurück</button>`
        + `<button class="btn" data-z="hilfe" style="width:auto;height:auto">${hilfe ? '● Hilfspunkte an' : '○ Hilfspunkte aus'}</button>`
        + `<button class="btn" data-z="gleich" ${busy ? 'disabled' : ''} style="width:auto;height:auto">↺ Gleiche Aufgabe von vorn</button>`);
      e.querySelector('[data-z="zurueck"]').addEventListener('click', zurueck);
      e.querySelector('[data-z="hilfe"]').addEventListener('click', () => { hilfe = !hilfe; leiste(); draw(); });
      e.querySelector('[data-z="gleich"]').addEventListener('click', () => beginnen(A, true));
    }
    function zurueck() {
      if (busy || !verlauf.length) return;
      const z = verlauf.pop(); fig = fig.map(x => (x.sq === z.nach ? { ...x, sq: z.von } : x)); zuege--; sel = -1;
      ctx.say('Zug zurückgenommen.'); draw(); leiste();
    }
    async function beginnen(aufg, gleich = false) {
      ctx.bump(); busy = true; A = aufg; zuege = 0; verlauf = []; sel = -1; tippGenutzt = false;
      if (gleich) {
        fig = A.figuren.map(x => ({ ...x })); busy = false; riss(3); draw(); leiste();
        ctx.say(`Dieselbe Aufgabe noch einmal${letzte[st.id] && letzte[st.id].zuege ? `. Letztes Mal: ${letzte[st.id].zuege} Züge. Schaffst du es mit weniger?` : '.'}`);
        return;
      }
      fig = GRUND.map((p, j) => ({ id: 600 + j, p, sq: j })); A = { ...A, hindernisse: [], arten: {} }; riss(0); draw(); leiste();
      ctx.say(stufe >= 3 ? 'Achtung … das Nachbeben kommt!' : 'Achtung … ein großes Erdbeben!', 'bad');
      for (let i = 0; i < 3; i++) { ctx.shake(); riss(i + 1); if (!await ctx.wait(420)) return; }
      A = aufg; fig = A.figuren.map(x => ({ ...x })); busy = false; b.purzelt(); draw(); leiste();
      if (brett && A.hindernisse.length) { brett.classList.add('purzelt'); ctx.later(() => brett.classList.remove('purzelt'), 1300); }
      ctx.say(stufe >= 3
        ? 'Alles durcheinander, und überall liegen Hindernisse! Nur der Springer kann darüber springen. Die Risse stören nicht. Bring alle Figuren mit richtigen Zügen zurück in die Grundstellung.'
        : 'Alle Figuren sind über das Brett gepurzelt! Bring sie mit richtigen Zügen zurück in die Grundstellung. Du entscheidest, welche Figur zuerst zieht. Über den Riss darfst du ziehen.');
    }
    function neu() { const a = aufgabe(stufe); letzte[st.id] = { a, zuege: 0 }; beginnen(a); }
    ctx.select(q => !busy && fig.some(x => x.sq === q), (von, nach) => { const i = fig.findIndex(x => x.sq === von); return i >= 0 && ziele(fig[i].p, von, besetztOhne(i)).includes(nach); });
    b.on('select', q => { sel = q; draw(); });
    b.on('move', (von, nach) => {
      if (busy) return;
      const i = fig.findIndex(x => x.sq === von); if (i < 0) return;
      if (!ziele(fig[i].p, von, besetztOhne(i)).includes(nach)) {
        ctx.shake();
        const hind = A.hindernisse.includes(nach), eigen = fig.some(x => x.sq === nach);
        ctx.say(hind ? `Da liegt ein Hindernis. ${fig[i].p === 'N' ? 'Der Springer springt darüber, aber er kann nicht darauf landen.' : 'Nur der Springer kann darüber springen.'}`
          : eigen ? 'Da steht schon eine eigene Figur.' : `So zieht ${DER[fig[i].p]} nicht – oder etwas ist im Weg.`, 'bad');
        sel = von; draw(); return;
      }
      fig = fig.map((x, j) => (j === i ? { ...x, sq: nach } : x)); verlauf.push({ von, nach }); zuege++; sel = -1; b.clearArrows();
      const daheim = istDaheim(fig[i]);
      if (daheim) b.flash(nach, 'good', 500);
      draw(); leiste();
      if (geloest(fig)) return fertig();
      const offen = fig.filter(x => !istDaheim(x)).length;
      ctx.say(daheim ? `${DER[fig[i].p][0].toUpperCase() + DER[fig[i].p].slice(1)} ist zu Hause! Noch ${offen === 1 ? 'eine Figur' : offen + ' Figuren'}.` : '', daheim ? 'good' : '');
    });
    function fertig() {
      busy = true; sel = -1; draw(); leiste();
      const lb = A.untergrenze, mehr = zuege - lb;
      let stars = mehr <= 2 ? 3 : mehr <= 6 ? 2 : 1; if (tippGenutzt) stars = Math.min(stars, 2);
      const vorher = letzte[st.id] && letzte[st.id].a === A ? letzte[st.id].zuege : 0;
      letzte[st.id] = { a: A, zuege: vorher ? Math.min(vorher, zuege) : zuege };
      ctx.say('Alle Figuren stehen wieder in der Grundstellung!', 'good');
      ctx.later(() => ctx.finish(stars, `Geschafft in ${zuege} Zügen${vorher && zuege < vorher ? ' – weniger als beim letzten Mal!' : ''}. Mit weniger als ${lb} Zügen geht es nicht.${mehr > 2 ? ' Tippe auf „Nochmal“: Dann kommt dieselbe Aufgabe noch einmal.' : ''}`), 1000);
    }
    // Tipp: die Figur, die am schnellsten ein freies eigenes Feld erreicht, und ihr nächster Zug
    function tipp() {
      if (busy) return;
      let best = null;
      fig.forEach((x, i) => {
        if (istDaheim(x)) return;
        const bes = besetztOhne(i), frei = HOME[x.p].filter(z => !bes.has(z) && (x.p !== 'B' || ((z & 7) + (z >> 3)) % 2 === ((x.sq & 7) + (x.sq >> 3)) % 2));
        const prev = new Map([[x.sq, -1]]), Q = [x.sq];
        while (Q.length) {
          const q = Q.shift();
          if (frei.includes(q)) { let c = q, d = 0; while (prev.get(c) !== x.sq) { c = prev.get(c); d++; } if (!best || d < best.d) best = { von: x.sq, nach: c, d }; break; }
          for (const z of ziele(x.p, q, bes)) if (!prev.has(z)) { prev.set(z, q); Q.push(z); }
        }
      });
      tippGenutzt = true;
      if (best) { b.arrow(best.von, best.nach, 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
      else ctx.say('Gerade kommt keine Figur direkt nach Hause. Zieh zuerst eine Figur zur Seite, die im Weg steht.');
    }
    root.Erdbeben.aktuell = () => A; // für die Tests: Aufgabe samt Verstreuungs-Zügen
    ctx.buttons({ tip: tipp, restart: neu });
    const alt = letzte[st.id];
    if (alt && alt.zuege) beginnen(alt.a, true); else neu();
  };
})(typeof window !== 'undefined' ? window : globalThis);

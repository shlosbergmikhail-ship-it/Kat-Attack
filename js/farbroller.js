// ===== Der Farbroller (Lehrkraft 22.12.2026): das eigene Spiel des Turms im Katzendorf =====
// Der Turm zieht einen Farbroller hinter sich her: Jedes Feld, über das er fährt, wird bunt, Feld für Feld sichtbar.
// Fünf Bilder (Straße, Ecke, Treppe, Haus, Kreuz) sind als gestrichelte Straßen vorgezeichnet. Das Kind malt sie aus.
// Bemalte Felder dürfen wieder überfahren werden. Keine Uhr, keine Zusatzregeln. Sterne nach Zügen über dem Bestwert.
// Regeln laufen im Browser und in Node (Tests).
(function (root) {
  'use strict';
  // Bilder als Felder [Linie, Reihe] mit Startfeld; werden zufällig gespiegelt, gedreht und verschoben
  const BILDER = [
    { name: 'die Straße', start: [0, 0], felder: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]] },
    { name: 'die Ecke', start: [0, 0], felder: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2], [4, 3], [4, 4]] },
    { name: 'die Treppe', start: [0, 0], felder: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [3, 2], [4, 2], [4, 3], [4, 4], [5, 4], [6, 4]] },
    { name: 'das Haus', start: [0, 0], felder: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1]] },
    { name: 'das Kreuz', start: [0, 3], felder: [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [3, 0], [3, 1], [3, 2], [3, 4], [3, 5], [3, 6]] }
  ];
  const RICHT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // Felder, über die der Turm von „von“ nach „nach“ fährt (ohne das Startfeld, mit dem Zielfeld)
  function strecke(von, nach) {
    const df = Math.sign((nach & 7) - (von & 7)), dr = Math.sign((nach >> 3) - (von >> 3));
    if ((df && dr) || (!df && !dr)) return null;
    const out = []; let q = von;
    do { q += dr * 8 + df; out.push(q); } while (q !== nach);
    return out;
  }
  const ziele = von => { const out = []; for (const [df, dr] of RICHT) { let f = (von & 7) + df, r = (von >> 3) + dr; while (f >= 0 && f < 8 && r >= 0 && r < 8) { out.push(r * 8 + f); f += df; r += dr; } } return out; };
  // Bild auf das Brett legen: zufällig spiegeln, drehen, verschieben
  function legen(bild, rnd = Math.random) {
    let pkt = bild.felder.concat([bild.start]);
    if (rnd() < 0.5) pkt = pkt.map(([f, r]) => [r, f]);
    const W = Math.max(...pkt.map(p => p[0])), H = Math.max(...pkt.map(p => p[1]));
    const sx = rnd() < 0.5, sy = rnd() < 0.5;
    pkt = pkt.map(([f, r]) => [sx ? W - f : f, sy ? H - r : r]);
    const ox = Math.floor(rnd() * (8 - W)), oy = Math.floor(rnd() * (8 - H));
    const q = pkt.map(([f, r]) => (r + oy) * 8 + f + ox);
    return { name: bild.name, start: q[q.length - 1], felder: q.slice(0, -1) };
  }
  // Bestwert: wenigste Züge, bis alle Straßen bemalt sind (Breitensuche über Turmfeld und bemalte Straßen)
  function bestwert(felder, start) {
    const bit = new Map(felder.map((q, i) => [q, i])), alle = (1 << felder.length) - 1;
    const maske = q => (bit.has(q) ? 1 << bit.get(q) : 0);
    const anfang = maske(start), key = (q, m) => m * 64 + q;
    if (anfang === alle) return 0;
    const ges = new Set([key(start, anfang)]); let vorn = [[start, anfang]], d = 0;
    while (vorn.length) {
      d++; const next = [];
      for (const [q, m] of vorn) for (const z of ziele(q)) {
        let m2 = m; for (const x of strecke(q, z)) m2 |= maske(x);
        if (m2 === alle) return d;
        const k = key(z, m2); if (!ges.has(k)) { ges.add(k); next.push([z, m2]); }
      }
      vorn = next;
    }
    return Infinity;
  }
  // ein Zug auf dem Weg zum Bestwert (für den Tipp)
  function guterZug(felder, start, bemalt) {
    const bit = new Map(felder.map((q, i) => [q, i])), alle = (1 << felder.length) - 1;
    const maske = q => (bit.has(q) ? 1 << bit.get(q) : 0);
    let m0 = 0; for (const q of bemalt) m0 |= maske(q);
    const key = (q, m) => m * 64 + q, vor = new Map([[key(start, m0), null]]), Q = [[start, m0]];
    while (Q.length) {
      const [q, m] = Q.shift();
      for (const z of ziele(q)) {
        let m2 = m; for (const x of strecke(q, z)) m2 |= maske(x);
        const k = key(z, m2); if (vor.has(k)) continue;
        vor.set(k, key(q, m));
        if (m2 === alle) { let c = k; while (vor.get(c) !== key(start, m0)) c = vor.get(c); return c % 64; }
        Q.push([z, m2]);
      }
    }
    return null;
  }
  const sterne = (zuViel, tipp) => Math.min(tipp ? 2 : 3, zuViel <= 2 ? 3 : zuViel <= 6 ? 2 : 1);
  const API = { BILDER, strecke, ziele, legen, bestwert, guterZug, sterne };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Farbroller = API;

  // ---------- Klänge (WebAudio, ohne Dateien) ----------
  let ac = null;
  const audio = () => { try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  function ton(freq, dauer, art = 'sine', laut = 0.06, wann = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + wann, o = a.createOscillator(), g = a.createGain();
    o.type = art; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dauer + 0.02);
  }
  const jubel = () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.2, 'triangle', 0.08, i * 0.08));

  // ---------- Station ----------
  const CA = root.CatAttack; if (!CA) return;
  const FARBEN = 6; // Regenbogen: jede Fahrt eine neue Farbe
  CA.TYPES.farbroller = (ctx, st) => {
    const b = ctx.board;
    let nr = 0, B, turm, bemalt, farbeVon, frisch, zuege, zuViel = 0, gesamt = 0, busy = true, tipp = false, fertigBild = false;
    function draw() {
      const marks = {};
      B.felder.forEach(q => { marks[q] = 'strasse'; });
      for (const [q, f] of farbeVon) marks[q] = `farbe${f}${B.felder.includes(q) ? '' : ' spur'}${frisch.has(q) ? ' frisch' : ''}${fertigBild && B.felder.includes(q) ? ' bild' : ''}`;
      if (!busy) ziele(turm).forEach(q => { if (!marks[q]) marks[q] = 'dot'; });
      b.set({ pieces: [{ id: 1, p: 'R', sq: turm }], marks, items: {} });
      b.select(-1);
      const offen = B.felder.filter(q => !bemalt.has(q)).length;
      ctx.counter(`Bild ${nr + 1}/${BILDER.length} · ${zuege} ${zuege === 1 ? 'Zug' : 'Züge'}`);
      return offen;
    }
    function leiste() {
      const e = ctx.tray(`<div class="fr-bilder">${BILDER.map((x, i) => `<span class="fr-mini${i < nr ? ' fertig' : i === nr ? ' jetzt' : ''}">${i < nr ? '🎨' : i + 1}</span>`).join('')}</div>`
        + `<button class="btn" data-z="neu" ${busy ? 'disabled' : ''} style="width:auto;height:auto">↺ Bild neu malen</button>`);
      e.querySelector('[data-z="neu"]').addEventListener('click', () => { if (!busy) beginnen(B, true); });
    }
    function beginnen(bild, gleich = false) {
      ctx.bump(); B = bild; turm = B.start; bemalt = new Set([turm]); farbeVon = new Map([[turm, nr % FARBEN]]); frisch = new Set(); zuege = 0; busy = false; fertigBild = false;
      B.best = B.best ?? bestwert(B.felder, B.start);
      draw(); leiste();
      ctx.say(gleich ? `Noch einmal ${B.name}! Kein Problem, die Farbe ist ja noch frisch.` : nr === 0
        ? 'Vorsicht, frisch gestrichen! Fahr mit dem Turm über die gestrichelte Straße. Wo er langfährt, wird alles bunt.'
        : `Jetzt malst du ${B.name}! Schaffst du es mit wenigen Zügen?`);
    }
    function neuesBild() { beginnen(legen(BILDER[nr])); }
    ctx.select(q => !busy && q === turm, (von, nach) => !!strecke(von, nach), () => (busy ? -1 : turm));
    b.on('select', () => draw());
    b.on('move', async (von, nach) => {
      if (busy) return;
      const weg = strecke(von, nach);
      if (!weg) { ctx.shake(); ctx.say('Der Turm fährt nur gerade: nach oben, unten, links oder rechts.', 'bad'); draw(); return; }
      busy = true; zuege++; turm = nach; frisch = new Set();
      const farbe = (nr + zuege) % FARBEN;
      // Feld für Feld anmalen, im Takt der Fahrt
      for (let i = 0; i < weg.length; i++) {
        const q = weg[i]; bemalt.add(q); farbeVon.set(q, farbe); frisch.add(q);
        ton(392 + i * 60 + (B.felder.includes(q) ? 120 : 0), 0.09, 'triangle', B.felder.includes(q) ? 0.06 : 0.03);
        draw();
        if (!await ctx.wait(55)) return;
      }
      const offen = B.felder.filter(q => !bemalt.has(q)).length;
      if (offen) { busy = false; draw(); ctx.say(offen <= 2 ? `Fast fertig! Noch ${offen === 1 ? 'ein Feld' : 'zwei Felder'}.` : ''); return; }
      // Bild fertig
      fertigBild = true; frisch = new Set(); draw(); jubel();
      zuViel += Math.max(0, zuege - B.best); gesamt += zuege;
      ctx.say(zuege <= B.best ? `Fertig gemalt: ${B.name}! Mit ${zuege} ${zuege === 1 ? 'Zug' : 'Zügen'}, besser geht es nicht!` : `Fertig gemalt: ${B.name}! Es geht sogar mit ${B.best} ${B.best === 1 ? 'Zug' : 'Zügen'}.`, 'good');
      nr++;
      if (nr < BILDER.length) { leiste(); ctx.later(neuesBild, 1800); return; }
      leiste();
      const n = sterne(zuViel, tipp);
      ctx.later(() => ctx.finish(n, zuViel === 0 ? `Alle fünf Bilder mit der kleinsten Zahl an Zügen: ${gesamt}. Ein echter Turm-Künstler!`
        : `Alle fünf Bilder gemalt, mit ${gesamt} Zügen. ${zuViel === 1 ? 'Ein Zug' : zuViel + ' Züge'} weniger wären möglich gewesen.`), 1900);
    });
    ctx.buttons({
      restart: () => { nr = 0; zuViel = 0; gesamt = 0; tipp = false; neuesBild(); },
      tip: () => {
        if (busy) return; tipp = true;
        const z = guterZug(B.felder, turm, bemalt); if (z == null) return;
        b.arrow(turm, z, 'good', 2500); ctx.say('Der grüne Pfeil zeigt eine gute Fahrt.');
      }
    });
    B = legen(BILDER[0]); turm = B.start; bemalt = new Set(); farbeVon = new Map(); frisch = new Set(); zuege = 0;
    neuesBild();
  };
})(typeof window !== 'undefined' ? window : globalThis);

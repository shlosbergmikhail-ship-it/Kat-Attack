// ===== Der Großputz (Lehrkraft 23.12.2026): das eigene Spiel des Turms im Katzendorf, statt des Farbrollers =====
// Das Brett ist verstaubt. Der Turm wischt wie ein Mopp: Jedes Feld, über das er fährt, wird sauber, Feld für Feld sichtbar.
// Fünf Räume, vom Flur bis zum ganzen Brett. Ziel: jeden Raum mit möglichst wenigen Zügen. Der Trick: lange Bahnen ziehen.
// Saubere Felder dürfen wieder überfahren werden, Kisten stehen im Weg. Keine Uhr. Sterne nach Zügen über dem Rekord.
// Regeln laufen im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const feld = (w, h, ohne = []) => { const out = []; for (let r = 0; r < h; r++) for (let f = 0; f < w; f++) if (!ohne.some(([a, b]) => a === f && b === r)) out.push([f, r]); return out; };
  const SAEULEN = [[1, 1], [3, 1], [1, 3], [3, 3]];
  // Räume als staubige Felder [Linie, Reihe], Startfeld immer in der Ecke; werden zufällig gespiegelt, gedreht und verschoben.
  // best = Rekord: die kleinste Zahl an Zügen (Räume 1 bis 4 mit der Breitensuche geprüft, siehe Tests; ganzes Brett: 8 Bahnen + 7 Wechsel)
  const RAEUME = [
    { name: 'der Flur', wen: 'den Flur', best: 2, felder: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2], [4, 3]] },
    { name: 'die Kammer', wen: 'die Kammer', best: 5, felder: feld(3, 3) },
    { name: 'der lange Saal', wen: 'den langen Saal', best: 5, felder: feld(6, 3) },
    { name: 'der Kistenkeller', wen: 'den Kistenkeller', best: 9, felder: feld(5, 5, SAEULEN), kisten: SAEULEN },
    { name: 'das ganze Brett', wen: 'das ganze Brett', best: 15, felder: feld(8, 8) }
  ];
  const RICHT = [[1, 0], [-1, 0], [0, 1], [0, -1]], KEINE = new Set();
  // Felder, über die der Turm von „von“ nach „nach“ fährt (ohne Startfeld, mit Zielfeld); null: nicht gerade oder eine Kiste im Weg
  function strecke(von, nach, kisten = KEINE) {
    const df = Math.sign((nach & 7) - (von & 7)), dr = Math.sign((nach >> 3) - (von >> 3));
    if ((df && dr) || (!df && !dr)) return null;
    const out = []; let q = von;
    do { q += dr * 8 + df; if (kisten.has(q)) return null; out.push(q); } while (q !== nach);
    return out;
  }
  const ziele = (von, kisten = KEINE) => { const out = []; for (const [df, dr] of RICHT) { let f = (von & 7) + df, r = (von >> 3) + dr; while (f >= 0 && f < 8 && r >= 0 && r < 8 && !kisten.has(r * 8 + f)) { out.push(r * 8 + f); f += df; r += dr; } } return out; };
  // Raum auf das Brett legen: zufällig drehen, spiegeln, verschieben
  function legen(raum, rnd = Math.random) {
    const kreuz = rnd() < 0.5, dreh = ([f, r]) => (kreuz ? [r, f] : [f, r]);
    const W = Math.max(...raum.felder.map(p => dreh(p)[0])), H = Math.max(...raum.felder.map(p => dreh(p)[1]));
    const sx = rnd() < 0.5, sy = rnd() < 0.5, ox = Math.floor(rnd() * (8 - W)), oy = Math.floor(rnd() * (8 - H));
    const q = p => { const [f, r] = dreh(p); return ((sy ? H - r : r) + oy) * 8 + (sx ? W - f : f) + ox; };
    return { name: raum.name, wen: raum.wen, best: raum.best, start: q([0, 0]), felder: raum.felder.map(q), kisten: new Set((raum.kisten || []).map(q)) };
  }
  // Kürzester Weg für kleine Räume (Breitensuche über Turmfeld und gewischte Felder); liefert { n, zug }
  function suche(L, von, sauber) {
    const bit = new Map(L.felder.map((q, i) => [q, i])), alle = Math.pow(2, L.felder.length) - 1;
    const maske = q => (bit.has(q) ? 1 << bit.get(q) : 0);
    const nachbarn = new Map(), N = q => { if (!nachbarn.has(q)) nachbarn.set(q, ziele(q, L.kisten).map(z => [z, strecke(q, z, L.kisten).reduce((m, x) => m | maske(x), 0)])); return nachbarn.get(q); };
    let m0 = 0; for (const q of sauber) m0 |= maske(q);
    if (m0 === alle) return { n: 0, zug: null };
    const ges = new Set([m0 * 64 + von]); let vorn = [[von, m0, null]], n = 0;
    while (vorn.length) {
      n++; const next = [];
      for (const [q, m, erster] of vorn) for (const [z, w] of N(q)) {
        const m2 = m | w, zug = erster === null ? z : erster;
        if (m2 === alle) return { n, zug };
        const k = m2 * 64 + z; if (!ges.has(k)) { ges.add(k); next.push([z, m2, zug]); }
      }
      vorn = next;
    }
    return { n: Infinity, zug: null };
  }
  // Ganzes Brett (ohne Kisten): Bahn für Bahn, waagrecht oder senkrecht, je nachdem, wo weniger staubige Bahnen übrig sind
  function bahnZug(L, von, sauber) {
    const staub = L.felder.filter(q => !sauber.has(q)); if (!staub.length) return null;
    const reihen = new Set(staub.map(q => q >> 3)), linien = new Set(staub.map(q => q & 7)), quer = reihen.size <= linien.size;
    const bahn = q => (quer ? q >> 3 : q & 7), ort = q => (quer ? q & 7 : q >> 3), sq = (b, o) => (quer ? b * 8 + o : o * 8 + b);
    const hier = staub.filter(q => bahn(q) === bahn(von)).map(ort);
    if (hier.length) { // erst das nähere Ende, dann das andere
      const o = ort(von), lo = Math.min(...hier), hi = Math.max(...hier);
      return sq(bahn(von), lo > o ? hi : hi < o ? lo : o - lo <= hi - o ? lo : hi);
    }
    const naechste = [...(quer ? reihen : linien)].sort((a, b) => Math.abs(a - bahn(von)) - Math.abs(b - bahn(von)))[0];
    return sq(naechste, ort(von));
  }
  const guterZug = (L, von, sauber) => (L.felder.length > 30 ? bahnZug(L, von, sauber) : suche(L, von, sauber).zug);
  const sterne = (zuViel, tipp) => Math.min(tipp ? 2 : 3, zuViel <= 2 ? 3 : zuViel <= 8 ? 2 : 1);
  const API = { RAEUME, strecke, ziele, legen, suche, guterZug, sterne };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Wischmopp = API;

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
  const MOPP = '<svg class="mp-mopp" viewBox="0 0 40 40" aria-hidden="true"><path d="M33 3L19 25" stroke="#4A2A14" stroke-width="5.5" stroke-linecap="round"/><path d="M33 3L19 25" stroke="#E2A24B" stroke-width="2.6" stroke-linecap="round"/><path d="M13 22l11 6-2 4-12-6z" fill="#2A9D8F" stroke="#4A2A14" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 26l12 6c0 4-2 6-4 5-1 2-4 2-5 0-2 1-4 0-4-2-3 0-4-2-3-4s2-4 4-5z" fill="#FFFDF6" stroke="#4A2A14" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const zug = n => `${n} ${n === 1 ? 'Zug' : 'Züge'}`, zuegen = n => `${n} ${n === 1 ? 'Zug' : 'Zügen'}`;
  CA.TYPES.wischmopp = (ctx, st) => {
    const b = ctx.board;
    let nr = 0, L, turm, mopp, sauber, frisch, zuege, zuViel = 0, gesamt = 0, busy = true, tipp = false, blank = false;
    const offen = () => L.felder.filter(q => !sauber.has(q)).length;
    function draw() {
      const marks = {}, items = {};
      L.felder.forEach(q => { marks[q] = sauber.has(q) ? 'sauber' : 'staub'; });
      frisch.forEach(q => { marks[q] = `${marks[q] || ''} frisch`.trim(); });
      if (blank) L.felder.forEach(q => { marks[q] = 'sauber blank'; });
      L.kisten.forEach(q => { items[q] = 'wall'; });
      if (!busy && nr < 2) ziele(turm, L.kisten).forEach(q => { marks[q] = `${marks[q] || ''} dot`.trim(); }); // Hilfspunkte nur in den ersten beiden Räumen
      b.set({ pieces: [{ id: 1, p: 'R', sq: turm }], marks, items, labels: { [mopp]: MOPP } });
      b.select(-1);
      ctx.counter(`${zug(zuege)}`);
    }
    function leiste() {
      const e = ctx.tray(`<div class="mp-raeume">${RAEUME.map((x, i) => `<span class="mp-raum${i < nr ? ' fertig' : i === nr ? ' jetzt' : ''}">${i < nr ? '✨' : i + 1}</span>`).join('')}</div>`
        + `<div class="mp-ziel">🏆 Rekord: <b>${L.best}</b></div>`
        + `<button class="btn" data-z="neu" ${busy ? 'disabled' : ''} style="width:auto;height:auto">↺ Raum neu wischen</button>`);
      e.querySelector('[data-z="neu"]').addEventListener('click', () => { if (!busy) beginnen(L, true); });
    }
    const START = ['Hatschi! Alles verstaubt! Fahr mit dem Turm über den Staub. Wo er langfährt, wischt er alles sauber.',
      'Jetzt die Kammer. Der Rekord liegt bei 5 Zügen. Schaffst du das auch?',
      'Der lange Saal! Überleg zuerst: Wischst du besser in langen oder in kurzen Bahnen?',
      'Im Kistenkeller stehen Kisten im Weg. Der Turm muss außen herum.',
      'Und jetzt das ganze Brett! Such dir einen klugen Weg, bevor du losfährst.'];
    function beginnen(raum, gleich = false) {
      ctx.bump(); L = raum; turm = mopp = L.start; sauber = new Set([turm]); frisch = new Set(); zuege = 0; busy = false; blank = false;
      draw(); leiste();
      ctx.say(gleich ? `Neuer Versuch: ${L.name}. Der Rekord liegt bei ${zuegen(L.best)}.` : START[nr]);
    }
    const naechster = () => beginnen(legen(RAEUME[nr]));
    ctx.select(q => !busy && q === turm, (von, nach) => !!strecke(von, nach, L.kisten), () => (busy ? -1 : turm));
    b.on('select', () => draw());
    b.on('move', async (von, nach) => {
      if (busy) return;
      const weg = strecke(von, nach, L.kisten);
      if (!weg) {
        ctx.shake(); ctx.say(strecke(von, nach) ? 'Da steht eine Kiste im Weg. Über Kisten kann der Turm nicht fahren.' : 'Der Turm fährt nur gerade: nach oben, unten, links oder rechts.', 'bad');
        draw(); return;
      }
      busy = true; zuege++; turm = nach; frisch = new Set(); b.clearArrows();
      for (let i = 0; i < weg.length; i++) { // Feld für Feld wischen, im Takt der Fahrt
        const q = weg[i], neu = L.felder.includes(q) && !sauber.has(q);
        sauber.add(q); if (neu) frisch.add(q);
        ton(neu ? 520 + i * 45 : 300, 0.08, 'triangle', neu ? 0.05 : 0.02);
        mopp = q; draw(); // der Mopp wischt mit der Fahrt mit
        if (!await ctx.wait(40)) return;
      }
      const n = offen();
      if (n) { busy = false; if (nr < 2) frisch = new Set(); draw(); // Hilfspunkte und Seifenblasen teilen sich das Feld
        ctx.say(n <= 2 ? `Fast blitzblank! Noch ${n === 1 ? 'ein staubiges Feld' : 'zwei staubige Felder'}.` : `Noch ${n} staubige Felder.`); return; }
      // Raum fertig
      blank = true; frisch = new Set(); draw(); jubel();
      zuViel += Math.max(0, zuege - L.best); gesamt += zuege;
      const lang = nr === 2 && zuege > L.best ? ' Tipp: Lange Bahnen sparen Züge.' : '';
      ctx.say(zuege <= L.best ? `Blitzblank! ${zug(zuege)}, das ist der Rekord!` : `Blitzblank, mit ${zuegen(zuege)}! Der Rekord liegt bei ${zuegen(L.best)}.${lang}`, 'good');
      nr++;
      leiste();
      if (nr < RAEUME.length) { ctx.later(naechster, lang ? 2800 : 1900); return; }
      const s = sterne(zuViel, tipp);
      ctx.later(() => ctx.finish(s, zuViel === 0 ? `Alle fünf Räume im Rekord: ${gesamt} Züge. Besser kann man nicht putzen!`
        : `Alle fünf Räume sind blitzblank, mit ${zuegen(gesamt)}. ${zuViel === 1 ? 'Ein Zug' : zuViel + ' Züge'} weniger wären möglich gewesen. Merke: Der Turm wischt am besten in langen Bahnen.`), 2000);
    });
    ctx.buttons({
      restart: () => { nr = 0; zuViel = 0; gesamt = 0; tipp = false; naechster(); },
      tip: () => {
        if (busy) return;
        const z = guterZug(L, turm, sauber); if (z == null) return;
        tipp = true; b.arrow(turm, z, 'good', 2500); ctx.say('Der grüne Pfeil zeigt eine gute Fahrt.');
      }
    });
    naechster();
  };
})(typeof window !== 'undefined' ? window : globalThis);

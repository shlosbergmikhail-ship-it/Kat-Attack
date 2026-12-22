// ===== Zum Thron! (Lehrkraft 22.12.2026, Idee aus einem Teller-Spiel, umgedreht) =====
// Das eigene Spiel des Königs im Katzendorf (Stein 2 im Königs-Land, statt „Das knackt!“).
// Der König will vom unteren Rand zu seinem Thron am oberen Rand. Im Schloss fallen Teller aus dem Schrank:
// Nach jedem Königsschritt rutscht jeder Teller eine Reihe nach unten, oben kommen neue dazu.
// Ein Schatten zeigt, wo jeder Teller gleich landet. Der König geht immer nur einen Schritt, in jede Richtung.
// Trifft ihn ein Teller (er landet auf dem König oder der König läuft in einen Teller), klirrt es und der König
// geht einen Schritt zurück. Keine Uhr, keine weitere Strafe; Treffer zählen nur für die Sterne.
// Drei Gänge zum Thron, mit immer mehr Tellern. Es gibt immer einen sicheren Schritt.
// Regeln laufen im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const KOE = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const GAENGE = [{ neu: 1 }, { neu: 2 }, { neu: 3 }]; // neue Teller je Schritt
  const schritte = q => KOE.map(([df, dr]) => [(q & 7) + df, (q >> 3) + dr]).filter(([f, r]) => f >= 0 && f < 8 && r >= 0 && r < 8).map(([f, r]) => r * 8 + f);
  const schatten = teller => teller.map(q => q - 8).filter(q => q >= 0); // wo die Teller nach dem nächsten Schritt landen
  // sicher: dort steht jetzt kein Teller, und dort landet auch keiner
  const sicher = (s, q) => !s.teller.includes(q) && !schatten(s.teller).includes(q);
  const sichereSchritte = s => schritte(s.koenig).filter(q => sicher(s, q));
  function start(gang, rnd = Math.random) {
    const thron = 56 + Math.floor(rnd() * 8), koenig = Math.floor(rnd() * 8);
    let s = { gang, thron, koenig, teller: [], treffer: 0 };
    for (let i = 0; i < 3; i++) s = nachfuellen(fallen(s), rnd); // schon ein paar Teller unterwegs
    return auffangen(s).s;
  }
  const fallen = s => ({ ...s, teller: s.teller.map(q => q - 8).filter(q => q >= 0) });
  // oben neue Teller: nie auf dem Thron, und der König behält immer mindestens einen sicheren Schritt
  function nachfuellen(s, rnd = Math.random) {
    const frei = [56, 57, 58, 59, 60, 61, 62, 63].filter(q => q !== s.thron && !s.teller.includes(q));
    let t = s, n = GAENGE[s.gang].neu;
    while (n-- > 0 && frei.length) {
      const q = frei.splice(Math.floor(rnd() * frei.length), 1)[0], probe = { ...t, teller: t.teller.concat(q) };
      if (sichereSchritte(probe).length && !probe.teller.includes(probe.koenig) || probe.koenig === probe.thron) t = probe;
    }
    return t;
  }
  // gibt es (selten) keinen sicheren Schritt, fängt Mira Teller auf: den Teller, der den besten freien Schritt versperrt
  const abst = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
  function auffangen(s) {
    let t = s, n = 0;
    while (!sichereSchritte(t).length && n < 8) {
      const ziel = schritte(t.koenig).sort((a, b) => abst(a, t.thron) - abst(b, t.thron))[0];
      t = { ...t, teller: t.teller.filter(q => q !== ziel && q !== ziel + 8) }; n++;
    }
    return { s: t, gefangen: n > 0 };
  }
  // ein Königsschritt: erst geht der König, dann fallen die Teller, dann kommen oben neue dazu
  function gehe(s, nach, rnd = Math.random) {
    const von = s.koenig;
    let t = { ...s, koenig: nach }, getroffen = false;
    if (t.teller.includes(nach)) { getroffen = true; t = { ...t, teller: t.teller.filter(q => q !== nach) }; } // in einen Teller gelaufen
    if (nach === t.thron && !getroffen) return { s: t, getroffen, amThron: true };
    t = fallen(t);
    if (t.teller.includes(t.koenig)) { getroffen = true; t = { ...t, teller: t.teller.filter(q => q !== t.koenig) }; }
    if (getroffen) { // ein Schritt zurück nach unten (wenn dort frei, sonst bleibt er stehen)
      const zurueck = t.koenig - 8 >= 0 && !t.teller.includes(t.koenig - 8) ? t.koenig - 8 : t.koenig === nach ? von : t.koenig;
      t = { ...t, koenig: zurueck, treffer: t.treffer + 1 };
    }
    const a = auffangen(nachfuellen(t, rnd));
    return { s: a.s, getroffen, amThron: false, gefangen: a.gefangen };
  }
  // Tipp: ein sicherer Schritt, der dem Thron am nächsten kommt
  const abstand = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
  function tipp(s) {
    const z = schritte(s.koenig);
    if (z.includes(s.thron)) return s.thron;
    const ok = z.filter(q => sicher(s, q)).sort((a, b) => abstand(a, s.thron) - abstand(b, s.thron) || Math.abs((a & 7) - (s.thron & 7)) - Math.abs((b & 7) - (s.thron & 7)));
    return ok.length ? ok[0] : null;
  }
  const sterne = (treffer, tipp) => Math.min(tipp ? 2 : 3, treffer === 0 ? 3 : treffer <= 2 ? 2 : 1);
  const API = { GAENGE, auffangen, schritte, schatten, sicher, sichereSchritte, start, fallen, nachfuellen, gehe, tipp, sterne };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Thron = API;

  // ---------- Klänge (WebAudio, ohne Dateien) ----------
  let ac = null;
  const audio = () => { try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  function ton(freq, dauer, art = 'sine', laut = 0.06, wann = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + wann, o = a.createOscillator(), g = a.createGain();
    o.type = art; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dauer + 0.02);
  }
  const tapp = () => ton(330, 0.06, 'triangle', 0.05);
  const klirr = () => [2400, 3100, 1900, 2700].forEach((f, i) => ton(f, 0.07, 'square', 0.025, i * 0.035));
  const fanfare = () => [392, 523, 659, 784, 1047].forEach((f, i) => ton(f, i === 4 ? 0.45 : 0.16, 'triangle', 0.09, i * 0.12));

  // ---------- Station ----------
  const CA = root.CatAttack; if (!CA) return;
  CA.TYPES.thron = (ctx, st) => {
    const b = ctx.board;
    let s, gang = 0, treffer = 0, busy = true, tippGenutzt = false;
    function draw(klirrFeld = -1) {
      const items = { [s.thron]: 'thron' }, marks = {};
      s.teller.forEach(q => { items[q] = 'teller'; });
      schatten(s.teller).forEach(q => { if (q !== s.koenig) marks[q] = 'schatten'; });
      if (!busy) schritte(s.koenig).forEach(q => { if (!marks[q] && !s.teller.includes(q)) marks[q] = 'dot'; });
      if (klirrFeld >= 0) marks[klirrFeld] = ((marks[klirrFeld] || '') + ' klirr').trim();
      b.set({ pieces: [{ id: 1, p: 'K', sq: s.koenig }], items, marks });
      b.select(-1);
      ctx.counter(`Gang ${gang + 1}/${GAENGE.length} · 💥 ${treffer}`);
    }
    function beginnen() {
      ctx.bump(); s = start(gang); busy = false; draw();
      ctx.say(gang === 0 ? 'Achtung, Geschirr von oben! Bring den König zu seinem Thron. Die Schatten zeigen, wo die Teller gleich landen.'
        : gang === 1 ? 'Der zweite Gang zum Thron. Jetzt fallen mehr Teller!' : 'Der letzte Gang. Es scheppert überall! Schritt für Schritt …');
    }
    ctx.select(q => !busy && q === s.koenig, (von, nach) => schritte(von).includes(nach), () => (busy ? -1 : s.koenig));
    b.on('select', () => draw());
    b.on('move', (von, nach) => {
      if (busy) return;
      if (!schritte(von).includes(nach)) { ctx.shake(); ctx.say('Der König geht immer nur einen Schritt, aber in jede Richtung.', 'bad'); draw(); return; }
      const r = gehe(s, nach); s = r.s;
      if (r.amThron) {
        busy = true; draw(); fanfare();
        gang++;
        if (gang < GAENGE.length) { ctx.say(['Der König sitzt auf dem Thron! Gleich geht es noch einmal los.', 'Wieder auf dem Thron! Einmal noch.'][gang - 1], 'good'); ctx.later(beginnen, 1800); return; }
        ctx.say('Dreimal auf dem Thron! Der König ist sehr zufrieden.', 'good');
        const n = sterne(treffer, tippGenutzt);
        ctx.later(() => ctx.finish(n, treffer === 0 ? 'Dreimal zum Thron, und kein einziger Teller hat den König getroffen!'
          : `Dreimal zum Thron, ${treffer === 1 ? 'ein Teller hat' : treffer + ' Teller haben'} den König erwischt. Schau beim nächsten Mal auf die Schatten!`), 1700);
        return;
      }
      if (r.getroffen) { treffer++; klirr(); ctx.shake(); draw(s.koenig); ctx.say('Klirr! Ein Teller hat den König erwischt. Er geht einen Schritt zurück. Achte auf die Schatten!', 'bad'); return; }
      tapp(); draw();
      if (r.gefangen) { ctx.say('Hoppla! Mira fängt einen Teller auf, damit der König weiterkommt.'); return; }
      ctx.say(Math.max(Math.abs((s.koenig & 7) - (s.thron & 7)), Math.abs((s.koenig >> 3) - (s.thron >> 3))) === 1 ? 'Nur noch ein Schritt bis zum Thron!' : '');
    });
    ctx.buttons({
      restart: () => { gang = 0; treffer = 0; tippGenutzt = false; beginnen(); },
      tip: () => { if (busy) return; const z = tipp(s); if (z == null) return; tippGenutzt = true; b.arrow(s.koenig, z, 'good', 2200); ctx.say('Dieser Schritt ist sicher: Dort steht kein Teller, und dort landet auch keiner.'); }
    });
    beginnen();
  };
})(typeof window !== 'undefined' ? window : globalThis);

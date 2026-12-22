// ===== Katzen-Disco (Lehrkraft 22.12.2026): das eigene Spiel des Läufers im Katzendorf =====
// Zwei weiße Läufer tanzen, einer bleibt immer auf den hellen Feldern, einer immer auf den dunklen.
// Steigerung in drei Teilen, ohne Zeitdruck und ohne Strafe fürs Ausprobieren:
//   Teil 1 (3 Tänze): Eine Tanzfläche leuchtet. Welcher Läufer kommt mit einem Zug hin? Das Kind zieht ihn hin.
//   Teil 2 (2 Tänze): Zwei Tanzflächen leuchten, eine helle und eine dunkle. Beide Läufer tanzen zu ihrer Fläche.
//   Teil 3 (2 Tänze): Die Tanzfläche ist nur mit einem Zwischenstopp zu erreichen (zwei Züge).
// Fehler (falscher Läufer, falscher Zug) erklären nur und kosten keinen Versuch; sie zählen allein für die Sterne.
// Discokugel, Lichtkegel, tanzende Katzen, Musik und Klänge aus dem Browser (WebAudio, abschaltbar). Brettfarben bleiben klar.
// Regeln laufen im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const RICHT = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const hell = q => ((q & 7) + (q >> 3)) % 2 === 1;
  function ziele(von, besetzt = new Set()) {
    const out = [];
    for (const [df, dr] of RICHT) {
      let f = (von & 7) + df, r = (von >> 3) + dr;
      while (f >= 0 && f < 8 && r >= 0 && r < 8 && !besetzt.has(r * 8 + f)) { out.push(r * 8 + f); f += df; r += dr; }
    }
    return out;
  }
  const PLAN = [1, 1, 1, 2, 2, 3, 3]; // Teil je Tanz
  const zufall = (a, rnd) => a[Math.floor(rnd() * a.length)];
  // Ein Tanz: Läufer L (hell) und D (dunkel) und die Tanzflächen
  function tanz(teil, rnd = Math.random) {
    for (;;) {
      const L = zufall([...Array(64).keys()].filter(hell), rnd), D = zufall([...Array(64).keys()].filter(q => !hell(q)), rnd);
      const beide = new Set([L, D]);
      if (teil === 1) {
        const wer = rnd() < 0.5 ? L : D, z = ziele(wer, new Set([L, D].filter(x => x !== wer)));
        if (!z.length) continue;
        return { L, D, flaechen: [zufall(z, rnd)] };
      }
      if (teil === 2) {
        const zl = ziele(L, new Set([D])), zd = ziele(D, new Set([L]));
        if (!zl.length || !zd.length) continue;
        const fl = zufall(zl, rnd), fd = zufall(zd, rnd);
        // der zweite Läufer darf durch den ersten nicht blockiert sein, egal wer zuerst zieht
        if (!ziele(D, new Set([fl])).includes(fd) || !ziele(L, new Set([fd])).includes(fl)) continue;
        return { L, D, flaechen: [fl, fd] };
      }
      const wer = rnd() < 0.5 ? L : D, anderer = wer === L ? D : L;
      const eins = new Set(ziele(wer, new Set([anderer])));
      const zwei = [...Array(64).keys()].filter(q => hell(q) === hell(wer) && q !== wer && !beide.has(q) && !eins.has(q)
        && ziele(q, new Set([anderer])).some(m => eins.has(m)));
      if (!zwei.length) continue;
      return { L, D, flaechen: [zufall(zwei, rnd)] };
    }
  }
  const sterne = (fehler, tipp) => Math.min(tipp ? 2 : 3, fehler === 0 ? 3 : fehler <= 3 ? 2 : 1);
  const API = { ziele, hell, tanz, PLAN, sterne };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Disco = API;

  // ---------- Klänge (WebAudio, ohne Dateien) ----------
  let ac = null, musikAn = true, takt = null, schritt = 0;
  try { musikAn = localStorage.getItem('kat-disco-musik') !== 'aus'; } catch (e) { /* ohne Speicher */ }
  const audio = () => { try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  function ton(freq, dauer, art = 'sine', laut = 0.08, wann = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + wann, o = a.createOscillator(), g = a.createGain();
    o.type = art; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dauer + 0.02);
  }
  const jubel = () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.18, 'triangle', 0.09, i * 0.08));
  const hmm = () => { ton(220, 0.18, 'sine', 0.07); ton(196, 0.25, 'sine', 0.06, 0.12); };
  const BASS = [110, 110, 165, 110, 147, 110, 165, 196];
  function musik(an, merken = true) {
    if (merken) { musikAn = an; try { localStorage.setItem('kat-disco-musik', an ? 'an' : 'aus'); } catch (e) { /* egal */ } }
    if (takt) { clearInterval(takt); takt = null; }
    if (!an || !audio()) return;
    takt = setInterval(() => { // ruhiger Disco-Takt: Bass auf jedem Achtel, Klick auf den Zählzeiten, leise
      ton(BASS[schritt % 8], 0.16, 'triangle', 0.035);
      if (schritt % 2 === 0) ton(70, 0.09, 'sine', 0.06);
      else ton(3000, 0.03, 'square', 0.006);
      schritt++;
    }, 230);
  }
  const KATZEN = ['🐱', '😺', '😸', '🐈'];

  // ---------- Station ----------
  const CA = root.CatAttack; if (!CA) return;
  CA.TYPES.disco = (ctx, st) => {
    const b = ctx.board, wrap = document.querySelector('#app .board-wrap');
    let nr = 0, T, pos, offen, sel = -1, busy = true, fehler = 0, tipp = false, zuegeTeil3 = 0;
    // Discokugel und Lichtkegel um das Brett, tanzende Katzen darunter
    wrap.classList.add('disco-wrap');
    const deko = document.createElement('div'); deko.className = 'disco-deko'; deko.setAttribute('aria-hidden', 'true');
    deko.innerHTML = '<div class="disco-kugel"></div><div class="disco-kegel k1"></div><div class="disco-kegel k2"></div><div class="disco-kegel k3"></div>';
    wrap.prepend(deko);
    // Musik endet, sobald die Station verlassen wird (die Einstellung an/aus bleibt gemerkt)
    const wache = setInterval(() => { if (!ctx.alive()) { clearInterval(wache); musik(false, false); } }, 500);
    const besetztOhne = q => new Set([pos.L, pos.D].filter(x => x !== q));
    function leiste(tanzen = 0) {
      const katzen = Array.from({ length: 4 }, (_, i) => `<span class="disco-katze${tanzen ? ' tanzt' : ''}" style="animation-delay:${i * 0.12}s">${KATZEN[(i + nr) % 4]}</span>`).join('');
      const e = ctx.tray(`<div class="disco-tanz">${katzen}</div><div class="disco-knoepfe"><button class="btn" data-z="musik" style="width:auto;height:auto">${musikAn ? '🎵 Musik an' : '🔇 Musik aus'}</button></div>`);
      e.querySelector('[data-z="musik"]').addEventListener('click', () => { musik(!musikAn); leiste(); });
    }
    function draw() {
      const marks = {};
      offen.forEach(q => { marks[q] = 'disco'; });
      if (sel >= 0 && !busy) ziele(sel, besetztOhne(sel)).forEach(q => { if (!offen.includes(q)) marks[q] = 'dot'; });
      b.set({ pieces: [{ id: 1, p: 'B', sq: pos.L }, { id: 2, p: 'B', sq: pos.D }], marks });
      b.select(busy ? -1 : sel);
      ctx.counter(`Tanz ${Math.min(nr + 1, PLAN.length)}/${PLAN.length}`);
    }
    const auftrag = () => {
      const teil = PLAN[nr];
      ctx.say(teil === 1 ? 'Eine Tanzfläche leuchtet! Welcher Läufer kommt mit einem Zug hin? Zieh ihn hin.'
        : teil === 2 ? 'Zwei Tanzflächen leuchten! Bring beide Läufer zum Tanzen.'
          : 'Diese Tanzfläche ist weiter weg. Mach einen Zwischenstopp!');
    };
    function neuerTanz() {
      T = tanz(PLAN[nr]); pos = { L: T.L, D: T.D }; offen = T.flaechen.slice(); sel = -1; busy = false; zuegeTeil3 = 0; b.clearArrows();
      draw(); leiste(); auftrag();
      if (PLAN[nr] !== PLAN[nr - 1] && nr > 0) ctx.say(PLAN[nr] === 2 ? 'Jetzt leuchten zwei Tanzflächen! Bring beide Läufer zum Tanzen.' : 'Jetzt wird es knifflig: Diese Tanzfläche ist nur mit einem Zwischenstopp zu erreichen!');
    }
    function geschafft() {
      busy = true; jubel(); leiste(1); draw();
      wrap.classList.remove('feier'); void wrap.offsetWidth; wrap.classList.add('feier');
      nr++;
      if (nr < PLAN.length) { ctx.say(['Super getanzt!', 'Die Katzen tanzen mit!', 'Was für ein Hüftschwung!', 'Die Tanzfläche glüht!'][nr % 4], 'good'); ctx.later(neuerTanz, 1500); return; }
      const n = sterne(fehler, tipp);
      ctx.say('Die ganze Disco tanzt!', 'good');
      ctx.later(() => ctx.finish(n, fehler === 0 ? 'Alle Tänze ohne Fehltritt! Du weißt jetzt: Jeder Läufer bleibt immer auf seiner Farbe.'
        : `Geschafft, mit ${fehler} ${fehler === 1 ? 'Fehltritt' : 'Fehltritten'}. Merke: Jeder Läufer bleibt immer auf seiner Farbe.`), 1600);
    }
    ctx.select(q => !busy && (q === pos.L || q === pos.D), (von, nach) => ziele(von, besetztOhne(von)).includes(nach));
    b.on('select', q => { sel = q; draw(); });
    b.on('move', (von, nach) => {
      if (busy) return;
      const wer = von === pos.L ? 'L' : von === pos.D ? 'D' : null; if (!wer) return;
      const teil = PLAN[nr];
      if (!ziele(von, besetztOhne(von)).includes(nach)) {
        fehler++; hmm(); ctx.shake();
        ctx.say(hell(nach) !== hell(von) ? `Dieser Läufer bleibt immer auf ${hell(von) ? 'hellen' : 'dunklen'} Feldern. ${teil === 1 ? 'Probier den anderen!' : ''}`.trim()
          : 'Der Läufer zieht nur schräg, und niemand darf im Weg stehen.', 'bad');
        sel = von; draw(); return;
      }
      if (teil === 1 && !offen.includes(nach)) { // Teil 1: ein Zug, genau auf die Tanzfläche
        fehler++; hmm();
        ctx.say(hell(nach) === hell(offen[0]) ? 'Fast! Das ist die richtige Farbe. Zieh genau auf die leuchtende Tanzfläche.' : `Die Tanzfläche ist ${hell(offen[0]) ? 'hell' : 'dunkel'}. Welcher Läufer bleibt auf dieser Farbe?`, 'bad');
        sel = -1; draw(); return;
      }
      pos = { ...pos, [wer]: nach }; sel = -1; b.clearArrows();
      if (teil === 3) zuegeTeil3++;
      if (offen.includes(nach)) {
        offen = offen.filter(q => q !== nach); ton(880, 0.12, 'triangle', 0.08); b.flash(nach, 'good', 500);
        if (!offen.length) { if (teil === 3 && zuegeTeil3 > 2) fehler++; draw(); geschafft(); return; }
        draw(); ctx.say('Der eine tanzt schon! Jetzt der andere.', 'good'); return;
      }
      draw();
      if (teil === 3) {
        const ziel = offen[0], richtig = hell(ziel) === hell(nach), naechst = richtig && ziele(nach, besetztOhne(nach)).includes(ziel);
        ctx.say(naechst ? 'Guter Zwischenstopp! Von hier aus kommst du hin.' : !richtig ? `Die Tanzfläche ist ${hell(ziel) ? 'hell' : 'dunkel'}. Nimm den Läufer, der auf dieser Farbe bleibt.` : 'Von hier aus geht es noch nicht. Such einen anderen Zwischenstopp.', naechst ? 'good' : '');
      } else ctx.say('');
    });
    ctx.buttons({
      restart: () => { nr = 0; fehler = 0; tipp = false; ctx.bump(); neuerTanz(); },
      tip: () => {
        if (busy) return; tipp = true;
        const ziel = offen[0], wer = hell(ziel) ? pos.L : pos.D, z = ziele(wer, besetztOhne(wer));
        const nach = z.includes(ziel) ? ziel : z.find(m => ziele(m, new Set([wer === pos.L ? pos.D : pos.L])).includes(ziel));
        if (nach == null) return;
        b.arrow(wer, nach, 'good', 2500);
        ctx.say(`Die Tanzfläche ist ${hell(ziel) ? 'hell' : 'dunkel'}. Also tanzt der Läufer, der auf ${hell(ziel) ? 'Hell' : 'Dunkel'} bleibt.`);
      }
    });
    if (musikAn) musik(true);
    ctx.say('Ich tanze übrigens auch schräg.');
    ctx.later(neuerTanz, 1400);
    pos = { L: -1, D: -1 }; offen = []; b.set({ pieces: [], marks: {} }); leiste(1);
  };
})(typeof window !== 'undefined' ? window : globalThis);

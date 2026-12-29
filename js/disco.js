// ===== Katzen-Disco (Lehrkraft 22.12.2026): das eigene Spiel des Läufers im Katzendorf =====
// „Die Disco füllt sich“: Zwei weiße Läufer, einer bleibt immer auf den hellen Feldern, einer immer auf den dunklen.
// DJ Krümel legt fünf Songs auf. Bei jedem Song leuchten zwei bis drei Tanzflächen, auf beiden Farben.
// Erreicht ein Läufer eine Tanzfläche, springt dort eine Katze aufs Brett und tanzt weiter, auch wenn der Läufer geht.
// Die Katzen stehen dann im Weg: Läufer können nicht durch sie hindurch. So werden Zwischenstopps nötig, und die
// Reihenfolge zählt. Am Ende tanzen zwölf Katzen.
// Keine Uhr, keine Strafe fürs Ausprobieren: Fehltritte erklären nur und zählen allein für die Sterne.
// Sackgassen gibt es nicht: Kommt kein Läufer mehr zu einer Fläche, legt Krümel sie neu; ist ein Läufer eingekesselt,
// tanzt eine Katze zur Seite.
// Regeln laufen im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const RICHT = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const SONGS = [2, 2, 2, 3, 3]; // Tanzflächen je Song, zusammen 12 Katzen
  const hell = q => ((q & 7) + (q >> 3)) % 2 === 1;
  function ziele(von, besetzt = new Set()) {
    const out = [];
    for (const [df, dr] of RICHT) {
      let f = (von & 7) + df, r = (von >> 3) + dr;
      while (f >= 0 && f < 8 && r >= 0 && r < 8 && !besetzt.has(r * 8 + f)) { out.push(r * 8 + f); f += df; r += dr; }
    }
    return out;
  }
  // kleinste Zugzahl von „von“ zu „ziel“ (Infinity, wenn unerreichbar); besetzt = Katzen und der andere Läufer
  function weite(von, ziel, besetzt) {
    if (von === ziel) return 0;
    const d = new Map([[von, 0]]), Q = [von];
    while (Q.length) { const q = Q.shift(); for (const z of ziele(q, besetzt)) if (!d.has(z)) { if (z === ziel) return d.get(q) + 1; d.set(z, d.get(q) + 1); Q.push(z); } }
    return Infinity;
  }
  // erster Zug auf einem kürzesten Weg
  function ersterZug(von, ziel, besetzt) {
    const vor = new Map([[von, -1]]), Q = [von];
    while (Q.length) {
      const q = Q.shift();
      if (q === ziel) { let c = q; while (vor.get(c) !== von) c = vor.get(c); return c; }
      for (const z of ziele(q, besetzt)) if (!vor.has(z)) { vor.set(z, q); Q.push(z); }
    }
    return null;
  }
  // Katzen blockieren; der andere Läufer auch. Steht ein Läufer bei einer Katze, ist das Feld ohnehin besetzt.
  const blocker = (s, wer) => new Set([...s.katzen, wer === 'L' ? s.D : s.L]);
  const werFuer = q => (hell(q) ? 'L' : 'D');
  const zufall = (a, rnd) => a[Math.floor(rnd() * a.length)];
  function start(rnd = Math.random) {
    const L = zufall([...Array(64).keys()].filter(q => hell(q) && (q >> 3) < 2), rnd), D = zufall([...Array(64).keys()].filter(q => !hell(q) && (q >> 3) < 2), rnd);
    return neuerSong({ L, D, katzen: [], offen: [], song: -1 }, rnd);
  }
  // eine neue Tanzfläche: frei, für ihren Läufer erreichbar; frühe Songs nah (ein Zug), später auch zwei Züge
  function flaeche(s, farbe, rnd, nah) {
    const frei = [...Array(64).keys()].filter(q => hell(q) === farbe && q !== s.L && q !== s.D && !s.katzen.includes(q) && !s.offen.includes(q));
    const wer = farbe ? 'L' : 'D', B = blocker(s, wer);
    const passt = frei.filter(q => { const w = weite(s[wer], q, B); return nah === true ? w === 1 : nah === 'weit' ? w >= 1 && w < Infinity : w >= 1 && w <= 2; });
    return passt.length ? zufall(passt, rnd) : null;
  }
  function neuerSong(s, rnd = Math.random) {
    const song = s.song + 1, n = SONGS[song], nah = song < 2;
    const farben = song < 2 ? [true, false] : Array.from({ length: n }, () => rnd() < 0.5);
    if (farben.every(f => f) || farben.every(f => !f)) farben[0] = !farben[0]; // immer beide Farben dabei
    let t = { ...s, song, offen: [] };
    for (const f of farben) {
      const q = flaeche(t, f, rnd, nah) ?? flaeche(t, f, rnd, false) ?? flaeche(t, f, rnd, 'weit') ?? flaeche(t, !f, rnd, false) ?? flaeche(t, !f, rnd, 'weit');
      if (q != null) t = { ...t, offen: t.offen.concat(q) };
    }
    return t;
  }
  // nach jedem Zug: Sackgassen auflösen (eingekesselter Läufer, unerreichbare Fläche)
  function rette(s, rnd = Math.random) {
    let t = { ...s, katzen: s.katzen.slice(), offen: s.offen.slice() };
    const was = [];
    for (const wer of ['L', 'D']) {
      if (ziele(t[wer], blocker(t, wer)).length) continue;
      // eine Katze direkt daneben tanzt auf ein freies Feld der anderen Farbe (dort stört sie diesen Läufer nie)
      const nachbarn = RICHT.map(([df, dr]) => [(t[wer] & 7) + df, (t[wer] >> 3) + dr]).filter(([f, r]) => f >= 0 && f < 8 && r >= 0 && r < 8).map(([f, r]) => r * 8 + f);
      const k = nachbarn.find(q => t.katzen.includes(q)); if (k == null) continue;
      const frei = [...Array(64).keys()].filter(q => hell(q) !== hell(t[wer]) && q !== t.L && q !== t.D && !t.katzen.includes(q) && !t.offen.includes(q));
      if (!frei.length) continue;
      // nicht dorthin, wo sie den anderen Läufer einsperrt (28.12.: in einer von 75000 Partys landete sie genau vor ihm in der Ecke)
      const andere = wer === 'L' ? 'D' : 'L', ohne = t.katzen.filter(q => q !== k);
      const gut = frei.filter(q => ziele(t[andere], new Set([...ohne, q, t[wer]])).length), wahl = gut.length ? gut : frei;
      t.katzen = t.katzen.map(q => (q === k ? zufall(wahl, rnd) : q)); was.push('platz');
    }
    for (const q of t.offen.slice()) {
      const wer = werFuer(q);
      if (weite(t[wer], q, blocker(t, wer)) < Infinity) continue;
      const rest = { ...t, offen: t.offen.filter(x => x !== q) }, neu = flaeche(rest, hell(q), rnd, false) ?? flaeche(rest, hell(q), rnd, 'weit') ?? flaeche(rest, !hell(q), rnd, 'weit');
      t = { ...rest, offen: neu != null ? rest.offen.concat(neu) : rest.offen }; was.push('neu');
    }
    return { s: t, was };
  }
  // ein Zug; Ergebnis: neuer Stand, ob eine Fläche erreicht wurde, ob der Song oder die ganze Disco fertig ist
  function ziehe(s, wer, nach, rnd = Math.random) {
    let t = { ...s, [wer]: nach }, flaecheErreicht = false;
    if (t.offen.includes(nach)) { t = { ...t, offen: t.offen.filter(q => q !== nach), katzen: t.katzen.concat(nach) }; flaecheErreicht = true; }
    let songFertig = false, fertig = false;
    if (!t.offen.length) { songFertig = true; if (t.song + 1 >= SONGS.length) fertig = true; else t = neuerSong(t, rnd); }
    let r = fertig ? { s: t, was: [] } : rette(t, rnd);
    // findet sich (sehr selten) gar keine Tanzfläche mehr, geht es mit dem nächsten Song weiter
    while (!fertig && !r.s.offen.length) {
      songFertig = true;
      if (r.s.song + 1 >= SONGS.length) { fertig = true; break; }
      r = rette(neuerSong(r.s, rnd), rnd);
    }
    return { s: r.s, flaecheErreicht, songFertig, fertig, rettung: r.was };
  }
  const erlaubt = (s, wer, nach) => ziele(s[wer], blocker(s, wer)).includes(nach);
  const sterne = (fehler, tipp) => Math.min(tipp ? 2 : 3, fehler === 0 ? 3 : fehler <= 3 ? 2 : 1);
  const API = { ziele, hell, weite, ersterZug, start, neuerSong, rette, ziehe, erlaubt, blocker, werFuer, SONGS, sterne };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Disco = API;

  // ---------- Klänge (WebAudio, ohne Dateien) ----------
  let ac = null, musikAn = true, takt = null, schritt = 0;
  try { musikAn = localStorage.getItem('kat-disco-musik') !== 'aus'; } catch (e) { /* ohne Speicher */ }
  const audio = () => { if (root.K1Klang?.an() === false) return null; try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  function ton(freq, dauer, art = 'sine', laut = 0.08, wann = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + wann, o = a.createOscillator(), g = a.createGain();
    o.type = art; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dauer + 0.02);
  }
  const plopp = () => { ton(660, 0.08, 'triangle', 0.08); ton(990, 0.12, 'triangle', 0.07, 0.07); };
  const jubel = () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.18, 'triangle', 0.09, i * 0.08));
  const finale = () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => ton(f, 0.22, 'triangle', 0.09, i * 0.11));
  const hmm = () => { ton(220, 0.18, 'sine', 0.07); ton(196, 0.25, 'sine', 0.06, 0.12); };
  const BASSE = [[110, 110, 165, 110, 147, 110, 165, 196], [98, 98, 147, 98, 131, 98, 147, 175], [123, 123, 185, 123, 165, 123, 185, 220]];
  let bass = BASSE[0];
  // Lehrkraft 24.12.: Alle tanzen im Takt. Ein Zeitgeber für Musik und Tanz: auf jeden Schlag die nächste der acht Tanzfiguren
  // (bilder/tanz-<kätzchen>.webp), auf den achten springen alle gemeinsam. Ohne Musik wird leise weitergetanzt.
  let klingt = false, schlag = 0;
  const ruhig = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function tanzen() {
    if (ruhig()) return;
    schlag++;
    document.querySelectorAll('.tanz').forEach(e => e.style.setProperty('--b', schlag % (+e.dataset.n || 8)));
    const app = document.querySelector('#app'); if (app) { app.classList.toggle('takt-a', schlag % 2 === 0); app.classList.toggle('takt-b', schlag % 2 === 1); }
  }
  function tick() {
    if (klingt) { // ruhiger Disco-Takt: Bass auf jedem Achtel, Klick auf den Zählzeiten, leise
      ton(bass[schritt % 8], 0.16, 'triangle', 0.035);
      if (schritt % 2 === 0) ton(70, 0.09, 'sine', 0.06); else ton(3000, 0.03, 'square', 0.006);
    }
    if (schritt % 2 === 0 || document.querySelector('.disco-wrap.finale')) tanzen(); // im Finale doppelt so schnell
    schritt++;
  }
  function musik(an) {
    musikAn = an; try { localStorage.setItem('kat-disco-musik', an ? 'an' : 'aus'); } catch (e) { /* egal */ }
    klingt = an && !!audio();
  }
  const party = () => { if (!takt) takt = setInterval(tick, 230); };
  const schluss = () => { clearInterval(takt); takt = null; klingt = false; const app = document.querySelector('#app'); if (app) app.classList.remove('takt-a', 'takt-b'); };
  // die sechs Kätzchen aus dem Zimmer, das eigene zuerst
  const ALLE = ['rot', 'sw', 'creme', 'grau', 'weiss', 'plauder'];
  const gast = i => { const k = root.CatAttack.progress().kaetzchen, e = Math.max(0, ALLE.indexOf(k && k.variante)); return `<i class="dk dk-${ALLE[(e + i) % ALLE.length]} tanz" style="--b:${schlag % 8}"></i>`; };
  const DJ = ['Los geht’s!', 'Nächster Song!', 'Platz da, ich komme!', 'Jetzt was Schnelles! Drei Tanzflächen!', 'Der letzte Song! Gebt alles!'];

  // ---------- Station ----------
  const CA = root.CatAttack; if (!CA) return;
  CA.TYPES.disco = (ctx, st) => {
    const b = ctx.board, wrap = document.querySelector('#app .board-wrap');
    let s, sel = -1, bleibt = false, busy = true, fehler = 0, tipp = false, huepf = -1;
    wrap.classList.add('disco-wrap');
    const deko = document.createElement('div'); deko.className = 'disco-deko'; deko.setAttribute('aria-hidden', 'true');
    deko.innerHTML = '<div class="disco-kugel"></div>';
    wrap.prepend(deko);
    // Musik endet, sobald die Station verlassen wird (die Einstellung an/aus bleibt gemerkt)
    const wache = setInterval(() => { if (!ctx.alive()) { clearInterval(wache); schluss(); } }, 500);
    const werAuf = q => (q === s.L ? 'L' : q === s.D ? 'D' : null);
    function leiste(feier = false) {
      const n = s ? s.katzen.length : 0;
      const e = ctx.tray(`<div class="disco-pult"><span class="disco-dj tanz" data-n="4" style="--b:${schlag % 4}" aria-hidden="true"></span><span class="disco-song">${s ? `Song ${Math.min(s.song + 1, SONGS.length)} von ${SONGS.length}` : ''}</span></div>`
        + `<div class="disco-tanz${feier ? ' feiert' : ''}">${n ? Array.from({ length: n }, (_, i) => `<span class="disco-katze">${gast(i)}</span>`).join('') : '<span class="disco-leer">Noch tanzt niemand.</span>'}</div>`
        + `<div class="disco-knoepfe"><button class="btn" data-z="musik" style="width:auto;height:auto">${musikAn ? '🎵 Musik an' : '🔇 Musik aus'}</button></div>`);
      e.querySelector('[data-z="musik"]').addEventListener('click', () => { musik(!musikAn); leiste(); });
    }
    function draw() {
      const marks = {}, labels = {};
      s.offen.forEach(q => { marks[q] = 'disco'; });
      s.katzen.forEach((q, i) => { labels[q] = `<span class="disco-gast${q === s.L || q === s.D ? ' unter' : ''}${q === huepf ? ' neu' : ''}">${gast(i)}</span>`; });
      if (sel >= 0 && !busy) { const wer = werAuf(sel); if (wer) ziele(sel, blocker(s, wer)).forEach(q => { if (!s.offen.includes(q)) marks[q] = 'dot'; }); }
      b.set({ pieces: [{ id: 1, p: 'B', sq: s.L }, { id: 2, p: 'B', sq: s.D }], marks, labels });
      b.select(busy ? -1 : sel);
      ctx.counter(`🐱 ${s.katzen.length}/12`);
    }
    function fertig() {
      busy = true; sel = -1; draw(); leiste(true); finale();
      wrap.classList.remove('feier'); void wrap.offsetWidth; wrap.classList.add('feier', 'finale');
      ctx.say('Alle Katzen tanzen! Die ganze Disco feiert!', 'good');
      const n = sterne(fehler, tipp);
      ctx.later(() => ctx.finish(n, fehler === 0 ? 'Alle Tanzflächen ohne Fehltritt! Du weißt jetzt: Jeder Läufer bleibt immer auf seiner Farbe.'
        : `Geschafft, mit ${fehler} ${fehler === 1 ? 'Fehltritt' : 'Fehltritten'}. Merke: Jeder Läufer bleibt immer auf seiner Farbe.`), 2600);
    }
    ctx.select(q => !busy && (q === s.L || q === s.D), (von, nach) => { const w = werAuf(von); return !!w && erlaubt(s, w, nach); });
    b.on('select', q => { sel = q; bleibt = false; draw(); });
    b.on('move', (von, nach) => {
      if (busy) return;
      const wer = werAuf(von); if (!wer) return;
      if (!erlaubt(s, wer, nach)) {
        // Der Läufer war nur noch vom letzten Zug ausgewählt, und das Feld gehört dem anderen: kein Fehltritt
        if (!(bleibt && hell(nach) !== hell(von))) fehler++;
        hmm(); ctx.shake();
        const katze = s.katzen.includes(nach);
        ctx.say(hell(nach) !== hell(von) ? `Dieser Läufer tanzt nur auf ${hell(von) ? 'hellen' : 'dunklen'} Feldern!`
          : katze ? 'Da tanzt schon eine Katze. Such dir einen Weg drumherum!' : 'Schau, der Läufer zieht nur schräg!', 'bad');
        sel = von; draw(); return;
      }
      const r = ziehe(s, wer, nach); sel = nach; bleibt = true; b.clearArrows(); // Durchspiel 28.12.: Der Läufer bleibt ausgewählt
      s = r.s; huepf = r.flaecheErreicht ? nach : -1;
      if (r.fertig) { draw(); return fertig(); }
      if (r.flaecheErreicht) { plopp(); b.flash(nach, 'good', 500); }
      draw(); leiste(r.songFertig);
      if (r.songFertig) {
        ctx.klang?.(4); bass = BASSE[s.song % BASSE.length];
        wrap.classList.remove('feier'); void wrap.offsetWidth; wrap.classList.add('feier');
        ctx.say(DJ[s.song] || DJ[1], 'good');
      } else if (r.rettung.includes('platz')) ctx.say('Eingekesselt! Eine Katze tanzt zur Seite und macht dir Platz.');
      else if (r.rettung.includes('neu')) ctx.say('Da kommt keiner mehr hin! Ich mache eine andere Tanzfläche an.');
      else if (r.flaecheErreicht) ctx.say(['Eine Katze tanzt mit!', 'Noch eine Tänzerin!', 'Die Disco füllt sich!'][s.katzen.length % 3], 'good');
      else ctx.say('Guter Zwischenstopp!');
    });
    function neu() { wrap.classList.remove('finale'); s = start(); fehler = 0; tipp = false; sel = -1; huepf = -1; bass = BASSE[0]; }
    ctx.buttons({
      restart: () => { ctx.bump(); neu(); busy = false; draw(); leiste(); ctx.say('Neue Party! Welcher Läufer tanzt zuerst?'); },
      tip: () => {
        if (busy) return; tipp = true;
        let best = null;
        for (const q of s.offen) { const wer = werFuer(q), B = blocker(s, wer), w = weite(s[wer], q, B); if (w < Infinity && (!best || w < best.w)) best = { wer, q, w, nach: ersterZug(s[wer], q, B) }; }
        if (!best) return;
        b.arrow(s[best.wer], best.nach, 'good', 2500);
        ctx.say(best.w > 1 ? 'Schau, erst ein Zwischenstopp!' : `Die Tanzfläche ist ${hell(best.q) ? 'hell' : 'dunkel'}. Schau, wer hinkommt!`);
      }
    });
    if (musikAn) musik(true);
    party();
    neu(); busy = true; draw(); leiste();
    // Lehrkraft 25.12.: „Schau, was der Läufer macht“ – beim ersten Besuch zeigen Pfeile, dass jeder Läufer auf seiner Farbe bleibt
    const auf = () => { b.clearArrows(); busy = false; draw(); ctx.say('DJ Krümel legt auf! Wer tanzt zuerst?'); };
    const zeig = (wer, text, dann) => {
      const von = s[wer], ms = Math.max(1700, window.STIMME ? window.STIMME.dauer(text) : 0), weit = {};
      ziele(von, blocker(s, wer)).forEach(q => { const dx = (q & 7) - (von & 7), r = Math.sign(dx) + ',' + Math.sign(q - von); if (!weit[r] || Math.abs(dx) > weit[r][1]) weit[r] = [q, Math.abs(dx)]; });
      b.clearArrows(); Object.values(weit).forEach(([q]) => b.arrow(von, q, 'good', ms)); ctx.say(text); ctx.later(dann, ms);
    };
    if ((CA.progress().stars || {})[st.id]) { ctx.say('Ich tanze übrigens auch schräg.'); ctx.later(auf, 1600); }
    else { const [h, d] = hell(s.L) ? ['L', 'D'] : ['D', 'L']; zeig(h, 'Schau! Einer tanzt nur auf hellen Feldern …', () => zeig(d, '… und einer nur auf dunklen.', auf)); }
  };
})(typeof window !== 'undefined' ? window : globalThis);

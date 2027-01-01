// ===== Zum Thron! (Lehrkraft 22.12.2026, Idee aus einem Teller-Spiel, umgedreht) =====
// Das eigene Spiel des Königs im Katzendorf (Stein 2 im Königs-Land, statt „Das knackt!“).
// Der König will vom unteren Rand zu seinem Thron am oberen Rand. Oben auf der gedeckten Tafel liegt der Baron und schubst mit der Pfote Teller herunter (bis 30.12. ein Schrank).
// Lehrkraft 24.12.: Der Baron schubst zufällige Teller, er verfolgt den König nicht. Aber alles ist einen Zug vorher zu sehen:
// Die nächsten Teller kippeln schon über der Kante (s.wurf). Nach jedem Königsschritt rutscht jeder Teller eine Reihe nach unten,
// der Baron rutscht über den Tisch und schubst genau die kippelnden Teller herunter, und die nächsten fangen an zu kippeln.
// Ein Schatten zeigt, wo jeder Teller gleich landet. Der König geht immer nur einen Schritt, in jede Richtung.
// Trifft ihn ein Teller (er landet auf dem König), klirrt es und der König
// geht einen Schritt zurück. Keine Uhr, keine weitere Strafe; Treffer zählen nur für die Sterne.
// Drei Gänge mit bis zu zwei, bis zu drei und bis zu vier Tellern je Schritt. Es gibt immer einen sicheren Weg zum Thron.
// Regeln laufen im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const KOE = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const GAENGE = [{ von: 1, bis: 2 }, { von: 1, bis: 3 }, { von: 2, bis: 4 }]; // Teller je Schritt, jedes Mal ausgelost
  const schritte = q => KOE.map(([df, dr]) => [(q & 7) + df, (q >> 3) + dr]).filter(([f, r]) => f >= 0 && f < 8 && r >= 0 && r < 8).map(([f, r]) => r * 8 + f);
  // die Felder, auf denen gleich ein kippelnder Teller landet: in der obersten Reihe. Über dem Thron prallt er an der Lehne ab und landet
  // ein Feld davor (Durchspiel 28.12.: Die Spalte mit dem Thron war immer frei). Der Thron selbst bleibt sicher.
  const landet = (s, f) => (f === (s.thron & 7) ? 48 : 56) + f;
  const kippelt = s => (s.wurf || []).map(f => landet(s, f));
  const schatten = s => s.teller.map(q => q - 8).filter(q => q >= 0).concat(kippelt(s)); // wo nach dem nächsten Schritt Teller landen
  // sicher: dort landet kein Teller. Wo jetzt gerade einer ist, darf der König hin: Der Teller rutscht mit seinem Schritt eins tiefer (Durchspiel 28.12.)
  const sicher = (s, q) => !schatten(s).includes(q);
  // Kommt direkt über dem König ein Teller herunter, geht es nicht gerade nach oben: Die beiden würden zusammenstoßen. Schräg geht (Johannes 30.12.)
  const imWeg = (s, q) => q === s.koenig + 8 && s.teller.includes(q);
  const sichereSchritte = s => schritte(s.koenig).filter(q => !imWeg(s, q) && sicher(s, q));
  // die nächsten kippelnden Teller: zufällig, nie zweimal nacheinander dieselbe Spalte (sonst entstünde eine Wand),
  // und es bleibt immer ein sicherer Weg bis zum Thron offen, höchstens drei Schritte länger als der direkte
  function kippeln(s, rnd = Math.random) {
    const frei = [0, 1, 2, 3, 4, 5, 6, 7].filter(f => !s.teller.includes(landet(s, f)));
    const { von, bis } = GAENGE[s.gang], zahl = von + Math.floor(rnd() * (bis - von + 1));
    const umweg = Math.max(0, 3 - Math.floor((s.zug || 0) / 4)); // je länger ein Gang dauert, desto direkter bleibt der Weg
    let t = { ...s, wurf: [] };
    while (t.wurf.length < zahl && frei.length) {
      const probe = { ...t, wurf: t.wurf.concat(frei.splice(Math.floor(rnd() * frei.length), 1)[0]) };
      const w = weg(probe); if (w && w.lang <= abstand(s.koenig, s.thron) + umweg) t = probe;
    }
    return t;
  }
  const fallen = s => ({ ...s, teller: s.teller.map(q => q - 8).filter(q => q >= 0).concat(kippelt(s)), wurf: [] });
  function start(gang, rnd = Math.random) {
    // Lehrkraft 24.12.: immer quer über das Brett, mindestens fünf Spalten; sonst könnte der König einfach geradeaus hochgehen
    const paare = [[0, 5], [0, 6], [0, 7], [1, 6], [1, 7], [2, 7]], [x, y] = paare[Math.floor(rnd() * paare.length)], links = rnd() < 0.5;
    const thron = 56 + (links ? x : y);
    let s = { gang, thron, koenig: links ? y : x, teller: [], wurf: [], treffer: 0 };
    for (let i = 0; i < 4; i++) s = kippeln(fallen(s), rnd); // schon ein paar Teller unterwegs
    return auffangen(s).s;
  }
  // gibt es (selten) keinen sicheren Schritt, fängt Mira Teller auf: den Teller, der den besten freien Schritt versperrt
  const abstand = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
  function auffangen(s) {
    if (sichereSchritte(s).length) return { s, gefangen: false };
    const unter = kippelt(s), ziel = schritte(s.koenig).filter(q => !unter.includes(q) && !imWeg(s, q)).sort((a, b) => abstand(a, s.thron) - abstand(b, s.thron))[0];
    return { s: { ...s, teller: s.teller.filter(q => q !== ziel + 8) }, gefangen: true };
  }
  // ein Königsschritt: erst geht der König, dann fallen die Teller (auch die kippelnden), dann kippeln die nächsten
  function gehe(s, nach, rnd = Math.random) {
    const von = s.koenig;
    let t = { ...s, koenig: nach, zug: (s.zug || 0) + 1 }, getroffen = false;
    if (nach === t.thron) return { s: t, getroffen, amThron: true };
    t = fallen(t);
    if (t.teller.includes(t.koenig)) { getroffen = true; t = { ...t, teller: t.teller.filter(q => q !== t.koenig) }; }
    if (getroffen) { // ein Schritt zurück nach unten (wenn dort frei, sonst bleibt er stehen)
      const zurueck = t.koenig - 8 >= 0 && !t.teller.includes(t.koenig - 8) ? t.koenig - 8 : t.koenig === nach ? von : t.koenig;
      t = { ...t, koenig: zurueck, treffer: t.treffer + 1 };
    }
    const a = auffangen(kippeln(t, rnd));
    return { s: a.s, getroffen, amThron: false, gefangen: a.gefangen };
  }
  // Rechnet voraus, wie die sichtbaren Teller fallen: der kürzeste sichere Weg zum Thron (erster Schritt und Länge), sonst null.
  // Neue Teller sind Zufall und fehlen in der Rechnung; nach jedem Schritt wird neu gerechnet.
  function weg(s) {
    const nah = (a, b) => abstand(a, s.thron) - abstand(b, s.thron) || Math.abs((a & 7) - (s.thron & 7)) - Math.abs((b & 7) - (s.thron & 7));
    let rand = sichereSchritte(s).sort(nah).map(q => ({ q, erst: q })), t = s;
    for (let n = 0; n < 16 && rand.length; n++) {
      const da = rand.find(x => x.q === s.thron); if (da) return { erst: da.erst, lang: n + 1 };
      t = fallen(t); const neu = new Map();
      for (const { q, erst } of rand) for (const z of sichereSchritte({ ...t, koenig: q })) if (!neu.has(z)) neu.set(z, { q: z, erst });
      rand = [...neu.values()];
    }
    return null;
  }
  const tipp = s => { const w = weg(s); return w ? w.erst : sichereSchritte(s)[0] ?? null; };
  const sterne = (treffer, tipp) => Math.min(tipp ? 2 : 3, treffer === 0 ? 3 : treffer <= 2 ? 2 : 1);
  const API = { GAENGE, auffangen, schritte, imWeg, kippelt, schatten, sicher, sichereSchritte, start, fallen, kippeln, gehe, tipp, sterne };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Thron = API;

  // ---------- Klänge (WebAudio, ohne Dateien) ----------
  let ac = null;
  const audio = () => { if (root.K1Klang?.an() === false) return null; try { ac = root.TON.kontext(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  function ton(freq, dauer, art = 'sine', laut = 0.06, wann = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + wann, o = a.createOscillator(), g = a.createGain();
    o.type = art; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dauer + 0.02);
  }
  const tapp = () => ton(330, 0.06, 'triangle', 0.05);
  // Porzellan: ein kurzer Anschlag (Rauschen) und dazu krumme Obertöne, die schnell verklingen, wie bei einem echten Teller
  function rauschen(a, t, dauer, hoehe, laut) {
    const n = Math.ceil(a.sampleRate * dauer), puffer = a.createBuffer(1, n, a.sampleRate), d = puffer.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const q = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    q.buffer = puffer; f.type = 'highpass'; f.frequency.value = hoehe; g.gain.value = laut; q.connect(f); f.connect(g); g.connect(a.destination); q.start(t);
  }
  function porzellan(a, t, hoehe, laut, lang) {
    [[1, 1, 1], [2.32, 0.6, 0.6], [3.87, 0.35, 0.35], [5.61, 0.2, 0.2]].forEach(([m, l, d]) => {
      const o = a.createOscillator(), g = a.createGain();
      o.frequency.value = hoehe * m; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut * l, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + lang * d + 0.01);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + lang * d + 0.03);
    });
    rauschen(a, t, 0.025, 3000, laut * 1.2);
  }
  // Der Baron stößt Teller um: ein Klirren je Teller, während er daran entlangrennt
  const klirren = zahl => { const a = audio(); if (a) for (let i = 0; i < zahl; i++) porzellan(a, a.currentTime + 0.05 + i * 0.11 + Math.random() * 0.03, 1250 + Math.random() * 650, 0.07, 0.3); };
  // Ein Teller trifft den König: Er zerspringt, und die Scherben klimpern nach
  const klirr = () => {
    const a = audio(); if (!a) return; const t = a.currentTime + 0.02;
    rauschen(a, t, 0.28, 2200, 0.18); porzellan(a, t, 900, 0.12, 0.35);
    for (let i = 0; i < 9; i++) porzellan(a, t + 0.05 + i * 0.05 + Math.random() * 0.04, 1800 + Math.random() * 2200, 0.06 * (1 - i / 12), 0.16);
  };
  const fanfare = () => [392, 523, 659, 784, 1047].forEach((f, i) => ton(f, i === 4 ? 0.45 : 0.16, 'triangle', 0.09, i * 0.12));

  // ---------- Station ----------
  const CA = root.CatAttack; if (!CA) return;
  CA.TYPES.thron = (ctx, st) => {
    const b = ctx.board;
    let s, gang = 0, treffer = 0, busy = true, tippGenutzt = false;
    // 24.12.: Oben auf dem Tisch kippeln die nächsten Teller. Beim nächsten Schritt rennt der Baron daran entlang und stößt sie herunter.
    // Die drei Gänge sind ein Menü (data-menue: Teller je Gang, style.css).
    const MENUE = ['Vorspeise', 'Hauptgang', 'Nachtisch'];
    const AUSREDEN = ['Das war ich nicht. Das war die Schwerkraft.', 'Ich habe ihn nur begutachtet. Mit der Pfote.', 'Der Teller wollte sowieso gehen.'];
    const wrap = document.querySelector('.board-wrap'), baron = document.createElement('div');
    baron.className = 'thron-baron'; baron.setAttribute('aria-hidden', 'true');
    baron.innerHTML = '<span class="tb-blase" hidden></span><span class="tb-lauf"><img alt="" src="bilder/baron-schubst.webp?v=1" draggable="false"></span>' + '<b hidden></b>'.repeat(8);
    if (wrap) wrap.appendChild(baron);
    // über den acht Spalten des Bretts, auch nach dem Drehen des Geräts
    function anlegen() {
      const e = document.getElementById('board'); if (!baron.isConnected || !e) { root.removeEventListener('resize', anlegen); return; }
      const c = root.getComputedStyle(e), l = parseFloat(c.borderLeftWidth) || 0;
      Object.assign(baron.style, { left: e.offsetLeft + l + 'px', width: e.clientWidth + 'px', top: e.offsetTop - 58 + 'px', right: 'auto' });
    }
    anlegen(); root.addEventListener('resize', anlegen);
    let blaseBis = 0;
    function baronSagt(text) {
      const e = baron.firstChild, bis = ++blaseBis; e.textContent = text; e.hidden = false;
      ctx.later(() => { if (bis === blaseBis) e.hidden = true; }, Math.max(2600, window.STIMME ? STIMME.dauer(text) : 0));
      if (window.STIMME) STIMME.spiele(STIMME.zu(text, 'baron'));
    }
    // rennt an den Tellern entlang, die er gerade umstößt (spalten), und bleibt am Ende stehen; danach kippeln die nächsten
    let platz = 3;
    const lauf = baron.querySelector('.tb-lauf'), ort = f => (f + 0.5) * 12.5 + '%';
    function baronZeigen(spalten = []) {
      if (spalten.length) {
        const lo = Math.min(...spalten), hi = Math.max(...spalten), nah = Math.abs(platz - lo) <= Math.abs(platz - hi) ? lo : hi, fern = nah === lo ? hi : lo;
        const ruhig = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (lauf.animate && !ruhig) lauf.animate([{ left: ort(platz) }, { left: ort(nah), offset: 0.4 }, { left: ort(fern) }], { duration: 480, easing: 'ease-in-out' });
        platz = fern;
      }
      baron.style.setProperty('--spalte', platz); baron.classList.toggle('rechts', platz > 3);
      baron.dataset.wurf = s.wurf.join();
      baron.querySelectorAll('b').forEach((e, f) => { e.style.left = ort(f); e.hidden = !s.wurf.includes(f); });
      baron.classList.remove('schubst'); void baron.offsetWidth;
      if (spalten.length) baron.classList.add('schubst');
    }
    function draw(klirrFeld = -1) {
      const items = { [s.thron]: 'thron' }, marks = {};
      s.teller.forEach(q => { items[q] = 'teller'; });
      schatten(s).forEach(q => { if (q !== s.koenig) marks[q] = 'schatten'; });
      if (!busy) schritte(s.koenig).forEach(q => { if (!marks[q] && !imWeg(s, q)) marks[q] = s.teller.includes(q) ? 'dot ring' : 'dot'; /* Ring, weil der Teller den Punkt verdeckt */ });
      if (klirrFeld >= 0) marks[klirrFeld] = ((marks[klirrFeld] || '') + ' klirr').trim();
      b.set({ pieces: [{ id: 1, p: 'K', sq: s.koenig }], items, marks });
      b.select(-1);
      if (wrap) wrap.dataset.menue = gang;
      ctx.counter(`${MENUE[gang]} ${gang + 1}/${GAENGE.length} · 💥 ${treffer}`);
    }
    // Alle Teller rutschen im selben Moment eine Reihe tiefer, in dem der König losgeht (Lehrkraft 28.12.: Der Teller blieb stehen, bis der König ankam)
    function rutschen() {
      if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      document.querySelectorAll('#board .item[data-kind="teller"]').forEach(e => { if (e.animate) e.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 230, easing: 'ease-out' }); });
    }
    function beginnen() {
      ctx.bump(); s = start(gang); busy = false; draw(); baron.firstChild.hidden = true; baronZeigen();
      ctx.say(gang === 0 ? 'Die Vorspeise! Achtung, Geschirr von oben! Meide die Schatten.'
        : gang === 1 ? 'Der Hauptgang! Jetzt fliegen bis zu drei Teller auf einmal.' : 'Der Nachtisch! Bis zu vier Teller auf einmal. Schritt für Schritt …');
    }
    ctx.select(q => !busy && q === s.koenig, (von, nach) => schritte(von).includes(nach), () => (busy ? -1 : s.koenig));
    b.on('select', () => draw());
    b.on('move', (von, nach) => {
      if (busy) return;
      if (!schritte(von).includes(nach)) { ctx.shake(); ctx.say('Der König geht immer nur einen Schritt.', 'bad'); draw(); return; }
      if (imWeg(s, nach)) { ctx.say('Von oben kommt ein Teller! Geh schräg an ihm vorbei.'); draw(); return; } // kein Fehler, nur ein Hinweis
      const wurf = s.wurf, r = gehe(s, nach); s = r.s;
      if (r.amThron) {
        busy = true; draw(); if (gang + 1 < GAENGE.length) ctx.klang?.(4);
        gang++;
        if (gang < GAENGE.length) { ctx.say(['Die Vorspeise ist serviert! Gleich kommt der Hauptgang.', 'Der Hauptgang ist serviert! Jetzt fehlt nur noch der Nachtisch.'][gang - 1], 'good'); ctx.later(beginnen, 1800); return; }
        ctx.say('Alle drei Gänge serviert! Und der Baron muss abspülen.', 'good');
        const n = sterne(treffer, tippGenutzt);
        ctx.later(() => ctx.finish(n, treffer === 0 ? 'Dreimal zum Thron, und kein einziger Teller hat den König getroffen!'
          : `Dreimal zum Thron, ${treffer === 1 ? 'ein Teller hat' : treffer + ' Teller haben'} den König erwischt. Schau beim nächsten Mal auf die Schatten!`), 1700);
        return;
      }
      if (r.getroffen) { treffer++; klirr(); ctx.shake(); draw(s.koenig); rutschen(); baronZeigen(wurf);  ctx.say('Klirr! Ein Schritt zurück. Achte auf die Schatten!', 'bad'); baronSagt(AUSREDEN[(treffer - 1) % AUSREDEN.length]); return; }
      tapp(); draw(); rutschen(); baronZeigen(wurf); klirren(wurf.length);
      if (r.gefangen) { ctx.say('Hoppla! Ich fange einen Teller auf, damit der König weiterkommt.'); return; }
      ctx.say(Math.max(Math.abs((s.koenig & 7) - (s.thron & 7)), Math.abs((s.koenig >> 3) - (s.thron >> 3))) === 1 ? 'Nur noch ein Schritt bis zum Thron!' : '');
    });
    ctx.buttons({
      restart: () => { gang = 0; treffer = 0; tippGenutzt = false; beginnen(); },
      tip: () => { if (busy) return; const z = tipp(s); if (z == null) return; tippGenutzt = true; b.arrow(s.koenig, z, 'good', 2200); ctx.say('Dieser Schritt ist sicher. Hier landet kein Teller.'); }
    });
    beginnen();
  };
})(typeof window !== 'undefined' ? window : globalThis);

// ===== Kleine Überraschungen im Katzendorf (Kapitel 1, Johannes 28.12.2026) =====
// Fische platschen in den gemalten Korb, das eigene Kätzchen klaut den letzten; hinter angetippten Kisten lugt ein Kätzchen hervor; am Ziel des Labyrinths geht eine
// Falltür auf und die Laternen flackern; ein geparktes Pferd bekommt einen Apfel; der Bauer wird in einer Glitzerwolke zur Dame. Nur Zugabe: Am Spiel selbst ändert sich nichts,
// bei „weniger Bewegung“ bleibt alles still, ohne Ton fehlen nur die Klänge. Korb, Fass und Laternen stehen schon in den Hintergrundbildern, hier liegen nur ihre Orte.
(function () {
  'use strict';
  const ruhig = () => { try { return !Element.prototype.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  const NS = b => { const e = document.createElement(b || 'i'); e.setAttribute('aria-hidden', 'true'); return e; };
  const feld = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1);

  // ---------- Klänge ----------
  let ac = null; const stumm = () => { try { return localStorage.getItem('kat-stimme') === 'aus'; } catch (e) { return false; } };
  let belegt = 0; // Immer nur ein Ton auf einmal (Johannes 30.12.: beim Pferdeparken überschnitten sie sich)
  function klang(fn, dauer) { if (performance.now() < belegt || stumm() || window.K1Klang?.an() === false) return; try { ac = window.TON.kontext(); if (ac.state === 'suspended') ac.resume(); window.K1Klang?.vorrang?.(dauer); belegt = performance.now() + dauer * 1000; fn(ac.currentTime + .03); } catch (e) { /* ohne Ton geht es auch */ } }
  function ton(t, art, hz, dauer, laut, filter, zittern) { // hz: [Zeitanteil, Frequenz] …; filter: Bandpass-Mitten
    const o = ac.createOscillator(), g = ac.createGain(); o.type = art; hz.forEach(([a, f], i) => i ? o.frequency.exponentialRampToValueAtTime(f, t + a * dauer) : o.frequency.setValueAtTime(f, t));
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + Math.min(.05, dauer * .2)); g.gain.setValueAtTime(laut, t + dauer * .6); g.gain.exponentialRampToValueAtTime(.0001, t + dauer);
    if (zittern) { const l = ac.createOscillator(), m = ac.createGain(); l.frequency.value = zittern[0]; m.gain.value = zittern[1]; l.connect(m); m.connect(o.frequency); l.start(t); l.stop(t + dauer); }
    if (filter) { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2.2; filter.forEach(([a, m], i) => i ? f.frequency.linearRampToValueAtTime(m, t + a * dauer) : f.frequency.setValueAtTime(m, t)); o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(ac.destination); o.start(t); o.stop(t + dauer + .03);
  }
  function rausch(t, dauer, laut, mitte) { const n = Math.floor(ac.sampleRate * dauer), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = mitte; g.gain.value = laut; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t); }
  const KLANG = {
    plopp: t => { ton(t, 'sine', [[0, 260], [1, 880]], .11, .13); rausch(t + .06, .16, .07, 1400); },
    miau: t => ton(t, 'sawtooth', [[0, 520], [.3, 830], [1, 430]], .52, .11, [[0, 900], [.35, 1900], [1, 800]]),
    klau: t => ton(t, 'sawtooth', [[0, 640], [.4, 980], [1, 700]], .3, .1, [[0, 1100], [.5, 2300], [1, 1300]]),
    klapp: t => { ton(t, 'triangle', [[0, 190], [1, 70]], .12, .16); rausch(t, .07, .09, 700); ton(t + .1, 'sine', [[0, 980], [1, 210]], .38, .05); ton(t + .5, 'triangle', [[0, 120], [1, 55]], .16, .16); },
    wiehern: t => ton(t, 'sawtooth', [[0, 760], [.2, 1250], [1, 420]], .85, .07, [[0, 1500], [.3, 2300], [1, 1000]], [13, 95]),
    knusper: t => [0, .13, .25].forEach(x => rausch(t + x, .07, .1, 2300)),
    zauber: t => [784, 988, 1175, 1568, 1976].forEach((f, i) => ton(t + i * .075, 'sine', [[0, f], [1, f]], .3, .045))
  };

  // ---------- Orte in den Hintergrundbildern (Bildpunkte im Originalbild) ----------
  // Der Hintergrund liegt wie „center bottom / cover“ hinter allem (spiele.css); quer gibt es eigene Bilder.
  const ORT = {
    hafen: { b: [810, 1434], korb: { rein: [408, 1156], feld: [284.5, 1113, 245, 203], bild: 'spiel-hafen.webp?v=2', kz: [408, 1169, 150],
      rand: [[0, 24], [3, 18], [12, 34], [16, 21], [22, 15], [25, 8], [34, 7], [41, 9], [45, 1], [52, 0], [60, 5], [66, 7], [71, 0], [73, 14], [77, 21], [82, 24], [84, 28], [90, 32], [91, 20], [95, 17], [100, 24], [99, 38], [96, 46], [91, 74], [83, 91], [66, 98], [50, 100], [33, 98], [20, 91], [12, 74], [5, 47], [1, 38]] } },
    'hafen-quer': { b: [1024, 771], korb: { rein: [775, 478], feld: [650, 440, 240, 200], bild: 'spiel-hafen-quer.webp', kz: [768, 500, 165],
      rand: [[2, 38], [10, 18], [13, 17], [22, 21], [28, 14], [34, 7], [44, 4], [48, 2], [58, 3], [66, 12], [74, 7], [83, 8], [84, 18], [91, 24], [88, 46], [87, 100], [8, 100], [6, 58], [2, 50]] } },
    keller: { b: [810, 1434], licht: [[88, 672, 1], [732, 672, 1]] }, 'keller-quer': { b: [1024, 771], licht: [[86, 262, 1.1], [382, 329, .7], [763, 307, .7], [954, 262, 1.2]] },
    stall: { b: [810, 1434], fass: [185, 1105] }, 'stall-quer': { b: [1024, 771], fass: [645, 488] }
  };
  // Hochkant steckt der Korb sonst halb hinter Brett und Knöpfen: Der Hintergrund rutscht so weit nach unten, dass der Korb frei steht und über ihm noch Platz für das Kätzchen ist (Johannes 28.12.: nichts verdecken) (--ky, spiele.css)
  let tiefer = 0;
  function korbFrei(app) {
    tiefer = 0; const z = !quer() && app.dataset.kulisse === 'hafen' && ort('hafen'), box = z && (app.querySelector('.actions') || app.querySelector('.board')), u = box && box.getBoundingClientRect(); if (!z || !u || !u.width) { app.style.removeProperty('--ky'); return; }
    const oben = z.auf([0, 1028])[1], fuss = z.auf([0, 1290])[1], luft = Math.max(0, z.o.b[1] * z.s - window.innerHeight) + 72; // luft: So viel Bild steht oben über, dazu die Leiste, die den Himmel verdeckt
    tiefer = Math.round(Math.max(0, Math.min(u.bottom + window.scrollY + 8 - oben, window.innerHeight - fuss, luft))); app.style.setProperty('--ky', tiefer + 'px');
  }
  const quer = () => window.innerWidth >= window.innerHeight;
  function ort(kulisse) { const o = ORT[kulisse + (quer() ? '-quer' : '')]; if (!o) return null; const W = document.documentElement.clientWidth || window.innerWidth, H = window.innerHeight, s = Math.max(W / o.b[0], H / o.b[1]), x0 = (W - o.b[0] * s) / 2, y0 = H - o.b[1] * s + (o === ORT.hafen ? tiefer : 0); return { o, s, x0, y0, auf: ([x, y]) => [x0 + x * s, y0 + y * s] }; }
  const imBild = ([x, y]) => x > 8 && y > 40 && x < window.innerWidth - 8 && y < window.innerHeight - 8;
  const amBrett = ([x, y]) => { const b = document.querySelector('#app .board'); if (!b) return false; const r = b.getBoundingClientRect(); return x > r.left - 8 && x < r.right + 8 && y > r.top - 8 && y < r.bottom + 8; };

  // ---------- 1 Fische in den Korb ----------
  function korb() { const app = document.querySelector('#app'), z = app && app.dataset.kulisse === 'hafen' && ort('hafen'); if (!z) return null; const p = z.auf(z.o.korb.rein); return imBild(p) && !amBrett(p) ? { z, p } : null; }
  function vorne(k) { // Fische und Korbrand noch einmal als eigene Ebene: So kann etwas dahinter auftauchen
    const { z } = k, [x, y, b, h] = z.o.korb.feld, [px, py] = z.auf([x, y]), e = NS(); e.className = 'do-korb';
    e.style.cssText = `left:${px}px;top:${py}px;width:${b * z.s}px;height:${h * z.s}px;background:url(bilder/${z.o.korb.bild}) ${-x * z.s}px ${-y * z.s}px / ${z.o.b[0] * z.s}px auto no-repeat;clip-path:polygon(${z.o.korb.rand.map(([a, c]) => a + '% ' + c + '%').join(',')})`;
    document.querySelector('#app').appendChild(e); return e;
  }
  function platsch(r, bild, letzter) { // true: der Fisch fliegt in den Korb; false: Korb nicht zu sehen, dann fliegt er wie bisher zur Anzeige
    const k = korb(); if (!k || ruhig()) return false;
    const e = NS(); e.className = 'bn-ding bn-holen do-fisch'; e.innerHTML = bild; e.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.querySelector('#app').appendChild(e); // im Spiel statt darüber: Er taucht hinter den Knöpfen durch
    const x = k.p[0] - r.left - r.width / 2, y = k.p[1] - r.top - r.height / 2, hoch = Math.min(y * .25, 0) - 34, g = Math.min(.62, Math.max(.4, 74 * k.z.s / r.width));
    const an = e.animate([{ transform: 'none' }, { transform: `translateY(-14%) scale(.62)`, offset: .14, easing: 'cubic-bezier(.3,.2,.6,.7)' }, { transform: `translate(${x * .72}px, ${y * .5 + hoch}px) scale(${g}) rotate(160deg)`, offset: .6, easing: 'ease-in' }, { transform: `translate(${x}px, ${y}px) scale(${g}) rotate(330deg)`, opacity: 1, offset: .97 }, { transform: `translate(${x}px, ${y + 6}px) scale(${g * .8}) rotate(340deg)`, opacity: 0 }], { duration: 620, fill: 'forwards' });
    an.oncancel = () => e.remove();
    an.onfinish = () => { if (!e.isConnected) return; e.remove(); if (!document.querySelector('#app[data-kulisse="hafen"]')) return; if (!letzter) window.K1Klang?.spiel(8); const v = vorne(k), hin = k.z.o.korb.feld[2] * k.z.s;
      // wird nur größer, nie kleiner: Sonst schaut dahinter der gemalte Korb aus dem Hintergrundbild hervor (Johannes 30.12.)
      v.animate([{ transform: 'none' }, { transform: 'scale(1.07, 1.012)', offset: .3 }, { transform: 'scale(1.012, 1.06)', offset: .62 }, { transform: 'none' }], { duration: 320 }).onfinish = () => v.remove();
      for (let i = 0; i < 7; i++) { const t = NS(), w = -Math.PI * (.14 + .12 * i); t.className = 'do-tropfen'; t.style.left = k.p[0] + 'px'; t.style.top = k.p[1] + 'px'; document.querySelector('#app').appendChild(t); const a = hin * (.2 + .06 * (i % 3)); t.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(w) * a}px, ${Math.sin(w) * a * 1.2}px)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(w) * a * 1.5}px, ${8}px) scale(.6)`, opacity: 0 }], { duration: 460, easing: 'ease-out' }).onfinish = () => t.remove(); }
      if (letzter) setTimeout(() => { if (v.isConnected) klau(); }, 160); };
    return true;
  }
  function klau() { // das eigene Kätzchen taucht aus dem Korb auf und verschwindet mit einem Fisch
    const k = korb(); if (!k || document.querySelector('.do-dieb')) return;
    const P = window.CatAttack && window.CatAttack.progress && window.CatAttack.progress(), id = (P && P.kaetzchen && P.kaetzchen.variante) || 'rot', { z } = k, [x, y, b] = z.o.korb.kz, [px, py] = z.auf([x, y]), u = (document.querySelector('#app .actions') || document.body).getBoundingClientRect(), eng = u.bottom < py && px > u.left - 40 && px < u.right + 40, g = Math.min(b * z.s, eng ? (py - u.bottom - 6) / .94 : 1e4), d = NS('span'); // unter den Knöpfen ist wenig Platz: dann ein kleineres Kätzchen, bei ganz wenig keins
    if (g < b * z.s * .66) return;
    d.className = 'do-dieb'; d.style.cssText = `left:${px - g / 2}px;top:${py - g * 1.06}px;width:${g}px;height:${g * 1.0625}px`; d.innerHTML = `<i><img alt="" src="bilder/kz-${id}-fisch.webp?v=2"></i>`;
    const app = document.querySelector('#app'); app.appendChild(d); const v = vorne(k); v.classList.add('vorn'); window.K1Klang?.dieb(d);
    const a = d.firstChild.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(-3%)', offset: .17, easing: 'ease-out' }, { transform: 'translateY(3%)', offset: .24 }, { transform: 'translateY(0) rotate(-5deg)', offset: .38 }, { transform: 'translateY(0) rotate(5deg)', offset: .52 }, { transform: 'translateY(0) rotate(-4deg)', offset: .66 }, { transform: 'translateY(-5%)', offset: .76, easing: 'ease-in' }, { transform: 'translateY(100%)' }], { duration: 1700, fill: 'both' });
    a.onfinish = a.oncancel = () => { d.remove(); v.remove(); };
  }

  // ---------- 2 Kisten ----------
  const KATZEN = ['rot', 'grau', 'sw', 'creme', 'weiss', 'plauder']; let nr = Math.floor(Math.random() * KATZEN.length), tipps = 0;
  function kiste(e) {
    if (!e || ruhig() || e.querySelector('.do-guck')) return;
    const g = NS(); g.className = 'do-guck'; g.innerHTML = `<b style="background-image:url(bilder/kaetzchen-${KATZEN[nr++ % KATZEN.length]}.png?v=2)"></b>`; e.insertBefore(g, e.firstChild); e.classList.add('do-kiste'); const bild = e.querySelector('img');
    if (bild) bild.animate([{ transform: 'none' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 380 });
    if (tipps++ % 3 === 0) window.K1Klang?.spiel(10);
    const a = g.firstChild.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(105%)', offset: .14 }, { transform: 'translateY(0)', offset: .3, easing: 'ease-out' }, { transform: 'translateY(5%) rotate(-4deg)', offset: .5 }, { transform: 'translateY(0) rotate(4deg)', offset: .7 }, { transform: 'translateY(2%)', offset: .82, easing: 'ease-in' }, { transform: 'translateY(105%)' }], { duration: 1500, fill: 'both' });
    a.onfinish = a.oncancel = () => { g.remove(); e.classList.remove('do-kiste'); };
  }

  // ---------- die Welt für js/app.js ----------
  let wandelt = false;
  const FALL = 520; // so lange dauert der Sturz nach der Landung
  window.DORF = (app, st = {}) => {
    const brett = app.querySelector('#board') || app.querySelector('.board'), typ = st.typ; if (!brett) return {};
    if (typ === 'collect' || typ === 'bauernwahl' || typ === 'maze' || typ === 'race') brett.addEventListener('pointerup', ev => {
      const l = brett.querySelector('.sq-layer'), r = l && l.getBoundingClientRect(); if (!r || !r.width) return; const c = Math.floor((ev.clientX - r.left) / r.width * 8), z = Math.floor((ev.clientY - r.top) / r.height * 8); if (c < 0 || c > 7 || z < 0 || z > 7) return;
      const q = feld((7 - z) * 8 + c); setTimeout(() => kiste([...brett.querySelectorAll('.item[data-kind="wall"]:not(.geht)')].find(e => e.dataset.sq === q)), 0); // nach dem Zeichnen
    });
    if (app.dataset.kulisse === 'hafen') { const frei = () => { if (!brett.isConnected) return window.removeEventListener('resize', frei); korbFrei(app); }; window.addEventListener('resize', frei); if (window.ResizeObserver) { const o = new ResizeObserver(frei), sp = app.querySelector('.say-row'); o.observe(brett); if (sp) o.observe(sp); } setTimeout(frei, 0); } else { tiefer = 0; app.style.removeProperty('--ky'); }
    // Laternen im Keller flackern leise, am Ziel lodern sie auf
    let licht = [];
    const laternen = () => { licht.forEach(e => e.remove()); licht = []; const z = app.dataset.kulisse === 'keller' && ort('keller'); if (z) z.o.licht.forEach(([x, y, g], i) => { const e = NS(), [px, py] = z.auf([x, y]), b = 210 * g * z.s; e.className = 'do-licht'; e.style.cssText = `left:${px - b / 2}px;top:${py - b / 2}px;width:${b}px;height:${b}px;animation-delay:${-i * .7}s`; app.appendChild(e); licht.push(e); }); };
    if (typ === 'maze') { const neu = () => { if (!brett.isConnected) return window.removeEventListener('resize', neu); laternen(); }; window.addEventListener('resize', neu); setTimeout(neu, 0); }

    let davor = null, falle = null, wandel = null, pferde = 0;
    const el = id => brett.querySelector(`.piece-layer [data-id="${id}"]`), schicht = q => { const d = NS('span'); d.style.left = (q & 7) * 12.5 + '%'; d.style.top = (7 - (q >> 3)) * 12.5 + '%'; return d; };
    const weit = (a, z) => Math.min(680, 260 + 60 * Math.max(Math.abs((a & 7) - (z & 7)), Math.abs((a >> 3) - (z >> 3)))); // wie zugdauer in js/board.js
    function falltuer(f, ms) {
      const d = schicht(f.sq); d.className = 'do-falle geht'; d.innerHTML = '<i></i><b></b><b></b>'; brett.querySelector('.item-layer').appendChild(d); const F = falle = { q: f.sq, d, el: null, t: 0 };
      F.t = setTimeout(() => { const p = el(f.id); if (falle !== F || !p?.isConnected) return; d.classList.add('auf'); window.K1Klang?.spiel(11); licht.forEach(e => e.classList.add('lodert')); setTimeout(() => licht.forEach(e => e.classList.remove('lodert')), 1300); F.el = p;
        const a = F.a = p.animate([{ transform: 'none' }, { transform: 'translateY(-9%) scale(1.06)', offset: .22, easing: 'ease-in' }, { transform: 'scale(.12) rotate(200deg)', opacity: 1, offset: .92 }, { transform: 'scale(.05) rotate(220deg)', opacity: 0 }], { duration: FALL - 60, delay: 60, fill: 'forwards' }); if (a) a.onfinish = () => { if (falle === F) p.style.visibility = 'hidden'; }; }, ms);
    }
    function wolke(f, alt, ms) { // P -> Dame (oder was das Kind gewählt hat)
      const W = wandel = { id: f.id, alt }; wandelt = true; setTimeout(() => { wandelt = false; }, ms + 950); el(f.id).style.backgroundImage = `url("${window.PIECE_IMG[alt]}")`;
      setTimeout(() => { const p = el(f.id); if (wandel !== W || !p) return; klang(KLANG.zauber, .65);
        const r = p.getBoundingClientRect(), d = NS('span'), g = r.width; d.className = 'do-wolke'; d.style.cssText = `left:${r.left + g / 2}px;top:${r.top + g / 2}px`; document.body.appendChild(d); // liegt über allem, sonst schneidet der Brettrand sie ab
        const z = (a, b) => a + Math.random() * (b - a), teil = (tag, b, x, y, bilder, o) => { const e = NS(tag); e.style.cssText = `width:${b}px;height:${b}px;margin:${-b / 2}px`; d.appendChild(e); e.animate(bilder(x, y), Object.assign({ fill: 'both', easing: 'ease-out' }, o)); };
        for (let i = 0; i < 16; i++) { const w = i * 2.4, a = g * (i < 6 ? z(.02, .22) : z(.3, .56)); teil('i', g * (i < 6 ? z(.6, .8) : z(.3, .56)), Math.cos(w) * a, Math.sin(w) * a * .85, (x, y) => [{ transform: 'scale(.1)', opacity: 0 }, { transform: `translate(${x * .8}px, ${y * .8}px) scale(1)`, opacity: 1, offset: .26 }, { transform: `translate(${x}px, ${y - 3}px) scale(1.04)`, opacity: 1, offset: .55 }, { transform: `translate(${x * 1.7}px, ${y * 1.5 - g * .35}px) scale(.35)`, opacity: 0 }], { duration: z(950, 1200), delay: z(0, 70) }); }
        for (let i = 0; i < 16; i++) { const w = i * 1.13 + z(-.3, .3), a = g * z(.55, 1.15); teil('b', g * z(.12, .3), Math.cos(w) * a, Math.sin(w) * a, (x, y) => [{ transform: 'scale(0)', opacity: 0 }, { transform: `translate(${x * .8}px, ${y * .8}px) scale(1) rotate(60deg)`, opacity: 1, offset: .4 }, { transform: `translate(${x * 1.15}px, ${y * 1.15 + g * .25}px) scale(0) rotate(200deg)`, opacity: 1 }], { duration: z(700, 1100), delay: z(80, 480) }); }
        setTimeout(() => d.remove(), 1650);
        p.animate([{ transform: 'none' }, { transform: 'rotate(200deg) scale(.7)' }, { transform: 'rotate(360deg) scale(.25)' }], { duration: 430, easing: 'ease-in' });
        setTimeout(() => { if (wandel !== W) return; wandel = null; const q = el(f.id); if (!q) return; q.style.backgroundImage = `url("${window.PIECE_IMG[f.p]}")`; q.animate([{ transform: 'scale(.25) rotate(-180deg)' }, { transform: 'scale(1.3)', offset: .6 }, { transform: 'scale(.94)', offset: .82 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); }, 430);
      }, ms);
    }
    function apfel(f, ms) {
      pferde++; const n = pferde;
      setTimeout(() => { const p = el(f.id), z = ort('stall'); if (!p) return; const r = p.getBoundingClientRect(), von = z && z.auf(z.o.fass); if (n % 4 === 1 || n === 8) klang(KLANG.wiehern, .9);
        p.animate([{ transform: 'none' }, { transform: 'translateY(-16%) rotate(-7deg)', offset: .25 }, { transform: 'none', offset: .5 }, { transform: 'translateY(-10%) rotate(5deg)', offset: .75 }, { transform: 'none' }], { duration: 520 });
        if (!von || !imBild(von) || amBrett(von)) return; const g = r.width * .5, e = NS(); e.className = 'do-apfel'; e.style.cssText = `left:${von[0] - g / 2}px;top:${von[1] - g / 2}px;width:${g}px;height:${g}px`; document.body.appendChild(e);
        const x = r.left + r.width * .3 - von[0], y = r.top + r.height * .62 - von[1];
        const a = e.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'translateY(-30px) scale(1.1)', opacity: 1, offset: .16 }, { transform: `translate(${x * .6}px, ${y * .8 - 40}px) rotate(200deg)`, offset: .6, easing: 'ease-in' }, { transform: `translate(${x}px, ${y}px) rotate(380deg)`, opacity: 1, offset: .86 }, { transform: `translate(${x}px, ${y}px) rotate(380deg) scale(.2)`, opacity: 0 }], { duration: 900 });
        a.onfinish = a.oncancel = () => { e.remove(); }; setTimeout(() => { if (e.isConnected) klang(KLANG.knusper, .35); }, 780);
      }, ms);
    }
    return {
      gezeichnet(figuren) {
        const alt = davor; davor = new Map(figuren.map(f => [String(f.id), { p: f.p, sq: f.sq }])); if (ruhig()) return;
        if (wandel) { const f = figuren.find(x => x.id === wandel.id), p = f && el(f.id); if (f && f.p !== wandel.alt && p) p.style.backgroundImage = `url("${window.PIECE_IMG[wandel.alt]}")`; else wandel = null; }
        // Die Falltür bleibt nur offen, solange die Figur auf dem Ziel steht. Beginnt das nächste Labyrinth genau auf dem alten Zielfeld, geht sie auch zu, und die Figur ist wieder da (Durchspiel 28.12.).
        const amZiel = q => [...brett.querySelectorAll('.item[data-kind="target"]:not(.geht)')].some(e => e.dataset.sq === feld(q));
        if (falle && !(figuren.some(f => f.sq === falle.q) && amZiel(falle.q))) { clearTimeout(falle.t); const { d, el: p, a } = falle; falle = null; d.classList.remove('auf'); setTimeout(() => d.remove(), 260); if (a) { a.onfinish = null; a.cancel(); } if (p) p.style.visibility = ''; }
        if (!alt) return;
        for (const f of figuren) {
          const v = alt.get(String(f.id)); if (!v || f.p !== f.p.toUpperCase()) continue;
          if (v.p === 'P' && f.p !== 'P' && f.sq > 55 && v.sq > 47 && Math.abs((v.sq & 7) - (f.sq & 7)) < 2) wolke(f, 'P', v.sq === f.sq ? 60 : weit(v.sq, f.sq));
          else if (v.sq !== f.sq && typ === 'maze' && !falle) { const z = brett.querySelector('.item[data-kind="target"]:not(.geht)'); if (z && z.dataset.sq === feld(f.sq) && v.sq !== f.sq) falltuer(f, weit(v.sq, f.sq)); }
          else if (v.sq !== f.sq && typ === 'target' && f.p === 'N' && figuren.length === 8 && f.sq > 55 && v.sq < 56) apfel(f, weit(v.sq, f.sq));
        }
      }
    };
  };
  window.DORF.korbAktiv = () => !ruhig() && !!korb();
  window.DORF.platsch = platsch; window.DORF.kiste = kiste; window.DORF.ort = ort; window.DORF.klau = klau;
  window.DORF.zauber = () => (wandelt && !ruhig() ? 800 : 0); // js/app.js, Aufgabe zu Ende: Verwandelt sich gerade ein Bauer, wartet die nächste Runde, bis man die Dame sieht
  window.DORF.fall = () => (ruhig() ? 0 : 650); // js/app.js, Labyrinth: so viel länger bis zum nächsten Labyrinth, damit man den Sturz sieht
})();

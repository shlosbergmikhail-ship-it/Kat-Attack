// ===== Welt des Königshofs (Kapitel 4, Lehrkraft 24.12.2026) =====
// Der Baron hat den Wachen falsche Regeln erzählt: Am Anfang stehen alle elf ratlos da. Mit jeder geschafften Pflichtstation
// weiß eine Wache wieder Bescheid und steht stramm. Bei einem richtigen Zug salutieren die, die schon Bescheid wissen; bei Fehlern passiert nichts.
(function () {
  'use strict';
  const ruhig = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  const handy = () => window.innerWidth < 600 && window.innerHeight > window.innerWidth; // Reihe unter die Knöpfe, damit „Tipp“ und „Neu“ ohne Scrollen erreichbar sind
  const pflicht = () => window.CatAttack.KAPITEL.find(c => c.id === 'k4').stationen.filter(s => !s.bonus);
  const stramm = () => pflicht().filter(s => window.CatAttack.starsOf(s.id) > 0).length;
  const wache = (i, gut) => `<span class="ho-wache${gut ? ' stramm' : ''}" style="--i:${i}"><img alt="" src="bilder/wache-${gut ? 'stramm' : 'ratlos'}.webp?v=2"></span>`;
  const reihe = n => pflicht().map((_, i) => wache(i, i < n)).join('');
  // Auf der Schlosskarte (js/katzendorf.js) stehen dieselben Wachen vor der unteren Mauer
  window.HOF_KARTE = lang => `<span class="ho-karte" aria-hidden="true"${lang ? ` style="left:${Math.max(70, lang[0] * .17)}px;top:${lang[1] - (lang[2] || 106)}px;width:${lang[0] - 2 * Math.max(70, lang[0] * .17)}px"` : ''}>${reihe(stramm())}</span>`;

  function empfang(o) { // drei Sterne: Die Königin winkt hinter der Karte hervor, goldene Kronen und Pfoten regnen (nimmt keine Tipps an)
    const q = document.createElement('div'); q.className = 'hb-flosse'; q.setAttribute('aria-hidden', 'true'); q.innerHTML = '<img alt="" src="bilder/koenigin-winkt.webp?v=2">';
    const frei = window.innerHeight - o.querySelector('.card').getBoundingClientRect().bottom;
    if (window.innerWidth < 600 && frei > 70) q.style.width = Math.min(frei * 1.02, 220) + 'px'; // Handy: nur so groß, dass man ihr Gesicht sieht
    o.prepend(q);
    if (ruhig() || !q.animate) return;
    q.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.3,1)' });
    const H = window.innerHeight, KRONE = '<path d="M3 20 1 7l6 5 5-9 5 9 6-5-2 13z" fill="#F2B33D" stroke="#9A6412" stroke-width="1.500" stroke-linejoin="round"/>',
      PFOTE = '<g fill="#8E5BC0" stroke="#4E2A7A" stroke-width=".8"><ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="4.500" cy="10" r="2.500"/><circle cx="9.500" cy="6" r="2.700"/><circle cx="15" cy="6" r="2.700"/><circle cx="19.500" cy="10" r="2.500"/></g>';
    for (let k = 0; k < 26; k++) {
      const p = document.createElement('i'), g = 18 + k % 4 * 5; p.className = 'ar-konfetti'; p.innerHTML = `<svg width="${g}" height="${g}" viewBox="0 0 24 24">${k % 3 === 2 ? PFOTE : KRONE}</svg>`;
      p.style.left = (k * 61.8) % 97 + '%'; o.appendChild(p);
      const x = (k * 29) % 60 - 30, a = p.animate([{ transform: 'translate(0, -40px) rotate(-20deg)' }, { transform: `translate(${x}px, ${H * 0.5}px) rotate(25deg)`, offset: 0.5 }, { transform: `translate(0, ${H + 40}px) rotate(-25deg)` }], { duration: 2900 + (k * 213) % 1700, delay: (k * 131) % 1900, easing: 'linear', fill: 'both' });
      a.onfinish = a.oncancel = () => p.remove();
    }
  }

  // Fanfare (Johannes 28.12.): spielt, wenn die Station beginnt und wenn sie geschafft ist, und immer, wenn man darauf tippt. Ist der Ton ausgeschaltet, wippt sie nur.
  const KURZ = [[392, 0, .11], [392, .14, .11], [392, .28, .11], [523, .42, .6]], LANG = [[392, 0, .11], [523, .14, .11], [659, .28, .11], [784, .42, .3], [659, .74, .13], [784, .9, .85]];
  const SCHACH = [[523, 0, .09], [784, .12, .42]]; // Trompetenstoß, sobald Weiß Schach gibt (Johannes 28.12.)
  let ac = null; const stumm = () => { try { return localStorage.getItem('kat-stimme') === 'aus'; } catch (e) { return false; } };
  function tusch(rand, noten) {
    const f = rand.querySelector('.ho-fanfare'); if (!f) return;
    f.classList.remove('spielt'); void f.offsetWidth; f.classList.add('spielt'); if (stumm()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      noten.forEach(([hz, wann, dauer]) => [[1, .035], [1.004, .025], [.5, .018]].forEach(([m, laut]) => { // drei Stimmen, der Filter öffnet sich beim Anblasen wie bei einer Trompete
        const t = ac.currentTime + .02 + wann, o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = hz * m;
        l.type = 'lowpass'; l.frequency.setValueAtTime(500, t); l.frequency.linearRampToValueAtTime(3200, t + .05); l.frequency.linearRampToValueAtTime(1900, t + dauer);
        g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(laut, t + .025); g.gain.setValueAtTime(laut, t + dauer * .7); g.gain.exponentialRampToValueAtTime(.0001, t + dauer + .06);
        o.connect(l); l.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dauer + .1);
      }));
    } catch (e) { /* ohne Ton geht es auch */ }
  }
  function fanfare() {
    const f = document.createElement('button'); f.type = 'button'; f.className = 'ho-fanfare'; f.setAttribute('aria-label', 'Fanfare spielen'); f.innerHTML = '<img src="bilder/fanfare.webp?v=1" alt="" draggable="false">';
    f.addEventListener('click', () => tusch(f.parentNode, KURZ)); return f;
  }

  window.HOF = (app, st = {}) => {
    app.dataset.kulisse = 'hof'; app.dataset.welt = 'hof';
    const vorher = stramm(), rang = document.createElement('div'); let uhr = 0;
    rang.className = 'ho-reihe ho-garde'; rang.setAttribute('aria-hidden', 'true'); rang.innerHTML = reihe(vorher); const rand = document.createElement('div'); rand.className = 'ar-rand'; rand.appendChild(rang); rand.appendChild(fanfare()); (handy() ? app : app.querySelector('.board-wrap')).appendChild(rand);
    const brett = app.querySelector('#board') || app.querySelector('.board'), mitte = () => { if (!brett || !brett.isConnected) return window.removeEventListener('resize', mitte); const b = brett.getBoundingClientRect(); if (b.width) { app.style.setProperty('--bx', Math.round(b.left + b.width / 2) + 'px'); app.style.setProperty('--by', Math.round(b.top + b.height / 2 + window.scrollY) + 'px'); } };
    window.addEventListener('resize', mitte); if (window.ResizeObserver && brett) { const r = new ResizeObserver(mitte); r.observe(brett); const sp = app.querySelector('.say-row'); if (sp) r.observe(sp); } setTimeout(mitte, 0);
    const warte = () => { if (!rand.isConnected) return; if (document.querySelector('.overlay')) setTimeout(warte, 250); else tusch(rand, KURZ); }; setTimeout(warte, 500); // erst wenn die Einleitung zu ist
    let davor = null, stoss = 0;
    return {
      // Nur ein echter Zug zählt: dieselben Figuren, der schwarze König steht noch da, genau eine weiße Figur (bei der Rochade zwei) ist woanders. Neue Aufgaben
      // und zurückgestellte Figuren bleiben still, ebenso „Schach oder nicht?“, sonst verrät die Trompete die Antwort.
      gezeichnet(figuren) {
        const alt = davor, brett = Array(64).fill(''); davor = new Map(figuren.map(f => [String(f.id), f.p + f.sq])); figuren.forEach(f => { brett[f.sq] = f.p; });
        const k = figuren.find(f => f.p === 'k'); if (!alt || !k || st.typ === 'checkquiz' || alt.get(String(k.id)) !== 'k' + k.sq) return;
        const weiss = f => f.p === f.p.toUpperCase(), neu = figuren.filter(f => alt.get(String(f.id)) !== f.p + f.sq);
        if (!neu.length || neu.length > 2 || !neu.every(f => alt.has(String(f.id)) && weiss(f)) || (neu.length === 2 && !neu.some(f => f.p === 'K')) || !attacked(brett, k.sq, 'w')) return;
        clearTimeout(stoss); stoss = setTimeout(() => { if (rand.isConnected) tusch(rand, SCHACH); }, 420); // wenn die Figur angekommen ist
      },
      gut() { rang.classList.remove('gruss'); void rang.offsetWidth; rang.classList.add('gruss'); clearTimeout(uhr); uhr = setTimeout(() => rang.classList.remove('gruss'), 1100); },
      fertig(sterne) {
        if (!sterne) return;
        tusch(rand, LANG);
        setTimeout(() => {
          const o = [...document.querySelectorAll('.overlay')].pop(), karte = o && o.querySelector('.card'); if (!karte) return;
          const n = stramm(), alle = pflicht().length, z = document.createElement('div'); z.className = 'ar-stand';
          z.innerHTML = `<div class="ho-reihe" aria-hidden="true">${reihe(n)}</div><p>${n >= alle ? 'Alle Wachen wissen Bescheid!' : n > vorher ? 'Eine Wache mehr weiß Bescheid!' : `${n} von ${alle} Wachen wissen Bescheid.`}</p>`;
          if (n > vorher && !ruhig()) z.querySelectorAll('.ho-wache.stramm')[n - 1].classList.add('neu');
          karte.insertBefore(z, karte.querySelector('.row'));
          if (sterne === 3) empfang(o);
        }, 0);
      }
    };
  };
})();

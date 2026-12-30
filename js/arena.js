// ===== Welt der Katzenarena (Kapitel 3, Lehrkraft 23.12.2026) =====
// Weil der Baron allen den Mut genommen hat, ist die Tribüne leer. Mit jeder geschafften Station setzt sich eine Katze mehr dazu.
// Schlägt das Kind eine Figur, hüpfen alle vor Freude. Verliert es eine, bleiben sie einfach sitzen: Es lacht nie jemand.
(function () {
  'use strict';
  const ruhig = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  const handy = () => window.innerWidth < 600 && window.innerHeight > window.innerWidth; // Reihe unter die Knöpfe, damit „Tipp“ und „Neu“ ohne Scrollen erreichbar sind
  const FELL = ['creme', 'rot', 'weiss', 'grau', 'plauder', 'sw'];
  const katze = i => `<span class="ar-katze${i % 3 === 1 ? ' links' : ''}" style="--i:${i}"><img alt="" src="bilder/rang-${FELL[i % FELL.length]}.webp?v=2"></span>`;
  const kapitel = () => window.CatAttack.KAPITEL.find(c => c.id === 'k3');
  // Eine mutige Katze sitzt von Anfang an da; dazu kommt eine je geschaffter Station
  const plaetze = () => 1 + kapitel().stationen.length;
  const besucher = () => 1 + kapitel().stationen.filter(s => window.CatAttack.starsOf(s.id) > 0).length;
  const reihe = n => Array.from({ length: n }, (_, i) => katze(i)).join('');

  // Auf der Arena-Karte (js/katzendorf.js) sitzen dieselben Katzen auf der oberen Bank
  // Johannes 26.12.: Sie feuern immer wieder an. Eine Welle hüpft durch die Reihe, und ab und zu ruft eine etwas (spiele.css)
  const RUF = ['Hopp!', 'Miau!', 'Los!', 'Juhu!', 'Weiter!', 'Miau!', 'Super!', 'Hopp!', 'Los!'];
  window.ARENA_KARTE = (platz = i => [290 + i * 60, 22]) => Array.from({ length: besucher() }, (_, i) => `<span class="ar-karte" aria-hidden="true" style="left:${platz(i)[0]}px;top:${platz(i)[1]}px;--i:${i}"><b class="ar-ruf">${RUF[i % RUF.length]}</b><img alt="" src="bilder/rang-${FELL[i % FELL.length]}.webp?v=2"></span>`).join('');

  function jubel(o) { // drei Sterne: Tatze schaut hinter der Karte hervor, Konfetti fällt (nimmt keine Tipps an)
    const t = document.createElement('div'); t.className = 'hb-flosse'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = '<img alt="" src="bilder/tatze-jubelt.webp?v=4">'; o.prepend(t);
    // Handy: nur so groß, wie unter der Karte Platz ist, damit man ihr Gesicht sieht
    const frei = window.innerHeight - o.querySelector('.card').getBoundingClientRect().bottom;
    if (window.innerWidth < 600 && frei > 70) t.style.width = Math.min(frei * 0.86, 220) + 'px';
    if (ruhig() || !t.animate) return;
    t.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(-5%)', offset: 0.65 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
    t.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-9%)' }, { transform: 'none' }], { duration: 520, delay: 520, iterations: 5, easing: 'ease-in-out' });
    const B = window.innerWidth, H = window.innerHeight, F = ['#E2574C', '#F2B33D', '#3E8FD0', '#58A55C', '#FFFDF8', '#9A6BC4'];
    for (let k = 0; k < 46; k++) {
      const p = document.createElement('i'), g = 7 + k % 4 * 2; p.className = 'ar-konfetti';
      p.style.cssText = `left:${(k * 61.8) % 100}%;width:${g}px;height:${g * 1.7}px;background:${F[k % 6]}`; o.appendChild(p);
      const x = ((k * 37) % 90) - 45, a = p.animate([{ transform: 'translate(0, -30px) rotate(0)' }, { transform: `translate(${x}px, ${H * 0.5}px) rotate(${300 + k * 20}deg)`, offset: 0.5 }, { transform: `translate(${-x / 2}px, ${H + 40}px) rotate(${700 + k * 30}deg)` }], { duration: 2300 + (k * 213) % 1700, delay: (k * 97) % 1500, easing: 'linear', fill: 'both' });
      a.onfinish = a.oncancel = () => p.remove();
    }
  }

  // Die Glocke klingt aus mehreren Teiltönen; ist der Ton ausgeschaltet, schwingt sie nur
  let ac = null; const stumm = () => { try { return localStorage.getItem('kat-stimme') === 'aus'; } catch (e) { return false; } };
  function ding(wann) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      [[1, .09, 1.5], [1.504, .05, 1.1], [2.01, .045, .8], [2.74, .03, .5], [4.1, .02, .18]].forEach(([m, laut, dauer]) => {
        const t = ac.currentTime + wann, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 1046 * m;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dauer); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dauer + .05);
      });
    } catch (e) { /* ohne Ton geht es auch */ }
  }
  function laeuten(rand, mal) {
    const g = rand.querySelector('.ar-glocke'); if (!g) return;
    const K = window.ArenaKlang;
    if (!stumm() && K?.an() !== false && !K?.spiel('glocke')) for (let i = 0; i < mal; i++) ding(i * .24); // Ersatz, solange der Klang noch lädt
    g.classList.remove('laeutet'); void g.offsetWidth; g.classList.add('laeutet');
  }
  function glocke() {
    const g = document.createElement('button'); g.type = 'button'; g.className = 'ar-glocke'; g.setAttribute('aria-label', 'Ringglocke läuten'); g.innerHTML = '<img src="bilder/ring-glocke.webp?v=1" alt="" draggable="false">';
    g.addEventListener('click', () => laeuten(g.parentNode, 1)); return g;
  }

  // Partie ohne Rundenzähler und jede Wiederholung: js/k3.js läutet selbst
  const anpfiff = () => { const r = document.querySelector('#app .ar-rand'); if (r) laeuten(r, 2); };
  window.ARENA = (app, st = {}) => {
    app.dataset.kulisse = 'arena'; app.dataset.welt = 'arena';
    const vorher = besucher();
    const fertig = (sterne, warten = 0) => {
      if (!sterne) return;
      window.ArenaKlang?.nachher('sieg', warten);
      setTimeout(() => {
        const o = [...document.querySelectorAll('.overlay')].pop(), karte = o && o.querySelector('.card'); if (!karte) return;
        const n = besucher(), neu = n > vorher, zeile = document.createElement('div'); zeile.className = 'ar-stand';
        zeile.innerHTML = `<div class="ar-reihe" aria-hidden="true">${reihe(n)}</div><p>${n >= plaetze() ? 'Die Tribüne ist voll!' : neu ? 'Eine neue Katze schaut dir zu!' : `${n} Katzen schauen dir zu.`}</p>`;
        if (neu && !ruhig()) zeile.querySelector('.ar-katze:last-child').classList.add('neu');
        karte.insertBefore(zeile, karte.querySelector('.row'));
        if (sterne === 3) jubel(o);
      }, 0);
    };
    if (st.typ !== 'minigame') return { fertig };
    const rang = document.createElement('div'); rang.className = 'ar-tribuene'; rang.setAttribute('aria-hidden', 'true');
    rang.innerHTML = `<div class="ar-reihe">${reihe(vorher)}</div>`; const rand = document.createElement('div'); rand.className = 'ar-rand'; rand.appendChild(rang); rand.appendChild(glocke()); (handy() ? app : app.querySelector('.board-wrap')).appendChild(rand);
    // Ringglocke (Johannes 28.12.): läutet zu Beginn jeder Runde und am Ende, und immer, wenn man darauf tippt
    const zahl = app.querySelector('.counter'); let runde = '';
    const neueRunde = () => { const t = zahl ? zahl.textContent : ''; if (/^Runde/.test(t) && t !== runde) { runde = t; laeuten(rand, 2); } };
    if (zahl && window.MutationObserver) { new MutationObserver(neueRunde).observe(zahl, { childList: true, characterData: true, subtree: true }); neueRunde(); }
    let uhr = 0;
    return {
      fertig(sterne) { if (sterne) laeuten(rand, 3); fertig(sterne, 550); }, // erst ein Glockenschlag, dann das Glockenspiel
      geschlagen(p) {
        if (p !== p.toLowerCase()) return; // nur wenn das Kind schlägt
        rang.classList.remove('jubel'); void rang.offsetWidth; rang.classList.add('jubel'); clearTimeout(uhr); uhr = setTimeout(() => rang.classList.remove('jubel'), 1300);
      }
    };
  };
  window.ARENA.anpfiff = anpfiff;
})();

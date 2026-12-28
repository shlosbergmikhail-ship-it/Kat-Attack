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

  window.HOF = (app, st = {}) => {
    app.dataset.kulisse = 'hof'; app.dataset.welt = 'hof';
    const vorher = stramm(), rang = document.createElement('div'); let uhr = 0;
    rang.className = 'ho-reihe ho-garde'; rang.setAttribute('aria-hidden', 'true'); rang.innerHTML = reihe(vorher); (handy() ? app : app.querySelector('.board-wrap')).appendChild(rang);
    return {
      gut() { rang.classList.remove('gruss'); void rang.offsetWidth; rang.classList.add('gruss'); clearTimeout(uhr); uhr = setTimeout(() => rang.classList.remove('gruss'), 1100); },
      fertig(sterne) {
        if (!sterne) return;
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

// ===== Welt des Mäusehafens (Kapitel 2, Lehrkraft 23.12.2026) =====
// Eigenes Brett (spiele.css, [data-welt="hafen"]), Kulisse am Hafen und eine Bewegung, die zum Lernziel gehört:
// Wer eine schwarze Figur schlägt, wirft einen Matrosen des Barons ins Wasser. Er fliegt vom Brett, platscht und schwimmt
// unten im Hafenbecken weiter. So sieht das Kind immer, was es schon geschlagen hat.
(function () {
  'use strict';
  const ruhig = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  // Alles hängt an der Ergebniskarte: Wird sie geschlossen, ist auch Flosse weg. Knöpfe bleiben immer bedienbar.
  function flosse(o) {
    const f = document.createElement('div'); f.className = 'hb-flosse'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = '<img alt="" src="bilder/flosse-pfeife.webp?v=1">';
    o.prepend(f);
    if (ruhig() || !f.animate) return;
    f.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(-4%)', offset: 0.7 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    for (let k = 0; k < 16; k++) setTimeout(() => {
      if (!o.isConnected) return;
      const r = f.getBoundingClientRect(), g = [34, 52, 26, 66, 42][k % 5], b = document.createElement('i'); b.className = 'hb-blase';
      const x = r.left + r.width * 0.175, y = r.top + r.height * 0.42, weit = -Math.min(x - 10, 60 + (k * 67) % 260) + (k % 4 === 0 ? 110 : 0), hoch = -(y + g);
      b.style.cssText = `left:${x - g / 2}px;top:${y - g / 2}px;width:${g}px;height:${g}px`; o.appendChild(b);
      const s = k % 2 ? 16 : -16;
      const a = b.animate([{ transform: 'scale(.15)', opacity: 0.9 }, { transform: `translate(${weit * 0.18 + s}px, ${hoch * 0.18}px) scale(1)`, opacity: 1, offset: 0.2 }, { transform: `translate(${weit * 0.55 - s}px, ${hoch * 0.55}px)`, offset: 0.58 }, { transform: `translate(${weit}px, ${hoch}px)`, opacity: 1 }], { duration: 3000 + (k * 370) % 1300, easing: 'ease-out', fill: 'forwards' });
      a.onfinish = a.oncancel = () => b.remove();
    }, 450 + k * 170);
  }
  window.HAFEN = (app, st = {}) => {
    if (!app.dataset.kulisse) app.dataset.kulisse = 'mole';
    app.dataset.welt = 'hafen';
    // Drei Sterne (Lehrkraft 23.12.): Kapitän Flosse schaut hinter der Ergebniskarte hervor und pustet Seifenblasen
    const fertig = sterne => { if (sterne === 3) setTimeout(() => { const o = [...document.querySelectorAll('.overlay')].pop(); if (o) flosse(o); }, 0); };
    if (st.typ === 'zaehlen' || st.typ === 'nachtwache') return { fertig }; // Felder zählen: Hier wird nichts geschlagen, also kein Becken
    const wrap = app.querySelector('.board-wrap');
    const becken = document.createElement('div'); becken.className = 'hafenbecken'; becken.setAttribute('aria-hidden', 'true');
    becken.innerHTML = '<div class="hb-figuren"></div><i class="hb-welle"></i>';
    wrap.appendChild(becken);
    const reihe = becken.firstChild; let vorher = -1;
    return {
      fertig,
      gezeichnet(figuren) { // neue Aufgabe: Es stehen wieder mehr schwarze Figuren da, das Becken wird leer
        const n = figuren.filter(f => f.p === f.p.toLowerCase()).length;
        if (vorher >= 0 && n > vorher) reihe.innerHTML = '';
        vorher = n;
      },
      geschlagen(p, r) {
        if (p !== p.toLowerCase()) return;
        const f = document.createElement('span'); f.className = 'hb-figur';
        f.style.backgroundImage = document.querySelector('.board.seepferd') ? 'url("bilder/seepferd-schwarz.webp?v=1")' : `url("${(window.PIECE_IMG || {})[p] || ''}")`; f.style.animationDelay = `-${(reihe.children.length * 0.7) % 3}s`;
        reihe.appendChild(f);
        const z = f.getBoundingClientRect();
        if (!f.animate || ruhig() || !z.width) return;
        const g = document.createElement('span'); g.className = 'hb-flug'; g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background-image:${f.style.backgroundImage}`;
        document.body.appendChild(g); f.style.visibility = 'hidden';
        const x = z.left + z.width / 2 - r.left - r.width / 2, y = z.top + z.height / 2 - r.top - r.height / 2, hoch = Math.min(-r.height * 1.1, y / 2 - r.height * 2);
        const an = g.animate([{ transform: 'none' }, { transform: `translate(${x * 0.45}px, ${hoch}px) rotate(200deg) scale(1.15)`, offset: 0.42, easing: 'ease-in' }, { transform: `translate(${x}px, ${y}px) rotate(400deg) scale(.8)` }], { duration: 780, easing: 'ease-out' });
        an.onfinish = an.oncancel = () => {
          g.remove(); f.style.visibility = '';
          const s = document.createElement('i'); s.className = 'hb-platsch'; s.innerHTML = '<b></b><b></b><b></b><b></b><b></b>'; f.appendChild(s); setTimeout(() => s.remove(), 700);
        };
      }
    };
  };
})();

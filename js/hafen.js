// ===== Welt des Mäusehafens (Kapitel 2, Lehrkraft 23.12.2026) =====
// Eigenes Brett (spiele.css, [data-welt="hafen"]), Kulisse am Hafen und eine Bewegung, die zum Lernziel gehört:
// Wer eine schwarze Figur schlägt, wirft einen Matrosen des Barons ins Wasser. Er fliegt vom Brett, platscht und schwimmt
// unten im Hafenbecken weiter. So sieht das Kind immer, was es schon geschlagen hat.
(function () {
  'use strict';
  const ruhig = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  window.HAFEN = (app, st = {}) => {
    if (!app.dataset.kulisse) app.dataset.kulisse = 'mole';
    app.dataset.welt = 'hafen';
    if (st.typ === 'zaehlen') return {}; // Felder zählen: Hier wird nichts geschlagen, also kein Becken
    const wrap = app.querySelector('.board-wrap');
    const becken = document.createElement('div'); becken.className = 'hafenbecken'; becken.setAttribute('aria-hidden', 'true');
    becken.innerHTML = '<div class="hb-figuren"></div><i class="hb-welle"></i>';
    wrap.appendChild(becken);
    const reihe = becken.firstChild; let vorher = -1;
    return {
      gezeichnet(figuren) { // neue Aufgabe: Es stehen wieder mehr schwarze Figuren da, das Becken wird leer
        const n = figuren.filter(f => f.p === f.p.toLowerCase()).length;
        if (vorher >= 0 && n > vorher) reihe.innerHTML = '';
        vorher = n;
      },
      geschlagen(p, r) {
        if (p !== p.toLowerCase()) return;
        const f = document.createElement('span'); f.className = 'hb-figur';
        f.style.backgroundImage = `url("${(window.PIECE_IMG || {})[p] || ''}")`; f.style.animationDelay = `-${(reihe.children.length * 0.7) % 3}s`;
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

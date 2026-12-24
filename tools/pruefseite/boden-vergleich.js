// Nur Prüfseite (Lehrkraft 24.12.): Umschalter, um die drei Böden der Dorfkarte zu vergleichen. Kommt nicht ins Spiel.
(function () {
  const KD = window.CatAttack && window.CatAttack.katzendorf; if (!KD || !KD.boden) return;
  const V = [['deko', '1 Gegenstände'], ['relief', '2 Terrassen'], ['wellen', '3 Hügel']];
  try { if (!localStorage.getItem('kat-boden')) KD.boden('relief'); } catch (e) { /* kein Speicher */ }
  const css = document.createElement('style');
  css.textContent = '#bv{position:fixed;right:8px;bottom:62px;z-index:50;display:flex;gap:4px;padding:4px;border-radius:22px;background:rgba(255,253,248,.94);border:2px solid #1f4e3d;box-shadow:0 3px 10px rgba(0,0,0,.25)}#bv[hidden]{display:none}#bv button{border:0;border-radius:18px;background:none;color:#1f4e3d;font:700 13px system-ui,sans-serif;padding:8px 10px;min-height:36px;cursor:pointer}#bv button[aria-pressed=true]{background:#1f4e3d;color:#fff}@media(max-height:480px){#bv{right:auto;left:8px;bottom:8px}}';
  document.head.appendChild(css);
  const b = document.createElement('div'); b.id = 'bv'; b.hidden = true; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Boden der Karte vergleichen');
  const male = () => { b.innerHTML = V.map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${KD.boden() === k}">${n}</button>`).join(''); };
  b.addEventListener('click', e => { const x = e.target.closest('[data-v]'); if (x) { KD.boden(x.dataset.v); male(); } });
  male(); document.body.appendChild(b);
  const schau = () => { const an = !!document.querySelector('.kd-welt[class*="f-"]'); if (b.hidden === an) b.hidden = !an; };
  new MutationObserver(schau).observe(document.getElementById('app'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); schau();
})();

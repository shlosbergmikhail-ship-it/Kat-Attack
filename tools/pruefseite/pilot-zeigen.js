// Nur Prüfseite (24.12.): Knopf auf der Hafenkarte, der den Pilot der Übergänge von vorn zeigt. Die eigenen Sterne in
// Kapitel 2 werden dafür beiseitegelegt und kommen mit „Beenden“ zurück. Kommt nicht ins Spiel.
(function () {
  const CA = window.CatAttack, K = 'kat-pilot-k2'; if (!CA || !window.BUEHNE || !CA.maeusehafen) return;
  const ids = CA.KAPITEL[CA.maeusehafen.ci].stationen.map(s => s.id), P = () => CA.progress();
  const da = () => { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } };
  const css = document.createElement('style');
  css.textContent = '#pz{position:fixed;left:8px;bottom:8px;z-index:39;border:2px solid #1f4e3d;border-radius:22px;background:#FFFDF8;color:#1f4e3d;font:700 14px system-ui,sans-serif;padding:10px 14px;min-height:44px;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.25)}#pz[hidden]{display:none}';
  document.head.appendChild(css);
  const b = document.createElement('button'); b.id = 'pz'; b.type = 'button'; b.hidden = true;
  const male = () => { b.textContent = da() ? 'Übergänge beenden' : '🐾 Übergänge zeigen'; b.title = da() ? 'Holt deine Sterne im Mäusehafen zurück' : 'Mäusehafen von vorn, deine Sterne werden aufgehoben'; };
  b.addEventListener('click', () => {
    const alt = da(), S = P().stars;
    if (alt) { ids.forEach(id => { delete S[id]; if (alt[id]) S[id] = alt[id]; }); localStorage.removeItem(K); }
    else { const x = {}; ids.forEach(id => { if (S[id]) x[id] = S[id]; }); try { localStorage.setItem(K, JSON.stringify(x)); } catch (e) { return; } ids.forEach(id => delete S[id]); }
    CA.store.save(P()); male(); CA.maeusehafen.start();
  });
  male(); document.body.appendChild(b);
  const schau = () => { const t = document.querySelector('#app .kd-titel'), an = !!document.querySelector('#app .kd-welt') && !!t && /Mäusehafen/.test(t.textContent) && !document.querySelector('.bn-ebene'); if (b.hidden === an) b.hidden = !an; };
  new MutationObserver(schau).observe(document.body, { childList: true, subtree: true }); schau();
})();

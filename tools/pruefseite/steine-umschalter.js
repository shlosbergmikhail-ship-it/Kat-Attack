// Nur Prüfseite (25.12.): Beispielstände zum Anschauen der Karte von Kapitel 1. Kommt nicht ins Spiel.
// Ein Beispielstand ändert nur, was die Karte zeichnet, nie den gespeicherten Spielstand; beim Öffnen einer Station gilt wieder der eigene.
(function () {
  const CA = window.CatAttack, S = window.STATIONSBILDER; if (!CA || !S || !CA.katzendorf) return;
  const I = CA.intern, D = CA.katzendorf, L = D.LAENDER, folge = L.map(l => [...l.teile.filter(t => !t.demo).map(t => t.id), ...l.abs.map(x => x.id)]), pflicht = L.map(l => l.teile.filter(t => !t.demo).length);
  let n = null, hier = 0; // n = so viele Steine sind im Beispiel geschafft; hier = das Land, das gerade zu sehen ist
  const wenn = (o, k, fn) => { const alt = o[k]; o[k] = (...a) => (n == null ? alt(...a) : fn(alt, ...a)); }, ort = id => { const l = folge.findIndex(f => f.includes(id)); return l < 0 ? [99, 99] : [l, folge[l].indexOf(id)]; };
  wenn(CA, 'starsOf', (alt, id) => { const [l, i] = ort(id); return l < hier ? 3 : l === hier && i < n ? [3, 2, 3, 1, 3, 2][i] : 0; });
  wenn(I, 'unlocked', (alt, ch, k) => { const [l, i] = ort(ch.stationen[k].id); return l < hier || (l === hier && i <= n && (i < pflicht[l] || n >= pflicht[l])) || (l === hier + 1 && i === 0 && n >= pflicht[hier]); });
  wenn(I, 'freiwillig', (alt, ch, k) => !!ch.stationen[k].bonus);
  wenn(I, 'demoOffen', (alt, st) => { const [l, i] = ort(st.id); return !!st.demoTitel && (l > hier || (l === hier && i >= n)); });
  wenn(I, 'demoGesehen', (alt, st) => { const [l, i] = ort(st.id); return l < hier || (l === hier && i < n); });
  wenn(CA, 'kapitelGeschafft', (alt, ch) => (ch === CA.KAPITEL[0] ? hier === L.length - 1 && n >= pflicht[hier] : alt(ch)));
  // Vergleich der Übergänge Turm-Land -> Läufer-Land (25.12.): Tor mit Schachfeldern (gewählt) oder die bisherige Zugbrücke
  const lies = (k, v) => { try { return localStorage.getItem(k) || v; } catch (e) { return v; } }, merk = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const U = window.UEBERGANG = { art: 'felder', ton: lies('kat-tor-ton', 'an') === 'an' };
  const css = document.createElement('style');
  css.textContent = '#su{position:fixed;left:8px;bottom:8px;z-index:39;display:flex;flex-direction:column;align-items:flex-start;gap:6px;font:700 14px system-ui,sans-serif}#su[hidden],#su-uhr[hidden]{display:none}#su-uhr{position:fixed;right:10px;bottom:10px;z-index:39;background:#1f4e3d;color:#fff;font:700 14px system-ui,sans-serif;border-radius:18px;padding:8px 14px}#su>div{display:flex;border:2px solid #1f4e3d;border-radius:22px;overflow:hidden;background:#FFFDF8;box-shadow:0 3px 10px rgba(0,0,0,.25)}#su button,#su select{border:0;background:none;color:#1f4e3d;font:inherit;padding:0 13px;min-height:42px;cursor:pointer}#su button[aria-pressed=true]{background:#1f4e3d;color:#fff}#su .su-tor{display:none}#su.mit-tor .su-tor{display:flex}#su.mit-tor button{min-width:30px;padding:0 6px}#su.mit-tor>div:first-child{display:none}@media(orientation:portrait){#su{flex-direction:row;gap:5px;bottom:auto;top:70px}#su button,#su select{padding:0 10px;min-height:40px}#su select{max-width:158px}}@media(max-width:350px){#su.mit-tor button{min-width:28px;padding:0 3px}#su select{max-width:112px}}@media(orientation:landscape) and (max-width:1150px){#su select{max-width:128px}}@media(max-height:480px){#su{flex-direction:row;left:40%}#su select{max-width:104px}}';
  document.head.appendChild(css);
  const b = document.createElement('div'); b.id = 'su'; b.hidden = true;
  b.innerHTML = `<div><select aria-label="Beispielstand"><option value="">Mein Stand</option><option value="0">Beispiel: Anfang</option><option value="m">Beispiel: Mitte</option><option value="a">Beispiel: alles geschafft</option></select></div><div class="su-tor" role="group" aria-label="Übergang"><button type="button" data-art="zug" title="Zugbrücke">Brücke</button><button type="button" data-art="felder" title="Tor mit Schachfeldern">Tor</button></div><div class="su-tor" role="group" aria-label="Geschaffte Stationen">${[0, 1, 2, 3, 4].map(k => `<button type="button" data-n="${k}">${k}</button>`).join('')}</div><div class="su-tor"><button type="button" data-ton="1" aria-label="Ton"></button></div>`;
  const wahl = b.querySelector('select');
  const zeichen = () => { b.querySelectorAll('[data-art]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.art === U.art))); b.querySelectorAll('[data-n]').forEach(x => x.setAttribute('aria-pressed', String(n != null && +x.dataset.n === Math.min(n, pflicht[0])))); const t = b.querySelector('[data-ton]'); t.textContent = U.ton ? '🔊' : '🔇'; t.setAttribute('aria-pressed', String(U.ton)); b.classList.toggle('mit-tor', hier <= 1); };
  b.addEventListener('click', e => {
    const x = e.target.closest('button'); if (!x) return;
    if (x.dataset.ton) { U.ton = !U.ton; merk('kat-tor-ton', U.ton ? 'an' : 'aus'); }
    if (x.dataset.art) { U.art = x.dataset.art; D.land(hier); }
    if (x.dataset.n) { const vor = n == null ? -1 : Math.min(n, pflicht[0]); hier = 0; n = +x.dataset.n; wahl.value = ''; D.land(0); if (n && (n === vor + 1 || n === vor)) { const S = D.torSchritt(folge[0][n - 1], n === 1); if (S) { setTimeout(() => S.platte(640), 250); if (S.oeffnet) setTimeout(() => S.auf(true), 450); } } }
    zeichen();
  });
  const setze = () => { const v = wahl.value; n = v === '' ? null : v === '0' ? 0 : v === 'm' ? Math.floor(pflicht[hier] / 2) : folge[hier].length; };
  wahl.addEventListener('change', () => { setze(); D.land(hier); zeichen(); });
  // nach jeder wirklich gespielten Station: gemessene Dauer der Rückkehr, vom Tippen auf „Weiter“ bis alles steht
  const uhr = document.createElement('div'); uhr.id = 'su-uhr'; uhr.hidden = true; document.body.appendChild(uhr); let weg = 0;
  document.addEventListener('kat-dauer', () => { const d = window.BUEHNE.dauer, ziel = { flug: 2.5, tor: 3 }[d.art] || 1.5; uhr.textContent = `⏱ ${(d.ms / 1000).toFixed(1).replace('.', ',')} s (höchstens ${String(ziel).replace('.', ',')} s)`; uhr.hidden = false; clearTimeout(weg); weg = setTimeout(() => { uhr.hidden = true; }, 5000); });
  zeichen(); document.body.appendChild(b);
  const schau = () => {
    if (n != null && document.querySelector('#app .board')) { n = null; wahl.value = ''; zeichen(); }
    const t = document.querySelector('#app .kd-titel'), l = t && document.querySelector('#app .kd-welt') ? L.findIndex(x => t.textContent.endsWith('· ' + x.name)) : -1, an = l >= 0 && !document.querySelector('.bn-ebene, .overlay');
    if (l >= 0 && l !== hier) { hier = l; if (n != null) { if (!wahl.value) wahl.value = '0'; setze(); D.land(l); } zeichen(); }
    if (b.hidden === an) b.hidden = !an;
  };
  new MutationObserver(schau).observe(document.body, { childList: true, subtree: true }); schau();
})();

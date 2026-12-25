// Nur Prüfseite (25.12.): „Vorher / Nachher“ für die gemalten Stationssteine, dazu Beispielstände zum Anschauen. Kommt nicht ins Spiel.
// Ein Beispielstand ändert nur, was die Karte zeichnet, nie den gespeicherten Spielstand; beim Öffnen einer Station gilt wieder der eigene.
(function () {
  const CA = window.CatAttack, S = window.STATIONSBILDER, K = 'kat-steine-vorher'; if (!CA || !S || !CA.katzendorf) return;
  const lies = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, merk = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
  S.an = lies(K) !== '1';
  const I = CA.intern, D = CA.katzendorf, L = D.LAENDER, folge = L.map(l => [...l.teile.filter(t => !t.demo).map(t => t.id), ...l.abs.map(x => x.id)]), pflicht = L.map(l => l.teile.filter(t => !t.demo).length);
  let n = null, hier = 0; // n = so viele Steine sind im Beispiel geschafft; hier = das Land, das gerade zu sehen ist
  const wenn = (o, k, fn) => { const alt = o[k]; o[k] = (...a) => (n == null ? alt(...a) : fn(alt, ...a)); }, ort = id => { const l = folge.findIndex(f => f.includes(id)); return l < 0 ? [99, 99] : [l, folge[l].indexOf(id)]; };
  wenn(CA, 'starsOf', (alt, id) => { const [l, i] = ort(id); return l < hier ? 3 : l === hier && i < n ? [3, 2, 3, 1, 3, 2][i] : 0; });
  wenn(I, 'unlocked', (alt, ch, k) => { const [l, i] = ort(ch.stationen[k].id); return l < hier || (l === hier && i <= n && (i < pflicht[l] || n >= pflicht[l])) || (l === hier + 1 && i === 0 && n >= pflicht[hier]); });
  wenn(I, 'freiwillig', (alt, ch, k) => !!ch.stationen[k].bonus);
  wenn(I, 'demoOffen', (alt, st) => { const [l, i] = ort(st.id); return !!st.demoTitel && (l > hier || (l === hier && i >= n)); });
  wenn(I, 'demoGesehen', (alt, st) => { const [l, i] = ort(st.id); return l < hier || (l === hier && i < n); });
  wenn(CA, 'kapitelGeschafft', (alt, ch) => (ch === CA.KAPITEL[0] ? hier === L.length - 1 && n >= pflicht[hier] : alt(ch)));
  const css = document.createElement('style');
  css.textContent = '#su{position:fixed;left:8px;bottom:8px;z-index:39;display:flex;flex-direction:column;align-items:flex-start;gap:6px;font:700 14px system-ui,sans-serif}#su[hidden]{display:none}#su>div{display:flex;border:2px solid #1f4e3d;border-radius:22px;overflow:hidden;background:#FFFDF8;box-shadow:0 3px 10px rgba(0,0,0,.25)}#su button,#su select{border:0;background:none;color:#1f4e3d;font:inherit;padding:0 13px;min-height:42px;cursor:pointer}#su button[aria-pressed=true]{background:#1f4e3d;color:#fff}@media(orientation:portrait){#su{flex-direction:row;bottom:auto;top:70px}#su button,#su select{padding:0 10px;min-height:40px}#su select{max-width:158px}}@media(max-width:350px){#su select{max-width:112px}}@media(orientation:landscape) and (max-width:1150px){#su select{max-width:128px}}@media(max-height:480px){#su{flex-direction:row;left:40%}#su select{max-width:104px}}';
  document.head.appendChild(css);
  const b = document.createElement('div'); b.id = 'su'; b.hidden = true;
  b.innerHTML = '<div><select aria-label="Beispielstand"><option value="">Mein Stand</option><option value="0">Beispiel: Anfang</option><option value="m">Beispiel: Mitte</option><option value="a">Beispiel: alles geschafft</option></select></div><div role="group" aria-label="Stationssteine"><button type="button" data-v="1">Vorher</button><button type="button" data-v="0">Nachher</button></div>';
  const male = () => b.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', String((x.dataset.v === '1') === !S.an)));
  const zeige = () => { if (document.querySelector('#app .kd-welt')) D.male(); };
  b.addEventListener('click', e => { const x = e.target.closest('[data-v]'); if (!x) return; S.an = x.dataset.v === '0'; merk(K, S.an ? null : '1'); male(); zeige(); });
  const wahl = b.querySelector('select');
  const setze = () => { const v = wahl.value; n = v === '' ? null : v === '0' ? 0 : v === 'm' ? Math.floor(pflicht[hier] / 2) : folge[hier].length; };
  wahl.addEventListener('change', () => { setze(); D.land(hier); });
  male(); document.body.appendChild(b);
  const schau = () => {
    if (n != null && document.querySelector('#app .board')) { n = null; wahl.value = ''; }
    const t = document.querySelector('#app .kd-titel'), l = t && document.querySelector('#app .kd-welt') ? L.findIndex(x => t.textContent.endsWith('· ' + x.name)) : -1, an = l >= 0 && !document.querySelector('.bn-ebene, .overlay');
    if (l >= 0 && l !== hier) { hier = l; if (n != null) { setze(); D.land(l); } }
    if (b.hidden === an) b.hidden = !an;
  };
  new MutationObserver(schau).observe(document.body, { childList: true, subtree: true }); schau();
})();

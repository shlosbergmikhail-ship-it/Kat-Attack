// Nur Prüfseite (25.12.): „Vorher / Nachher“ für die gemalten Stationssteine, dazu Beispielstände zum Anschauen. Kommt nicht ins Spiel.
// Ein Beispielstand ändert nur, was die Karte zeichnet, nie den gespeicherten Spielstand; beim Öffnen einer Station gilt wieder der eigene.
(function () {
  const CA = window.CatAttack, S = window.STATIONSBILDER, K = 'kat-steine-vorher'; if (!CA || !S || !CA.katzendorf) return;
  const lies = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, merk = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
  S.an = lies(K) !== '1';
  const W = ['k1-turm1', 'k1-turm1b', 'k1-turm-farbroller', 'k1-turm-lab', 'k1-turm2'], I = CA.intern, K1 = CA.KAPITEL[0]; let n = null; // n = so viele Steine sind im Beispiel geschafft
  const wenn = (o, k, fn) => { const alt = o[k]; o[k] = (...a) => (n == null ? alt(...a) : fn(alt, ...a)); }, nr = id => (W.includes(id) ? W.indexOf(id) : 99);
  wenn(CA, 'starsOf', (alt, id) => (nr(id) < n ? [3, 2, 3, 1, 3][nr(id)] : 0));
  wenn(I, 'unlocked', (alt, ch, i) => { const id = ch.stationen[i].id; return nr(id) <= n || (n >= 4 && id === 'k1-laeufer1'); });
  wenn(I, 'freiwillig', (alt, ch, i) => !!ch.stationen[i].bonus);
  wenn(I, 'demoOffen', (alt, st) => !!st.demoTitel && n === 0);
  wenn(I, 'demoGesehen', () => n > 0);
  const css = document.createElement('style');
  css.textContent = '#su{position:fixed;left:8px;bottom:8px;z-index:39;display:flex;flex-direction:column;align-items:flex-start;gap:6px;font:700 14px system-ui,sans-serif}#su[hidden]{display:none}#su>div{display:flex;border:2px solid #1f4e3d;border-radius:22px;overflow:hidden;background:#FFFDF8;box-shadow:0 3px 10px rgba(0,0,0,.25)}#su button,#su select{border:0;background:none;color:#1f4e3d;font:inherit;padding:0 13px;min-height:42px;cursor:pointer}#su button[aria-pressed=true]{background:#1f4e3d;color:#fff}@media(orientation:portrait){#su{flex-direction:row;bottom:auto;top:70px}#su button,#su select{padding:0 10px;min-height:40px}#su select{max-width:158px}}@media(max-width:350px){#su select{max-width:112px}}@media(orientation:landscape) and (max-width:1150px){#su select{max-width:128px}}@media(max-height:480px){#su{flex-direction:row;left:40%}#su select{max-width:104px}}';
  document.head.appendChild(css);
  const b = document.createElement('div'); b.id = 'su'; b.hidden = true;
  b.innerHTML = '<div><select aria-label="Beispielstand"><option value="">Mein Stand</option><option value="0">Beispiel: Anfang</option><option value="2">Beispiel: Mitte</option><option value="5">Beispiel: alles geschafft</option></select></div><div role="group" aria-label="Stationssteine"><button type="button" data-v="1">Vorher</button><button type="button" data-v="0">Nachher</button></div>';
  const male = () => b.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', String((x.dataset.v === '1') === !S.an)));
  const zeige = () => { if (document.querySelector('#app .kd-welt')) CA.katzendorf.male(); };
  b.addEventListener('click', e => { const x = e.target.closest('[data-v]'); if (!x) return; S.an = x.dataset.v === '0'; merk(K, S.an ? null : '1'); male(); zeige(); });
  const wahl = b.querySelector('select');
  wahl.addEventListener('change', () => { n = wahl.value === '' ? null : +wahl.value; CA.katzendorf.land(0); });
  male(); document.body.appendChild(b);
  const schau = () => { if (n != null && document.querySelector('#app .board')) { n = null; wahl.value = ''; } const t = document.querySelector('#app .kd-titel'), an = !!document.querySelector('#app .kd-welt') && !!t && /Turm-Land/.test(t.textContent) && !document.querySelector('.bn-ebene, .overlay'); if (b.hidden === an) b.hidden = !an; };
  new MutationObserver(schau).observe(document.body, { childList: true, subtree: true }); schau();
})();

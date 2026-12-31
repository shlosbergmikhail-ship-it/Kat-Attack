// Karte des Schachcafés (Kapitel 6, Johannes 28.12.2026): der gemalte Raum, jede Station ist ein Tisch. Das Kätzchen steht am Tisch, der als Nächstes dran ist.
// Hochkant zwei Reihen mit je zwei Tischen (Bild 1024 × 1536), quer alle vier nebeneinander (1500 × 1125). Bilder: tools/cafe/karte.py
(function () {
  'use strict';
  const CA = window.CatAttack; if (!CA) return;
  const ci = CA.KAPITEL.findIndex(c => c.id === 'k5c'); if (ci < 0) return;
  const I = CA.intern, $ = s => document.querySelector(s), K = CA.KAPITEL[ci];
  // x, y = Fuß des Tisches, h = Höhe; erst hochkant, dann quer
  const TISCH = { 'kc-platz': ['leer', [405, 945, 305], [225, 905, 420]], 'kc-partie': ['kruemel', [765, 935, 330], [570, 905, 470]], 'kc-frei': ['revanche', [275, 1372, 300], [925, 905, 440]], 'kc-mira': ['mira', [765, 1372, 318], [1275, 905, 480]] };
  const IDS = Object.keys(TISCH), idx = id => K.stationen.findIndex(s => s.id === id), da = id => CA.starsOf(id) > 0;
  const offen = id => CA.kapitelOffen(ci) && I.unlocked(K, idx(id));
  const ziel = () => IDS.find(id => offen(id) && !da(id)) || null;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const ruhig = () => { try { return !document.body.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  const kz = () => ((CA.progress().kaetzchen || {}).variante) || 'rot', quer = () => window.innerWidth > window.innerHeight * .85;
  const platz = id => TISCH[id][quer() ? 2 : 1];
  let hinweis = '';

  function text() {
    if (hinweis) return hinweis;
    const z = ziel();
    if (z === 'kc-platz') return 'Da bist du ja! Ich hab uns einen Tisch freigehalten. Tippe auf den leuchtenden Tisch!';
    if (z === 'kc-partie') return 'Hier drüben sitz ich! Komm, wir spielen eine ganze Partie.';
    if (z === 'kc-frei') return 'Lust auf eine Revanche? Ich hab geübt!';
    if (z === 'kc-mira') return 'Mira hat jetzt auch Zeit für dich. Sie spielt aber richtig stark!';
    return !da('kc-platz') ? 'Das Café macht bald auf.' : 'Setz dich, wohin du magst. Eine Partie geht immer!';
  }
  function welt() {
    const z = ziel();
    return `<div class="ck-lichter" aria-hidden="true"></div>` + IDS.map(id => {
      const st = K.stationen[idx(id)], [bild] = TISCH[id], [x, y, h] = platz(id), art = !offen(id) ? 'zu' : z === id ? 'jetzt' : da(id) ? 'fertig' : 'offen', n = CA.starsOf(id);
      return `<button type="button" class="ck-tisch ${art}" data-kd="${id}" aria-label="${esc(st.titel)}, ${n} von 3 Sternen${art === 'zu' ? ' (noch zu)' : ''}" style="left:${x}px;top:${y}px;height:${h}px"><img src="bilder/cafe-tisch-${bild}.webp?v=2" alt="" draggable="false">${bild === 'revanche' ? '' : '<i class="cf-dampf ' + bild + '" aria-hidden="true"><i></i><i></i></i>'}</button>`
        + `<span class="ck-schild ${art}" data-kd="${id}" aria-hidden="true" style="left:${x}px;top:${y + 6}px">${st.bonus ? '<small>★ Bonus</small>' : ''}<b>${esc(st.titel)}</b><span class="ck-sterne">${art === 'zu' ? '<em>noch zu</em>' : [1, 2, 3].map(j => `<i class="${j <= n ? 'da' : ''}">★</i>`).join('')}</span></span>`;
    }).join('') + `<span class="ck-katze" aria-hidden="true"><img src="bilder/kaetzchen-${kz()}.png?v=2" alt="" draggable="false"></span>`;
  }
  const ort = id => { const [x, y] = platz(id || 'kc-partie'); return quer() ? [x - 128, y - 14] : [x + (x > 512 ? -146 : 150), y - 4]; };
  function katze(id) { const e = $('#app .ck-katze'); if (!e) return; const [x, y] = ort(id); e.style.left = x + 'px'; e.style.top = y + 'px'; e.dataset.id = id || ''; }
  function kamera() {
    const kd = $('#app .ck'), f = $('#app .ck-fenster'), w = $('#app .ck-welt'); if (!f) return;
    const q = quer(), B = kd.clientWidth || 1000, kopf = (kd.querySelector('.kd-kopf') || {}).offsetHeight || 60, m = kd.querySelector('.kd-mira'), oben = q && window.innerHeight < 480;
    const H = Math.max(220, window.innerHeight - kopf - (oben ? 0 : (m || {}).offsetHeight || 90)); f.style.height = H + 'px'; w.classList.toggle('quer', q);
    f.classList.toggle('quer', q); let s, y;
    if (q) { // Der Raum füllt das Fenster (cafe.css), die Tische passen immer ganz hinein, auch auf breiten Bildschirmen (Johannes 28.12.)
      s = Math.min(B / 1640, H / (H < 420 ? 660 : 790), 1.1); y = H - 1012 * s - Math.max(0, (H - 640 * s) * .32);
      w.style.transform = `translate(${((B - 1500 * s) / 2).toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
    } else {
      s = Math.max(B / 1024, H / 1536); y = Math.min(0, Math.max(H - 1536 * s, H - 1530 * s));
      w.style.transform = `translate(${((B - 1024 * s) / 2).toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
    }
    w.style.setProperty('--schrift', Math.max(q ? 19 : 22, 12.5 / s).toFixed(1) + 'px');
  }
  function sprich(t) { const S = window.STIMME; if (!S) return; const id = S.zu(t, 'kruemel'); if (id) S.spiele(id); }
  function male(beiId) { const w = $('#app .ck-welt'); if (!w) return; const m = $('#kd-mira'); if (m) m.textContent = text(); kamera(); w.innerHTML = welt(); katze(beiId === undefined ? ziel() : beiId); }
  function zeige(id, opts = {}) {
    hinweis = ''; const app = $('#app'), W = (window.SPRECHER || {}).kruemel, max = K.stationen.length * 3;
    app.classList.remove('station-view', 'wk-view'); app.classList.add('kd-view');
    app.innerHTML = `<div class="kd ck"><div class="kd-kopf"><button class="btn kd-zurueck" id="kd-zurueck">‹ Landkarte</button><div class="kd-titel">${K.titel} · <span>Schachcafé</span></div><div class="kd-summe">⭐ ${I.sterneKapitel(K)}<i> von </i>${max}</div></div>
      <div class="ck-fenster"><div class="ck-welt"></div></div>
      <div class="kd-mira"><span class="avatar" style="${window.kopfStil(W, true)}">${esc(window.kopfText(W, true))}</span><div class="kd-blase"><b>${esc((W || {}).name || '')}</b><p id="kd-mira"></p></div></div></div>`;
    $('#kd-zurueck').addEventListener('click', () => CA.showHome()); app.querySelector('.ck').addEventListener('click', klick);
    const von = opts.von && TISCH[opts.von] ? opts.von : null, z = ziel(); male(von && !ruhig() ? von : z); window.scrollTo(0, 0); sprich(text());
    if (von && z && z !== von && !ruhig()) setTimeout(() => { const e = $('#app .ck-katze'); if (!e || e.dataset.id !== von) return; e.classList.add('geht'); katze(z); setTimeout(() => e.classList.remove('geht'), 1150); }, 600);
    if (!I.seen('k5c-start')) (async () => { await I.showScene('k5c', 'start'); I.markSeen('k5c-start'); })();
  }
  function klick(e) {
    const b = e.target.closest('[data-kd]'); if (!b) return; const id = b.dataset.kd;
    if (offen(id)) return CA.openStation(ci, idx(id));
    hinweis = id === 'kc-mira' && da('kc-partie') ? 'Mira hat erst nach dem Fischmarkt Zeit für eine Partie.' : 'Dieser Tisch ist noch besetzt. Erst der leuchtende Tisch!';
    const m = $('#kd-mira'); if (m) m.textContent = hinweis; sprich(hinweis); hinweis = '';
    const t = $(`#app .ck-tisch[data-kd="${id}"]`); if (t) { t.classList.remove('wackeln'); void t.offsetWidth; t.classList.add('wackeln'); }
  }
  let zeit = null; window.addEventListener('resize', () => { clearTimeout(zeit); zeit = setTimeout(() => { if ($('#app .ck-welt')) male(); }, 120); });
  const api = { ci, dorf: () => zeige(null), start: () => zeige(null), zeige, landVon: () => 0, anderesLand: () => false, vorab() { if (window.BILDER) BILDER.vorrat([...I.startBilder('k5c'), ...BILDER.stil(/\.ck-/), ...BILDER.adressen(welt(), () => 0)]); }, zielStein: ziel, steinEl: id => $(`#app .ck-tisch[data-kd="${id}"]`), steinNr: () => '', wegZwischen: () => null, laufe: () => 0, ziel };
  CA.cafekarte = api; CA.karten = CA.karten || {}; CA.karten[ci] = api;
})();

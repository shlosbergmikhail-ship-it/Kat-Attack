// ===== Übergänge zwischen Karte, Brett und Aufgaben (Lehrkraft 24.12.2026, Pilot „Der Turm schlägt“) =====
// Eine gemeinsame Steuerung statt Sonderlösungen je Spiel. Sie zeigt nur, was schon feststeht: Sterne, Freischaltung und
// Speichern erledigt app.js immer VORHER. Wird eine Bewegung übersprungen oder abgebrochen, geht nichts verloren.
//   vorher/auf   Karte -> Brett: Stein federt, das Brett wächst aus dem Stein
//   geloest/teil Aufgabe -> Aufgabe: goldene Pfote fliegt zum Fortschritt, das Brett bleibt stehen (openStation mit opts.bleib)
//   fest         Stein geschafft: Karte unter dem Brett, Sterne nacheinander
//   heim         zurück in den Stein: mit neuen Sternen, ohne (Wiederholung) oder als Abbruch
// Technik: Web Animations API. Kann der Browser sie nicht oder ist „weniger Bewegung“ eingestellt, steht sofort das Endbild da.
(function () {
  'use strict';
  const PILOT = ['k2-schlagen']; // Stationen (basis), die schon mit Übergängen laufen
  const CA = () => window.CatAttack;
  const ruhig = () => { try { return !Element.prototype.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  const PFOTE = '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor" stroke="#4A2A14" stroke-width="2.2"><path d="M20 19c6 0 11 5.500 11 10.500 0 4-3 6-6 5.500-2-.4-3-.8-5-.8s-3 .4-5 .8c-3 .5-6-1.500-6-5.500C9 24.500 14 19 20 19z"/><ellipse cx="7.500" cy="17.500" rx="4" ry="5.200" transform="rotate(-24 7.500 17.500)"/><ellipse cx="15.500" cy="10" rx="4.200" ry="5.800" transform="rotate(-7 15.500 10)"/><ellipse cx="24.500" cy="10" rx="4.200" ry="5.800" transform="rotate(7 24.500 10)"/><ellipse cx="32.500" cy="17.500" rx="4" ry="5.200" transform="rotate(24 32.500 17.500)"/></g></svg>';
  const FISCH = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M27 20Q33 12 38 11q-2 9 0 18-5-1-11-9z" fill="#E9762B" stroke="#4A2A14" stroke-width="2" stroke-linejoin="round"/><ellipse cx="17" cy="20" rx="14" ry="9" fill="#F59A3E" stroke="#4A2A14" stroke-width="2"/><circle cx="10" cy="18" r="2" fill="#2A1408"/></svg>';

  // ---------- Ablauf: alle Bewegungen und Zeitpunkte eines Übergangs; lässt sich jederzeit auf das Endbild springen ----------
  let lauf = null;
  function ablauf() {
    schnell();
    const L = { an: [], zeit: [], weg: [], vorbei: false };
    L.spiel = (el, bilder, o) => { if (!el || L.vorbei || ruhig()) return; try { L.an.push(el.animate(bilder, Object.assign({ duration: 300, easing: 'ease-out', fill: 'backwards' }, o))); } catch (e) { /* dann ohne Bewegung */ } };
    L.nach = (ms, fn) => { if (L.vorbei || ruhig()) return fn(); const z = { fn }; z.t = setTimeout(() => { L.zeit.splice(L.zeit.indexOf(z), 1); fn(); }, ms); L.zeit.push(z); };
    L.ding = (cls, html, r, eltern) => { const d = document.createElement('i'); d.className = 'bn-ding ' + cls; d.setAttribute('aria-hidden', 'true'); d.innerHTML = html; d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; (eltern || document.body).appendChild(d); L.weg.push(d); return d; };
    L.ende = () => { if (L.vorbei) return; const z = L.zeit; L.zeit = []; z.forEach(x => clearTimeout(x.t)); L.vorbei = true; z.forEach(x => x.fn()); L.an.forEach(a => { try { a.cancel(); } catch (e) { } }); L.weg.forEach(e => e.remove()); if (lauf === L) lauf = null; };
    return (lauf = L);
  }
  function schnell() { if (lauf) lauf.ende(); }
  const warte = (L, ms) => new Promise(res => L.nach(ms, res));
  const mitte = r => [r.left + r.width / 2, r.top + r.height / 2];
  const quadrat = ([x, y], g) => ({ left: x - g / 2, top: y - g / 2, width: g, height: g });
  // Bewegung, mit der etwas von Rechteck b so aussieht, als läge es in Rechteck a
  const von = (a, b) => { const [ax, ay] = mitte(a), [bx, by] = mitte(b); return `translate(${ax - bx}px, ${ay - by}px) scale(${Math.max(0.05, a.width / (b.width || 1))})`; };

  // Während der ersten Sekunde der Rückkehr zählt ein Tipp als „schneller“, nicht als neue Wahl (keine doppelten Klicks)
  let sperre = false;
  ['pointerdown', 'click'].forEach(ev => document.addEventListener(ev, e => { if (!sperre) return; e.preventDefault(); e.stopPropagation(); if (ev === 'click') { sperre = false; schnell(); } }, true));

  // Eigene Figur zieht: goldene Pfoten laufen ihr nach und verblassen; beim Schlagen blitzt das Feld kurz auf (nach der Referenz 25.12.)
  function spur(brett, a, b, weiss, schlag) {
    if (!weiss || ruhig()) return;
    const dx = b.col - a.col, dy = b.row - a.row, n = Math.max(2, Math.round(Math.hypot(dx, dy) / 0.62)), w = Math.atan2(dy, dx), dreh = w * 180 / Math.PI + 90;
    const setz = (cls, x, y, g, bilder, o) => { const e = document.createElement('i'); e.className = 'bn-spur ' + cls; e.setAttribute('aria-hidden', 'true'); if (!/blitz/.test(cls)) e.innerHTML = PFOTE; e.style.cssText = `left:${(x + 0.5 - g / 2) * 12.5}%;top:${(y + 0.5 - g / 2) * 12.5}%;width:${g * 12.5}%;height:${g * 12.5}%`; brett.appendChild(e); const an = e.animate(bilder, Object.assign({ fill: 'both' }, o)); an.onfinish = an.oncancel = () => e.remove(); };
    for (let j = 0; j < n; j++) {
      const t = j / n, s = j % 2 ? 0.13 : -0.13, r = `rotate(${dreh}deg)`;
      setz('', a.col + dx * t - Math.sin(w) * s, a.row + dy * t + Math.cos(w) * s, 0.36, [{ opacity: 0, transform: r + ' scale(.4)' }, { opacity: 0.95, transform: r, offset: 0.2 }, { opacity: 0.8, transform: r, offset: 0.55 }, { opacity: 0, transform: r + ' scale(.7)' }], { delay: 30 + 230 * t, duration: 720 });
    }
    if (schlag) setz('blitz', b.col, b.row, 1.7, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.15)' }], { delay: 190, duration: 420, easing: 'ease-out' });
  }

  // ---------- je Station ----------
  function fuer(ci, st, opts, normal) {
    const karte = (CA().karten || {})[ci];
    if (!normal || !karte || !PILOT.includes(st.basis || st.id)) return null;
    const alle = CA().KAPITEL[ci].stationen.filter(x => (x.basis || x.id) === (st.basis || st.id) && !!x.bonus === !!st.bonus).map(x => x.id);
    const k = alle.indexOf(st.id), app = document.querySelector('#app');
    const wert = () => { const s = alle.map(CA().starsOf); return s.every(Boolean) ? Math.min(...s) : 0; }; // so viele Sterne zeigt der Stein auf der Karte
    const B = { ci, id: st.id, alle, k, karte, vorherWert: wert(), wert };
    const pfoten = () => app.querySelectorAll('.bn-pf');
    B.titel = `${(karte.steinNr(st.id) ? karte.steinNr(st.id) + '. ' : '')}${CA().KAPITEL[ci].stationen.find(x => x.id === alle[0]).titel}`;
    B.zaehler = () => `${alle.map((id, j) => `<i class="bn-pf${CA().starsOf(id) ? ' da' : ''}${j === k ? ' jetzt' : ''}">${PFOTE}</i>`).join('')}<b>${k + 1}/${alle.length}</b>`;
    B.zaehlerText = `Stufe ${k + 1} von ${alle.length}`;

    // 1. Karte -> Brett: vor dem Neuzeichnen die Karte festhalten, danach das Brett aus dem Stein wachsen lassen
    B.vorher = () => {
      const kd = app.querySelector('.kd'), stein = kd && karte.steinEl(st.id); if (!stein || ruhig()) return null;
      const r = stein.getBoundingClientRect(), a = kd.getBoundingClientRect(), f = kd.querySelector('.kd-fenster'), sx = f ? f.scrollLeft : 0;
      stein.classList.add('bn-stein');
      const bild = document.createElement('div'); bild.className = 'bn-karte'; bild.setAttribute('aria-hidden', 'true');
      bild.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
      const c = kd.cloneNode(true); stein.classList.remove('bn-stein');
      c.querySelectorAll('[id]').forEach(e => { if (!e.closest('defs')) e.removeAttribute('id'); }); c.querySelectorAll('button').forEach(b => { b.tabIndex = -1; b.removeAttribute('data-kd'); });
      bild.appendChild(c); return { bild, r, sx };
    };
    B.auf = v => {
      window.scrollTo(0, 0);
      const say = app.querySelector('.say'), zeile = app.querySelector('.say-row'), t = say.textContent; // Platz für den längsten Satz: Das Brett springt nie
      say.textContent = 'Ungeschickt! Jetzt steht die schwarze Figur so, dass Weiß sie schlagen kann.'; const h = zeile.offsetHeight; say.textContent = t; if (h) zeile.style.minHeight = h + 'px';
      app.classList.add('bn-an');
      const L = ablauf(); if (!v || ruhig()) return Promise.resolve();
      app.appendChild(v.bild); L.weg.push(v.bild); const f = v.bild.querySelector('.kd-fenster'); if (f) f.scrollLeft = v.sx;
      const brett = app.querySelector('.board'), z = brett.getBoundingClientRect();
      L.spiel(v.bild.querySelector('.bn-stein'), [{ transform: 'none' }, { transform: 'scale(.84)', offset: 0.35 }, { transform: 'scale(1.1)', offset: 0.75 }, { transform: 'none' }], { duration: 260 });
      L.spiel(v.bild.querySelector('.kd-katze'), [{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-5deg)' }, { transform: 'none' }], { duration: 280 });
      const g = L.ding('bn-schein', '', quadrat(mitte(v.r), v.r.width * 2.4), v.bild);
      L.spiel(g, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 200, fill: 'both' });
      L.spiel(v.bild, [{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: 540, easing: 'linear', fill: 'both' });
      L.spiel(brett, [{ transform: von(v.r, z), opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'scale(1.015)', offset: 0.85 }, { transform: 'none', opacity: 1 }], { delay: 110, duration: 430, easing: 'cubic-bezier(.3,.7,.3,1)' });
      app.querySelectorAll('.topbar, .say-row, .actions, .hafenbecken').forEach(e => L.spiel(e, [{ opacity: 0 }, { opacity: 1 }], { delay: 240, duration: 260 }));
      return warte(L, 560).then(() => L.ende());
    };

    // 2. Aufgabe gelöst: Pfote vom letzten Schlagfeld zum Fortschritt. Danach baut openStation die nächste Aufgabe auf demselben Brett auf.
    B.teil = async () => {
      const L = ablauf(), feld = app.querySelector('.sq.m-good') || app.querySelector('.board'), ziel = pfoten()[k];
      if (ruhig() || !ziel) { if (ziel) ziel.classList.add('da'); return new Promise(res => setTimeout(res, 700)); }
      await warte(L, 260); // erst landet die Figur
      const r = feld.getBoundingClientRect(), g = Math.min(64, r.width * 0.95), a = quadrat(mitte(r), g), p = L.ding('bn-gold', PFOTE, a), z = ziel.getBoundingClientRect();
      const [x, y] = [mitte(z)[0] - mitte(a)[0], mitte(z)[1] - mitte(a)[1]], s = z.width / g;
      L.spiel(p, [{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.18)', offset: 0.28 }, { transform: 'none', offset: 0.45 }, { transform: `translate(${x * 0.6}px, ${y * 0.6 - 24}px) scale(${(1 + s) / 2})`, offset: 0.78 }, { transform: `translate(${x}px, ${y}px) scale(${s})` }], { duration: 560, easing: 'ease-in-out', fill: 'both' });
      await warte(L, 550); p.remove(); ziel.classList.add('da');
      L.spiel(ziel, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 240 });
    };

    // 3. Stein geschafft
    B.neu = () => wert() > B.vorherWert;
    B.festHtml = (stars, text, kann, mehr) => {
      const erst = !B.vorherWert && wert() > 0, n = erst ? wert() : stars, je = alle.map(CA().starsOf), schwach = je.map((s, j) => (s < 3 ? j + 1 : 0)).filter(Boolean);
      const v = (CA().progress().kaetzchen || {}).variante || 'rot';
      const satz = erst ? (n === 3 ? `Alle ${alle.length} Stufen ohne Fehler!` : `Alle ${alle.length} Stufen geschafft! Für drei Sterne spiel Stufe ${schwach.join(' und ')} noch einmal.`) : `Stufe ${k + 1}: ${text || ''}`;
      return `<span class="bn-kz" aria-hidden="true"><img src="bilder/kaetzchen-${v}.png?v=1" alt=""></span><h3>${n === 3 ? 'Super!' : n === 2 ? 'Gut gemacht!' : 'Geschafft!'}</h3><div class="big-stars" aria-label="${n} von 3 Sternen">${[1, 2, 3].map(j => `<span class="${j > n ? 'off' : 'an'}">★</span>`).join('')}</div><p>${satz}</p>${kann}${mehr}`;
    };
    B.fest = o => {
      const karteEl = o.querySelector('.card'), wrap = app.querySelector('.board-wrap'), brett = app.querySelector('.board'), z = brett.getBoundingClientRect();
      karteEl.querySelector('.row').classList.add('bn-knoepfe');
      // Das Brett bleibt sichtbar: quer steht die Karte daneben, hochkant rückt das Brett etwas kleiner nach oben
      if (window.innerWidth - z.right > 340) { o.style.paddingLeft = z.right + 28 + 'px'; o.classList.add('daneben'); }
      else {
        const oben = app.querySelector('.topbar').getBoundingClientRect().bottom + 26, platz = karteEl.getBoundingClientRect().top - oben - 34, s = Math.max(0.35, Math.min(1, platz / z.height));
        wrap.style.transition = ruhig() ? 'none' : 'transform .32s ease-out'; wrap.style.transformOrigin = `50% ${z.top - wrap.getBoundingClientRect().top}px`; wrap.style.transform = `translateY(${oben - z.top}px) scale(${s})`;
      }
      app.querySelectorAll(o.classList.contains('daneben') ? '.say-row, .actions' : '.say-row, .actions, .hafenbecken').forEach(e => { e.style.transition = 'opacity .2s'; e.style.opacity = 0; });
      o.style.setProperty('--bn-oben', window.innerHeight - karteEl.getBoundingClientRect().top + 'px');
      const L = ablauf(), an = [...o.querySelectorAll('.big-stars .an')]; o.addEventListener('pointerdown', e => { if (!e.target.closest('button')) L.ende(); });
      // Von hier fliegen die Sterne später los; gemessen wird erst beim Tippen auf einen Knopf, dann steht die Karte ruhig
      o.addEventListener('click', () => { B.orte = an.map(e => e.getBoundingClientRect()); }, true);
      if (ruhig()) return;
      L.spiel(karteEl, [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260 });
      an.forEach((e, j) => L.spiel(e, [{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'scale(1.35)', offset: 0.6 }, { transform: 'none' }], { delay: 220 + j * 170, duration: 340 }));
      L.spiel(o.querySelector('.bn-kz'), [{ transform: 'translateY(60px)' }, { transform: 'translateY(-18px)', offset: 0.3 }, { transform: 'none', offset: 0.5 }, { transform: 'translateY(-14px)', offset: 0.7 }, { transform: 'none' }], { delay: 200, duration: 900 });
      if (B.vorherWert) return L.nach(1200, () => L.ende()); // Wiederholung: Sterne und Kätzchen, aber kein großes Fest
      const c = karteEl.getBoundingClientRect(), n = 8 + an.length * 4, farbe = ['#F2B33D', '#3DB5A4', '#D2453A', '#56A3DC'];
      for (let j = 0; j < n; j++) {
        const art = j % 4, g = art === 0 ? 30 : art === 1 ? 32 : 12, d = L.ding(art === 0 ? 'bn-gold' : art === 1 ? '' : 'bn-schnipsel', art === 0 ? PFOTE : art === 1 ? FISCH : '', quadrat([c.left + c.width * (0.15 + 0.7 * ((j * 7) % n) / n), c.top + 20], g), o);
        if (art > 1) d.style.background = farbe[j % 4];
        const dx = ((j * 53) % 140) - 70, h = 90 + (j * 37) % 130;
        L.spiel(d, [{ transform: 'scale(0)', opacity: 1 }, { transform: `translate(${dx * 0.6}px, ${-h}px) rotate(${dx * 2}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' }, { transform: `translate(${dx}px, ${90}px) rotate(${dx * 5}deg)`, opacity: 0 }], { delay: 260 + (j % 5) * 60, duration: 1150, fill: 'both' });
      }
      L.nach(1800, () => L.ende());
    };

    // 4. Zurück auf die Karte: art = 'neu' (Sterne dazugewonnen), 'gleich' (Wiederholung) oder 'abbruch'
    B.heim = art => {
      schnell();
      const brett = app.querySelector('.board'), stumm = ruhig() || !brett, opts = art === 'abbruch' ? {} : { von: st.id };
      if (stumm) return karte.zeige(st.id, {});
      const r = brett.getBoundingClientRect(), a = app.getBoundingClientRect(), orte = B.orte || [];
      // Die alte Station wandert unverändert in eine Ebene darüber, das Brett in eine zweite; darunter steht sofort die fertige Karte
      const ebene = () => { const d = document.createElement('div'); d.className = 'app station-view bn-ebene'; Object.assign(d.dataset, app.dataset); d.setAttribute('aria-hidden', 'true'); d.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px`; document.body.appendChild(d); return d; };
      const alt = ebene(), vorn = ebene(); vorn.classList.add('bn-nur-brett'); alt.append(...app.childNodes);
      Object.assign(brett.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0 });
      vorn.appendChild(brett); [alt, vorn].forEach(e => { e.style.visibility = 'visible'; e.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); });
      karte.zeige(st.id, { still: true });
      const L = ablauf(); L.weg.push(alt, vorn);
      const fenster = app.querySelector('.kd-fenster'), stein = karte.steinEl(st.id), kz = app.querySelector('.kd-katze');
      if (!stein) return L.ende();
      // Kartenausschnitt: erst der gespielte Stein, dann mit dem Kätzchen weiter
      const sZiel = fenster.scrollLeft, f0 = fenster.getBoundingClientRect(); let sr = stein.getBoundingClientRect();
      if (opts.von) fenster.scrollLeft += mitte(sr)[0] - mitte(f0)[0]; else if (sr.left < f0.left || sr.right > f0.right) fenster.scrollLeft += mitte(sr)[0] - mitte(f0)[0];
      const sStart = fenster.scrollLeft; sr = stein.getBoundingClientRect();
      const kurz = art === 'abbruch' ? 340 : 420;
      L.spiel(alt, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'both' });
      L.spiel(brett, [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.8 }, { transform: von(sr, r), opacity: 0 }], { duration: kurz, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'both' });
      L.nach(kurz, () => { alt.remove(); vorn.remove(); });
      L.spiel(stein, [{ transform: 'none' }, { transform: 'scale(.88)', offset: 0.3 }, { transform: 'scale(1.12)', offset: 0.65 }, { transform: 'none' }], { delay: kurz - 40, duration: 260 });
      sperre = true; const frei = () => { sperre = false; };
      if (art === 'abbruch') { L.nach(kurz, frei); return L.nach(kurz + 260, () => L.ende()); }
      let t = kurz + 60; const zielId = karte.ziel(karte.landVon(st.id)), zielEl = zielId && zielId !== st.id ? karte.steinEl(zielId) : null, erst = art === 'neu' && !B.vorherWert;
      const sterne = stein.nextElementSibling && [...app.querySelectorAll('.kd-sterne')].map(e => [e, Math.hypot(mitte(e.getBoundingClientRect())[0] - mitte(sr)[0], mitte(e.getBoundingClientRect())[1] - mitte(sr)[1])]).sort((p, q) => p[1] - q[1])[0];
      if (art === 'neu' && sterne) {
        // Die Sterne verlassen die Ergebniskarte und landen auf dem Stein; erst dann sieht er fertig aus
        const s = sterne[0], n = B.wert(), b = s.getBoundingClientRect(), g = Math.max(16, b.height * 0.8);
        s.style.visibility = 'hidden'; if (erst) stein.classList.add('bn-unfertig'); if (erst && zielEl) zielEl.classList.add('bn-noch-zu');
        for (let j = 0; j < n; j++) {
          const start = orte[j] || r, zu = quadrat([mitte(b)[0] + (j - (n - 1) / 2) * g * 0.95, mitte(b)[1]], g), d = L.ding('bn-stern', '★', zu); d.style.fontSize = g + 'px'; d.style.lineHeight = g + 'px';
          const [x, y] = [mitte(start)[0] - mitte(zu)[0], mitte(start)[1] - mitte(zu)[1]], gross = Math.min(3, (start.width || g) / g);
          L.spiel(d, [{ transform: `translate(${x}px, ${y}px) scale(${gross})` }, { transform: `translate(${x * 0.45}px, ${y * 0.5 - 30}px) scale(${(gross + 1) / 2 + 0.2}) rotate(200deg)`, offset: 0.55 }, { transform: 'rotate(360deg)' }], { delay: 60 + j * 90, duration: 560, easing: 'ease-in-out', fill: 'both' });
        }
        t = 60 + (n - 1) * 90 + 570;
        L.nach(t, () => { s.style.visibility = ''; stein.classList.remove('bn-unfertig'); app.isConnected && document.querySelectorAll('.bn-stern').forEach(e => e.remove()); });
        const sch = L.ding('bn-schein', '', quadrat(mitte(sr), sr.width * 2.6)); L.spiel(sch, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, offset: 0.4 }, { opacity: 0, transform: 'scale(1.2)' }], { delay: t - 40, duration: 520, fill: 'both' });
      }
      L.nach(t, frei);
      const weg = zielId && zielId !== st.id ? karte.wegZwischen(st.id, zielId) : null;
      if (erst && weg) { // der neue Weg leuchtet
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'bn-weg'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = `<path pathLength="1" d="M${weg.map(p => p.join(' ')).join('L')}"/>`;
        app.querySelector('.kd-boden').after(svg); L.weg.push(svg); const p = svg.firstChild;
        L.spiel(p, [{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.45 }, { strokeDashoffset: 0, opacity: 0 }], { delay: t + 40, duration: 900, easing: 'ease-out', fill: 'both' });
      }
      if (zielEl) L.nach(t + 380, () => { zielEl.classList.remove('bn-noch-zu'); if (erst) L.spiel(zielEl, [{ transform: 'scale(.8)' }, { transform: 'scale(1.18)', offset: 0.6 }, { transform: 'none' }], { duration: 320 }); });
      const dauer = karte.laufe(kz, st.id, L, t + 120);
      if (Math.abs(sZiel - sStart) > 4) { const t0 = performance.now() + t + 120, roll = () => { if (L.vorbei) { fenster.scrollLeft = sZiel; return; } const q = Math.max(0, Math.min(1, (performance.now() - t0) / (dauer || 400))); fenster.scrollLeft = sStart + (sZiel - sStart) * q * q * (3 - 2 * q); if (q < 1) requestAnimationFrame(roll); }; roll(); }
      L.nach(t + 140 + Math.max(dauer, erst ? 620 : 0), () => L.ende());
    };
    return B;
  }
  window.BUEHNE = { fuer, spur, schnell, PILOT, laeuft: () => !!lauf };
})();

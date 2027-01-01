// Der Vorspann (claude/vorspann.md, 26.12.): eigener Zeichentrickfilm beim allerersten Start, später über den Fernseher im Zimmer.
// Seit 26.12. spielt derselbe Player auch den Hafenfilm (claude/maeusehafen-cliffhanger.md): spiele('hafen') nach dem ersten Orden, danach abspann() mit den Titeln.
// Vorspann.spiele() muss direkt im Antippen aufgerufen werden (sonst sperrt der Browser den Ton). Es meldet genau einmal 'fertig' (zu Ende oder
// übersprungen) oder 'ersatz' (Film fehlt, ist defekt oder lädt dauerhaft nicht): Dann zeigt app.js die Bildergeschichte aus js/story.js.
(function () {
  'use strict';
  const FILME = { vorspann: { film: 'videos/vorspann.mp4?v=13', spur: 'videos/vorspann.vtt?v=13', name: 'Vorspann' }, hafen: { film: 'videos/maeusehafen.mp4?v=17', spur: 'videos/maeusehafen.vtt?v=17', name: 'Eine kleine Stärkung', blende: true } }, GEDULD = 15000; // so lange darf das Laden ohne jeden Fortschritt stehen
  const I = d => `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`;
  const ZEICHEN = { pause: I('M6 5h4v14H6zM14 5h4v14h-4z'), weiter: I('M8 5v14l11-7z'), ton: I('M3 9v6h4l5 5V4L7 9zM16.5 12A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z'), stumm: I('M3 9v6h4l5 5V4L7 9zM21 9.4 19.6 8 17 10.6 14.4 8 13 9.4 15.6 12 13 14.6 14.4 16 17 13.4 19.6 16 21 14.6 18.4 12z') };
  let laeuft = null, vorrat = null;
  const kann = () => { try { return !!document.createElement('video').canPlayType('video/mp4'); } catch (e) { return false; } };
  function bauen(F) {
    const v = document.createElement('video'); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true;
    v.innerHTML = `<track kind="subtitles" srclang="de" label="Deutsch" src="${F.spur}">`; v.src = F.film; return v;
  }
  // Nur auf der Seite „Wähle dein Kätzchen“ beim ersten Start: schon laden, während das Kind aussucht
  function vorladen(was = 'vorspann') { if ((!vorrat || vorrat.was !== was) && kann()) { if (vorrat) weg(vorrat.v); const v = bauen(FILME[was]); vorrat = { was, v }; v.load(); } }
  // Im Antippen kurz anfassen: Danach darf der Film auch ein paar Sekunden später mit Ton starten (iPhone und iPad)
  function wecken(was) { vorladen(was); const v = vorrat && vorrat.was === was && vorrat.v; if (v) try { const p = v.play(); if (p && p.catch) p.catch(() => {}); v.pause(); } catch (e) { /* dann zeigt der Film seinen Startknopf */ } }
  function weg(v) { try { v.pause(); v.innerHTML = ''; v.removeAttribute('src'); v.load(); } catch (e) { /* schon weg */ } }

  function spiele(was = 'vorspann') {
    const F = FILME[was];
    if (laeuft) return laeuft; // Doppeltippen: es bleibt bei dem einen Film
    if (!kann()) return Promise.resolve('ersatz');
    const v = vorrat && vorrat.was === was ? vorrat.v : bauen(F); if (vorrat && vorrat.v !== v) weg(vorrat.v); vorrat = null; const S = window.STIMME; if (S) S.still();
    const leise = !!S && !S.an(); v.muted = leise; let ut = leise, spurDa = true, fertig = false, seit = performance.now(), merk = '', start = performance.now();
    const o = document.createElement('div'); o.className = 'overlay vorspann laedt' + (F.blende ? ' blende' : ''); o.tabIndex = -1; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', F.name);
    o.innerHTML = `<div class="vs-bild"><p class="vs-text" aria-hidden="true" hidden></p><p class="vs-lade" role="status">Der Film lädt …</p><button type="button" class="btn primary big vs-start" hidden>▶ Film starten</button></div>
      <button type="button" class="btn vs-skip">Überspringen</button>
      <div class="vs-leiste"><button type="button" class="vs-k" data-k="pause"></button><button type="button" class="vs-k" data-k="ton"></button><button type="button" class="vs-k" data-k="ut"><b aria-hidden="true">UT</b></button></div>`;
    o.querySelector('.vs-bild').prepend(v); document.body.appendChild(o);
    const q = s => o.querySelector(s), text = q('.vs-text'), startKnopf = q('.vs-start'), K = k => q(`[data-k="${k}"]`), hoerer = [];
    const an = (el, ev, fn) => { el.addEventListener(ev, fn); hoerer.push(() => el.removeEventListener(ev, fn)); };
    // Wolfis Filmspur folgt der Videozeit. Bei gesperrtem Web Audio bleibt der Originalton erhalten.
    const intro = was === 'vorspann', ab = intro ? 11.08 : 12.16, bis = intro ? 21.57 : 17.30;
    let stumm = leise, ac, clip, quelle, aktiv = false, wartet = true, entschieden = false, ersetzen = false;
    function weckeTon() {
      try {
        if (!ac) {
          ac = new (window.AudioContext || window.webkitAudioContext)();
          fetch('stimmen/' + (intro ? 'pro-film' : 'hafen-g51') + '.mp3')
            .then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { clip = b; }).catch(() => {});
        }
        if (ac.state === 'suspended') ac.resume().catch(() => {});
      } catch (_) {}
    }
    function stopp() {
      if (quelle) { quelle.stop(); quelle.disconnect(); quelle = null; }
    }
    function sync() {
      const t = v.currentTime;
      if (!entschieden && t >= ab) {
        entschieden = true;
        ersetzen = !!clip && ac.state === 'running';
      }
      aktiv = ersetzen && t >= ab && t < bis;
      if (v.muted !== (stumm || aktiv)) v.muted = stumm || aktiv;
      if (!aktiv || stumm || wartet || v.paused || v.seeking) stopp();
      else if (!quelle && t - ab < clip.duration) {
        quelle = ac.createBufferSource(); quelle.buffer = clip;
        quelle.connect(ac.destination); quelle.start(0, t - ab);
      }
    }
    an(v, 'playing', () => { wartet = false; sync(); });
    for (const ev of ['waiting', 'pause', 'seeking']) an(v, ev, () => { wartet = true; stopp(); });
    const takt = setInterval(sync, 25);
    const spur = () => v.textTracks && v.textTracks[0];
    function untertitel() {
      const t = spur(), c = t && t.activeCues && t.activeCues.length ? [...t.activeCues].map(x => x.text).join('\n') : '';
      const zeit = v.currentTime;
      let zeile = c;
      if (ersetzen && intro && zeit >= ab && zeit < bis) {
        zeile = zeit < 13.35 ? 'Jemand Neues?' : zeit < 14.33 ? '' : zeit < 16.25 ? 'Hervorragend!' :
          zeit < 19.42 ? 'Ich brauche noch jemanden für den …' : 'zweiten Platz.';
      }
      text.textContent = zeile; text.hidden = !(ut && zeile);
    }
    function zeichne() {
      const p = v.paused; const set = (k, html, name, ein) => { const b = K(k); if (html) b.innerHTML = html; b.setAttribute('aria-label', name); b.title = name; if (ein != null) b.setAttribute('aria-pressed', String(ein)); };
      set('pause', p ? ZEICHEN.weiter : ZEICHEN.pause, p ? 'Film fortsetzen' : 'Film anhalten'); set('ton', stumm ? ZEICHEN.stumm : ZEICHEN.ton, stumm ? 'Ton einschalten' : 'Ton ausschalten'); set('ut', '', ut ? 'Untertitel ausblenden' : 'Untertitel einblenden', ut);
      K('ut').hidden = !spurDa; untertitel();
    }
    const versprechen = new Promise(res => {
      const ende = wie => { // genau ein Abschluss
        if (fertig) return; fertig = true; clearInterval(wache); clearInterval(takt); stopp(); if (ac) ac.close().catch(() => {}); hoerer.forEach(f => f()); weg(v); laeuft = null;
        o.addEventListener('pointerdown', e => e.preventDefault()); res(wie); // das Zimmer wird gezeichnet, erst danach verschwindet die Filmfläche: kein Aufblitzen
        setTimeout(() => o.remove(), 0);
      };
      const los = () => { // im selben Antippen, bevor auf irgendetwas gewartet wird
        weckeTon(); startKnopf.hidden = true; seit = performance.now(); let p; try { p = v.play(); } catch (e) { p = Promise.reject(e); }
        if (p && p.catch) p.catch(e => { if (fertig) return; if (e && e.name === 'NotAllowedError') { o.classList.remove('laedt'); startKnopf.hidden = false; zeichne(); } else if (e && e.name === 'NotSupportedError') ende('ersatz'); }); // AbortError: Pause während des Ladens, kein Fehler
      };
      an(v, 'ended', () => ende('fertig')); an(v, 'error', () => ende('ersatz'));
      an(v, 'playing', () => { o.classList.remove('laedt'); startKnopf.hidden = true; zeichne(); }); an(v, 'waiting', () => { if (!v.paused) o.classList.add('laedt'); }); an(v, 'timeupdate', () => { o.classList.remove('laedt'); untertitel(); }); an(v, 'pause', zeichne); an(v, 'volumechange', zeichne);
      const tr = v.querySelector('track'); an(tr, 'error', () => { spurDa = false; ut = false; zeichne(); }); if (tr.readyState === 3) { spurDa = false; ut = false; } // ohne Untertitel läuft der Film trotzdem
      if (spur()) { spur().mode = 'hidden'; an(spur(), 'cuechange', untertitel); }
      an(q('.vs-skip'), 'click', () => ende('fertig')); an(startKnopf, 'click', los);
      an(q('.vs-leiste'), 'click', e => {
        const b = e.target.closest('.vs-k'); if (!b || performance.now() - start < 350) return; // der zweite Tipp eines Doppeltippens zählt nicht
        if (b.dataset.k === 'pause') { if (v.paused) los(); else v.pause(); } else if (b.dataset.k === 'ton') { stumm = !stumm; weckeTon(); sync(); } else { ut = !ut; }
        zeichne();
      });
      an(document, 'visibilitychange', () => { if (document.hidden) v.pause(); }); an(window, 'pagehide', () => v.pause());
      an(o, 'keydown', e => { if (e.key === 'Escape') ende('fertig'); else if (e.key === 'Tab') { const L = [...o.querySelectorAll('button')].filter(b => !b.hidden), i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? L.length - 1 : 1) + (i < 0 && e.shiftKey ? 1 : 0)) % L.length].focus(); } });
      // Lädt der Film lange ohne Fortschritt, kommt die Bildergeschichte
      const wache = setInterval(() => {
        const st = [v.currentTime, v.readyState, v.buffered && v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0].join();
        if (st !== merk || v.paused || document.hidden || !startKnopf.hidden) { merk = st; seit = performance.now(); } else if (performance.now() - seit > GEDULD) ende('ersatz');
      }, 500);
      los(); zeichne(); try { o.focus({ preventScroll: true }); } catch (e) { /* alt */ }
    });
    laeuft = fertig ? null : versprechen; return versprechen;
  }
  // Titel nach dem Hafenfilm, ruhig nacheinander; genau ein Knopf zurück ins Zimmer
  function abspann(zeilen, knopf) {
    return new Promise(res => {
      const o = document.createElement('div'); o.className = 'overlay vorspann-titel'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', zeilen.join(', '));
      o.innerHTML = zeilen.map((z, i) => `<p class="vt-${i}" style="--n:${i}">${z}</p>`).join('') + `<button type="button" class="btn primary big" style="--n:${zeilen.length}">${knopf}</button>`;
      const b = o.querySelector('button'); let zu = false; b.addEventListener('click', () => { if (zu) return; zu = true; res(); setTimeout(() => o.remove(), 0); }); o.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); b.focus(); } });
      document.body.appendChild(o); setTimeout(() => { try { if (o.isConnected) b.focus({ preventScroll: true }); } catch (e) { /* alt */ } }, 900 * zeilen.length + 700);
    });
  }
  window.Vorspann = { spiele, vorladen, wecken, abspann, FILME, FILM: FILME.vorspann.film, SPUR: FILME.vorspann.spur };
})();

// Bilder in der richtigen Reihenfolge laden (Johannes 26.12.): zuerst das, was man gerade sieht, der Rest still im Hintergrund.
// Vorher lud die Karte von Kapitel 1 beim Öffnen 99 Bilder auf einmal, auch die weit entfernter Länder und die eines Formats, das gar nicht gezeigt wird.
// Geladene Bilder werden festgehalten: Beim Neuzeichnen der Karte und beim Öffnen einer Station sind sie sofort da.
(function () {
  'use strict';
  const fest = new Map(), ZUGLEICH = 4, SPAETER = 'data-spaeter'; // Adresse -> { b: Bild, da: geladen }
  let schlange = [], laufend = 0;
  const attr = e => (e.localName === 'img' ? 'src' : 'href');
  const zeige = url => document.querySelectorAll(`[${SPAETER}]`).forEach(e => { if (e.getAttribute(SPAETER) === url) { e.removeAttribute(SPAETER); e.setAttribute(attr(e), url); } });
  function hole(url, leise) {
    let x = fest.get(url); if (x) return x.p;
    x = { b: new Image(), da: false }; fest.set(url, x);
    if (leise) x.b.fetchPriority = 'low';
    x.p = new Promise(res => { x.b.onload = () => { x.da = true; res(); }; x.b.onerror = () => { fest.delete(url); res(); }; }); x.b.src = url;
    return x.p;
  }
  function weiter() {
    while (laufend < ZUGLEICH && schlange.length) { const url = schlange.shift(); laufend++; hole(url, true).then(() => { laufend--; zeige(url); weiter(); }); }
  }
  // Neue Wunschliste; was davor noch wartete, rückt dahinter
  function vorrat(urls) { schlange = [...new Set([...urls, ...schlange])]; weiter(); }
  // html in el einsetzen. nah(e) = 0: sofort laden, sonst Entfernung. danach = Adressen, die vor den entfernten Bildern dran sind (Kulissen der nächsten Stationen)
  function setze(el, html, nah, danach) {
    const t = document.createElement('template'), fern = [], jetzt = []; t.innerHTML = html; // im template lädt der Browser noch nichts
    t.content.querySelectorAll('img[src], image[href]').forEach(e => {
      const url = e.getAttribute(attr(e)), n = (fest.get(url) || {}).da ? 0 : nah(e);
      if (n > 0) { e.setAttribute(SPAETER, url); e.removeAttribute(attr(e)); fern.push([n, url]); } else jetzt.push(url);
    });
    el.textContent = ''; el.appendChild(t.content);
    const rest = [...(danach ? danach() : []), ...fern.sort((a, b) => a[0] - b[0]).map(x => x[1])];
    Promise.race([Promise.all(jetzt.map(u => hole(u))), new Promise(r => setTimeout(r, 4000))]).then(() => vorrat(rest));
  }
  const adressen = (html, nah) => { const t = document.createElement('template'); t.innerHTML = html; return [...t.content.querySelectorAll('img[src], image[href]')].filter(e => !nah(e)).map(e => e.getAttribute(attr(e))).concat([...t.content.querySelectorAll('[style*="url("]')].flatMap(e => /url\(["']?((?!data:)[^"')]+)/.exec(e.getAttribute('style'))?.[1] || [])); }; // dazu Bildbögen aus style="background-image:url(…)"
  // Kulisse einer Station: die Adresse steht in spiele.css (hoch und quer verschieden)
  function kulisse(name) {
    if (!name) return []; const d = document.createElement('i'); d.dataset.kulisse = name; d.hidden = true; document.body.appendChild(d);
    const m = /url\(["']?([^"')]+)/.exec(getComputedStyle(d).getPropertyValue('--kulisse') || ''); d.remove(); return m ? [m[1]] : [];
  }
  // Hintergrundbilder aus den Stilregeln, deren Auswahl auf das Muster passt (z. B. /\.tk-/ für den Mattturm), nur was auf diesem Bildschirm gilt
  function stil(muster) {
    const aus = new Set(), geh = R => { for (const r of R) {
      if (r.selectorText) { if (muster.test(r.selectorText)) for (const m of r.cssText.matchAll(/url\(["']?((?!data:)[^"')]+)/g)) aus.add(m[1]); }
      else if (r.cssRules && (!r.media || !window.matchMedia || matchMedia(r.media.mediaText).matches)) geh(r.cssRules); } };
    for (const s of document.styleSheets) try { geh(s.cssRules); } catch (e) { /* noch nicht geladen */ }
    return [...aus];
  }
  window.BILDER = { setze, vorrat, adressen, kulisse, stil, stand: () => ({ da: [...fest.values()].filter(x => x.da).length, wartet: schlange.length, laufend }) };
})();

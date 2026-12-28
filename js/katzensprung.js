/* Kat-Attack: fließende Katzensprünge im Zimmer (Idee und Ablauf: Mike, Zweig vorschau/katzensprung; 28.12.2026).
   Johannes' Sprungbilder (duck, flug, land) werden an Gelenkpunkten weich verformt und ineinander überblendet. So bewegen sich Beine, Rücken und Schwanz
   einzeln, und Fellmuster und Faltstil bleiben, für alle sechs Kätzchen. Ohne WebGL gibt flug() null zurück, dann springt app.js wie bisher mit Einzelbildern. */
(function (root) {
  'use strict';
  // Gelenkpunkte im Bild (640 × 640), in jeder Haltung dieselbe Reihenfolge
  const G = ['schwanzspitze', 'schwanz1', 'schwanz2', 'schwanzansatz', 'kruppe', 'ruecken', 'schulter', 'bauch1', 'bauch2', 'brust', 'schenkel', 'ferse', 'hinterpfote', 'ferse2', 'hinterpfote2',
    'ellbogen', 'gelenk', 'vorderpfote', 'ellbogen2', 'vorderpfote2', 'nacken', 'ohr', 'ohr2', 'stirn', 'nase', 'kinn', 'auge'];
  const N = {}; G.forEach((n, i) => { N[n] = i; });
  const P = {
    duck: [[75, 461], [32, 530], [95, 608], [185, 500], [240, 393], [320, 393], [417, 403], [288, 552], [328, 559], [398, 542], [229, 507], [199, 586], [239, 626], [283, 586], [312, 606], [393, 547], [437, 601], [463, 626], [452, 557], [495, 608], [472, 383], [545, 330], [569, 340], [586, 418], [616, 475], [582, 512], [578, 447]],
    flug: [[65, 247], [38, 318], [75, 393], [170, 442], [239, 410], [308, 403], [388, 383], [244, 517], [328, 519], [418, 512], [149, 537], [84, 527], [48, 601], [139, 572], [91, 618], [437, 497], [517, 517], [572, 525], [487, 477], [596, 487], [393, 328], [452, 227], [514, 231], [532, 283], [559, 375], [522, 418], [510, 345]],
    land: [[104, 169], [55, 249], [80, 323], [164, 373], [224, 351], [308, 373], [383, 396], [224, 487], [298, 527], [363, 542], [144, 477], [84, 497], [55, 559], [139, 537], [144, 579], [393, 572], [442, 601], [477, 626], [452, 542], [527, 608], [418, 393], [509, 325], [582, 341], [569, 437], [542, 499], [497, 527], [517, 452]]
  };
  const ANDERS = { // wo ein Kätzchen anders gezeichnet ist
    creme: { duck: { ohr: [495, 292], ohr2: [556, 308], stirn: [575, 366], nase: [600, 462], kinn: [560, 496], auge: [550, 430], nacken: [447, 380] } },
    plauder: { duck: { ohr: [545, 275], ohr2: [588, 288] }, flug: { ohr: [453, 180], ohr2: [521, 190] }, land: { ohr: [490, 298], ohr2: [598, 315] } },
    weiss: { duck: { schwanzspitze: [224, 298], schwanz1: [55, 400], schwanz2: [60, 560], schwanzansatz: [172, 505], ohr: [540, 325], ohr2: [562, 340], nacken: [468, 395], nase: [607, 472], kinn: [570, 502], auge: [568, 440] },
      flug: { schwanzspitze: [85, 235], schwanz1: [40, 318], schwanz2: [85, 415] }, land: { schwanzspitze: [170, 145], schwanz1: [45, 230], schwanz2: [80, 333] } }
  };
  const punkte = (id, h) => { const a = P[h].map(p => p.slice()), x = (ANDERS[id] || {})[h] || {}; Object.keys(x).forEach(n => { a[N[n]] = x[n].slice(); }); return a; };
  const klemm = x => Math.max(0, Math.min(1, x)), weich = x => { x = klemm(x); return x * x * (3 - 2 * x); }, misch = (a, b, t) => a + (b - a) * t;

  // Weiches Verformen („moving least squares“, starr): jeder Gitterpunkt folgt den nahen Gelenken
  const Z = 26, M = (Z + 1) * (Z + 1);
  function gitter(q) {
    const n = q.length, w = new Float32Array(M * n), sum = new Float32Array(M);
    for (let m = 0; m < M; m++) { const x = m % (Z + 1) / Z * 640, y = Math.floor(m / (Z + 1)) / Z * 640; for (let i = 0; i < n; i++) { const d = (q[i][0] - x) ** 2 + (q[i][1] - y) ** 2 + 60, g = 1 / Math.pow(d, 1.35); w[m * n + i] = g; sum[m] += g; } }
    return { q, w, sum };
  }
  function verforme(g, z, aus) {
    const { q, w, sum } = g, n = q.length;
    for (let m = 0; m < M; m++) {
      const x = m % (Z + 1) / Z * 640, y = Math.floor(m / (Z + 1)) / Z * 640; let qx = 0, qy = 0, zx = 0, zy = 0;
      for (let i = 0; i < n; i++) { const k = w[m * n + i]; qx += k * q[i][0]; qy += k * q[i][1]; zx += k * z[i][0]; zy += k * z[i][1]; }
      qx /= sum[m]; qy /= sum[m]; zx /= sum[m]; zy /= sum[m]; let a = 0, b = 0;
      for (let i = 0; i < n; i++) { const k = w[m * n + i], px = q[i][0] - qx, py = q[i][1] - qy, rx = z[i][0] - zx, ry = z[i][1] - zy; a += k * (px * rx + py * ry); b += k * (px * ry - py * rx); }
      const l = Math.hypot(a, b) || 1; a /= l; b /= l; const vx = x - qx, vy = y - qy;
      aus[m * 2] = zx + a * vx - b * vy; aus[m * 2 + 1] = zy + b * vx + a * vy;
    }
  }

  // Eine Leinwand für alle Sprünge (WebGL), sie wird ins jeweilige Zimmer gehängt
  let L = null;
  function leinwand() {
    if (L) return L.tot ? null : L; const c = document.createElement('canvas'), gl = c.getContext && c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) { L = { tot: true }; return null; }
    const s = (t, q) => { const x = gl.createShader(t); gl.shaderSource(x, q); gl.compileShader(x); return x; }, p = gl.createProgram();
    gl.attachShader(p, s(gl.VERTEX_SHADER, 'attribute vec2 a;attribute vec2 u;uniform vec4 r;uniform vec4 o;uniform vec2 g;varying vec2 v;void main(){v=u;vec2 k=(a-o.xy);vec2 q=vec2(k.x*r.x-k.y*r.y*r.w,k.x*r.y+k.y*r.x*r.w)*r.z+o.zw;gl_Position=vec4(q.x/g.x*2.-1.,1.-q.y/g.y*2.,0.,1.);}'));
    gl.attachShader(p, s(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float d;void main(){gl_FragColor=texture2D(t,v)*d;}'));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { L = { tot: true }; return null; } gl.useProgram(p);
    const idx = []; for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) { const i = y * (Z + 1) + x; idx.push(i, i + 1, i + Z + 1, i + 1, i + Z + 2, i + Z + 1); }
    const uv = new Float32Array(M * 2); for (let m = 0; m < M; m++) { uv[m * 2] = m % (Z + 1) / Z; uv[m * 2 + 1] = Math.floor(m / (Z + 1)) / Z; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const ort = n => gl.getAttribLocation(p, n), u = n => gl.getUniformLocation(p, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); gl.enableVertexAttribArray(ort('u')); gl.vertexAttribPointer(ort('u'), 2, gl.FLOAT, false, 0, 0);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(ort('a')); gl.vertexAttribPointer(ort('a'), 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0); // zwei Bilder ergeben zusammen genau eins
    c.className = 'kz-leinwand'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;border-radius:20px';
    c.addEventListener('webglcontextlost', () => { L = null; }); const nr = idx.length;
    L = { c, gl, bild: new Float32Array(M * 2), tex: {},
      textur(url, img) { if (this.tex[url]) return this.tex[url]; const k = document.createElement('canvas'); k.width = k.height = 512; k.getContext('2d').drawImage(img, 0, 0, 512, 512);
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return (this.tex[url] = t); },
      groesse(w, h) { const d = Math.min(3, root.devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } gl.viewport(0, 0, W, H); this.w = w; this.h = h; },
      leer() { gl.clear(gl.COLOR_BUFFER_BIT); },
      male(t, g, ziel, deckung, x, y, gr, winkel, links) { if (deckung < .004) return; verforme(g, ziel, this.bild); if (links) for (let i = 0; i < M; i++) this.bild[i * 2] = 640 - this.bild[i * 2];
        gl.bindTexture(gl.TEXTURE_2D, t); gl.bufferData(gl.ARRAY_BUFFER, this.bild, gl.DYNAMIC_DRAW); const w = links ? -winkel : winkel;
        gl.uniform4f(u('r'), Math.cos(w), Math.sin(w), gr / 640, 1); gl.uniform4f(u('o'), 320, 470, x, y - 164 * gr / 640); gl.uniform2f(u('g'), this.w, this.h); gl.uniform1f(u('d'), deckung); gl.drawElements(gl.TRIANGLES, nr, gl.UNSIGNED_SHORT, 0); } };
    return L;
  }

  // Leiser Pfotenklang ohne Datei: erst die Vorderpfoten, kurz danach die hinteren
  let ton = null;
  function tonAn() { if (api.ton === false) return; try { const A = root.AudioContext || root.webkitAudioContext; if (A && !ton) ton = new A(); if (ton && ton.state === 'suspended') ton.resume().catch(() => {}); } catch (e) { /* auch ohne Ton spielbar */ } }
  function tapp(hart) {
    if (!ton || ton.state !== 'running' || api.ton === false) return;
    try { const r = ton.sampleRate, b = ton.createBuffer(1, Math.floor(r * .18), r), d = b.getChannelData(0); let n = 0;
      for (let i = 0; i < d.length; i++) { n = .83 * n + .17 * (2 * Math.random() - 1); let v = 0; [0, .08].forEach((s, k) => { const t = i / r - s; if (t > 0) v += (k ? .62 : 1) * Math.min(1, t * 320) * Math.exp(-t * 44) * (n * .21 + Math.sin(t * (hart ? 1300 : 920) - t * t * 2200) * .061); }); d[i] = v; }
      const q = ton.createBufferSource(); q.buffer = b; q.connect(ton.destination); q.start(); } catch (e) { /* Gerätewechsel */ }
  }

  const bilder = {};
  function laden(id) { return ['duck', 'flug', 'land'].map(h => { const url = `bilder/kz-${id}-${h}.webp?v=2`; let b = bilder[url]; if (!b) { b = bilder[url] = { url, img: new Image(), g: gitter(punkte(id, h)) }; b.img.src = url; } return b; }); }
  const bereit = id => laden(id).every(b => b.img.complete && b.img.naturalWidth);

  // Ein Satz von A nach B. A, B: { x, y (Pfoten), w }. auf: { links, raus, rein, hoch, ebeneA, ebeneB, hart, kurz }
  function flug(kz, id, A, B, auf) {
    if (auf.raus) A = { x: A.x, y: A.y - A.w * .4, w: A.w }; // aus der Kiste: über der Pappe beginnen
    const l = bereit(id) && leinwand(), raum = kz.offsetParent; if (!l || !raum) return null;
    const R = raum.clientWidth, dx = B.x - A.x, dyG = B.y - A.y, F = 1.8, yB = auf.rein ? B.y - B.w * .55 : B.y, dy = yB - A.y, weit = Math.hypot(dx, dyG) / R;
    const vor = auf.raus ? 0 : auf.kurz ? 230 : 460, luft = 470 + 330 * Math.min(1, weit), nach = auf.rein ? 0 : 330, hoch = auf.hoch;
    const b = -2 * (hoch + Math.sqrt(hoch * Math.max(0, hoch + dy))), a = dy - b, [D, S, E] = laden(id), T = [D, S, E].map(x => l.textur(x.url, x.img)), n = G.length;
    let raf = 0, t0 = null, zu = false, gelandet = false, loese; const fertig = new Promise(f => { loese = f; });
    const zurueck = kz.style.opacity, schluss = gut => { if (zu) return; zu = true; cancelAnimationFrame(raf); l.leer(); l.c.remove(); kz.style.opacity = zurueck; loese(gut); };
    l.c.style.zIndex = auf.ebeneA; raum.appendChild(l.c); l.groesse(raum.clientWidth, raum.clientHeight); l.leer(); if (l.gl.isContextLost()) { schluss(false); return null; }
    const ziel = Array.from({ length: n }, () => [0, 0]), schieb = (k, x, y) => { ziel[N[k]][0] += x; ziel[N[k]][1] += y; };
    function bild(ms) {
      const u = klemm((ms - vor) / luft), nachher = ms - vor - luft, inLuft = ms > vor && nachher < 0;
      // Mischung der drei Haltungen: ducken → strecken → Vorderpfoten nach unten → abfedern
      let wF, wE; if (nachher < 0) { const f = weich((ms - vor + (auf.raus ? 200 : 70)) / 200), e = weich((u - .42) / .4); wF = f * (1 - e); wE = f * e; } else { wF = 0; wE = 1 - weich(nachher / 170); }
      const wD = 1 - wF - wE;
      for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) ziel[i][k] = D.g.q[i][k] * wD + S.g.q[i][k] * wF + E.g.q[i][k] * wE;
      // Ducken und Po-Wackeln vor dem Absprung
      const tief = nachher < 0 ? weich(ms / (vor * .45 || 1)) * (1 - weich((ms - vor + 60) / 90)) : 0, feder = nachher < 0 ? 0 : Math.sin(Math.PI * klemm(nachher / 230)), druck = (tief * 24 + feder * 30);
      if (druck > 0) { [['schulter', 1], ['ruecken', .8], ['kruppe', tief ? .35 : .9], ['bauch1', .35], ['bauch2', .4], ['brust', .4], ['nacken', 1], ['ohr', 1.1], ['ohr2', 1.1], ['stirn', 1.1], ['nase', 1.05], ['kinn', .95], ['auge', 1.05], ['schwanzansatz', .5]].forEach(([k, g]) => schieb(k, 0, druck * g)); schieb('ellbogen', -7 * druck / 24, druck * .3); schieb('ferse', -4 * druck / 24, druck * .2); }
      const wackel = auf.kurz || auf.raus ? 0 : Math.sin(ms / 46) * weich((ms - 90) / 90) * (1 - weich((ms - vor + 110) / 80)) * (nachher < 0 ? 1 : 0); if (wackel) [['kruppe', 11], ['schwanzansatz', 13], ['schenkel', 8], ['ruecken', 4], ['schwanz2', 9]].forEach(([k, g]) => schieb(k, wackel * g * .6, wackel * g * .35));
      // In der Luft: Beine anziehen, Rücken rund, dann strecken; der Schwanz schwingt nach
      if (inLuft) { const zieh = Math.sin(Math.PI * klemm((u - .12) / .62)); [['vorderpfote', -58, -22], ['vorderpfote2', -58, -16], ['gelenk', -34, -8], ['ellbogen', -8, 0], ['hinterpfote', 66, -30], ['hinterpfote2', 60, -34], ['ferse', 40, -12], ['ferse2', 34, -14], ['schenkel', 14, -4], ['ruecken', 0, -13], ['kruppe', 8, -5]].forEach(([k, x, y]) => schieb(k, x * zieh, y * zieh));
        const streck = Math.sin(Math.PI * klemm((u - .62) / .5)); schieb('vorderpfote', 10 * streck, 12 * streck); schieb('vorderpfote2', 14 * streck, 8 * streck); }
      const schwung = (inLuft ? Math.sin(u * Math.PI * 2 - .6) * 26 : 0) + (nachher >= 0 ? -34 * Math.exp(-nachher / 120) * Math.cos(nachher / 55) : 0) + Math.sin(ms / 150) * 7; schieb('schwanzspitze', schwung * .5, schwung * 1.5); schieb('schwanz1', schwung * .25, schwung * .9); schieb('schwanz2', 0, schwung * .35);
      // Ort und Neigung: Wurfparabel, der Körper zeigt in Flugrichtung und richtet sich zur Landung aus
      const x = A.x + dx * u, y = A.y + b * u + a * u * u, steig = Math.atan2(b + 2 * a * u, Math.max(Math.abs(dx), R * .2)) * 57.3, eigen = -4 * wF + 26 * wE, rahmen = inLuft ? weich(u / .14) * (1 - weich((u - .8) / .2)) : 0;
      const winkel = Math.max(-52, Math.min(38, steig * .85 - eigen)) * rahmen / 57.3, gr = misch(A.w, B.w, weich(u)) * F * (auf.raus ? misch(.7, 1, weich(u / .22)) : 1) * (auf.rein ? misch(1, .74, weich((u - .78) / .22)) : 1);
      l.c.style.zIndex = u < .2 ? auf.ebeneA : u > .86 ? auf.ebeneB : 6; l.leer();
      const an = auf.raus ? 1 : klemm(ms / 50), weg = nach ? 1 - klemm((nachher - nach + 60) / 60) : 1, d = Math.min(an, weg); kz.style.opacity = String(1 - d);
      [[D, wD, 0], [S, wF, 1], [E, wE, 2]].forEach(([h, g, i]) => l.male(T[i], h.g, ziel, g * d, x, y, gr, winkel, auf.links));
      if (nachher >= 0 && !gelandet) { gelandet = true; if (nachher < 160) tapp(auf.hart); if (auf.beiLandung) auf.beiLandung(); }
      return nachher >= nach;
    }
    const lauf = { fertig, ab: () => schluss(false), dauer: vor + luft + nach, bild };
    const schritt = jetzt => { if (zu) return; if (!kz.isConnected || l.gl.isContextLost()) return schluss(false); if (t0 == null) t0 = jetzt; if (bild(jetzt - t0)) schluss(true); else raf = root.requestAnimationFrame(schritt); };
    if (!api.probe) raf = root.requestAnimationFrame(schritt); else api.letzter = Object.assign(lauf, { schluss }); return lauf;
  }
  const kann = id => !!(bereit(id) && leinwand());
  const api = { flug, kann, laden, tonAn, ton: true, probe: false };
  root.KATZENSPRUNG = api;
})(window);

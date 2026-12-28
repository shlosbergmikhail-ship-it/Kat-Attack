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
  // Umdrehen (Mike 28.12.: „noch nicht vollkommen natürlich“): sitzend von vorn → halb gedreht mit gehobener Pfote (Bild „troestet“) → geduckt im Profil.
  // Punkte in den Sitzbildern, je Kätzchen einzeln gemessen
  const NS = ['ohr', 'ohr2', 'stirn', 'nase', 'kinn', 'auge', 'nacken', 'ruecken', 'kruppe', 'schenkel', 'hinterpfote', 'hinterpfote2', 'vorderpfote', 'vorderpfote2', 'brust', 'schwanzansatz'], NI = NS.map(n => N[n]);
  const SITZ = {
    rot: [[105, 28], [357, 28], [230, 78], [230, 250], [230, 318], [177, 203], [150, 330], [135, 420], [95, 490], [95, 560], [145, 612], [335, 625], [195, 625], [275, 645], [230, 400], [75, 550]],
    grau: [[85, 28], [395, 28], [235, 62], [240, 262], [240, 345], [175, 207], [135, 335], [105, 440], [75, 500], [80, 570], [120, 620], [360, 640], [200, 640], [290, 660], [235, 440], [60, 550]],
    sw: [[142, 28], [365, 28], [250, 95], [253, 235], [253, 285], [210, 197], [195, 310], [172, 420], [130, 500], [130, 570], [170, 665], [340, 665], [220, 685], [290, 685], [253, 420], [150, 640]],
    creme: [[88, 38], [362, 27], [230, 102], [237, 277], [235, 333], [177, 230], [180, 340], [150, 430], [110, 510], [115, 570], [140, 640], [340, 650], [195, 685], [280, 690], [235, 440], [95, 590]],
    weiss: [[68, 30], [308, 27], [195, 92], [192, 240], [192, 305], [138, 195], [110, 310], [92, 420], [72, 530], [80, 600], [105, 645], [285, 655], [135, 680], [210, 690], [180, 440], [80, 640]],
    plauder: [[32, 7], [408, 7], [218, 82], [218, 242], [218, 325], [170, 202], [185, 320], [152, 420], [118, 510], [115, 580], [140, 630], [310, 630], [195, 640], [258, 650], [218, 420], [95, 560]]
  };
  const HALB = {
    rot: [[212, 58], [370, 65], [285, 94], [313, 232], [295, 270], [267, 198], [200, 245], [150, 320], [115, 385], [150, 430], [205, 455], [310, 455], [285, 470], [400, 350], [285, 320], [100, 420]],
    grau: [[183, 70], [358, 72], [262, 96], [292, 227], [285, 272], [243, 192], [192, 250], [150, 320], [115, 385], [150, 430], [205, 455], [310, 455], [285, 470], [400, 328], [270, 320], [100, 420]],
    sw: [[206, 60], [350, 65], [285, 105], [310, 225], [300, 262], [265, 190], [200, 240], [150, 320], [115, 385], [150, 430], [205, 455], [310, 455], [285, 470], [398, 302], [285, 330], [100, 420]],
    creme: [[212, 58], [370, 62], [282, 93], [313, 232], [295, 270], [265, 193], [200, 250], [150, 320], [115, 385], [150, 430], [205, 455], [310, 455], [285, 470], [400, 350], [285, 320], [100, 420]],
    weiss: [[177, 70], [335, 72], [255, 95], [268, 222], [265, 262], [223, 190], [195, 255], [150, 320], [115, 385], [150, 430], [205, 455], [310, 455], [285, 470], [405, 350], [270, 330], [100, 420]],
    plauder: [[93, 20], [350, 25], [222, 75], [250, 200], [245, 245], [208, 168], [185, 245], [150, 330], [128, 385], [150, 430], [185, 455], [275, 445], [250, 462], [372, 338], [240, 320], [110, 430]]
  };
  // Umdrehen auf der Stelle (Lehrkraft 28.12.: „Die Katze dreht sich am Fenster und ist 2d“): von vorn → halb → seitlich („tatzt“) → von hinten
  const f1 = 480 / 293.65, f2 = 640 / 312;
  const SEITE = {}; [['rot', [139, 58, 193, 66, 170, 92, 201, 157, 188, 177, 177, 133, 117, 150, 100, 215]], ['grau', [138, 63, 192, 70, 170, 94, 202, 152, 188, 176, 178, 133, 112, 154, 95, 204]], ['sw', [138, 60, 192, 68, 172, 93, 200, 155, 188, 171, 180, 135, 120, 138, 100, 218]],
    ['creme', [136, 59, 192, 67, 170, 95, 200, 156, 185, 174, 175, 132, 117, 142, 100, 212]], ['weiss', [140, 60, 197, 67, 177, 86, 204, 151, 190, 168, 178, 133, 117, 136, 105, 212]], ['plauder', [139, 46, 195, 65, 175, 100, 204, 157, 192, 175, 177, 134, 115, 130, 100, 212]]]
    .forEach(([k, a]) => { a = a.concat([88, 272, 122, 270, 135, 302, 200, 295, 185, 298, 266, 174, 165, 200, 82, 288]); SEITE[k] = NS.map((n, i) => [a[i * 2] * f1, a[i * 2 + 1] * f1]); });
  const HINTEN = {}; [['rot', 0], ['grau', 0], ['sw', 0], ['creme', 0], ['weiss', -10], ['plauder', 11]].forEach(([k, d]) => { const a = [84, 22, 197, 22, 142, 45, 194, 88, 176, 118, 188, 72, 108, 118, 95, 165, 82, 215, 88, 240, 90, 254, 195, 254, 185, 240, 178, 165, 170, 150, 142, 238], o = k === 'plauder' ? [-17, -17, 20, -17] : [0, 0, 0, 0];
    HINTEN[k] = NS.map((n, i) => [(a[i * 2] + d + (i < 2 ? o[i * 2] : 0)) * f2, (a[i * 2 + 1] + (i < 2 ? o[i * 2 + 1] : 0)) * f2]); });
  const hintenWelt = p => [p[0], p[1] + 85.4];
  const SK = 640 / 1.8 / 444, sitzWelt = p => [320 + (p[0] - 222) * SK, 634 + (p[1] - 714) * SK], halbWelt = p => [320 + (p[0] - 228) * 1.12, 619 + (p[1] - 505) * 1.12];
  const klemm = x => Math.max(0, Math.min(1, x)), weich = x => { x = klemm(x); return x * x * (3 - 2 * x); }, misch = (a, b, t) => a + (b - a) * t;

  // Weiches Verformen („moving least squares“, starr): jeder Gitterpunkt folgt den nahen Gelenken
  const Z = 26, M = (Z + 1) * (Z + 1);
  function gitter(q, W = 640, H = 640, frei = false) {
    const n = q.length, w = new Float32Array(M * n), sum = new Float32Array(M);
    for (let m = 0; m < M; m++) { const x = m % (Z + 1) / Z * W, y = Math.floor(m / (Z + 1)) / Z * H; for (let i = 0; i < n; i++) { const d = (q[i][0] - x) ** 2 + (q[i][1] - y) ** 2 + 60, g = 1 / Math.pow(d, 1.35); w[m * n + i] = g; sum[m] += g; } }
    return { q, w, sum, W, H, frei };
  }
  function verforme(g, z, aus) {
    const { q, w, sum, W, H, frei } = g, n = q.length;
    for (let m = 0; m < M; m++) {
      const x = m % (Z + 1) / Z * W, y = Math.floor(m / (Z + 1)) / Z * H; let qx = 0, qy = 0, zx = 0, zy = 0;
      for (let i = 0; i < n; i++) { const k = w[m * n + i]; qx += k * q[i][0]; qy += k * q[i][1]; zx += k * z[i][0]; zy += k * z[i][1]; }
      qx /= sum[m]; qy /= sum[m]; zx /= sum[m]; zy /= sum[m]; let a = 0, b = 0, mu = 0;
      for (let i = 0; i < n; i++) { const k = w[m * n + i], px = q[i][0] - qx, py = q[i][1] - qy, rx = z[i][0] - zx, ry = z[i][1] - zy; mu += k * (px * px + py * py); a += k * (px * rx + py * ry); b += k * (px * ry - py * rx); }
      const l = (frei ? mu : Math.hypot(a, b)) || 1; a /= l; b /= l; const vx = x - qx, vy = y - qy;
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
      textur(url, img, um) { if (this.tex[url]) return this.tex[url]; const k = document.createElement('canvas'); k.width = k.height = 512; const kx = k.getContext('2d'); if (um) { kx.translate(512, 0); kx.scale(-1, 1); } kx.drawImage(img, 0, 0, 512, 512);
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return (this.tex[url] = t); },
      groesse(w, h) { const d = Math.min(3, root.devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } gl.viewport(0, 0, W, H); this.w = w; this.h = h; },
      leer() { gl.clear(gl.COLOR_BUFFER_BIT); },
      male(t, g, ziel, deckung, x, y, gr, winkel, links) { if (deckung < .004) return; if (g) verforme(g, ziel, this.bild); if (links) for (let i = 0; i < M; i++) this.bild[i * 2] = 640 - this.bild[i * 2];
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

  // Springt es nach links, ist die andere Seite vorn: Punkte tauschen, damit das Fellmuster beim Sitzen nicht umklappt
  const andersherum = q => { const m = q[3][0], t = q.slice(), sp = p => [2 * m - p[0], p[1]]; [t[0], t[1]] = [q[1], q[0]]; [t[10], t[11]] = [q[11], q[10]]; [t[12], t[13]] = [q[13], q[12]]; [5, 6, 7, 8, 9].forEach(i => { t[i] = sp(q[i]); }); return t.map(p => [444 - p[0], p[1]]); };
  const bilder = {}, wenden = {};
  const bild1 = (url, g) => { let b = bilder[url]; if (!b) { b = bilder[url] = { url, img: new Image(), g: g() }; b.img.src = url; } return b; };
  const laden = id => ['duck', 'flug', 'land'].map(h => bild1(`bilder/kz-${id}-${h}.webp?v=2`, () => gitter(punkte(id, h))));
  function drehbilder(id) { // sitzend, halb gedreht, dazu das geduckte Bild mit denselben wenigen Punkten
    const s0 = bild1(`bilder/kaetzchen-${id}.png?v=2`, () => gitter(SITZ[id], 444, 714, true)), h0 = bild1(`bilder/kz-${id}-troestet.webp?v=2`, () => gitter(HALB[id], 480, 510, true));
    if (!wenden[id]) { const d = punkte(id, 'duck'); const li = andersherum(SITZ[id]); wenden[id] = { sitzR: SITZ[id].map(sitzWelt), sitzL: li.map(sitzWelt), sitzGL: gitter(li, 444, 714, true), halb: HALB[id].map(halbWelt), duckG: gitter(NI.map(i => d[i]), 640, 640, true) }; } return Object.assign({ s0, h0 }, wenden[id]);
  }
  const alle = id => { const d = drehbilder(id); return laden(id).concat(d.s0, d.h0); };
  const bereit = id => !!SITZ[id] && alle(id).every(b => b.img.complete && b.img.naturalWidth);

  // Hut, Brille, Schal und Mitbringsel fliegen mit: Kopien, die an Kopf, Hals und Pfote hängen
  const HALT = { kopf: ['ohr', 'ohr2', 'stirn', 'nase', 'kinn', 'auge'], augen: ['ohr', 'ohr2', 'stirn', 'nase', 'kinn', 'auge'], hals: ['ohr', 'ohr2', 'stirn', 'nase', 'kinn', 'auge'], pfote: ['vorderpfote2'] };
  function kleider(kz, A, raum, D0, li) {
    const box = document.createElement('div'), rr = raum.getBoundingClientRect(), L0 = rr.left + raum.clientLeft, T0 = rr.top + raum.clientTop, e = 640 / 1.8 / A.w; box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    const teile = [...kz.querySelectorAll('.kz-trage')].map(o => { const r = o.getBoundingClientRect(), slot = Object.keys(HALT).find(k => o.classList.contains(k)); if (!slot || !r.width) return null;
      const k = document.createElement('span'); k.innerHTML = o.innerHTML; k.style.cssText = `position:absolute;left:0;top:0;line-height:1;font-size:${getComputedStyle(o).fontSize};transform-origin:0 0;will-change:transform`; box.appendChild(k);
      return { k, slot, i: (slot === 'pfote' && li ? ['vorderpfote'] : HALT[slot]).map(n => NS.indexOf(n)), x: 320 + (r.left + r.width / 2 - L0 - A.x) * e, y: 634 + (r.top + r.height / 2 - T0 - A.y) * e, w0: A.w }; }).filter(Boolean); if (li) teile.forEach(t => { t.x = 640 - t.x; });
    return { box, teile, leer: !teile.length, setze(z, prof, x, y, gr, winkel, links) { teile.forEach(t => {
      const n = t.i.length; let ax = 0, ay = 0, bx = 0, by = 0, c = 0, d = 0, mu = 0; t.i.forEach(i => { ax += D0.sitz[i][0] / n; ay += D0.sitz[i][1] / n; bx += z[i][0] / n; by += z[i][1] / n; });
      t.i.forEach(i => { const px = D0.sitz[i][0] - ax, py = D0.sitz[i][1] - ay, qx = z[i][0] - bx, qy = z[i][1] - by; mu += px * px + py * py; c += px * qx + py * qy; d += px * qy - py * qx; }); if (mu) { c /= mu; d /= mu; } else { c = 1; d = 0; }
      let dx = t.x - ax, dy = t.y - ay, X = bx + c * dx - d * dy, Y = by + d * dx + c * dy; if (t.slot === 'hals') { const o = z[NS.indexOf('kinn')], e = D0.sitz[NS.indexOf('kinn')]; X = o[0] + (t.x - e[0]) * c - 52 * prof; Y = o[1] + (t.y - e[1]) * c * (1 - .7 * prof); } if (t.slot === 'pfote') { const o = z[t.i[0]]; X = misch(X, o[0], .7 * prof); Y = misch(Y, o[1] + 8, .5 * prof); } if (t.slot === 'augen') { const o = z[NS.indexOf('auge')]; X = misch(X, o[0] + 8, prof); Y = misch(Y, o[1] + 2, prof); }
      if (links) X = 640 - X; const w = links ? -winkel : winkel, g = gr / 640, kx = X - 320, ky = Y - 470, SX = x + (kx * Math.cos(w) - ky * Math.sin(w)) * g, SY = y - 164 * g + (kx * Math.sin(w) + ky * Math.cos(w)) * g;
      const gro = Math.hypot(c, d) * gr / 1.8 / t.w0, dreh = w + (links ? -1 : 1) * Math.atan2(d, c), schmal = t.slot === 'augen' ? 1 - .5 * prof : 1 - .12 * prof;
      t.k.style.transform = `translate(${SX.toFixed(1)}px, ${SY.toFixed(1)}px) rotate(${dreh.toFixed(3)}rad) scale(${((links ? -1 : 1) * gro * schmal).toFixed(3)}, ${gro.toFixed(3)}) translate(-50%, -50%)`; }); } };
  }

  // Ein Satz von A nach B. A, B: { x, y (Pfoten), w }. auf: { links, raus, rein, hoch, ebeneA, ebeneB, hart, kurz }
  function flug(kz, id, A, B, auf) {
    const startOrt = A;
    if (auf.raus) A = { x: A.x, y: A.y - A.w * .4, w: A.w }; // aus der Kiste: über der Pappe beginnen
    const l = bereit(id) && leinwand(), raum = kz.offsetParent; if (!l || !raum) return null;
    const R = raum.clientWidth, dx = B.x - A.x, dyG = B.y - A.y, F = 1.8, yB = auf.rein ? B.y - B.w * .55 : B.y, dy = yB - A.y, weit = Math.hypot(dx, dyG) / R;
    const D0 = drehbilder(id), TS = l.textur(D0.s0.url + (auf.links ? '#um' : ''), D0.s0.img, auf.links), GS = auf.links ? D0.sitzGL : D0.s0.g, TH = l.textur(D0.h0.url, D0.h0.img), kl = (D0.sitz = auf.links ? D0.sitzL : D0.sitzR, kleider(kz, startOrt, raum, D0, auf.links));
    const vor = auf.raus ? 230 : auf.kurz ? 315 : 460, luft = 470 + 330 * Math.min(1, weit), nach = auf.rein ? 1200 : 415, hoch = auf.hoch;
    const b = -2 * (hoch + Math.sqrt(hoch * Math.max(0, hoch + dy))), a = dy - b, [D, S, E] = laden(id), T = [D, S, E].map(x => l.textur(x.url, x.img)), n = G.length;
    let raf = 0, t0 = null, zu = false, gelandet = false, loese; const fertig = new Promise(f => { loese = f; });
    const zurueck = kz.style.opacity, schluss = gut => { if (zu) return; zu = true; cancelAnimationFrame(raf); l.leer(); l.c.remove(); kl.box.remove(); kz.style.opacity = zurueck; loese(gut); };
    l.c.style.zIndex = auf.ebeneA; raum.appendChild(l.c); if (!kl.leer) { kl.box.style.zIndex = auf.ebeneA; raum.appendChild(kl.box); } l.groesse(raum.clientWidth, raum.clientHeight); l.leer(); if (l.gl.isContextLost()) { schluss(false); return null; }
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
      const ortX = A.x + dx * u, y = A.y + b * u + a * u * u, steig = Math.atan2(b + 2 * a * u, Math.max(Math.abs(dx), R * .2)) * 57.3, eigen = -4 * wF + 26 * wE, rahmen = inLuft ? weich(u / .14) * (1 - weich((u - .8) / .2)) : 0;
      const winkel = Math.max(-52, Math.min(38, steig * .85 - eigen)) * rahmen / 57.3, gr = misch(A.w, B.w, weich(u)) * F * (auf.raus ? misch(.7, 1, weich(u / .22)) : 1) * (auf.rein ? misch(1, .74, weich((u - .78) / .22)) : 1);
      const randKiste = auf.raus && u<.24 ? startOrt : auf.rein && u>.86 ? B : null;
      l.c.style.clipPath = randKiste ? 'inset(0 0 '+Math.max(0,raum.clientHeight-randKiste.y+randKiste.w*(714/444)*.2)+'px 0)' : '';
      l.c.style.zIndex = u < .2 ? auf.ebeneA : u > .86 ? auf.ebeneB : 6; l.leer();
      // Das Profil bleibt auch bei schmalen Zimmern innerhalb des Bildes.
      const rand = Math.min(R/2, gr * .49);
      const x = Math.max(rand, Math.min(R-rand, ortX));
      kz.style.opacity = '0';
      // Umdrehen: 0 sitzt von vorn, 1 halb gedreht mit gehobener Pfote, 2 geduckt im Profil. Kopf zuerst, Brust und Pfoten folgen.
      const kiste = auf.rein && nachher >= 0, rausStart = auf.raus && ms < vor, unten = kiste && nachher >= 145, ort = nachher < 0 ? startOrt : B, zeitVor = auf.kurz ? 215 : 270;
      const uhr = auf.raus && nachher < 0 || auf.rein && nachher >= 0 ? 1 : nachher < 0 ? klemm(ms / zeitVor) : 1 - klemm((nachher - 105) / 310), prof = weich(uhr);
      const NW = NI.map(i => ziel[i]);
      if (rausStart || unten || uhr < 1) {
        // Hinter der Pappe: warten, erst nur die Ohren, dann hochschauen
        const w = ort.w, tief = rausStart ? 1.35 * weich(ms / vor) : unten ? 1.25 - .33 * weich((nachher - 480) / 120) - .95 * weich((nachher - 840) / 270) + .03 * weich((nachher - 1110) / 80) : 0;
        const stufe = v => 2 * weich(klemm(uhr * 1.16 - v)), nurSitz = rausStart || unten;
        const W = NS.map((nm, i) => { if (nurSitz) return D0.sitz[i]; const t = stufe(i < 6 ? 0 : /pfote/.test(nm) ? .16 : .08), a0 = t < 1 ? D0.sitz[i] : D0.halb[i], b0 = t < 1 ? D0.halb[i] : NW[i], k = t < 1 ? t : t - 1; return [misch(a0[0], b0[0], k), misch(a0[1], b0[1], k)]; });
        const mitte = 2 * weich(klemm(uhr * 1.16 - .06)), px = nurSitz ? ort.x : misch(ort.x, x, klemm(mitte / 2)), py = ort.y + tief * w, g1 = w * F;
        // Es ist immer genau ein Bild zu sehen. Gewechselt wird, wenn beide dieselbe Haltung haben, darum gibt es keine durchscheinende Doppelkatze
        const h1 = !nurSitz && mitte > .5 ? 1 : 0, d1 = !nurSitz && mitte > 1.5 ? 1 : 0;
        l.male(TS, GS, W, 1 - h1, px, py, g1, 0, auf.links); l.male(TH, D0.h0.g, W, h1 * (1 - d1), px, py, g1, 0, auf.links); l.male(T[0], D0.duckG, W, d1, px, py, g1, 0, auf.links);
        kl.setze(W, klemm(mitte / 2), px, py, g1, 0, auf.links);
      } else {
        const sink = kiste ? B.w * 1.04 * weich(nachher / 145) : auf.raus ? A.w * 1.18 * (1 - weich(u / .24)) : 0;
        const vorn = wF >= wD && wF >= wE ? 1 : wE > wD ? 2 : 0; [D, S, E].forEach((h, i) => l.male(T[i], h.g, ziel, i === vorn ? 1 : 0, x, y + sink, gr, winkel, auf.links));
        kl.setze(NW, 1, x, y + sink, gr, winkel, auf.links);
      }
      kl.box.style.zIndex = l.c.style.zIndex; kl.box.style.clipPath = l.c.style.clipPath;
      if (nachher >= 0 && !gelandet) { gelandet = true; if (nachher < 160) tapp(auf.hart); if (auf.beiLandung) auf.beiLandung(); }
      return nachher >= nach;
    }
    const lauf = { kartonFertig: !!auf.rein, fertig, ab: () => schluss(false), dauer: vor + luft + nach, bild };
    const schritt = jetzt => { if (zu) return; if (!kz.isConnected || l.gl.isContextLost()) return schluss(false); if (t0 == null) t0 = jetzt; if (bild(jetzt - t0)) schluss(true); else raf = root.requestAnimationFrame(schritt); };
    if (!api.probe) raf = root.requestAnimationFrame(schritt); else api.letzter = Object.assign(lauf, { schluss }); return lauf;
  }
  // Auf der Stelle umdrehen: zurueck = false von vorn nach hinten, true andersherum. Vorher muss das Kätzchen von vorn sitzen (die Kleider werden dort abgemessen).
  const wendebilder = id => [bild1(`bilder/kz-${id}-tatzt.webp?v=2`, () => gitter(SEITE[id], 480, 510, true)), bild1(`bilder/kz-${id}-hinten.webp?v=2`, () => gitter(HINTEN[id], 640, 640, true))];
  function drehe(kz, id, zurueck, auf) {
    if (!SITZ[id]) return null; const B = [drehbilder(id).s0, drehbilder(id).h0].concat(wendebilder(id)), raum = kz.offsetParent;
    if (!raum || !B.every(b => b.img.complete && b.img.naturalWidth)) return null; const l = leinwand(); if (!l) return null;
    const D0 = drehbilder(id), T = B.map(b => l.textur(b.url, b.img)), O = { x: kz.offsetLeft, y: kz.offsetTop + kz.offsetHeight, w: kz.offsetWidth }; D0.sitz = D0.sitzR;
    const kl = kleider(kz, O, raum, D0, false), W4 = [D0.sitzR, D0.halb, SEITE[id].map(halbWelt), HINTEN[id].map(hintenWelt)], dauer = auf.dauer || 620;
    let raf = 0, t0 = null, zu = false, loese; const fertig = new Promise(f => { loese = f; }), alt = kz.style.opacity;
    const schluss = gut => { if (zu) return; zu = true; cancelAnimationFrame(raf); l.leer(); l.c.remove(); l.c.style.clipPath = ''; kl.box.remove(); kz.style.opacity = alt; loese(gut); };
    l.c.style.zIndex = kl.box.style.zIndex = auf.ebene; l.c.style.clipPath = auf.karton ? `inset(0 0 ${Math.max(0, raum.clientHeight - O.y + O.w * (714 / 444) * .2)}px 0)` : '';
    raum.appendChild(l.c); if (!kl.leer) raum.appendChild(kl.box); l.groesse(raum.clientWidth, raum.clientHeight); if (l.gl.isContextLost()) { schluss(false); return null; }
    function bild(ms) {
      const u = klemm(ms / dauer), v = zurueck ? 1 - u : u, teil = d => { const x = klemm(v * 1.14 - d); return 3 * misch(x, weich(x), .55); }; // der Kopf zuerst, Brust und Pfoten folgen
      const W = NS.map((nm, i) => { const t = teil(i < 6 ? 0 : /pfote|schenkel|kruppe|schwanz/.test(nm) ? .14 : .07), k = Math.min(2, Math.floor(t)), r = k === 2 && /pfote|schwanz|schenkel/.test(nm) ? Math.min(1, (t - k) * 2.6) : t - k; /* Pfoten sind schon eingezogen, wenn der Rücken zu sehen ist */ return [misch(W4[k][i][0], W4[k + 1][i][0], r), misch(W4[k][i][1], W4[k + 1][i][1], r) - Math.sin(Math.PI * u) * (/pfote|schenkel|kruppe|schwanz/.test(nm) ? 4 : 10)]; });
      const mitte = teil(.05), da = Math.min(3, Math.round(mitte)); l.leer(); kz.style.opacity = '0';
      l.male(T[da], B[da].g, W, 1, O.x, O.y, O.w * 1.8, 0, false);
      const h3 = klemm(teil(0) - 2), st = NS.indexOf('stirn'), WK = W.map((q, i) => { if (!h3 || !['nase', 'kinn', 'auge'].includes(NS[i])) return q; return [misch(q[0], W[st][0] + D0.sitz[i][0] - D0.sitz[st][0], h3), misch(q[1], W[st][1] + D0.sitz[i][1] - D0.sitz[st][1], h3)]; }); // von hinten sitzt der Hut gerade
      kl.setze(WK, mitte < 2 ? mitte / 2 : 3 - mitte, O.x, O.y, O.w * 1.8, 0, false); kl.teile.forEach(t => { t.k.style.opacity = da === 3 && t.slot !== 'kopf' ? 0 : 1; });
      return ms >= dauer;
    }
    const schritt = jetzt => { if (zu) return; if (!kz.isConnected || l.gl.isContextLost()) return schluss(false); if (t0 == null) t0 = jetzt; if (bild(jetzt - t0)) schluss(true); else raf = root.requestAnimationFrame(schritt); };
    bild(0); if (!api.probe) raf = root.requestAnimationFrame(schritt); else api.letzter = { fertig, bild, schluss, dauer }; return { fertig, ab: () => schluss(false) };
  }
  const kann = id => !!(bereit(id) && leinwand());
  const api = { flug, drehe, kann, laden: id => { if (SITZ[id]) { alle(id); wendebilder(id); } }, tonAn, ton: true, probe: false };
  root.KATZENSPRUNG = api;
})(window);

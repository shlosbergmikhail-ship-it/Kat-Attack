// Johannes 26.12.: Bilder in der richtigen Reihenfolge laden (js/bilder.js) – erst das Sichtbare, der Rest im Hintergrund
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom'), root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fail = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const w = new JSDOM('<div id="k"></div>', { runScripts: 'outside-only' }).window, geholt = [];
  w.Image = function () { const b = this; Object.defineProperty(b, 'src', { set(u) { geholt.push(u); setTimeout(() => (u === 'fehlt.webp' ? b.onerror() : b.onload()), 20); } }); };
  w.eval(fs.readFileSync(path.join(root, 'js/bilder.js'), 'utf8')); const k = w.document.getElementById('k');
  const html = '<img src="nah.webp" data-n="0"><img src="weit.webp" data-n="3"><svg><image href="mittel.webp" data-n="1"/></svg><img src="fehlt.webp" data-n="2">';
  w.BILDER.setze(k, html, e => +e.dataset.n || +e.getAttribute('data-n'), () => ['kulisse.webp']);
  t(k.querySelectorAll('[data-spaeter]').length === 3 && k.querySelector('[src="nah.webp"]'), 'Nur das Sichtbare lädt sofort, der Rest wartet');
  await sleep(300); t(geholt.join() === 'nah.webp,kulisse.webp,mittel.webp,fehlt.webp,weit.webp', 'Reihenfolge: sichtbar, Kulissen, dann nach Entfernung: ' + geholt.join());
  t(!k.querySelector('[data-spaeter]') && k.querySelector('image').getAttribute('href') === 'mittel.webp' && k.querySelector('[src="fehlt.webp"]'), 'Am Ende hat jedes Bild seine Adresse, auch wenn eines fehlt');
  geholt.length = 0; w.BILDER.setze(k, html, () => 5); t(k.querySelectorAll('[data-spaeter]').length === 1, 'Neuzeichnen: schon geladene Bilder sind sofort da');
  t(w.BILDER.adressen('<img src="a.webp"><i style="background-image:url(b.webp)"></i><i style="background:url(data:x)"></i>', () => 0).join() === 'a.webp,b.webp', 'Vorausladen: Bilder und Bildbögen aus dem HTML, keine eingebetteten');
  { const js = f => fs.readFileSync(path.join(root, 'js', f), 'utf8'), ix = fs.readFileSync(path.join(root, 'index.html'), 'utf8'); // Johannes 31.12.: im Zimmer lädt schon die Weltkarte, dann das nächste Kapitel
    t(['katzendorf.js', 'turmkarte.js', 'cafekarte.js', 'weltkarte.js'].every(f => /vorab(\(\) \{(?! \})| = \(\) =>)/.test(js(f))) && ix.indexOf('js/vorladen.js') > ix.indexOf('js/weltkarte.js'), 'Jede Karte kann sich vorausladen'); }
  const css = fs.readFileSync(path.join(root, 'spiele.css'), 'utf8'); t(/--z: min\(calc\(\(100vw - 14px\) \/ 5\.7\), calc\(\(100vh - 330px\) \/ 4\.85\), 109px\)/.test(css), 'Bauernrutsche: hochkant nie breiter als die Spalte (640px)');
  console.log(`\n${ok} OK, ${fail} FEHL`); process.exit(fail ? 1 : 0);
})();

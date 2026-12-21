// Stern der fünf Orden (Lehrkraft 19.12.2026, Umsetzungspaket 1): Freischaltung, alte Spielstände, Orden der neuen
// Sternorte und das feierliche Öffnen des Turniertors nach dem fünften Sternorden.
// Aufruf: node tests/stern.js
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const laden = async (zusatz, errors) => {
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + zusatz,
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  return w;
};

(async () => {
  const errors = [];
  let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };

  // ---------- 1. Alter Spielstand (vor dem 19.12.): Pflichtweg und Turnierlager geschafft, dazu entfernte Stationen ----------
  const w = await laden('', errors), CA = w.CatAttack, doc = w.document, P = CA.progress(), K = CA.KAPITEL;
  const ci = id => K.findIndex(c => c.id === id);
  const pflicht = id => K[ci(id)].stationen.forEach(s => { if (!s.bonus) P.stars[s.id] = 2; });
  P.kaetzchen = { variante: 'grau', name: '' }; P.seen = { 'prolog-start': 1 };
  ['k1', 'k2', 'k3', 'k4', 'k5', 'k5c', 'k5b', 'k6'].forEach(pflicht);
  // nach der alten Ordnung (bis 18.12.): Turnierlager mit Remis-Regeln, Sterne in Abzug, Matt in 2 und Turmmatt
  ['k1-brett1', 'k1-buchstaben', 'k2-zuglesen', 'k4-rochade', 'k4-ep', 'k9-regeln', 'k9-remis', 'k10-regeln', 'k10-schaefer', 'kl-boss', 'k8-abzug', 'k8-matt2', 'k10-turmmatt'].forEach(id => { P.stars[id] = 2; });
  t(!CA.kapitelGeschafft(K[ci('kl')]) && CA.kapitelOffen(ci('kl')), 'Alter Spielstand: Das Turnierlager bleibt offen; seit Paket 4 ist seine Prüfung das Probe-Diplom, die alte Prüfung zählt nicht mehr');
  t(!CA.kapitelOffen(ci('k10')), 'Alter Spielstand: Das Turnier bleibt zu, bis alle fünf Sternorte geschafft sind');
  t(['k7', 'k5t', 'k5d', 'k8', 'k9'].every(id => CA.kapitelOffen(ci(id))) && CA.naechsteStation().ch.id === 'k9', 'Alter Spielstand: alle Sternorte offen; der Nebelwald ist schon angefangen (Remis-Regeln), Weiterlernen führt dorthin');
  t(!CA.kapitelGeschafft(K[ci('k8')]) && CA.intern.sterneKapitel(K[ci('k8')]) === 0, 'Sterne in Abzug und Matt in 2 zählen nicht mehr für die Sternwarte');
  CA.showZimmer(); await sleep(50); doc.querySelectorAll('.overlay').forEach(o => o.remove());
  t(/6 von 11 Orden/.test(doc.querySelector('#z-regal').textContent), 'Alter Spielstand: Regal „6 von 11 Orden“');
  CA.showRegal(); await sleep(50);
  t(doc.querySelectorAll('.orden').length === 12, 'Regal hat zwölf Plätze (elf Orden und der Pokal)');
  doc.querySelectorAll('.orden')[6].click(); await sleep(50);
  t(/Katzentreppe/.test(doc.querySelector('.overlay').textContent) && /Noch leer/.test(doc.querySelector('.overlay').textContent), 'Leerer Orden der Katzentreppe: „Noch leer …“');
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  // Geschichte
  const S = w.STORY, texte = JSON.stringify(S);
  t(/Stern der fünf Orden/.test(S.k6.ende.map(p => p.text).join(' ')) && /Turniertor/.test(S.k6.ende.map(p => p.text).join(' ')) && !/alle Orden für das Turnier/.test(texte), 'Fischmarkt-Ende: Der Stern öffnet sich, das Turniertor braucht alle elf Orden');
  t(!/Als Nächstes|Im Nebelwald lernst|Dort hinten beginnt/.test(JSON.stringify([S.k7, S.k8, S.k9])), 'Sternorte verweisen auf keinen bestimmten nächsten Ort (freie Reihenfolge)');
  t(!/Abzug/.test(texte), 'Geschichte erwähnt keinen Abzug mehr');
  t(S.k5t.ende && S.k5d.ende && S.tor.offen.length >= 2, 'Katzentreppe und Damenschloss haben eine Orden-Szene, das Turniertor eine Szene zum Öffnen');
  w.close();

  // ---------- 2. Testmodus: fünfter Sternorden → Turniertor öffnet sich feierlich ----------
  const w2 = await laden('?test=turnier2027', errors), C2 = w2.CatAttack, d2 = w2.document, P2 = C2.progress(), K2 = C2.KAPITEL;
  const knopf = re => [...d2.querySelectorAll('.overlay button')].find(b => re.test(b.textContent.trim()));
  const i2 = id => K2.findIndex(c => c.id === id);
  P2.kaetzchen = { variante: 'rot', name: 'Kralle' }; P2.seen = { 'prolog-start': 1 };
  K2.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P2.seen[ch.id + '-' + x] = 1; }));
  ['k1', 'k2', 'k3', 'k4', 'k5', 'k5c', 'k5b', 'k6', 'k7', 'k5t', 'k8', 'k9'].forEach(id => K2[i2(id)].stationen.forEach(s => { if (!s.bonus) P2.stars[s.id] = 2; }));
  K2[i2('k5d')].stationen.forEach(s => { if (!s.bonus && !s.boss) P2.stars[s.id] = 2; });
  t(!C2.turniertorOffen() && C2.sternGeschafft() === 4, 'Vier Sternorte geschafft, das Tor ist noch zu');
  C2.openStation(i2('k5d'), K2[i2('k5d')].stationen.findIndex(s => s.boss)); await sleep(300);
  d2.querySelectorAll('.overlay').forEach(o => o.remove());
  d2.querySelector('[data-a="testok"]').click(); await sleep(150);
  t(!!knopf(/^Weiter$/), 'Nach der fünften Sternprüfung gibt es „Weiter“ (zum Turnierlager)');
  knopf(/^Weiter$/).click(); await sleep(150);
  t(!!d2.querySelector('.overlay.scene') && /Königin Samtpfote|ohne Patt/.test(d2.querySelector('.overlay.scene').textContent), 'Damenschloss-Prüfung bestanden: Orden-Szene mit Königin Samtpfote');
  d2.querySelector('.overlay [data-a=skip]').click(); await sleep(150);
  const ov = d2.querySelector('.overlay');
  t(ov && /Orden vom Damenschloss/.test(ov.textContent) && /Du bist jetzt Kronenhüter!/.test(ov.textContent) && /vermeide das Patt/.test(ov.textContent), 'Ordensvergabe: „Orden vom Damenschloss“, „Du bist jetzt Kronenhüter!“');
  knopf(/^Weiter$/).click(); await sleep(150);
  // Lehrkraft 21.12.: danach schenkt die Königin ein Erinnerungsstück für den Schrank
  t(/Ein Geschenk von Königin Samtpfote/.test(d2.querySelector('.overlay').textContent) && /Perlenkette/.test(d2.querySelector('.overlay').textContent), 'Danach: Geschenk der Königin (Perlenkette) für den Schrank');
  knopf(/^In den Schrank$/).click(); await sleep(150);
  const tor = d2.querySelector('.overlay.scene');
  t(tor && /Alle elf Orden/.test(tor.textContent) && /Turniertor öffnet sich/.test(tor.textContent), 'Fünfter Sternorden: Das Turniertor öffnet sich feierlich (Szene)');
  d2.querySelector('.overlay [data-a=skip]').click(); await sleep(150);
  t(C2.turniertorOffen() && !!d2.querySelector('#z-regal') && /11 von 11 Orden/.test(d2.querySelector('#z-regal').textContent), 'Danach im Zimmer: 11 von 11 Orden');
  t(P2.seen['turniertor-offen'] === 1, 'Die Tor-Szene kommt nur einmal');
  // Orden-Text mit Artikel
  t(/Orden von der Zirkuswiese/.test(w2.document.defaultView.eval("(() => { const o = window.ORDEN.find(x => x.kap === 'k7'); return (/e$/.test(o.ort) ? 'Orden von der ' : 'Orden vom ') + o.ort; })()")), '„Orden von der Zirkuswiese“ (nicht „vom Zirkuswiese“)');
  w2.close();

  // ---------- 3. Geschichte: Ankunft, Baron nach dem ersten Sternorden ----------
  const w3 = await laden('?test=turnier2027', errors), C3 = w3.CatAttack, d3 = w3.document, P3 = C3.progress(), K3 = C3.KAPITEL;
  const knopf3 = re => [...d3.querySelectorAll('.overlay button')].find(b => re.test(b.textContent.trim()));
  P3.kaetzchen = { variante: 'grau', name: '' }; P3.seen = { 'prolog-start': 1 };
  ['k1', 'k2', 'k3', 'k4', 'k5', 'k5c', 'k5b', 'k6'].forEach(id => K3.find(c => c.id === id).stationen.forEach(s => { if (!s.bonus) P3.stars[s.id] = 2; }));
  { const f = C3.findStation('k5-damen-1'); C3.openStation(f.ci, f.i); await sleep(300); }
  t(!!d3.querySelector('.overlay.scene') && /Damenschloss/.test(d3.querySelector('.overlay.scene').textContent), 'Damenschloss: Die Begrüßung kommt auch, wenn das Kind mit einer Pflichtstation anfängt (die erste Station ist Kür)');
  d3.querySelectorAll('.overlay').forEach(o => o.remove());
  K3.find(c => c.id === 'k7').stationen.forEach(s => { if (!s.bonus && !s.boss) P3.stars[s.id] = 2; });
  ['k7-start', 'k7-vorPruefung'].forEach(k => { P3.seen[k] = 1; });
  { const f = C3.findStation('k7-boss'); C3.openStation(f.ci, f.i); await sleep(300); }
  d3.querySelectorAll('.overlay').forEach(o => o.remove());
  d3.querySelector('[data-a="testok"]').click(); await sleep(150);
  knopf3(/^Übersicht$|^Weiter$/).click(); await sleep(150);
  d3.querySelector('.overlay [data-a=skip]').click(); await sleep(150); // Dank-Szene der Zirkuswiese
  knopf3(/^Weiter$/).click(); await sleep(150); // Ordensvergabe
  t(/Zirkushut/.test(d3.querySelector('.overlay').textContent), 'Nach dem Orden: Pirouette schenkt den Zirkushut'); knopf3(/^In den Schrank$/).click(); await sleep(150); // Geschenk (21.12.)
  const baron = d3.querySelector('.overlay.scene');
  t(baron && /Ein Sternorden\? Hm\./.test(baron.textContent) && /Vier Orte fehlen dir noch/.test(baron.textContent), 'Erster Sternorden: Der Baron zweifelt („Ein Sternorden? Hm. Vier Orte fehlen dir noch …“)');
  d3.querySelector('.overlay [data-a=skip]').click(); await sleep(150);
  t(P3.seen['stern-orden1'] === 1, 'Die Baron-Szene kommt nur einmal');
  const S3 = w3.STORY;
  t(S3.stern.orden3.some(p => /drei Sternorden/.test(p.text)) && S3.k5d.vorPruefung && S3.k5t.vorPruefung && S3.kl.start, 'Szenen: Baron nach dem dritten Sternorden, Baron vor den Prüfungen von Katzentreppe und Damenschloss, Ankunft im Turnierlager');
  t(Object.values(S3).flatMap(o => Object.values(o)).flat().every(p => !/\{name\}|Spitzname/.test(p.text || '')), 'Keine Namen in den neuen Szenen (Aufnahmeregel)');
  // Lehrkraft 20.12. (Geschichte rund): eine Szene zu jedem Sternorden, beim dritten verrät Mira, dass der Baron ihr Schüler war
  t([1, 2, 3, 4].every(n => (S3.stern['orden' + n] || []).length >= 2) && S3.stern.orden3.some(p => /Lehrerin/.test(p.text)) && S3.tor.offen.some(p => /mein Schüler/.test(p.text)) && /STORY\.stern\['orden' \+ n\]/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'js/app.js'), 'utf8')), 'Sternorden 1–4 haben je eine Szene; beim dritten verrät sich der Baron (Lehrerin), am Turniertor erzählt Mira: Er war ihr Schüler');
  // Fable 20.12. (K1, K8, K3): Abschluss Mattturm II, Wolke an der Katzentreppe, Baron früh/spät an den Sternorten
  t(S3.k5b && S3.k5b.ende.length === 3 && S3.k5t.ende.find(p => p.bild === 'k5t-dank').sprecher === 'wolke', 'Mattturm II hat eine Abschlussszene; an der Katzentreppe überreicht Wolke den Orden');
  const sceneText = async (kap, teil) => { const pr = C3.intern.showScene(kap, teil); await sleep(150); const o = d3.querySelector('.overlay.scene'); const txt = o ? o.textContent : ''; while (d3.querySelector('.overlay [data-a=skip]')) { d3.querySelector('.overlay [data-a=skip]').click(); await sleep(100); } await pr; return txt; };
  K3.forEach(c => c.stationen.forEach(s => { delete P3.stars[s.id]; }));
  const frueh = await sceneText('k7', 'vorPruefung');
  ['k5t', 'k5d', 'k8'].forEach(id => K3.find(c => c.id === id).stationen.forEach(s => { if (!s.bonus) P3.stars[s.id] = 2; }));
  const spaetT = await sceneText('k7', 'vorPruefung');
  t(/Zirkustrick/.test(frueh) && /Den Trick kenne ich/.test(spaetT) && !/Zirkustrick/.test(spaetT), 'Baron an der Zirkuswiese: früh spottet er, ab drei Sternorden aus anderen Orten spricht er die späte Fassung');
  w3.close();

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();

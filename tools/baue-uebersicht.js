// Baut die Übersichtsseite zum Durchsehen der Kernaufgaben (uebersicht.html) aus kern.json.
const fs = require('fs');
const C = require('../js/chess.js');
// Aufruf im Ordner daten/: node ../tools/baue-uebersicht.js
const K = require(require('path').resolve('kern.json'));

const DE = { k: 'K', q: 'D', r: 'T', b: 'L', n: 'S', p: '' };
const uci = m => C.sqName(m.from) + C.sqName(m.to) + (m.promo || '');
// Zug in deutscher Kurzschreibweise (z. B. Td8+, Sxf7#, exd5, e8=D)
function san(s, m) {
  if (m.castle) return m.castle === 'k' ? 'O-O' : 'O-O-O';
  const t = m.piece.toLowerCase();
  let out = DE[t];
  if (t === 'p') { if (m.cap) out += C.sqName(m.from)[0]; }
  else {
    const others = C.legalMoves(s).filter(x => x !== m && x.piece === m.piece && x.to === m.to && x.from !== m.from);
    if (others.length) {
      const sameFile = others.some(x => (x.from & 7) === (m.from & 7));
      const sameRank = others.some(x => (x.from >> 3) === (m.from >> 3));
      out += !sameFile ? C.sqName(m.from)[0] : !sameRank ? C.sqName(m.from)[1] : C.sqName(m.from);
    }
  }
  if (m.cap) out += 'x';
  out += C.sqName(m.to);
  if (m.promo) out += '=' + DE[m.promo];
  const n = C.makeMove(s, m);
  if (C.inCheck(n)) out += C.legalMoves(n).length ? '+' : '#';
  return out;
}
function notation(fen, moves) {
  let s = C.parseFEN(fen), txt = [], nr = s.full;
  moves.forEach((mv, i) => {
    const m = C.legalMoves(s).find(x => uci(x) === mv);
    if (!m) { txt.push('?'); return; }
    if (s.turn === 'w') txt.push(`${nr}.`); else if (i === 0) txt.push(`${nr}…`);
    txt.push(san(s, m));
    if (s.turn === 'b') nr++;
    s = C.makeMove(s, m);
  });
  return txt.join(' ');
}

const data = K.map(o => ({
  st: o.station.slice(0, 2),
  titel: o.station.slice(5).replace(/ (\d) (\d)$/, ' ($1/$2)'),
  art: o.art, gesamt: o.gesamt, bonus: o.bonus.length, schnell: o.schnelltest.length,
  kern: o.kern.map(k => ({ id: k.schluessel, fen: k.fen, a: k.aufgabe.replace(/^(Weiß|Schwarz) am Zug\.\s*/, '').replace(/\.$/, ''), l: notation(k.fen, k.loesung), b: k.begruendung, sf: k.stockfishLoesung })),
  raus: o.aussortiert.map(a => ({ id: a.schluessel, fen: a.fen, g: a.grund, l: notation(a.fen, a.loesung) }))
}));
const summe = data.reduce((a, o) => a + o.kern.length, 0);
const raus = data.reduce((a, o) => a + o.raus.length, 0);
const bonus = data.reduce((a, o) => a + o.bonus, 0);

const html = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kernaufgaben Schachpfad</title>
<style>
/* VOICE: ruhiges Arbeitsblatt für einen Schachlehrer, sachlich
   IDEA: Aufgabenheft – Diagramme wie in einem Schachbuch, Station für Station
   PICTURE: die Diagramme selbst; oben eine Leiste mit allen 24 Stationen
   COLOUR and TYPE: Papierweiß, Tinte, Brett in Holzbraun; Akzent Katzen-Orange für „tauschen“
   LAYOUT: Kopf mit Zahlen, Stationsleiste, je Station Raster aus Diagramm-Karten */
:root{color-scheme:light dark;--bg:light-dark(#fbfaf7,#171614);--ink:light-dark(#1d1b18,#ece8e1);--mute:light-dark(#6b665e,#a59f95);--line:light-dark(#e4dfd6,#34312c);--card:light-dark(#fff,#211f1c);--hell:#eedcb7;--dunkel:#b58863;--akz:#d9622b;--akzbg:light-dark(#fbe9df,#3a2419)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Source Sans 3",system-ui,sans-serif;overflow-x:clip}
h1{font:600 clamp(26px,4vw,38px)/1.1 "Source Serif 4",Georgia,serif;margin:0 0 8px;text-wrap:balance}
h2{font:600 22px/1.2 "Source Serif 4",Georgia,serif;margin:0}
.band{padding:clamp(20px,3vw,40px) max(4vw,16px)}
.lead{max-width:70ch;color:var(--mute);margin:0}
.zahlen{display:flex;flex-wrap:wrap;gap:24px;margin:18px 0 0}
.zahlen b{display:block;font:600 28px/1 "Source Serif 4",Georgia,serif;color:var(--ink)}
.zahlen span{color:var(--mute);font-size:14px}
nav{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);padding:8px max(4vw,16px);display:flex;gap:6px;overflow-x:auto}
nav a{flex:none;min-width:44px;height:36px;display:grid;place-items:center;border:1px solid var(--line);border-radius:8px;color:var(--ink);text-decoration:none;font-size:14px;background:var(--card)}
nav a.mark{border-color:var(--akz);color:var(--akz)}
.werkzeug{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:16px}
button{font:inherit;font-size:15px;min-height:40px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
button:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid var(--akz);outline-offset:2px}
section{border-top:1px solid var(--line);scroll-margin-top:56px}
.kopf{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px;align-items:baseline;margin-bottom:14px}
.kopf p{margin:0;color:var(--mute);font-size:14px}
.raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.karte{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px}
.karte.tausch{border-color:var(--akz);background:var(--akzbg)}
.karte svg{width:100%;height:auto;display:block;border-radius:4px}
.zeile{display:flex;flex-direction:column;font-size:13px;color:var(--mute)}
.zeile b{color:var(--ink);font-weight:600}
.loes{font:600 15px/1.3 ui-monospace,Menlo,monospace}
.begr{font-size:13px;color:var(--mute)}
.unten{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto}
.unten label{display:flex;gap:6px;align-items:center;font-size:14px;cursor:pointer;min-height:32px}
.unten input{width:18px;height:18px;accent-color:var(--akz)}
.unten a{font-size:13px;color:var(--mute)}
details{margin-top:16px}
summary{cursor:pointer;color:var(--mute);font-size:15px;min-height:32px}
table{border-collapse:collapse;width:100%;font-size:14px;margin-top:8px}
td,th{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}
th{color:var(--mute);font-weight:600}
.scroll{overflow-x:auto}
.hinweis{font-size:13px;color:var(--mute);margin-top:8px}
@media(max-width:600px){.raster{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}}
@media(prefers-reduced-motion:no-preference){.karte{transition:border-color .2s,background .2s}}
</style></head><body>
<header class="band">
<h1>Pflichtweg: ${summe} Kernaufgaben für Stationen 01–24</h1>
<p class="lead">Je Station 15 Aufgaben aus dem Schachpfad, leicht nach schwer geordnet. Alle Lösungen sind maschinell nachgerechnet: Matt-Aufgaben auf erzwungenes Matt, alle anderen mit Stockfish (notierter Zug ist klar der beste). Schnelltests sind nicht dabei; sie bleiben für Überspringen und Abschlusstest. Hake an, was du tauschen willst, und schick mir die Liste.</p>
<div class="zahlen">
<div><b>${summe}</b><span>Kernaufgaben</span></div>
<div><b>${bonus}</b><span>Bonusaufgaben</span></div>
<div><b>${raus}</b><span>aussortiert, mit Grund</span></div>
<div><b id="ntausch">0</b><span>zum Tauschen markiert</span></div>
</div>
<div class="werkzeug"><button id="kopie">Tausch-Liste kopieren</button><button id="leeren">Markierungen löschen</button><span id="meld" class="hinweis" role="status"></span></div>
</header>
<nav id="nav" aria-label="Stationen"></nav>
<main id="main"></main>
<footer class="band hinweis">Erstellt am 29.11.2026 aus Schachpfad_PGN_20261124.zip. Prüfung: import-pfad.js, pruefe-aufgaben.js (Prüfung Runde 2), Stockfish 10 mit Tiefe 16. Der Link „ansehen“ öffnet die Stellung im Analysebrett von Lichess.</footer>
<script>
{
const DATA = ${JSON.stringify(data)};
const GLYPH = {k:'\\u265A',q:'\\u265B',r:'\\u265C',b:'\\u265D',n:'\\u265E',p:'\\u265F'};
function brett(fen){
  const [pos,turn] = fen.split(' '), rows = pos.split('/'), flip = turn === 'b', S = 30;
  let o = '<svg viewBox="0 0 ' + (8*S) + ' ' + (8*S+16) + '" role="img" aria-label="Diagramm, ' + (turn==='w'?'Weiß':'Schwarz') + ' am Zug">';
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const x = (flip ? 7-f : f) * S, y = (flip ? 7-r : r) * S;
    o += '<rect x="'+x+'" y="'+y+'" width="'+S+'" height="'+S+'" fill="'+((r+f)%2?'var(--dunkel)':'var(--hell)')+'"/>';
  }
  rows.forEach((row, r) => { let f = 0; for (const ch of row) { if (/\\d/.test(ch)) { f += +ch; continue; }
    const w = ch === ch.toUpperCase(), x = (flip ? 7-f : f) * S + S/2, y = (flip ? 7-r : r) * S + S*0.8;
    o += '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+(S*0.86)+'" fill="'+(w?'#fff':'#1b1712')+'" stroke="'+(w?'#1b1712':'#1b1712')+'" stroke-width="'+(w?1.1:0.4)+'" paint-order="stroke">'+GLYPH[ch.toLowerCase()]+'</text>'; f++; } });
  o += '<text x="2" y="'+(8*S+13)+'" font-size="11" fill="var(--mute)">'+(turn==='w'?'Weiß am Zug':'Schwarz am Zug (Brett gedreht)')+'</text>';
  return o + '</svg>';
}
let markiert = new Set();
try { markiert = new Set(JSON.parse(localStorage.getItem('kern-tausch') || '[]')); } catch (e) {}
const speichern = () => { try { localStorage.setItem('kern-tausch', JSON.stringify([...markiert])); } catch (e) {} };
const lichess = fen => 'https://lichess.org/analysis/standard/' + fen.replace(/ /g, '_');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
document.getElementById('nav').innerHTML = DATA.map(o => '<a href="#st'+o.st+'" id="nav'+o.st+'">'+o.st+'</a>').join('');
document.getElementById('main').innerHTML = DATA.map(o => '<section class="band" id="st'+o.st+'"><div class="kopf"><h2>'+o.st+' · '+esc(o.titel)+'</h2><p>'+o.gesamt+' Aufgaben: '+o.kern.length+' Kern, '+o.bonus+' Bonus, '+o.schnell+' Schnelltest, '+o.raus.length+' aussortiert</p></div><div class="raster">'+
  o.kern.map((k,i) => '<div class="karte'+(markiert.has(k.id)?' tausch':'')+'" data-id="'+esc(k.id)+'">'+brett(k.fen)+
  '<div class="zeile"><b>'+(i+1)+'. '+esc(k.id)+'</b><span>'+esc(k.a)+'</span></div><div class="loes">'+esc(k.l)+'</div><div class="begr">'+esc(k.b)+(k.sf?'; Lösung von Stockfish':'')+'</div>'+
  '<div class="unten"><label><input type="checkbox" '+(markiert.has(k.id)?'checked':'')+'> tauschen</label><a href="'+lichess(k.fen)+'">ansehen</a></div></div>').join('')+'</div>'+
  (o.raus.length?'<details><summary>'+o.raus.length+' aussortiert, mit Grund</summary><div class="scroll"><table><thead><tr><th>Aufgabe</th><th>Grund</th><th>notierte Lösung</th><th></th></tr></thead><tbody>'+
  o.raus.map(r => '<tr><td>'+esc(r.id)+'</td><td>'+esc(r.g)+'</td><td class="loes">'+esc(r.l)+'</td><td><a href="'+lichess(r.fen)+'">ansehen</a></td></tr>').join('')+'</tbody></table></div></details>':'')+'</section>').join('');
function zaehlen(){ document.getElementById('ntausch').textContent = markiert.size; DATA.forEach(o => document.getElementById('nav'+o.st).classList.toggle('mark', o.kern.some(k => markiert.has(k.id)))); }
document.getElementById('main').addEventListener('change', e => {
  const karte = e.target.closest('.karte'); if (!karte) return;
  const id = karte.dataset.id; e.target.checked ? markiert.add(id) : markiert.delete(id);
  karte.classList.toggle('tausch', e.target.checked); speichern(); zaehlen();
});
document.getElementById('kopie').addEventListener('click', async () => {
  const meld = document.getElementById('meld');
  const liste = DATA.flatMap(o => o.kern.filter(k => markiert.has(k.id)).map(k => o.st + ' · ' + k.id));
  const text = liste.length ? 'Bitte tauschen:\\n' + liste.join('\\n') : 'Keine Aufgaben zum Tauschen markiert.';
  try { await navigator.clipboard.writeText(text); meld.textContent = liste.length + ' Aufgaben kopiert. Einfach in den Chat einfügen.'; }
  catch (e) { meld.textContent = 'Kopieren ging nicht. Markiert: ' + (liste.join(', ') || 'keine'); }
});
document.getElementById('leeren').addEventListener('click', () => {
  markiert.clear(); speichern();
  document.querySelectorAll('.karte').forEach(k => { k.classList.remove('tausch'); k.querySelector('input').checked = false; });
  zaehlen(); document.getElementById('meld').textContent = 'Alle Markierungen gelöscht.';
});
zaehlen();
}
</script>
</body></html>`;
fs.writeFileSync('uebersicht.html', html);
console.log('uebersicht.html', Math.round(html.length / 1024), 'KB');
console.log('Beispiel:', data[0].kern[0].l, '|', data[6].kern[11].l, '|', data[13].kern[8].l);

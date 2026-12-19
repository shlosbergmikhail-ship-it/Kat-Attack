// Erzeugt die Grafikliste aus js/story.js, damit Liste und Programm nie auseinanderlaufen.
// Aufruf: node tools/grafikliste.js > docs/GRAFIKLISTE-GESCHICHTE.md
global.window = {};
require('../js/story.js');
const { STORY, SPRECHER } = window;
const TEIL = { start: 'Kapitelanfang', vorPruefung: 'vor der Prüfung', ende: 'nach der Prüfung' };
const ORT = { k1: 'Das Katzendorf', k2: 'Der Mäusehafen', k3: 'Die Katzenarena', k4: 'Der Königshof', k5: 'Der Mattturm', k6: 'Der Fischmarkt', k7: 'Die Zirkuswiese', k8: 'Die Sternwarte', k9: 'Der Nebelwald', k10: 'Das Große Katzenturnier', k5c: 'Das Schachcafé', k5t: 'Die Katzentreppe', k5d: 'Das Damenschloss', tor: 'Das Turniertor', stern: 'Stern der fünf Orden (Baron)', kl: 'Das Turnierlager' };
const zeilen = [];
let szenen = 0;
zeilen.push('# Grafikliste: Geschichte (Pflichtweg, Stern der fünf Orden, Turnier)', '');
zeilen.push(`Erzeugt aus \`js/story.js\` mit \`node tools/grafikliste.js\` (nicht von Hand ändern). Stand ${new Date().toLocaleDateString('de-DE')}.`, '');
zeilen.push('Für Scenario: kein Text im Bild, gleicher Stil, Szenen im Format 4:3, Kopfbilder quadratisch. Dateiname = Bildname + `.png` im Ordner `bilder/`. Die Sprechblase mit dem Text legt das Programm darüber.', '');
zeilen.push('Roter Faden: das Große Katzenturnier. In jedem Ort hat der Baron einer Katze Ärger gemacht; das Kind hilft, und als Dank gibt es einen Orden (sechs auf dem Pflichtweg, fünf in den Sternorten). Die eigene Katze des Kindes erscheint von hinten oder klein, damit jede gewählte Katze passt.', '');
zeilen.push('## Figuren (Kopfbilder, quadratisch)', '', '| Bild | Figur | Beschreibung |', '|---|---|---|');
for (const s of Object.values(SPRECHER)) zeilen.push(`| ${s.bild} | ${s.name} | ${s.figur || ''} |`);
for (const [k, kap] of Object.entries(STORY)) {
  zeilen.push('', `## ${k.toUpperCase()}: ${ORT[k] || ''}`, '', '| Bild | Teil | Sprecher | Motiv |', '|---|---|---|---|');
  for (const [teil, panels] of Object.entries(kap)) for (const p of panels) { szenen++; zeilen.push(`| ${p.bild} | ${TEIL[teil] || teil} | ${(SPRECHER[p.sprecher] || {}).name || p.sprecher} | ${p.motiv} |`); }
}
zeilen.push('', `**Summe:** ${szenen} Szenenbilder + ${Object.keys(SPRECHER).length} Kopfbilder = ${szenen + Object.keys(SPRECHER).length} Bilder.`);
zeilen.push('', '## Oberfläche (optional, klein)', '', 'Der Turnierpass und die Abzeichen auf der Startseite nutzen bisher Emojis. Wenn Scenario-Credits übrig sind:', '',
  '| Bild | Motiv |', '|---|---|',
  '| ui-stempel | Runder Stempelabdruck mit Katzenpfote, eine Farbe, transparenter Hintergrund (quadratisch) |',
  '| ui-turnierpass | Kleines aufgeklapptes Heft mit Stempelfeldern, ohne Schrift (quadratisch) |');
console.log(zeilen.join('\n'));

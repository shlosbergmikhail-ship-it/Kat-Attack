# Cat-Attack – Scenario-Stiltest

Stand: 21.11.2026 · Arbeitsfassung: https://claude.ai/artifact/TUhYjoJdFbojGjuprpMA3t

**Ergebnis:** Der Stil ist gefunden – **A1b „einfacher, kräftiger Comic“**. Getestet mit Seedream 5.5 in Scenario.

## Stil-Steckbrief

Frecher, moderner Comic für 10- bis 12-Jährige. Die Figuren wirken selbstbewusst und witzig, nicht niedlich. Die Landkarten dürfen etwas malerischer sein als die Figuren.

| Merkmal | So soll es sein |
| --- | --- |
| Linien | kräftige, dunkle Umrisse, sicher gezogen |
| Farben | flach, kräftig, kaum Schattierung; warmes Orange und Blaugrün als Markenzeichen, Cremeweiß als Grund |
| Formen | leicht kantig, klare Silhouetten, auch klein auf dem Handy erkennbar |
| Gesichter | freche, ausdrucksstarke Mimik, normale Augengröße, keine Babyaugen |
| Hintergründe | ruhiger als die Figuren, bei Landkarten leicht gemalt |
| Schrift | nie im Bild, Texte setzt das Programm darüber |

**Farbpalette:** Orange #F08A3C (Katzen, Akzente) · Blaugrün #2A9D8F (Wasser, Gefahr) · Creme #FFF4E0 (Grund) · Senfgelb #E9C46A (Belohnungen) · Tintenblau #26323B (Umrisse).

**Nicht erwünscht:** Babyaugen, Pastell-Kitsch, glitzernde Effekte, 3D-Plastik-Look, Text oder Zahlen im Bild, Anlehnung an bekannte Figuren oder an ChessMatec. Keine orange getigerten Katzen als Hauptfigur (erinnern an bekannte Filmkatzen) – Orange kommt über Accessoires (Schal).

## Ergebnis des Tests

| Motiv | A1 (erster Versuch) | A1b (gewählt) |
| --- | --- | --- |
| Katze | viel Fellstruktur, dünne Umrisse, orange getigert | flach, kräftige Umrisse, grau-weiß mit orangem Schal, viel Haltung |
| Maus | detailliert, fast wie eine Ratte, Fisch wie ein Foto | rund, frech, Comic-Fisch; Tuch rutschte noch zum Hals (Prompt angepasst) |
| Landkarte | zu voll, Wegenetz, erdige Farben | ruhig, ein klarer Weg mit runden Plätzen, Blaugrün und Grün |
| Oma Minka | – | Stil passt, wirkt aber zu jung (nächster Versuch: elderly, grey muzzle, walking stick) |

## Bilder aus dem Test

Ausschnitte aus Screenshots der Scenario-Oberfläche (Vorschaugröße, Gratis-Plan). Oben A1 und die gewählte Katze A1b, unten Maus A1b, Landkarte A1b und Oma Minka.

![Übersicht Stiltest](bilder/stiltest/uebersicht.png)

| A1 (erster Versuch) | A1b (gewählt) |
| --- | --- |
| ![Katze A1](bilder/stiltest/a1-katze-1.png) | ![Katze A1b](bilder/stiltest/a1b-katze.png) |
| ![Maus A1](bilder/stiltest/a1-maus.png) | ![Maus A1b](bilder/stiltest/a1b-maus.png) |
| ![Landkarte A1](bilder/stiltest/a1-landkarte.png) | ![Landkarte A1b](bilder/stiltest/a1b-landkarte.png) |
| | ![Oma Minka A1b](bilder/stiltest/a1b-oma-minka.png) |

## Stil-Schlüssel (an jeden Prompt anhängen)

```text
Simple bold comic style for a kids' game aimed at 10 to 12 year olds: thick dark navy outlines, flat color fills, no gradients, very little texture, clear simple shapes, expressive face with normal-sized eyes, not babyish. No text, no letters, no logo.
```

## Prompts A1b

### Katze (1:1, 1024 × 1024)

```text
A confident, cheeky young cat character with grey and white fur, wearing a small orange scarf, standing upright in a relaxed three-quarter pose, arms crossed, smirking, full body, centered on a plain warm cream background. Simple bold comic style for a kids' game aimed at 10 to 12 year olds: thick dark navy outlines, flat color fills, no gradients, very little fur texture, clear simple shapes, expressive face with normal-sized eyes, not babyish. No text, no letters, no logo.
```

### Maus (1:1, 1024 × 1024)

```text
A sly little grey mouse from a cheeky mouse gang, round body, big round ears, wearing a small teal bandana tied as an eye mask over its eyes, grinning mischievously and running away with a simple cartoon fish under its arm, full body, dynamic pose, centered on a plain warm cream background. Simple bold comic style for a kids' game aimed at 10 to 12 year olds: thick dark navy outlines, flat color fills, no gradients, very little fur texture, clear simple shapes, funny rather than scary. No text, no letters, no logo.
```

### Landkarte (breit, z. B. 1312 × 736)

```text
Top-down game level map of a cozy cat village for a kids' game. One single winding sandy path from bottom left to top right, with twelve evenly spaced round empty clearings on it for level stations. Around the path: a few small houses with fish-shaped weather vanes, a stream with one wooden bridge, some round trees, flower patches, a fish market stall at the end of the path. Simple bold comic style: thick dark navy outlines, flat color fills, no gradients, very little texture, large calm grassy areas, limited palette of warm orange, teal, cream and soft green. Clean and uncluttered so game icons can be placed on top. Wide landscape, no characters, no text, no numbers, no labels.
```

### Oma Minka (1:1, erster Versuch)

```text
A wise old grandmother cat with grey fur and small round glasses, wearing a knitted orange shawl, standing upright and pointing one paw up as if explaining something, warm knowing smile, full body, centered on a plain warm cream background. Simple bold comic style for a kids' game aimed at 10 to 12 year olds: thick dark navy outlines, flat color fills, no gradients, very little texture, clear simple shapes, expressive face with normal-sized eyes, not babyish. No text, no letters, no logo.
```

## Scenario: Bedienung, Preise, Werkzeuge

- **Bilder erzeugen:** Create → Images. Links Modell, Prompt, Settings (Dimensions), dann Generate. Die Knöpfe unter dem Prompt (umschreiben/übersetzen) nicht benutzen. 1024 × 1024 kostet 4 Credits, 2048 × 2048 kostet 7.
- **Gratis-Plan:** 50 Credits pro Tag, Bilder mit Wasserzeichen und niedriger Auflösung – nur zum Testen.
- **Eigenes Stil-Modell trainieren:** erst ab **Pro** (45 $/Monat, 30 $ bei Jahresabo, 5.000 Credits/Monat). Credits verfallen am Monatsende → Pro nur für die Produktionsmonate abschließen.
- **Bildungsrabatt:** 40 % auf Pro. Antrag am 21.11.2026 über den Support-Chat gestellt (Issue #7894), Antwort steht aus.
- **Direkte Anbindung an Claude (MCP):** In claude.ai unter Customize → Connectors → Add custom connector die Adresse `https://mcp.scenario.com/mcp` eintragen und im Browser bestätigen. Danach kann Claude Bilder direkt erzeugen.
- **Nützliche Apps** (Workflows → Apps): Character Sheet Generator, Pose Transfer & Character Variation – für gleiche Katzenhaltung und Zubehör.

## Nächste Schritte

- [ ] Antwort auf den Bildungsrabatt abwarten (Issue #7894)
- [ ] Stilphase (Dezember): Pro abschließen, MCP-Connector einrichten
- [ ] Trainingsset mit 15–30 Bildern im Stil A1b erzeugen (Motive mischen, keine Schachfiguren), Stil-Modell trainieren
- [ ] Danach die Grafikliste aus dem Konzept abarbeiten

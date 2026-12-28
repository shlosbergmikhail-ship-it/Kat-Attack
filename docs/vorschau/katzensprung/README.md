# Sprünge im Katzenzimmer

[Film](Kat-Attack-Vier-Katzen.mp4) und [interaktive Vorschau](Kat-Attack-Vier-Katzen.html) herunterladen. Die HTML-Datei läuft separat. Der Film ist mit demselben Bewegungsmodell gerendert. Das Zimmer ist in beiden eine feste Kulisse aus der Handyaufnahme. Größen, Überdeckungen und Positionen können im Spiel leicht abweichen.

## Für Johannes und Claude

Der Branch enthält die Änderungen für das Hauptprojekt bereits in index.html, js/app.js und js/zimmer-sprung.js. Den Patch hier nur für das separate Prüfprojekt verwenden. Keine ganze app.js aus dem Hauptprojekt übernehmen.

Stand der Prüfseite 813ed74816fb5dc1a1914fa6d041601387b13747. In einem sauberen Arbeitszweig im Stamm des Prüfprojekts den heruntergeladenen Patch zunächst prüfen. Falls sich der Stand geändert hat und der Check fehlschlägt, die vier Änderungen manuell abgleichen.

```sh
git apply --check /pfad/Pruefseite.patch
git apply /pfad/Pruefseite.patch
node --check js/app.js
node tests/zimmer-sprung.test.cjs
```

Die Sprünge nutzen die vorhandenen vier Flugprofile und Fellfarben. Rumpf und Beine werden als Vektorgrafik bewegt. Die Ruheposen, die zufälligen Ziele und Spielzeugaktionen bleiben Sache von app.js. Kein Audio-Download. ZimmerSprung.ton = false schaltet den Landeklang aus. Bei reduzierter Bewegung erfolgt der Platzwechsel sofort ohne Klang.

Vor Übernahme bitte auf iPhone und iPad prüfen. Besonders auf die Wechsel zwischen Ruhepose und Profil, die Vorderkante des Kartons, Tischkante, Spielzeug, Drehung des Geräts und den Wechsel zur Landkarte während des Sprungs achten. Die Node-Tests prüfen die Geometrie und den Lebenszyklus mit einem vereinfachten DOM. Keine Freigabe auf einem echten Gerät.

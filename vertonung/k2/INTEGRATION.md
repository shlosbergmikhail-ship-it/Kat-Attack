# Einbau ins Spiel (Kapitel 1 und 2)

1. `python tools/sprechbuch.py` erzeugt aus allen Sprechbüchern `js/sprechbuch.js`. Der Test `tests/sprechbuch.js` meldet, wenn beides nicht mehr zusammenpasst.
2. `js/stimme.js` findet zu jeder Sprechblase die ID über den Text und die Rolle. Freigegebene Aufnahmen kommen in `AUFNAHME`: `'k2-schlagen-demo-1': { datei: 'ton/k2-schlagen-demo-1.mp3', ms: 3120, marken: { … } }`. `ms` ist die gemessene Länge.
3. Fehlt eine Aufnahme, läuft das Spiel mit lesbarem Text weiter. Die Dauer wird dann aus der Textlänge geschätzt.
4. Zusammengesetzte Sätze mit Zahlen (zum Beispiel „Noch 2.“) haben keine ID und bleiben stumm.

## Takt der Vorführung „Der Turm schlägt“

Marken sind Wörter, bei denen auf dem Brett etwas geschieht. Ohne Aufnahme werden sie geschätzt, mit Aufnahme in `marken` in Millisekunden eingetragen.

| ID | Text | Auf dem Brett |
|---|---|---|
| k2-schlagen-demo-1 | Pass auf! Ich zeige dir, wie du eine Figur schlägst. | Die drei Figuren landen auf dem Brett. |
| k2-schlagen-demo-2 | Beobachte meinen Turm! | Bei „meinen“ leuchtet das Feld des Turms. |
| k2-schlagen-demo-3 | Ich ziehe auf sein Feld und … | Bei „auf“ zeigt ein Pfeil zum Läufer. Direkt danach zieht der Turm d2 nach d6. |
| k2-schlagen-demo-4 | Zack! Der Läufer ist weg! | Der Läufer fliegt ins Hafenbecken. |
| k2-schlagen-demo-5 | Jetzt ist Schwarz dran. | Direkt danach springt der Springer g8 nach f6. |
| k2-schlagen-demo-6 | Oh! Den kann ich auch schlagen! | Bei „kann“ zeigt ein Pfeil zum Springer. Danach schlägt der Turm d6 nach f6. |
| k2-schlagen-demo-7 | Und jetzt bist du dran! | Der Springer platscht ins Wasser, die eigene Aufgabe baut sich auf. |

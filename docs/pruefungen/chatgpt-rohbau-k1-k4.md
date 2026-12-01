# Prüfung des Rohbaus (Kapitel 1–4) durch ChatGPT – Umsetzung

Stand 29.11.2026. Bericht und Testprotokolle von ChatGPT; jeder Befund von Claude im Browser bzw. Code nachgeprüft.

## Behoben
1. Nach verlorener Partie (Bauernkloppen, Kapitel 3) „Noch mal“ → keine Figur mehr wählbar. Partie-Baustein setzt die Auswahl bei jedem Neustart neu.
2.–5. „Neu“ während verzögerter Aktionen (Computerzug, Rundenwechsel, Abschluss der Grundstellung) wirkte auf das neue Spiel. Lösung: Zähler (`ctx.bump`), bei jedem Neustart verfallen alte verzögerte Aktionen; Sammelrunde lässt sich nach dem letzten Fisch nicht mehr neu starten.
6. `Array.at()` ersetzt (ältere Safari). CSS-Ersatz für Safari ohne `aspect-ratio` / Container-Einheiten.
7. **Entscheidung:** Zeitrennen, Blitz-Runden und Labyrinthe sind **Bonus-Stationen** und sperren nichts. Freischaltung hängt nur an der letzten Pflichtstation davor.
8. Mehrere Finger: Brett merkt sich den bedienenden Finger, weitere werden ignoriert.
9. Springer-Ziele beim Wechsel gesperrt.
10. Auftrag heißt jetzt „Gib dem schwarzen König ein sicheres Schach!“ (auch in der Prüfung).
11. Rochade: zwei Fragen ergänzt (König bzw. Turm hat schon gezogen), Bedingung in der Einleitung.
12. Falscher Text korrigiert: Nebeneinander stehende Bauern schützen sich nicht; ein Bauer schützt schräg nach vorn.
13. Umwandlung: „darf sich verwandeln, meistens Dame, hier immer Dame“.
14. Regel für Schwarz in „Vorsicht! Turm und Läufer“ mit Beispiel erklärt.
15. Gefahren-Tipp (Kapitel 3) meldet auch schwarze Bauern kurz vor der Umwandlung; Formulierung „lohnend geschlagen“.
16. Zeitrennen zählt das letzte Brett sofort, nicht erst nach der Verzögerung.
17. Alle Generatoren mit Ersatz, falls sie keine Aufgabe finden.
18. Prüfdialog: Kontroll-Intervall wird beim Schließen beendet.
25. Kapitel 3: Zufallsanteil Dame gegen 5/8 Bauern 65/70 %, Türme 65 % (noch mit Kindern prüfen).

## Bewusst nicht geändert
- 19 (Markierungs-Zeitgeber), 20 (Sterne ignorieren Fehlversuche – in Lernstationen gewollt), 24 (Speicherfehler-Hinweis, kommt mit Server).
- 21–23 (en passant bei Wiederholung, illegale FEN, automatisches Remis): betreffen erst vollständige Partien bzw. Importe.

## Offen
- Echter Test auf Schul-Tablets mit Fingerbedienung (ChatGPTs Browser war gesperrt).
- Stärke und Sterne-Grenzen mit Testkindern einstellen.

# Kandidat für „Miras Stellung“ (nicht eingebaut) – Prüfung mit den Regeln des Spiels

Befehl: `node pruefe-kandidat.js <Prüfkopie 5dd7957> "4rrk1/ppp2p1p/8/8/7Q/8/qPP2PPP/6K1 w - - 0 1" 10`
Verfahren: eigene Suche mit js/chess.js des Spiels, keine fremde Schach-Engine. Geprüft ist genau das, was unten steht – nicht mehr.

# Kandidat: `4rrk1/ppp2p1p/8/8/7Q/8/qPP2PPP/6K1 w - - 0 1`

1. Stellung: am Zug Weiß; Weiß im Schach: nein; Schwarz im Schach (wäre unzulässig): nein; Figuren: 16; Material Weiß 14, Schwarz 24 (Schwarz +10).
2. Mattdrohung: Wäre Schwarz am Zug, gäbe es 3 Mattzüge in 1 (Da2-a1, Da2-b1, Te8-e1). Von 23 weißen Zügen ohne Schach lassen 14 ein Matt in 1 zu; 9 wehren es ab (f2-f3, f2-f4, g2-g3, g2-g4, h2-h3, Dh4-e4, Dh4-c4, Dh4-b4, Dh4-e7).
3. Ewiges Schach: BEWIESEN. Der Plan umfasst 3 Stellungen; aus jeder gibt Weiß ein Schach, und jede schwarze Antwort führt wieder in den Plan:
   - Weiß Dh4, Schwarz Kg8: Dh4-g5+ → Schwarz kann nur: Kg8-h8
   - Weiß Dg5, Schwarz Kh8: Dg5-f6+ → Schwarz kann nur: Kh8-g8
   - Weiß Df6, Schwarz Kg8: Df6-g5+ → Schwarz kann nur: Kg8-h8
4. Mehr als Remis? Erzwungenes Matt für Weiß nur mit Schachgeboten in höchstens 10 Zügen: nein.
5. Erste Schachgebote (4):
   - Dh4-g4+: hält NICHT. Nach Kg8-h8 kann Weiß höchstens noch 2 Schachgebot(e) erzwingen.
   - Dh4xh7+: hält NICHT. Nach Kg8xh7 kann Weiß höchstens noch 0 Schachgebot(e) erzwingen.
   - Dh4-g5+: hält das ewige Schach (Antworten: Kg8-h8)
   - Dh4-g3+: hält NICHT. Nach Kg8-h8 kann Weiß höchstens noch 2 Schachgebot(e) erzwingen.

exit=0

## Ergänzung: Verhalten der vorhandenen Station „Rette dich mit Dauerschach“ mit diesem Kandidaten

Befehl: `node pruefe-kandidat-station.js <Prüfkopie 5dd7957> "<FEN>" "h4g5 g8h8 g5f6 h8g8"`

Vorratskriterium des Spiels, Taktik.dauerschach(Stellung, 8): erfüllt
Matt in 1 für Weiß: nein · Matt in 2 für Weiß: nein
- Ausgangsstellung: die Station nimmt an: h4g5 · alle Schachgebote: h4g4, h4h7, h4g5, h4g3
- nach h4g5 g8h8: die Station nimmt an: g5f6 · alle Schachgebote: g5e5, g5g7, g5g8, g5f6
- nach h4g5 g8h8 g5f6 h8g8: die Station nimmt an: f6g5 · alle Schachgebote: f6g6, f6f7, f6g7, f6h8, f6g5

exit=0

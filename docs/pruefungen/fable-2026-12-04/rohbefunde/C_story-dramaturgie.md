# C – Geschichte, Figuren, Dramaturgie und ihre technische Einbindung (Rohbefund)

Prüfer: Agent C (Narrative Design, Lernpsychologie, Softwareentwicklung) · Stand 04.12.2026
Geprüft: `D:\TempSchach2\Kat-Attack-pruefkopie`, Commit `5dd7957` (abgetrennter HEAD, `git status` vor und nach der Prüfung leer) gegen `anhang/01_Masterkonzept_8-0.md` (kurz **MK**, Zeilenangaben dieser Datei).
Kennzeichnung: **[B]** Beobachtung (belegt), **[S]** Schlussfolgerung, **[F]** offene Frage. Zeilenangaben ohne Datei meinen `js/story.js`. Wörter = durch Leerraum getrennte Stücke mit Buchstabe oder Ziffer. Lesezeiten rechnen mit der Annahme 2 Wörter je Sekunde (übernommen aus `docs/pruefungen/fable-2026-12-03.md:102`), sie sind nicht an Kindern gemessen.

## 1. Kurzfazit

1. Die Geschichte ist technisch sauber eingebunden: 30 Szenen (10 Kapitel × Ankunft, vor der Prüfung, Abschluss), 81 Sprechblasen, 1260 Wörter, überspringbar, mit Merkern, nie mitten in einer Aufgabenserie.
2. Sie erzählt aber eine andere Geschichte als das Masterkonzept 8.0: zehnmal „der Baron ärgert eine Ortskatze, das Kind hilft, es gibt einen Stempel“. Für „Krümel“, „Orden“, „Zimmer/Avatar/Kätzchen“ gibt es in `js/` keinen einzigen Treffer.
3. Der schärfste Widerspruch sitzt flach und ist in unter einer Stunde behebbar: Die Bonusstation `k5-oper` gibt Morphys Opernpartie als „großes Finale … Ich gegen den Baron“ aus, das Mira gewinnt (C-01). Betroffen sind nur Textfelder einer Station.
4. Der Baron ist heute das Gegenteil der Narrative Bible: Saboteur in 9 von 10 Ankunftsszenen, Verlierer in allen 10 Abschlussszenen, in K5 versöhnt und in K6 wieder Wucherer (C-06, C-07). Fünf seiner Sätze verspotten die erwartete Leistung des Kindes direkt vor einer Prüfung (C-08).
5. Der Verdacht aus MK §11 stimmt: „Geschichte ansehen“ prüft die letzte Station statt der Prüfung (`js/app.js:294`). Wirksam ist das heute nur in K10; dieselbe Annahme steckt in der Kapitel-Freischaltung (`app.js:262`, C-04).
6. K10 ist erzählerisch verdreht: Die ganze Partie kommt ohne Szene, der Baron kündigt sie erst danach an, dann entscheiden sechs Aufgaben als „Finale“ das Turnier, und für Niederlage oder Remis gibt es kein Ende (C-05).
7. Die Wortregel hält im Gesamtmittel (15,6 Wörter je Blase), aber nicht in den Ankunftsszenen (Mittel 20,1; jede zweite über 18). Vor dem ersten Zug jedes Kapitels stehen 73–100 Wörter, dazu zeigt der Bildplatzhalter 1048 Wörter Regieanweisung (C-13, C-14).
8. Einen Entwurf der alten Finalpartie gibt es im Repository nicht (C-21). Die neue Leitidee ist gut, überspannt aber 99 Pflichtstationen; sie trägt nur als Zielpunkt in K9 mit einem einzigen Kontextsatz, nicht als Faden durch zehn Kapitel.
9. Empfehlung: zuerst sechs kleine Pakete ohne Grafik und ohne Entscheidung (Abschnitt 6), das Drehbuch zur alten Partie erst nach deren schachlicher Freigabe.
10. Erhaltenswert sind das Szenensystem, die Ortskatzen, die Merkbilder (Fernrohr, Fauchkrach, „unbezahlbar“) und der Ausreden-Humor des Barons.

## 2. Ist-Aufnahme

### 2.1 Bestand und Auslöser

- [B] `js/story.js` (183 Zeilen): `window.SPRECHER` mit 11 Figuren (:9–19), `window.STORY` mit `k1` … `k10`, je drei Teile `start`, `vorPruefung`, `ende` (:21–183). `README.md:10–11` und `:17` nennen noch „Szenen für Kapitel 1–5“ und Kapitel 6–10 als offen; das ist veraltet (C-23).
- [B] Auslöser (`js/app.js:440–441`, `:420`): `start` beim ersten Öffnen der ersten Station eines Kapitels, `vorPruefung` beim ersten Öffnen der Prüfungsstation (`boss`), `ende` beim ersten Bestehen der Prüfung, und zwar vor der Ergebnis-Karte. Weitere Auslöser gibt es nicht; es gibt keinen Prolog. Training und Wiederholungen lösen nichts aus.
- [B] Bildnamen folgen einem festen Muster: `kN-start-1…3`, `kN-baron-1…2`, `kN-ende-1`, `kN-dank`, `kN-ende-2` (K5 zusätzlich `k5-ende-3`), dazu 11 Kopfbilder `kopf-*`: 81 + 11 = 92 Namen. In `bilder/` liegt nur `LIESMICH.md`: 0 von 92 Dateien vorhanden. Die erzeugte Grafikliste (`node tools/grafikliste.js`) ist bis auf das Datum identisch mit `docs/GRAFIKLISTE-GESCHICHTE.md`.

| K | Ort | `start`: ausgelöst durch · Sprecher (Blasen/Wörter) | `vorPruefung` und `ende`: ausgelöst durch | `vorPruefung` (Blasen/Wörter) | `ende`: Sprecher (Blasen/Wörter) |
|---|---|---|---|---|---|
| 1 | Katzendorf | `k1-turm1` · Mira, Mira, Brezel (3/74) | `k1-boss` | Baron, Baron (2/37) | Baron, Brezel, Mira (3/40) |
| 2 | Mäusehafen | `k2-schlagen` · Mira, Mira, Flosse (3/58) | `k2-boss` | Baron, Baron (2/22) | Baron, Flosse, Mira (3/35) |
| 3 | Katzenarena | `k3-bauern3` · Mira, Mira, Tatze (3/65) | `k3-baron` | Baron, Baron (2/21) | Baron, Tatze, Mira (3/42) |
| 4 | Königshof | `k4-ziel` · Samtpfote, Mira, Samtpfote (3/72) | `k4-boss` | Baron, Baron (2/18) | Baron, Samtpfote, Mira (3/35) |
| 5 | Mattturm | `k5-flucht` · Mira, Mira, Wolke (3/60) | `k5-boss` | Baron, Baron (2/25) | Baron, Wolke, Mira, Mira (4/52) |
| 6 | Fischmarkt | `k6-preise` · Mira, Makrele, Mira (3/71) | `k6-boss` | Baron, Baron (2/26) | Baron, Makrele, Mira (3/47) |
| 7 | Zirkuswiese | `k7-gabelfeld1` · Mira, Pirouette, Mira (3/57) | `k7-boss` | Baron, Baron (2/22) | Baron, Pirouette, Mira (3/38) |
| 8 | Sternwarte | `k8-spiessfeld` · Mira, Komet, Mira (3/54) | `k8-boss` | Baron, Baron (2/26) | Baron, Komet, Mira (3/33) |
| 9 | Nebelwald | `k9-remis` · Mira, Moos, Mira (3/47) | `k9-boss` | Baron, Baron (2/21) | Baron, Moos, Mira (3/33) |
| 10 | Großes Katzenturnier | `k10-regeln` · Mira, Brezel, Mira (3/45) | `k10-boss` (7. von 8 Stationen) | Baron, Baron (2/29) | Baron, Mira, Mira (3/55) |

Die vollständige Liste aller 30 Szenen mit Zeilen und Bildnamen steht in `werkzeug/agent-c/story-zaehlung.txt`, Abschnitt 3.

### 2.2 Zählungen (Skript `story-zaehlung.js`)

| K | Stationen (Pflicht/Bonus) | Blasen | Wörter | Mittel je Blase | längste Blase | Blasen über 18 Wörter | Wörter vor dem ersten Zug (Szene + Stationserklärung) | Pflichtstationen zwischen Ankunft und Prüfung | Wörter am Übergang (Abschluss + nächste Ankunft) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 27 (20/7) | 8 | 151 | 18,9 | 29 | 4 | 87 | 18 | 98 |
| 2 | 19 (16/3) | 8 | 115 | 14,4 | 26 | 1 | 73 | 14 | 100 |
| 3 | 12 (7/5) | 8 | 128 | 16,0 | 35 | 1 | 83 | 5 | 114 |
| 4 | 21 (19/2) | 8 | 125 | 15,6 | 35 | 2 | 87 | 17 | 95 |
| 5 | 26 (13/13) | 9 | 137 | 15,2 | 30 | 1 | 99 | 11 | 123 |
| 6 | 9 (8/1) | 8 | 144 | 18,0 | 27 | 3 | 99 | 6 | 104 |
| 7 | 9 (8/1) | 8 | 117 | 14,6 | 22 | 1 | 100 | 6 | 92 |
| 8 | 9 (8/1) | 8 | 113 | 14,1 | 19 | 1 | 90 | 6 | 80 |
| 9 | 7 (7/0) | 8 | 101 | 12,6 | 17 | 0 | 82 | 5 | 78 |
| 10 | 8 (6/2) | 8 | 129 | 16,1 | 22 | 4 | 89 | 4 | – |
| Summe | 147 (112/35) | 81 | 1260 | 15,6 | 35 | 18 | – | – | – |

| Auswahl | Blasen | Mittel | Median | Maximum | über 18 Wörter | 10–18 Wörter | unter 10 Wörter |
|---|---|---|---|---|---|---|---|
| alle | 81 | 15,6 | 15 | 35 | 18 (22,2 %) | 53 (65,4 %) | 10 (12,3 %) |
| Ankunft (`start`) | 30 | 20,1 | 18,5 | 35 | 15 (50 %) | 14 | 1 |
| vor der Prüfung | 20 | 12,4 | 11 | 24 | 1 (5 %) | 15 | 4 |
| Abschluss (`ende`) | 31 | 13,2 | 14 | 22 | 2 (6,5 %) | 24 | 5 |

- [B] Sprecher: Mira 31 Blasen (38,3 %) und 506 Wörter (40,2 %), Baron 30 Blasen und 354 Wörter (20 Blasen vor der Prüfung, 10 im Abschluss, keine in der Ankunft), neun Ortskatzen zusammen 20 Blasen und 400 Wörter. Jedes Kapitel hat genau 3 Sprecher; je Szene sprechen 1 (10 Szenen), 2 (11) oder 3 (9) Figuren, nie 4.
- [B] Gegen die Erzählregeln (MK Zeilen 178–180): drei Standardpunkte je Kapitel erfüllt (30 = 10 × 3); höchstens drei Sprecher erfüllt; Mittel 10–18 Wörter insgesamt erfüllt, in den Ankunftsszenen nicht; nie mitten in einer Aufgabenserie erfüllt; Überspringen erfüllt; Vorlesen nur von Hand und nur auf Geräten mit Sprachausgabe; bereits gesehene Szenen kommen nicht von selbst wieder (erfüllt).
- [B] Die sechs längsten Blasen sind alle die Auftragsblase am Ende der Ankunft: :58 und :74 (je 35 Wörter), :90 (30), :26 (29), :107 (27), :42 (26).
- [B] Erster Start: Startseite ohne Vorspann, Klick auf Station 1, drei Blasen (74 Wörter), 13 Wörter Stationserklärung, Vorführung; gemessen 9243 ms vom letzten Szenenklick bis zur ersten eigenen Runde. Lesezeit davor rechnerisch 44 s.

### 2.3 Überspringen, Wiederholung, Vorlesen (jsdom, 72 Prüfungen, 0 Fehlschläge)

- [B] „Überspringen“ schließt die ganze Szene, nicht nur eine Blase, und merkt sie als gesehen. Auch wer die Station verlässt, während die Szene offen ist, bekommt sie nicht wieder.
- [B] „Geschichte ansehen“ (ein Knopf je Kapitel, `app.js:273`) spielt `start` immer, auch bei gesperrtem Kapitel, und setzt keinen Merker; `vorPruefung` und `ende` hängen an der letzten Station (2.4).
- [B] Vorlesen: Knopf je Blase, liest genau den Blasentext (de-DE, Tempo 0,95) ohne Sprechernamen, nie automatisch; ohne `speechSynthesis` fehlt der Knopf ersatzlos (`app.js:179`, `:190`).
- [B] Szenenfenster: kein Fokus beim Öffnen, kein `role="dialog"`, Escape wirkungslos. Testmodus: „Alle Szenen ansehen“ spielt 30 Szenen und braucht 30 Klicks auf „Überspringen“.
- [B] Wiedereinstieg: kein Knopf „Weiterlernen“, kein Rückblick; die nächste Pflichtstation hat einen goldenen Rand.

### 2.4 Verdacht aus MK §11: „Story-Replay prüft teilweise letzte Station statt Boss“ – bestätigt

```js
// js/app.js:291-295
app.querySelectorAll('[data-story]').forEach(b => b.addEventListener('click', async () => {
  const ch = KAPITEL[+b.dataset.story];
  await showScene(ch.id, 'start');
  if (starsOf(ch.stationen[ch.stationen.length - 1].id) > 0) { await showScene(ch.id, 'vorPruefung'); await showScene(ch.id, 'ende'); }
}));
// js/app.js:262 – dieselbe Annahme bei der Freischaltung des nächsten Kapitels
const chapterOpen = ci === 0 || ALLE_FREI || starsOf(KAPITEL[ci - 1].stationen[KAPITEL[ci - 1].stationen.length - 1].id) > 0;
```

- [B] In K1–K9 ist die letzte Station die Prüfung. In K10 steht `k10-boss` an 7. Stelle, die letzte Station ist die Bonusstation `k10-diplom`.
- [B] jsdom: `k10-boss` mit 3 Sternen, `k10-diplom` offen → nur die 3 Blasen der Ankunft; erst mit Stern im Probe-Diplom alle 8. Gegenprobe: Prüfung ohne Stern, Diplom mit Stern → alle 8 Blasen einschließlich „Du hast gewonnen“.
- [S] „Teilweise“ heißt praktisch: Der Code prüft immer die letzte Station, falsch wird es dort, wo hinter der Prüfung noch etwas liegt. Turnierpass und Druckseite suchen bereits richtig nach `boss` (`app.js:233`, `:252`).

### 2.5 Erzähltexte außerhalb von `story.js`, Auszeichnungen, drei Fassungen der Geschichte

- [B] Partien zum Nachspielen: `k5-seekadett` „Der gierige Baron“ (Pflicht, 13 Halbzüge, 5 Kommentare, 115 Wörter Text) und `k5-oper` „Das Finale in der Oper“ (Bonus, 33 Halbzüge, 8 Kommentare, 155 Wörter), `js/content-k5.js:72–98`. Die Kommentare erscheinen in der Sprechzeile jeweils vor dem Zug.
- [B] „Baron“ steht in `js/` an 102 Stellen in Programmzeilen, davon 48 in `story.js`. Die übrigen 54 sind Stationstexte und Meldungen: Dort ist er der Rechnergegner (schon im K1-Bonus „Pferdeäpfel“, dann K3 und K6–K10) oder Figur der beiden K5-Partien (10 Stellen). Ohne die Szenen wird er nie vorgestellt.
- [B] Auszeichnungen heute: Sterne, 10 Stempel im Turnierpass, 20 Abzeichen, Fischkonto mit Spielautomaten, „Mattmedaille“ (nur ein Satz, :99), Pokal (nur Text, :179).
- [B] Im Repository liegen drei Fassungen: (1) `docs/KONZEPT-VOLLSTAENDIG.md:229–233` mit Oma Minka und „König Krümel und die Mäusebande: die Gegenspieler“; (2) der Ist-Stand in `story.js` (Mira, Baron als Störenfried, Stempel); (3) das Masterkonzept 8.0 (eigenes Kätzchen, Baron als fähiger Rivale, Krümel als Begleiter, altes Finale, neun Orden).

### 2.6 Figuren im Soll-Ist-Vergleich (MK Zeilen 146–151)

| Figur | Soll | Ist | Abweichung |
|---|---|---|---|
| Spieler-Kätzchen | Hauptfigur, vom Kind gestaltet, löst Schachprobleme selbst | stummes „du“ ohne Avatar, in 17 von 81 Motiven, hilft und sammelt Stempel | Hauptrolle nur als Helfer (C-09) |
| Mira | erfahren, trocken, geduldig, souverän; macht menschliche Fehler; hat die Freude am Wettkampf verloren | freundliche Erklärerin mit 40 % der Wörter; souverän („Lass den Baron reden.“, :35); in beiden K5-Partien fehlerlose Siegerin; warum sie nicht mehr spielt, bleibt offen | Mentorin passt; Fehlbarkeit und Rückzug fehlen, die K5-Partien zeigen das Gegenteil (C-01, C-02) |
| Baron von Schnurr | fähiger, ehrgeiziger, überheblicher Rivale; keine Betrügerei, keine ständige Demütigung, keine frühe Läuterung | Störenfried (9 Vorwürfe), verliert in 10 von 10 Abschlussszenen, Pfote schon in K5, verspottet das Kind | größte Abweichung (C-06, C-07, C-08) |
| Krümel | neugierige, voreilige Maus; Begleiter und Mitlernender | existiert nicht; Mäuse sind Beute und Plage | C-10 |
| Ortskatzen | je eine Eigenart und ein echter Beitrag zum Lernort | die Eigenart steht in der Bildbeschreibung (:11–19); im Text sind alle neun Bittstellerin und Stempelgeberin mit 2–3 Blasen; Wolke („rätselbegeistert“) wird von Rätseln aufgehalten (:90) | Rollen gleichförmig (C-19) |

## 3. Befundtabelle

Spalte „Ist“ enthält Beobachtungen, Spalte „Problem“ Schlussfolgerungen; offene Fragen stehen in Abschnitt 8. Priorität P0 (blockiert) bis P5 (Kosmetik). Aufwand: S bis 1 Stunde, M bis ein halber Tag, L mehr.

| ID | Quelle | Stelle | Ist (Zitat/Beleg) | Problem | Soll | Prio | Aufwand | Abnahmetest |
|---|---|---|---|---|---|---|---|---|
| C-01 | MK §7 (Zeile 174) | `k5-oper` (Bonus) · `js/content-k5.js:84`, `:86`, `:88–95`, `:98`; `docs/KONZEPT.md:74`; `js/notation-stationen.js:4` | Titel „Das Finale in der Oper“. Intro: „Vor zehn Jahren, im großen Finale in der Oper: Ich gegen den Baron. Diese Partie erzählen sich die Katzen heute noch!“ 6 von 8 Kommentaren nennen Mira oder den Baron als Spieler. Schluss: „Mira hat Springer, Turm und Dame geopfert und trotzdem gewonnen … Diese Partie hat wirklich jemand so gespielt: Paul Morphy, 1858 in der Oper von Paris.“ | Ein Finale Mira gegen Baron, das Mira glänzend gewinnt, widerspricht dem Kanon (Mira gab im letzten Finale auf) und wird im letzten Satz selbst als fremde Partie entlarvt. Der Widerspruch sitzt nur in den Textfeldern dieser Station: keine Szene in `story.js`, keine Logik, keine Testzusicherung hängt am Wortlaut. | Von der ersten Zeile an als historische Meisterpartie führen, ohne „Finale“ und ohne Mira/Baron als Spieler. ID, Zugfolge und `letzterSelbst` bleiben. Der Kann-Satz passt schon („Du spielst sogar eine lange Meisterpartie nach.“, `js/kompetenzen.js:85`). Textvorschlag in 6.1. | P1 | S | Im Block `k5-oper` kommen „Finale“, „Baron“ und „Ich gegen“ nicht mehr vor; `node tests/test-notation.js` bleibt grün; das Einführungsfenster zeigt den neuen Text. |
| C-02 | MK §7 (Zeilen 148, 174); Lehrer-Anmerkung `anhang/02_Gedanken_text.txt:271` | `k5-seekadett` (Pflicht) · `content-k5.js:72`, `:74`, `:76–80`, `:83` | Titel „Der gierige Baron“. „Das war meine erste Partie gegen den Baron.“ „Der gierige Baron sieht nur die Dame … und schnappt zu!“ Fünf Kommentare sind vorhanden und erscheinen vor dem jeweiligen Zug. | Als „andere Partie“ erkennbar, aber der Baron ist der Dumme im Titel einer Pflichtstation („kompetenter Rivale“, „keine ständige Demütigung“). Der Wunsch des Lehrers nach Kommentaren ist bereits erfüllt; sie stehen nur unauffällig in der Sprechzeile. | Titel nach dem Motiv, etwa „Die Falle mit der Dame“. Variante A neutral („ein uralter Trick“), Variante B als Lehrstunde aus der Schülerzeit des Barons (passt zu „Lehrerin und Schüler“). Das Wort „Seekadettenmatt“ im Schluss behalten. | P2 | S | `tests/durchspiel.js:162` (sucht „Seekadettenmatt“) bleibt grün; der Titel enthält „gierig“ nicht mehr. |
| C-03 | eigener Fund | beide Nachspiel-Partien · `js/notation-stationen.js:317–318` | Der Schlusstext steht in der Sprechzeile; nach 2228 ms (Seekadett, 28 Wörter) bzw. 2242 ms (Oper, 33 Wörter) legt sich die Ergebnis-Karte darüber und wiederholt ihn nicht. | Rechnerische Lesezeit 14 bzw. 17 s. Merksatz und Morphy-Hinweis gehen verloren; nach C-01 trägt gerade dieser Text die Einordnung. | Schlusstext in die Ergebnis-Karte übernehmen (`ctx.finish(…, { html })`; `extra.html` gibt es schon, `app.js:427`). | P2 | S | Die Ergebnis-Karte enthält den Anfang von `st.schluss`; `.say` behält ihn (Test :162). |
| C-04 | MK §11 (Zeile 269) | „Geschichte ansehen“ · `js/app.js:294`; Freischaltung `app.js:262` | Siehe 2.4: Bedingung ist ein Stern in der letzten Station. K10: Prüfung bestanden, Diplom offen → 3 statt 8 Blasen. | Verdacht bestätigt. Wirkung heute nur in K10; die zweite Stelle sperrt das Folgekapitel, sobald irgendwo eine Bonusstation hinter einer Prüfung liegt. Der geplante Umbau von K10 (MK §8) ändert genau diese Reihenfolge. | An beiden Stellen die Prüfungsstation nehmen (`ch.stationen.find(x => x.boss)`), wie in `app.js:233` und `:252`. | P2 | S | jsdom-Fälle aus 2.4 mit umgekehrter Erwartung: Prüfung bestanden → 8 Blasen; nur Diplom → 3. |
| C-05 | MK §8 (Zeilen 191–198), §11 (Zeile 272) | K10 · `js/content-k10.js:29–36`; :174–179; `js/k10.js:122–133` | Reihenfolge: `k10-partie` (ganze Partie, ohne Szene) → `k10-boss` „Das Finale“ (6 Taktikaufgaben) → `k10-diplom`. `k10-boss` bleibt gesperrt, bis die Partie einen Stern hat (jsdom); Sterne gibt laut Code nur ein Sieg (`k10.js:124–127`). Erst danach sagt der Baron: „Aber jetzt spielst du gegen mich, den Turniersieger.“ (:174) und „Sechs Aufgaben. Wer mehr kann, gewinnt das Turnier.“ (:175). Abschluss: „Du hast gewonnen.“ (:178), „Siegerin oder Sieger“ (:179). Nach Niederlage oder Remis nur das Fenster „Noch eine Partie?“ (`k10.js:128–132`). | Die Ankündigung kommt nach dem Kampf, das Turnier wird durch Aufgaben entschieden, zwei Dinge heißen „Finale“. Für ein Kind, das die Partie nicht gewinnt, endet die Geschichte nie: kein zehnter Stempel, kein Abschluss, kein Übergang zum Diplom. | Formcheck vor die Partie, Partie als Abschluss, Ergebnisszene für Sieg, Remis und Niederlage, Pokal nur bei Sieg (MK §8). `showScene` nimmt beliebige Teilnamen (`app.js:196`); nötig sind nur neue Auslöser. Mit den Befunden des Hauptprüfers zu K10 zusammenführen. | P1 | M (Zwischenschritt nur Text: S) | Ein Durchlauf mit Niederlage erreicht eine Abschlussszene und das Probe-Diplom; „jetzt spielst du gegen mich“ erscheint vor dem ersten Zug der Partie; „Finale“ bezeichnet nur noch die Partie. |
| C-06 | MK §7 (Zeile 148: „keine Betrügerei“) | 9 Ankunftsszenen · :26, :42, :58, :74, :90, :106, :122, :138, :154 | Jede Ortskatze in K1–K9 klagt den Baron an: Fischkorb umgestoßen (:26), Mäuse auf die Boote gelassen (:42), falsche Regeln erzählt (:74), Figuren aufgekauft und „Wucherpreise“ (:106), Fernrohr verstellt (:138). In 5 Motiven steht er als Täter im Bild (:26, :42, :122, :138, :154). | Der Baron ist Saboteur und Regelverdreher statt Rivale, neunmal mit derselben Prämisse. | Lokaler Anlass ohne Täter (MK-Tabelle Zeilen 163–171); der Baron tritt als Rivale auf, der selbst trainiert oder etwas Nützliches zeigt. | P2 | M | Zählung „Der Baron hat/erzählt“ in Ankunftsszenen = 0 (heute 9); kein Motiv mit dem Baron als Täter (heute 5). |
| C-07 | MK §7 (Zeile 148: „keine ständige Demütigung, keine frühe Komplettläuterung“) | 10 Abschlussszenen · :33, :49, :65, :81, :97, :114, :130, :146, :162, :178; dazu :126, :142, :158 | Jede Abschlussszene beginnt mit einer Niederlage des Barons. K3: „Das ... das war das erste Mal, seit Mira aufgehört hat!“ (:65). K5: „Du bist richtig gut.“, Motiv „reicht der neuen Katze die Pfote“ (:97). K6: wieder Gegner (:110–114). K7–K9 bestreitet er das Lernthema: „nur ein Zirkustrick“, „das reicht“, „Remis? Das gibt es bei mir nicht!“. K10: „ich muss noch viel üben“ (:178). | Der Turniersieger verliert zehnmal, zuerst nach drei Kapiteln gegen einen Anfänger; Versöhnung in K5, Rückfall in K6. Für K10 bleibt keine Spannung, und fähig wirkt er nie. | Bogen: K1–K4 überheblich mit Ausreden, K5 erster knapper Respekt, K7/K8 zeigt er selbst etwas, K9 „Das war ein Fehler.“, K10 Pfote. Die Prüfung ist ein Nachweis des Kindes, keine Niederlage des Barons. | P2 | M (ein Durchgang mit C-06) | Vor K9 keine Slapstick-Niederlage im Abschluss; die Pfote kommt erst in K10; K3 behauptet keine erste Niederlage. |
| C-08 | MK §7 (Zeile 181), §2 (Zeile 40) | vor der Prüfung · :30, :94, :110, :111, :127 | „Ich wette, du weißt nicht mal, wie ein Springer springt.“ · „Das schaffst du nie!“ · „ob du überhaupt rechnen kannst“ · „Wer sich verrechnet, kauft bei mir zum doppelten Preis!“ · „Bei jedem Fehler lache ich laut.“ | Spott über die erwartete Leistung des Kindes, unmittelbar vor einer Prüfung, in der der erste Versuch zählt. Das erzeugt Bewertungsdruck genau dort, wo er am meisten schadet. | Der Baron prahlt mit sich selbst, nicht über Fehler des Kindes. | P1 | S (5 Zeilen) | Lesekontrolle der 20 Blasen vor der Prüfung: keine sagt Scheitern voraus oder kündigt Auslachen an. |
| C-09 | MK §7 (Zeile 146), §10 | alle Szenen · `docs/GRAFIKLISTE-GESCHICHTE.md:13`; :24; `app.js:354` | Die Spielerkatze spricht nie, kommt in 17 von 81 Motiven vor und „erscheint von hinten oder klein“. Mira eröffnet 9 und schließt 10 Kapitel; die erste Blase des Spiels ist ihre Biografie (:24). | Hauptfigur ist heute das stumme „du“; Vorgeschichte und Entwicklung gehören Mira und dem Baron. Ohne Avatar lässt sich das Kätzchen nicht zeigen. | „Du“-Anrede behalten (funktioniert ohne Avatar); Miras Selbstvorstellung auf einen Halbsatz kürzen, das Ziel des Kindes nach vorn. Der Avatar ist ein eigenes Paket. | P3 | S (Text) | Die erste Blase nennt das Ziel des Kindes; Miras Wortanteil liegt unter einem Drittel. |
| C-10 | MK §7 (Zeilen 149, 164, 174) | K1/K2 · :40, :42, :50; `js/content-k1.js:33–34`, `:48–49`, `:61–62`, `:111–112`; `js/content-k2.js:40`; `docs/KONZEPT-VOLLSTAENDIG.md:229`, `:233` | Krümel: 0 Treffer in `js/`. Mäuse sind Plage und Beute: „die fressen meinen Fang! Fang sie!“ (:42), „Keine einzige Maus mehr an Bord!“ (:50), Station „Maus in der Falle“. Schon in K1 fängt das Kind in vier Pflichtstationen Mäuse (laut Stationsdaten 21 + 21 + 26 + 13 = 81 bei einem Durchgang). | Wird Krümel in K2 als Freund eingeführt, hat das Kind vorher 81 Mäuse gefangen und räumt danach den Hafen von Mäusen frei. | Entweder Fangspiel-Rahmung schon ab K1 (Mäuse spielen Fangen; niemand „frisst“ oder sitzt „in der Falle“) oder Krümel vorerst weglassen (4.2). | P2 (Entscheidung) | S–M | Kein Text mit Mäusen als Plage; falls Krümel kommt: erster Auftritt vor `k1-turm3`. |
| C-11 | MK §1 (Zeilen 24–26), §5 (Zeile 111) | Stempel, Abzeichen, Medaille · `app.js:252–253`, `:276–278`, `:426`; `js/kompetenzen.js:152–174`; :99 | „Stempel“ oder „Turnierpass“ in 18 von 81 Blasen und 10 Motiven. Startseite: Turnierpass mit 10 Feldern und 20 Abzeichen. Zwei Abzeichen heißen „Mattmeister“ (`kompetenzen.js:159`, `:168`); „Figurenkenner“ und „Gabelmeister“ heißen wie geplante Ehrentitel. „Mattmedaille“ kommt genau einmal vor (:99). „Orden“: 0 Treffer im ganzen Repository. | Vier parallele Auszeichnungen statt „neun Orden und ein Pokal“. „Mit allen 10 Stempeln darfst du … mitspielen“ ist ein Zirkel: Der zehnte Stempel kommt aus dem Turnier selbst (jsdom: 9 Stempel beim Start der Partie). | Stempel → Orden mit Ehrentitel (9), Pokal für K10; Abzeichen und Medaille streichen oder im Ehrentitel aufgehen lassen. Die Übergabe durch die Ortskatze bleibt als Erzählmoment. | P2 (Entscheidung) | Text S–M; Oberfläche eigenes Paket | Begriffszählung: „Stempel“ 0 in Programmzeilen von `js/`; Startseite zeigt 9 Plätze; `tests/durchspiel.js:59`, `:62` und `tests/rauchtest.js:30` angepasst. |
| C-12 | MK §1 (Zeilen 26–27) | Fischkonto · `app.js:47–50`, `:253`, `:406`; `js/content-k6.js:32–33`; `docs/KONZEPT.md:81` | Startseite zeigt „Fischkonto: 286“ (jsdom), Hinweistext: „Jeder Stern bringt einen Fisch. Ausgeben kannst du sie an den Spielautomaten auf dem Fischmarkt.“ Bonusstation `k6-automaten`: „Jedes Spiel kostet ein paar Fische von deinem Fischkonto.“ | Sterne sind damit Zahlungsmittel, es gibt eine Währung und Spielautomaten; alle drei schließt der Konzept-Freeze aus. Die Geschichte braucht das Konto nicht: In `story.js` kommt es nicht vor. | Konto-Zeile und Automaten-Station entfernen; Fische bleiben als Bild für die Figurenwerte (:105–107). | P2 | S–M | Begriffszählung „Fischkonto“ = 0; `k6-automaten` nicht mehr in der Kapitelliste; `tests/durchspiel.js:205–208` angepasst; alte Spielstände laden ohne Fehler. |
| C-13 | MK §7 (Zeile 179), §2 (Zeile 45) | Ankunftsszenen · :26, :42, :58, :74, :90, :107 | Zahlen in 2.2: Ankunft im Mittel 20,1 Wörter, 15 von 30 Blasen über 18, sechs über 25; vor dem ersten Zug 73–100 Wörter; am Kapitelübergang 78–123 Wörter in 6–7 Blasen. | Die Regel gilt im Gesamtmittel, aber nicht vor dem Lernen. Die dritte Blase mischt Anlass, Auftrag und Regel; in K5, K7, K9 und K10 steht dieselbe Regel danach noch einmal in der Stationserklärung. | Jede Blase höchstens 18 Wörter, Ankunft höchstens 2 Blasen und 30 Wörter; Regeln nur in der Station. | P2 | M (mit C-06/C-07) | `story-zaehlung.js`: Maximum ≤ 18, Mittel der Ankunft ≤ 15, Wörter vor dem ersten Zug ≤ 60. |
| C-14 | eigener Fund | alle Szenen · `app.js:207`; `bilder/` | 0 von 92 Bilddateien vorhanden. Der Platzhalter zeigt Bildname und Regieanweisung, z. B. „Bild k1-start-1 – Ankunft im Katzendorf: … Mira (alte Katze, Brille, Schal) begrüßt die neue Katze“. Motivtexte zusammen 1048 Wörter (Blasen: 1260). | Kinder läsen im Test Regieanweisungen samt Vorwegnahmen („im Hintergrund schleicht der Baron davon“, :26); die Textmenge verdoppelt sich fast. | Motivtext nur im Testmodus zeigen (`TEST`, `app.js:25`), sonst eine ruhige Fläche mit dem Sprecher. | P2 (vor jedem Kindertest) | S | Ohne `?test` ist `.scene-ph` leer oder verborgen, mit Testmodus sichtbar. |
| C-15 | MK §7 (Zeile 180), §2 (Zeile 45) | Vorlesen · `app.js:179–190`, `:213` | Siehe 2.3: nur auf Klick je Blase, ohne Sprechernamen, ohne Ersatz auf Geräten ohne Stimme. | Formal erfüllt; leseschwache Kinder müssen in jeder Blase neu tippen, und auf manchen Geräten fehlt die Hilfe stillschweigend. | Einmalige Wahl „immer vorlesen“ (ein Schalter) und ein sichtbarer Hinweis, wenn keine Stimme da ist. | P3 | S | Mit Sprachausgabe-Attrappe: Die nächste Blase beginnt von selbst, wenn der Schalter an ist. |
| C-16 | MK §2 (Tastatur), eigener Fund | Szenenfenster · `app.js:195–217`, `:273` | Siehe 2.3: kein Fokus, kein `role="dialog"`, Escape wirkungslos; „Geschichte ansehen“ auch bei gesperrtem Kapitel (zeigt die Ankunft im Turnier vorab). | Tastatur und Hilfstechnik laufen ins Leere; kleine Vorwegnahme. | Fokus auf „Weiter“, Escape = Überspringen, `role="dialog" aria-modal="true"`; Knopf erst nach gesehener Ankunft. | P4 | S | `activeElement` ist der Weiter-Knopf; Escape schließt; gesperrtes Kapitel ohne Knopf. |
| C-17 | MK §3 (Zeile 61) | Startseite · `app.js:247–344`, `:331–335` | Kein „Weiterlernen“, kein Rückblick; beim Wiederkommen erscheint zuerst Miras Trainingsangebot. Zwischen Ankunft und Prüfung liegen 4–18 Pflichtstationen ohne Szene (K1: 18, K4: 17). | Nach einer Woche Pause fehlt der Anschluss an Ort und Geschichte. | „Weiterlernen“ öffnet die nächste Pflichtstation; dazu eine Zeile „Du bist im … Als Nächstes: …“ aus vorhandenen Daten. | P3 | S–M | Der Knopf öffnet die Station mit dem goldenen Rand; die Zeile nennt Ort und Stationstitel. |
| C-18 | eigener Fund | Kapitelgrenze · `app.js:420–430` | Nach bestandener Prüfung kommt erst die Abschlussszene (3–4 Blasen), dann die Ergebnis-Karte mit den Sternen; „Weiter“ öffnet sofort die Ankunftsszene des nächsten Kapitels (jsdom: 4 + 3 Blasen, nur durch die Karte getrennt). | Rund um sechs Prüfungsaufgaben stehen 8–9 Blasen, danach lange nichts. Die Leistungsrückmeldung wartet hinter der Geschichte. | Erst Ergebnis-Karte, dann Abschlussszene; „Weiter“ nach einer Prüfung führt zur Übersicht, die Ankunft kommt beim nächsten Besuch. | P3 | S | Die Karte ist sichtbar, bevor `.overlay.scene` erscheint; nach „Weiter“ keine `k6-start`-Szene ohne Stationsklick. |
| C-19 | eigener Fund | Muster · :115, :131, :147, :163; :132, :148, :164 | Zehnmal dasselbe Gerüst: Mira nennt den Ort → Ortskatze klagt → Baron prahlt in zwei Blasen → Baron verliert → „Danke dir. Hier ist dein … Stempel.“ → Mira zählt Stempel („Noch drei Stempel.“). K6–K9 enden mit gleichem Satzbau. | Ab K3 vorhersehbar; wer das Muster kennt, überspringt. K6–K10 sind formelhafter als K1–K5. | Je Kapitel eine eigene Pointe; das Zählen der Auszeichnungen der Karte überlassen. | P3 | M (im selben Durchgang) | Keine zwei Dank-Blasen mit gleichem Satzbau; keine Blase „Noch n Stempel“. |
| C-20 | eigener Fund | Kontinuität · :25, :56, :99, :169 | „Vorrunden des Großen Katzenturniers“ schon in K3 (:56), obwohl erst alle Stempel zur Teilnahme berechtigen (:25); „Jetzt kannst du eine ganze Partie gewinnen.“ in K5 (:99), die erste ganze Partie kommt in K10; „Zehn Stempel hast du fast zusammen.“ (:169). | Kleine Widersprüche, die aufmerksame Kinder bemerken. | Mit dem Neutext beheben; „Vorrunde“ streichen. | P4 | S | Lesekontrolle der neuen Fassung gegen eine kurze Kanon-Liste. |
| C-21 | MK §7 (Zeile 187), Auftrag A.4 | alte Finalpartie · ganzes Repository | Kein Entwurf vorhanden: keine PGN, keine FEN, keine Zugfolge, kein Text zu Miras verlorener Partie (Suche über `js/`, `docs/`, `tests/`, `tools/`, `README.md`; auch nicht in den Textdateien von `anhang/`). Einzige Partien: `k5-seekadett` und `k5-oper`. | Der Höhepunkt in K9 und die Kanon-Sätze in K5, K6, K8 und K10 haben noch keine schachliche Grundlage; jedes Drehbuch davor müsste später umgeschrieben werden. | Erst Partie oder Schlussstellung komponieren und prüfen (Anforderungen in Abschnitt 5), dann die Texte. | P0 (für das Drehbuch) | Schach: Hauptprüfer; Einbau M | Der Kandidat besteht die Prüfungen aus Abschnitt 5, darunter `T.dauerschach(stellung, 8)` (`js/taktik.js:259`). |
| C-22 | eigener Fund | Tests · `tests/rauchtest.js:33`, `tests/durchspiel.js:17`, `:324` | Beide Tests setzen vor dem Durchspielen alle 30 Szenen auf „gesehen“; geprüft wird nur, dass Brezel und das Wort „Fauchkrach“ existieren. | Auslöser, Überspringen, Wiederansehen, Vorlesen und die Reihenfolge Szene/Karte sind ungetestet; C-04 blieb deshalb unbemerkt. | Die beiden jsdom-Skripte dieser Prüfung als `tests/test-geschichte.js` übernehmen. | P4 | S–M | Der neue Test läuft in der Testreihe und schlägt bei C-04 an, solange der Fehler besteht. |
| C-23 | eigener Fund | Dokumente und Kommentare · `README.md:10–11`, `:17`; `kompetenzen.js:173`; `notation-stationen.js:272`; `tests/test-notation.js:1` | README: „Geschichte mit Szenen für Kapitel 1–5“. Kommentar „Halbzugnummer (ab 1)“, der Code nimmt den Index ab 0 (jsdom: Kommentare erscheinen bei 0, 5, 8, 9, 10). | Falsche Auskunft für den zweiten Entwickler; wer Kommentare für eine neue Partie schreibt, landet einen Halbzug daneben. | Zusammen mit Paket 1 berichtigen. | P5 | S | README nennt K1–K10; der Kommentar sagt „Index ab 0, Text erscheint vor diesem Halbzug“. |
| C-24 | MK §3 (Zeilen 51–57) | geplanter Prolog und `k1-start` · :24–26; `content-k1.js:15` | Heute bis zum ersten eigenen Zug: 87 Wörter (rechnerisch 44 s) und 9,2 s Vorführung. | Kommt der Prolog davor (Richtwerte MK zusammen 65–95 s), liegt der erste Zug bei rund 2 bis 2½ Minuten, und Mira stellt sich zweimal vor. | Beim Bau des Prologs `k1-start` auf eine Blase kürzen (Brezel, Auftrag). | P3 | S | Stoppuhr: erster Turmzug unter 2 Minuten bei gelesenen Texten. |

## 4. Dramaturgische Kritik

### 4.1 Ist-Zustand aus Sicht eines Kindes von 10 bis 12 Jahren

- [S] **Was trägt:** Das Ziel steht in der zweiten Blase (Turnier, :25). Jede Ortskatze braucht Hilfe, das Kind ist nützlich. Der Baron ist ein wiedererkennbarer Gegenspieler mit eigener Stimme. Jede Ankunftsszene nennt das Thema des Kapitels (10 von 10); vor der Prüfung nennt der Baron in K5–K10 das Format („Sechs …“).
- [S] **Was vom Lernen ablenkt:** die Regieanweisungen im Platzhalter (C-14); Regeln, die erst in der Blase und danach noch einmal in der Stationserklärung stehen (K5: :89 und `js/content-k5.js:11`; K7: :123 und `js/content-k7.js:8`; K9: :155 und `js/content-k9.js:6`; K10: :171 und `js/content-k10.js:6`); das Stempelzählen in fünf Abschluss-Blasen; die Währung mit Spielautomaten (C-12); 8–9 Blasen rund um jede Prüfung (C-18).
- [S] **Wo Spannung fehlt:** Der Baron verliert immer, also steht der Ausgang von K10 ab K3 fest. Das Kind erlebt in der Erzählung nie einen Rückschlag. Die einzige offene Frage der Welt, warum Mira nicht mehr spielt, wird dreimal angetippt (:24, :29, :65) und nie beantwortet. Genau dort setzt der neue Kanon an.
- [S] **Ton:** Sätze kurz, „du“ durchgehend, freundlich. Ortskatzen und Wörter wie „Hafenheld“ (:50) klingen eher nach 7 bis 9 Jahren; der Baron trifft die Altersgruppe am besten, wenn er sich selbst entlarvt, und am schlechtesten, wenn er das Kind verspottet.
- [S] **Lernbezug im Abschluss:** Nur 4 von 10 Abschlussszenen sagen, was jetzt gekonnt wird (:35, :51, :99, :116); die übrigen nennen Stempelstand und nächsten Ort.
- [S] **Ohne Geschichte verständlich?** Ja. Alle Stationen erklären sich selbst; der Merksatz „Fauchkrach“ steht auch in der Station (`js/content-k4.js:13`). Wer alles überspringt, erfährt nur nicht, wer „der Baron“ in den Stationstexten ist.

Drei stärkste Stellen:
1. K8, Komet: „Jetzt sehe ich nur noch den vordersten Stern und nicht, was dahinter steht.“ (:138) mit Miras Anschluss (:139). Das Bild ist das Motiv von Spieß und Fesselung.
2. K6, Mira: „Bauer 1, Springer und Läufer 3, Turm 5, Dame 9. Und der König? Der ist unbezahlbar.“ (:107). Regel und Pointe in einem Atemzug.
3. Der Baron mit Ausreden: „Hmpf. Meine Matrosen waren heute müde.“ (:49) und „Ich gewinne immer … meistens.“ (:158). Das ist bereits der Laufwitz, den das Masterkonzept verlangt.

Drei schwächste Stellen:
1. K7, Baron: „Bei jedem Fehler lache ich laut. Manege frei!“ (:127), direkt vor einer Prüfung mit nur einem Versuch je Aufgabe.
2. `k5-oper`: „Vor zehn Jahren, im großen Finale in der Oper: Ich gegen den Baron.“ (`content-k5.js:86`), aufgelöst durch einen Satz, der 2,2 Sekunden sichtbar ist (:98). Geliehener Ruhm, Widerspruch zum Kanon, verlorene Pointe.
3. K10, Baron: „Aber jetzt spielst du gegen mich, den Turniersieger.“ (:174), nachdem die Partie schon gewonnen ist, gefolgt von „Sechs Aufgaben.“ (:175) und am Ende „ich muss noch viel üben“ (:178).

### 4.2 Das neue Konzept selbst (MK §7 und §8)

- [S] **Stark:** eine einzige Frage („War Miras Partie wirklich verloren?“), die das Kind mit einer Schachidee beantwortet; der alte Sieg bleibt gültig, also keine Moralgeschichte; Abschluss bei jedem Ergebnis; weniger Auszeichnungen.
- [B] Vor Kapitel 9 liegen 99 Pflichtstationen. [S] Mit der Annahme von 3 bis 5 Minuten je Pflichtstation sind das 5 bis 8 Stunden, bei 20 bis 30 Minuten je Woche also 10 bis 25 Schulwochen ohne Wiederholungen und Bonus. Ein Foto aus K1 löst sich erst Monate später auf. Als Faden über zehn Kapitel trägt das nicht, als Zielpunkt in K9 schon. Das Masterkonzept sagt es selbst: vor K9 höchstens ein Kontextsatz (Zeile 183). Die Beiträge der Tabelle für K1–K8 (Foto, Notationsausschnitt, Schülerrolle, Materialrückstand, Archiv) sind dann für die meisten Kinder Dekoration und kosten Wörter und Requisiten.
- [S] **Erwachsenenthema:** Aufgabe in Zeitnot, Rückzug aus dem Wettkampf und ein entfremdeter Schüler sind Gefühle von Erwachsenen. Kindgerecht wird es als Schachlektion: „Mira hat einmal zu früh aufgegeben.“ Das ist zugleich das Lernziel von K9 (erst alle Schachgebote prüfen) und passt zu Miras vorhandenem Satz „wer ruhig bleibt, findet immer einen Weg heraus“ (:153).
- [S] **Risiko Glaubwürdigkeit:** Eine dreifache Siegerin und ihr bester Schüler übersehen eine Rettung, die ein Anfänger in 30 bis 60 Sekunden finden soll. Das hält nur mit „in Zeitnot“ und ohne Häme; sonst wirkt Mira schwach oder das Rätsel geschenkt.
- [S] **Risiko Abhängigkeit:** Höhepunkt und fünf Kapitelbeiträge hängen an einer Partie, die es nicht gibt (C-21) und die viele Bedingungen zugleich erfüllen muss (Abschnitt 5).
- [B] Jedes Kapitel hat heute genau drei Sprecher (Mira, Baron, Ortskatze). [S] Krümel als vierte Stimme bricht die eigene Regel „höchstens zwei bis drei Sprecher“ oder verdrängt jemanden; als Mitlernender mit eigener Entwicklung braucht er mehr Blasen, als die Mindestfassung hergibt.
- [S] **Baron ohne Sabotage:** Fällt er als Verursacher weg, brauchen neun Orte einen neuen Anlass. Die Tabelle des Masterkonzepts liefert sie; sie sind schwächer, aber ehrlicher. Offen ist, wer die Prüfung stellt (heute in allen zehn Kapiteln der Baron).
- [S] **Viermal „Finale“:** K5-Station, altes Finale, heutige Taktikprüfung, künftige Partie. Das Wort sollte allein der Partie in K10 gehören; die alte Partie heißt besser „Miras letzte Turnierpartie“.

Gegenvorschläge ohne neues Spielsystem:
1. **Eine Stellung statt einer Partie.** Die Auflösung in K9 ist eine einzige Rettungsaufgabe im vorhandenen Stationstyp `dauerschach`, mit einem Kontextsatz in der Stationserklärung. Das Nachspielen der ganzen Partie ist Bonus und nur nötig, wenn eine geprüfte Partie vorliegt.
2. **Drei Takte statt zehn.** K1: der vorhandene Halbsatz „seit Mira nicht mehr spielt“ (:29). K8 oder K9-Ankunft: ein Satz von Mira. K9: Auflösung. K10: Nachklang („Meisterin? Eine Partie?“ – „Immer.“). K2–K7 bleiben lokal und komisch.
3. **Vorhandene Sätze umwidmen.** Moos sagt schon fast den Kontextsatz: „Der Baron erzählt allen, eine schlechte Partie sei immer verloren. Unsinn! Manchmal kann man sie noch retten.“ (:154). Entwurf: „Der Baron sagt: Miras letzte Partie war verloren. War sie das wirklich?“ (12 Wörter).
4. **Ausreden als Laufwitz** aus dem Bestand: „Anfängerglück“ (:33), „Matrosen müde“ (:49), „Hätte ich mal genauer hingeschaut …“ (:146), am Ende „Das war ein Fehler.“
5. **Krümel schlank:** höchstens drei Auftritte (K2 Fangspiel, K7 findet eine Gabel, K10 Schlussgag) oder später nachziehen.

Mindestfassung mit drei Szenen je Kapitel (Entwurf, Stichworte; je Kapitel höchstens 6 Blasen und 85 Wörter, zusammen höchstens 60 Blasen und 850 Wörter statt 81 und 1260):

| K | Ankunft (Ortskatze, Anlass ohne Täter) | Vor der Prüfung (Baron prahlt mit sich) | Abschluss | Faden |
|---|---|---|---|---|
| 1 | Brezel: Fischkorb umgekippt, Fische einsammeln | Baron stellt sich vor; „seit Mira nicht mehr spielt“ bleibt | Orden von Brezel; Ausrede „Anfängerglück“ (:33) | Halbsatz, sonst nichts |
| 2 | Flosse: Hafenmäuse spielen Fangen; „Wer gierig schlägt, wird selbst geschlagen“ bleibt | „Meine Figuren stehen immer sicher.“ | Ausrede „Matrosen müde“ (:49) | – |
| 3 | Tatze: Trainingsduelle; „Was hat er vor?“ bleibt | Baron schickt seine Truppe (Stationstitel passt) | Anerkennung ohne „erstes Mal“ | – |
| 4 | Samtpfote: neue Wachen kennen die Königsregeln nicht; „Fauchkrach“ bleibt | :77–78 unverändert (9 + 9 Wörter) | „Schach? Mir?“ (:81) | – |
| 5 | Wolke sammelt Matträtsel auf den Stufen | „Matt setzen? Darin bin ich Meister.“ | erster knapper Respekt, noch keine Pfote | Lehrpartie in der Station (C-02) |
| 6 | Makrele: Preisschilder durcheinander; „unbezahlbar“ bleibt | Baron rechnet schnell und richtig | Ausrede | – |
| 7 | Pirouette übt eine Nummer mit zwei Bällen | Baron zeigt selbst eine Gabel | Baron jongliert (:130) als Situationskomik | – |
| 8 | Komet: Fernrohr klemmt; Bild bleibt | Baron fähig statt „das reicht“ | „Hätte ich mal genauer hingeschaut …“ (:146) | ein Satz von Mira |
| 9 | Moos mit Kontextsatz zur alten Stellung | Baron: „Die Partie war verloren.“ | „Das war ein Fehler.“ Mira freut sich. | Auflösung durch das Kind |
| 10 | Brezel: „Wir sind alle gekommen …“ (:170) | :174 vor der Partie | drei Varianten nach Ergebnis; „Eine Partie?“ – „Immer.“ | Nachklang |

Streichliste: neun Sabotage-Prämissen; Mattmedaille (:99); „Vorrunde“ und „erstes Mal seit Mira“ (:56, :61, :65); Pfote in K5 (:97); Miras Biografie als erste Blase (:24); Regelsätze, die die Station wiederholt (K5, K7, K9, K10); vierte Blase im K5-Abschluss (:100); fünf Stempelzähl-Sätze (:100, :116, :132, :148, :164); aus dem Masterkonzept die Beiträge Foto (K1), Notationsausschnitt (K2), Schülerrolle (K3/K4), Materialrückstand (K6), Archiv (K8) und alle 18 Zwischenszenen.

## 5. Alte Finalpartie: Fundlage und Anforderungen an einen Kandidaten

- [B] Im Repository und in `anhang/` gibt es keinen Entwurf (keine PGN, FEN, Zugfolge). MK Zeile 187 erwähnt einen „früheren Entwurf“, der „nicht freigegeben“ ist; er liegt mir nicht vor. Ich habe keine Partie komponiert und nichts schachlich geprüft.
- Anforderungen aus dem Masterkonzept (Zeilen 155–157, 187): selbst komponiert, legal, 10–15 (höchstens etwa 18) Züge bis zur Aufgabe, natürliche Entwicklung, klarer Materialrückstand, konkrete Mattdrohung, einfaches erzwingbares Dauerschach, nach den K9-Übungen in 30–60 Sekunden auffindbar; der Sieg des Barons bleibt regelgerecht.
- [B] Zusätzliche Anforderungen aus dem vorhandenen Code, damit kein neues Spielsystem nötig wird:
  1. Im Stationstyp `dauerschach` zieht das Kind immer Weiß (`js/remis-stationen.js:76`, `:86`). Mira sollte in der Rettungsstellung Weiß haben, sonst braucht der Typ eine Schwarz-Variante.
  2. Erfolg heißt dort: fünf Schachgebote in Folge oder dreimal dieselbe Stellung (`js/content-k9.js:17`, `remis-stationen.js:102`). Der Rechner sucht aktiv den Ausweg, schlägt die schachgebende Figur, wenn es geht, und wählt sonst die Antwort, nach der kein Dauerschach mehr hält (`:97`). Die Rettung muss also gegen jede Verteidigung halten, nicht nur in einer Variante.
  3. Der Aufgabenpool verlangt „8 erzwingbare sichere Schachs und kein Matt in 2“ (`docs/KONZEPT.md:91`); die Prüffunktion `T.dauerschach(s, 8)` (`js/taktik.js:259`) kann als automatische Abnahme dienen.
  4. Die Vorübung `k9-dauerschach` trainiert Dauerschach mit der Dame („Aber du hast eine Dame!“, `content-k9.js:18`). Damit die Vorbereitung überträgt, sollte auch Miras Rettung mit der Dame gehen.
  5. Die Stellungen kommen heute zufällig aus `window.TAKTIK.dauerschach` (`remis-stationen.js:67`); für eine feste Stellung braucht die Station einen kleinen Parameter.
  6. Zum Nachspielen: `nachspielen` beginnt in der Grundstellung (`js/notation-stationen.js:275`), und „den letzten Zug selbst finden“ ist fest auf Matt verdrahtet (`:290`, `:310`). Eine Partie, die mit Aufgabe endet, läuft ohne `letzterSelbst`; Kommentare zählen ab Index 0 (C-23).
- [S] Dramaturgische Anforderungen: Die Mattdrohung muss für ein Kind nach K5 sichtbar sein, sonst ist Miras Aufgabe nicht nachvollziehbar. Das erste rettende Schach darf die Dame nicht einstellen und sollte unscheinbar aussehen. Weiß darf nicht nebenbei gewinnen können, sonst ist Remis nicht die Lehre. Die Eröffnung sollte anders aussehen als in K5 (beide dortigen Partien beginnen 1. e4 e5 mit …d6 und …Lg4), damit die drei Partien nicht verschwimmen. Alle Züge müssen mit der Notation aus K2 und K4 lesbar sein.
- [F] Reicht dem Lehrer eine Schlussstellung mit einem Satz, oder soll die ganze Partie nachspielbar sein?

## 6. Umsetzungsplan in kleinen Schritten (keine neuen Spielsysteme, keine Grafikserie)

| Paket | Inhalt | Dateien | Aufwand | Hängt ab von | Befunde |
|---|---|---|---|---|---|
| 1 | Opernpartie als historische Partie; Seekadett-Titel; veraltete Kommentare und README | `js/content-k5.js`, `docs/KONZEPT.md`, `js/notation-stationen.js` (Kommentare), `README.md` | S | nichts (Seekadett Variante B: E7) | C-01, C-02, C-23 |
| 2 | Schlusstext der Nachspiel-Partien in die Ergebnis-Karte | `js/notation-stationen.js:318` | S | nichts | C-03 |
| 3 | Wiederansehen und Freischaltung auf die Prüfungsstation umstellen | `js/app.js:262`, `:294` | S | nichts | C-04 |
| 4 | Fünf Spott-Sätze des Barons ersetzen | `js/story.js` | S | nichts | C-08 |
| 5 | Motivtext im Platzhalter nur im Testmodus | `js/app.js:207`, `style.css` | S | nichts | C-14 |
| 6 | Szenenfenster: Fokus, Escape, `role="dialog"`; „Geschichte ansehen“ erst nach gesehener Ankunft | `js/app.js` | S | nichts | C-16 |
| 7 | Test `tests/test-geschichte.js` aus den jsdom-Skripten | `tests/`, `package.json` | S–M | Paket 3 (Erwartungen) | C-22 |
| 8 | Neutext `story.js` in einem Durchgang: Baron ohne Sabotage und Dauerniederlage, Ankunft kürzen, Muster brechen, Kontinuität; danach Grafikliste neu erzeugen | `js/story.js`, `docs/GRAFIKLISTE-GESCHICHTE.md` | M | E1, E3 | C-06, C-07, C-09, C-13, C-19, C-20 |
| 9 | Stempel → Orden in Texten und Oberfläche; Abzeichen, Medaille | `js/story.js`, `js/app.js`, `js/kompetenzen.js`, Tests | S–M | E4; sinnvoll mit Paket 8 | C-11 |
| 10 | Fischkonto und Spielautomaten entfernen | `js/app.js`, `js/content-k6.js`, `js/fischmarkt.js`, Tests | S–M | Abstimmung mit dem Hauptprüfer | C-12 |
| 11 | K10: Formcheck vor die Partie, Abschluss für drei Ergebnisse | `js/content-k10.js`, `js/k10.js`, `js/story.js`, `js/app.js` | M | E5, Paket 3, Befunde des Hauptprüfers | C-05 |
| 12 | Reihenfolge Karte/Abschlussszene, „Weiterlernen“, Ortszeile, Vorlese-Schalter | `js/app.js` | S–M | E8, E9 | C-15, C-17, C-18 |
| 13 | K9-Rettungsaufgabe „Miras Stellung“ im Typ `dauerschach`, Kontextsätze, „Das war ein Fehler.“ | `js/content-k9.js`, `js/remis-stationen.js`, `js/story.js` | M | geprüfte Stellung (C-21), E2 | C-21 |
| 14 | Krümel oder Fangspiel-Rahmung | `js/story.js`, `js/content-k1.js`, `js/content-k2.js` | S–M | E6 | C-10 |
| 15 | Mit Grafik: Bühne und Figuren erst nach Paket 8 | `bilder/`, `js/app.js` | L | E10, Pakete 8, 9, 11 | C-09, C-14 |

- [B] Warum Grafik zuletzt: Nach Kanon-Umbau wären 39 von 81 Motiven (48,1 %) inhaltlich betroffen (Stempel im Bild, Baron als Täter, Baron-Niederlage, Darstellung der Spielerkatze), mit den 20 Baron-Motiven vor der Prüfung 57 (70,4 %). Bei den Texten sind 39 von 81 Blasen inhaltlich betroffen, mit reinen Kürzungen 44 (Zählung in `story-umbau-zaehlung.txt`).
- [S] Reihenfolge: Pakete 1–6 sofort und unabhängig voneinander; 8 und 9 zusammen, damit `story.js` nur einmal angefasst wird; 13 erst, wenn die Stellung geprüft ist, und die Kontextsätze rückwärts von der Auflösung aus schreiben.
- [S] Alte Spielstände: Die Merker heißen `k1-start`, `k1-vorPruefung`, `k1-ende` usw. (`progress.seen`). Neue Szenen brauchen neue Schlüssel; „Alles geschafft“ im Testmodus (`app.js:317`) und „Geschichte ansehen“ kennen nur die drei Teile und müssen mitlernen.

### 6.1 Minimale Fassung, die den Widerspruch Opernpartie/Finale sofort behebt (Paket 1, Textvorschlag)

Nur Textfelder von `k5-oper` in `js/content-k5.js` ändern; `id`, `partie`, `letzterSelbst` und `tippLetzter` bleiben.

- `titel`: „Die Opernpartie“
- `intro`: „Mira zeigt dir eine berühmte Partie: Paul Morphy spielte sie 1858 in der Oper von Paris. Spiel sie nach, du ziehst für beide Seiten.“ (24 Wörter, heute 31)
- `kommentare`: 0 „Morphy spielt Weiß. Achte genau auf die Buchstaben!“ · 7 „Schwarz tauscht den Läufer gegen den Springer. Morphy holt dafür seine Dame ins Spiel.“ · 10 „Morphy bringt eine Figur nach der anderen heraus. Schwarz verliert Zeit.“ · 18 „Morphy opfert seinen Springer! Er will die Linien öffnen.“ · 24 „Noch ein Opfer! Morphy gibt einen Turm, damit der andere kommen kann.“ · 30 „Und jetzt das Schönste: Morphy opfert sogar seine Dame!“ (12 und 22 unverändert)
- `schluss`: „Matt! Morphy hat Springer, Turm und Dame geopfert und trotzdem gewonnen, weil seine Figuren schneller im Spiel waren.“
- Dazu `docs/KONZEPT.md:74` und die Kommentarzeile `js/notation-stationen.js:4` anpassen. Kein Test prüft diese Wortlaute; `tests/test-notation.js` prüft nur Zugfolge, Matt und Kommentar-Indizes.

## 7. Gut – erhalten

- [B] Das Szenensystem: 23 Zeilen (`app.js:195–217`), datengetrieben, mit Merkern, Überspringen und Abbruch beim Verlassen; die Grafikliste wird aus den Daten erzeugt und stimmt mit dem Dokument überein.
- [B] Drei feste Auslösepunkte, nie mitten in einer Aufgabenserie; gesehene Szenen kommen nicht von selbst wieder. Das entspricht den Erzählregeln bereits.
- [S] Die neun Ortskatzen mit je einem Ort, der das Lernthema abbildet: Fernrohr für Linien, Jonglieren für die Gabel, Markt für Werte, Nebel für Rettung, Turm für Matt.
- [S] Merksätze: „Fauchkrach“ (:74), „unbezahlbar“ (:107), „Wer gierig schlägt, wird selbst geschlagen.“ (:42), „wer ruhig bleibt, findet immer einen Weg heraus“ (:153).
- [S] Die kurzen Szenen vor der Prüfung (Mittel 12,4 Wörter), besonders K4 mit 9 + 9 Wörtern, die genau den Prüfungsinhalt spiegeln (:77–78).
- [S] Der Baron, wo er sich selbst entlarvt (:33, :49, :158, :162), und der Ensemble-Moment in K10: „Wir sind alle gekommen, um dich anzufeuern!“ (:170, 7 Wörter).
- [B] Partien nachspielen mit Partieformular, Kommentaren vor dem Zug und selbst gefundenem Mattzug.
- [B] Anknüpfungspunkte für den neuen Kanon sind schon da: „dreimal gewonnen“ (:24), „seit Mira nicht mehr spielt“ (:29), das K9-Thema Rettung (:153–155), der Kann-Satz „Du rettest eine verlorene Partie mit Dauerschach.“ (`kompetenzen.js:133`) und das Abzeichen „Retter“ (`:167`) als Vorläufer des Ehrentitels „Rettungskünstler“.

## 8. Entscheidungen, die der Lehrer treffen muss

- E1 [F] Gilt der Kanon des Masterkonzepts verbindlich, auch wenn dafür knapp die Hälfte der Blasen neu geschrieben wird? Wenn ja: Mindestfassung (4.2) oder volle Kapiteldramaturgie?
- E2 [F] Alte Partie: ganze Partie zum Nachspielen oder nur die Schlussstellung mit einem Satz? Wer komponiert und prüft sie, bis wann?
- E3 [F] Wer stellt die Kapitelprüfung: weiterhin der Baron oder die Ortskatze, während der Baron nur zuschaut und prahlt?
- E4 [F] Neun Orden und ein Pokal statt zehn Stempeln: jetzt umbenennen oder erst mit dem Trophäenregal? Was wird aus den 20 Abzeichen und der Mattmedaille?
- E5 [F] K10 nach Niederlage oder Remis: Welche Abschlussszene, wie viele Sterne, wann gilt das Kapitel als abgeschlossen?
- E6 [F] Krümel: ja, nein oder später? Wenn ja, ab K1, und heißt das Mäusefangen dann Fangspiel? Was wird aus „Maus in der Falle“?
- E7 [F] K5-Partien: Darf Mira als Spielerin einer überlieferten Falle auftreten (Seekadett als Lehrstunde), oder sollen beide Partien rein historisch sein? Opernpartie behalten, kürzen oder ersetzen (eigene Anmerkung des Lehrers, `anhang/02_Gedanken_text.txt:273`)?
- E8 [F] Soll nach einer bestandenen Prüfung zuerst die Ergebnis-Karte oder zuerst die Abschlussszene kommen?
- E9 [F] Vorlesen: Auf welchen Geräten wird gespielt, und soll es einen Schalter „immer vorlesen“ geben?
- E10 [F] Bilder: Bühne aus Hintergrund und Figuren (MK §10) oder 81 Einzelbilder nach der heutigen Grafikliste? Dürfen Kinder im Test einen Platzhalter sehen?
- E11 [F] Schreibweise: Die Oberfläche und das README sagen „Cat-Attack“ (`app.js:250`), Repository und Masterkonzept „Kat-Attack“.

## 9. Was ich ausgeführt habe

- Gelesen: `anhang/00`, `01`, `03`, Auszüge aus `02_Gedanken_text.txt`; in der Prüfkopie `js/story.js`, `js/app.js` (Szenen, Startseite, Stationsrahmen), `js/content-k1.js` bis `content-k10.js`, `js/k10.js`, `js/notation-stationen.js`, `js/remis-stationen.js`, `js/kompetenzen.js`, `docs/KONZEPT.md`, `docs/KONZEPT-VOLLSTAENDIG.md`, `docs/GRAFIKLISTE-GESCHICHTE.md`, `docs/pruefungen/*` (Auszüge), `README.md`, `bilder/LIESMICH.md`, `tests/*` (Auszüge), `tools/grafikliste.js`, `style.css`.
- Eigene Skripte und Ausgaben, alle in `D:\TempSchach2\werkzeug\agent-c\`:
  - `story-zaehlung.js` → `story-zaehlung.txt`, `.json` (Szenen, Blasen, Wörter, Sprecher, Auslöser, Lesemengen, Stationstexte, Nachspiel-Partien)
  - `story-ausloeser-jsdom.js` → `story-ausloeser-jsdom.txt` (54 Prüfungen, 0 Fehlschläge: Auslöser, Überspringen, Prüfung, Wiederansehen, Vorlesen, Testmodus, Wiedereinstieg, Bilddateien)
  - `story-ausloeser-2.js` → `story-ausloeser-2.txt` (18 Prüfungen, 0 Fehlschläge: K10-Reihenfolge, Anzeigedauer der Schlusstexte)
  - `story-begriffe.js` → `story-begriffe.txt` (Begriffe je Datei, 82 Dateien)
  - `story-umbau-zaehlung.js` → `story-umbau-zaehlung.txt` (betroffene Motive und Texte)
  - `grafikliste-neu-erzeugt.md` (Ausgabe von `tools/grafikliste.js`, mit dem Dokument verglichen)
- Aus der Testreihe des Repositorys lief nur `node tests/test-notation.js` (rein lesend): 20 OK, 0 Fehlschläge. Das ist die Ausgangslage für Paket 1.
- Die jsdom-Läufe laden die Seite aus der Prüfkopie; die Bibliothek jsdom wurde aus `D:\TempSchach2\Kat-Attack\node_modules` nur geladen. In Prüfkopie und Klon wurde nichts geändert; `git status --short` der Prüfkopie war zuletzt leer.

## 10. Nicht geprüft

- Kein echter Browser, kein Tablet, keine Kinder: Lesezeiten, Verständlichkeit, Humor und Motivation sind Einschätzungen, keine Messungen. Die Dauer je Station (3–5 Minuten) ist eine Annahme.
- Vorlesen nur mit einer Attrappe der Sprachausgabe; Stimmen, Aussprache der Namen und Verhalten auf iPad/Safari sind ungeprüft.
- Den Weg „Partie in K10 verloren oder remis“ habe ich nur im Code gelesen (`js/k10.js:122–133`), nicht durchgespielt.
- Keine schachliche Prüfung: weder die beiden K5-Partien noch die Kommentare dazu noch die Dauerschach-Aufgaben; keine Komposition der alten Partie. Das liegt beim Hauptprüfer.
- Von der Testreihe des Repositorys lief nur `tests/test-notation.js`; meine Aussagen zu `tests/durchspiel.js` und `tests/rauchtest.js` beruhen auf dem Lesen der Dateien.
- Die Live-Fassung auf GitHub Pages habe ich nicht mit der Prüfkopie verglichen.
- Darstellung der Szenen (Größen, Umbruch, Kontraste) habe ich nicht gemessen; die Angabe „27 px“ für den Knopf „Geschichte ansehen“ stammt aus dem Bericht vom 3.12. und ist nicht nachgemessen.
- Die im Masterkonzept genannte frühere Story-Analyse und der „frühere Entwurf“ der alten Partie lagen mir nicht vor.

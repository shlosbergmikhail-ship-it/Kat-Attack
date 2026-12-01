# **Cat-Attack – didaktische und spielpsychologische Prüfung**

Projektstand: 1. Dezember 2026 · Kapitel 1–5 · Analyse des aktuellen GitHub-Quellcodes

## **1. Gesamteinschätzung**

Der grundlegende didaktische Aufbau überzeugt mich. Besonders wichtig ist, dass Cat-Attack nicht einfach Schachaufgaben mit einer kindgerechten Oberfläche versieht, sondern unterschiedliche Spielformen verwendet, um einzelne schachliche Fähigkeiten aufzubauen.

Für deine fünften und sechsten Klassen halte ich den Mittelweg zwischen dem eher kindlichen ChessMatec und dem nüchternen Lichess-Lernbereich für sinnvoll.

Allerdings sehe ich noch einige Schwachstellen, die ich **vor der endgültigen Grafikproduktion** angehen würde. Sie betreffen insbesondere den nachhaltigen Lernerfolg, die Prüfungsmechanik und den Übergang von den Mini-Spielen zum richtigen Schach.

## **2. Die didaktische Gesamtprogression**

## **1**

**Das Katzendorf**

Figurenbewegungen und räumliche Orientierung

## **2**

**Der Mäusehafen**

Angreifen, Schlagen, Beschützen und Tauschen

## **3**

**Die Katzenarena**

Gegnerisches Handeln vorhersehen und Mini-Partien spielen

## **4**

**Der Königshof**

Schach geben und Schach abwehren

## **5**

**Der Mattturm**

Fluchtfelder erkennen und Matt in einem Zug finden

Diese Reihenfolge würde ich grundsätzlich **nicht verändern**.

Sie folgt einem guten kognitiven Aufbau: Das Kind lernt zunächst, was seine eigene Figur kann, anschließend, was andere Figuren können, und schließlich, wie beide Seiten miteinander interagieren.

Besonders gelungen finde ich Kapitel 3 vor der Einführung des Schachgebots. Dadurch muss das Kind nicht gleichzeitig Figurenbewegungen, gegnerische Absichten, Königssicherheit und Matt verstehen.

Das ist eine sinnvolle Reduktion der kognitiven Belastung.

Quelle: [Projektkonzept](https://github.com/shlosbergmikhail-ship-it/Kat-Attack/blob/main/docs/KONZEPT.md?utm_source=chatgpt.com) und die implementierten Kapiteldateien.

## **3. Prüfung der einzelnen Kapitel**

### **Kapitel 1 – Das Katzendorf**

**Didaktische Bewertung: sehr gut, mit kleineren Anpassungen.**

Die Figurenreihenfolge Turm → Läufer → Dame → König → Springer → Bauer ist schlüssig. Die Dame verbindet zwei bereits erlernte Bewegungsformen. Der Bauer mit seinen unterschiedlichen Zug- und Schlagregeln kommt bewusst spät.

Was besonders gut funktioniert:

- Fische sammeln, um Bewegungsregeln zu lernen.
- Mäuse fangen, um das Schlagen vorzubereiten.
- Rasenmäher-Aufgaben, um mehrere Züge vorauszuplanen.
- Pferdeäpfel als eigenständiges Strategiespiel.
- Schrittweiser Abbau der Hilfestellungen.
- Zeitrennen und Gedächtnislabyrinthe sind freiwillig.

**Was ich verändern würde:**

Der König hat nur eine verpflichtende eigene Lernstation, während Turm, Läufer und Dame intensiver gefestigt werden. Da der König später die wichtigste Figur wird, würde ich eine zusätzliche kurze Pflichtstation mit sicheren Königsbewegungen einbauen oder die vorhandene Station erweitern.

Außerdem beginnt das Spiel mit acht Aufgaben zur Feldbezeichnung. Motivationspsychologisch wäre es möglicherweise günstiger, das Kind zunächst einen Fisch mit dem Turm fangen zu lassen. Der erste Spielerfolg sollte möglichst schnell eintreten.

Die Brettkoordinaten können unmittelbar danach eingeführt werden.

### **Kapitel 2 – Der Mäusehafen**

**Didaktische Bewertung: sehr gut.**

Das ist aus meiner Sicht das didaktisch stärkste Kapitel.

Die Entwicklung von schlafenden zu aufmerksamen gegnerischen Figuren ist eine ausgezeichnete Idee. Aus dem bloßen Erkennen von Zugmöglichkeiten entsteht allmählich strategisches Denken.

1\.

Ich kann eine Figur schlagen.

2\.

Der Gegner kann mich schlagen.

3\.

Ich kann meine Figuren beschützen.

4\.

Nicht jeder Schlag lohnt sich.

5\.

Ich muss die gegnerische Antwort bedenken.

Eine Gefahr besteht allerdings darin, dass Kinder folgende vereinfachte Regel verinnerlichen: Eine beschützte Figur ist automatisch sicher.

Der Code überprüft beim gegnerischen Schlag im Wesentlichen den Materialwert und die Möglichkeit des Zurückschlagens. Mehrstufige Schlagfolgen werden dadurch noch nicht vollständig abgebildet.

Für dieses Kapitel ist die Vereinfachung vertretbar. Sie sollte aber später ausdrücklich aufgehoben werden.

Auch die Bonusstation „Das Feld erobern“ würde ich mit drei kurzen Pflichtaufgaben in den regulären Lernweg aufnehmen. Die Kontrolle von Feldern wird für Schach und Matt unmittelbar benötigt.

### **Kapitel 3 – Die Katzenarena**

**Didaktische Bewertung: gut bis sehr gut.**

Hier entsteht zum ersten Mal das Gefühl, wirklich gegen jemanden Schach zu spielen.

Besonders positiv ist, dass die Mini-Partien tatsächlich unterschiedliche Fähigkeiten trainieren.

| Minispiel              | Lernziel                             |
| ---------------------- | ------------------------------------ |
| Kleine Bauernschlacht  | Bauernketten und Vorausdenken        |
| Dame gegen zwei Bauern | Gegenspieler beobachten              |
| Dame gegen fünf Bauern | Prioritäten setzen                   |
| Turm-Team              | Zusammenspiel von Figuren            |
| Kleine Armee           | Auswahl der richtigen Figur          |
| Mini-Schach            | Einfache strategische Entscheidungen |

**Die größte Schwachstelle ist die Abschlussprüfung.**

Das Kind muss eine Partie gegen den Baron gewinnen, um weiterzukommen. Nach drei Niederlagen spielt der Computer zunehmend schwächer.

Das verhindert Frustration, allerdings ist ein Sieg gegen einen zunehmend zufällig spielenden Gegner noch kein zuverlässiger Kompetenznachweis.

Ich würde die Prüfung beibehalten, aber nach wiederholten Niederlagen eine kurze, gezielte Trainingsaufgabe einschieben. Beispielsweise drei Aufgaben zum Erkennen ungeschützter Figuren oder zum Stoppen gegnerischer Freibauern.

Damit würde das Kind durch Lernen gewinnen und nicht ausschließlich durch einen schwächeren Gegner.

### **Kapitel 4 – Der Königshof**

**Didaktische Bewertung: sehr gut.**

Die Einführung des Schachgebots ist überzeugend aufgebaut:

Ziel angreifen → Königssicherheit → Schach erkennen → Schach geben → sicheres Schach geben → drei Möglichkeiten der Schachabwehr → gemischte Aufgaben.

Besonders richtig ist die Entscheidung, zunächst **jedes regelgerechte Schach** gelten zu lassen und erst anschließend sicheres Schach zu verlangen.

Damit wird vermieden, dass Kinder ein taktisch unvorteilhaftes Schach mit einem regelwidrigen Zug verwechseln.

Sehr gelungen ist außerdem die implementierte Königslupe, die angegriffene, besetzte und freie Felder sichtbar macht. Das ist eine echte Lernhilfe und nicht bloß ein Lösungspfeil.

Rochade und en passant als Bonus zu behandeln und erst vor der ersten vollständigen Partie verpflichtend einzuführen, halte ich für richtig.

### **Kapitel 5 – Der Mattturm**

**Didaktische Bewertung: gut, hier sehe ich den größten inhaltlichen Verbesserungsbedarf.**

Ich habe auch die hinterlegten Aufgabendaten untersucht.

Schachpfad-Pflichtaufgaben

# **45**

3 Serien mit je 15 Aufgaben

Zusätzlicher Aufgabenpool

# **86**

Für Bonus und Prüfung

Der Schachpfad steigert die Anzahl der Figuren deutlich.

### **Komplexität der Brettstellungen**

Anzahl der Figuren auf dem Brett je PflichtaufgabeDie letzten drei Aufgaben enthalten Bauernumwandlungen. Die Figurenzahl ist nur ein Teilindikator für die tatsächliche Schwierigkeit.

Die Steigerung von übersichtlichen Stellungen mit drei Figuren zu komplexen Stellungen mit bis zu 30 Figuren ist grundsätzlich sinnvoll.

Was mir fehlt, ist die gezielte Festigung wiederkehrender Mattmuster.

Momentan wird vor allem nach der mattsetzenden Figur unterschieden. Ich würde stärker nach dem eigentlichen Mattmotiv unterscheiden.

| Derzeit                      | Empfohlene Ergänzung              |
| ---------------------------- | --------------------------------- |
| Matt mit dem Turm            | Grundreihenmatt                   |
| Matt mit zwei Türmen         | Treppenmatt                       |
| Matt mit der Dame            | Gedeckte Dame / Kussmatt          |
| Matt mit Springer und Läufer | Ersticktes Matt und Zusammenspiel |
| Gemischte Aufgaben           | Mattmotiv selbstständig erkennen  |

Ein Kind sollte nicht nur wissen, dass ein Turm mattsetzen kann. Es sollte ein bestimmtes Muster wiedererkennen, wenn es später in einer echten Partie auftaucht.

Außerdem würde ich die drei Schachpfad-Serien mit jeweils 15 Aufgaben in kleinere Abschnitte zu fünf Aufgaben unterteilen. Das schafft häufiger sichtbare Erfolgserlebnisse und natürliche Unterbrechungsmöglichkeiten.

Quellen: [Kapiteldateien](https://github.com/shlosbergmikhail-ship-it/Kat-Attack/tree/main/js?utm_source=chatgpt.com), [Matt-Aufgabendaten](https://github.com/shlosbergmikhail-ship-it/Kat-Attack/blob/main/js/k5-daten.js?utm_source=chatgpt.com).

## **4. Spielpsychologie und Motivation**

Hier bewerte ich nicht nur, ob ein Kind das Spiel spielen kann, sondern ob es nach einer Woche freiwillig weiterspielen möchte.

| Bereich                           | Meine Einschätzung |
| --------------------------------- | ------------------ |
| Spielerisches Lernen              | Sehr stark         |
| Abwechslung                       | Sehr stark         |
| Unmittelbares Feedback            | Sehr stark         |
| Frustrationstoleranz              | Gut                |
| Schwierigkeitsprogression         | Gut                |
| Identifikation mit der Spielfigur | Ausbaufähig        |
| Langzeitmotivation                | Ausbaufähig        |
| Nachhaltige Wissensfestigung      | Ausbaufähig        |
| Individuelle Förderung            | Ausbaufähig        |

### **A. Die Spielmechanik ist selbst der Lerninhalt**

Das ist die größte Stärke von Cat-Attack.

Viele Lernspiele funktionieren nach dem Prinzip: Löse fünf Aufgaben, danach darfst du etwas spielen.

Bei Cat-Attack ist dagegen das Fangen der Mäuse bereits das Lernen. Das Pferdeäpfel-Spiel trainiert die Springerbewegung. Die Bauernschlacht trainiert strategisches Denken.

In der Lernspielforschung spricht man von *Intrinsic Integration*. Die Verbindung von Spielmechanik und Lerninhalt kann sowohl die Motivation als auch den Lernerfolg unterstützen.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://tca2.education.illinois.edu\&sz=32)

tca2.education.illinois.edu+1



Diesen Grundsatz würde ich unbedingt auch in den späteren Kapiteln beibehalten.

### **B. Das Herzsystem muss überarbeitet werden**

Fünf Herzen funktionieren als Spielmechanik. Problematisch wird es, wenn Lernende für die Inanspruchnahme notwendiger Hilfe indirekt bestraft werden oder durch Ausprobieren trotzdem eine Prüfung bestehen.

Derzeit kann ein Kind in mehreren Kapitelprüfungen sechs Aufgaben mit insgesamt vier Fehlversuchen bestehen. Es muss schließlich die richtigen Züge finden, aber nicht unbedingt alle Aufgaben selbstständig beim ersten Versuch lösen.

Ich würde Training und Prüfung stärker trennen:

| Trainingsmodus                | Kapitelprüfung                        |
| ----------------------------- | ------------------------------------- |
| Unbegrenzte Lernmöglichkeiten | Sechs neue Aufgaben                   |
| Hilfen jederzeit verfügbar    | Zunächst ohne Hilfen                  |
| Fehler werden erklärt         | Erster Lösungsversuch zählt           |
| Unterstützung ist erwünscht   | Mindestens fünf selbstständig richtig |
| Kein endgültiges Scheitern    | Gezieltes Nachtraining bei Bedarf     |

Herzen können im Training bleiben, sollten aber nicht darüber entscheiden, ob ein Kind weiterlernen darf.

### **C. Das richtige Feedback**

Das Programm verwendet bereits differenzierte Rückmeldungen. Beispielsweise:

> Schach, aber kein Matt. Der König kann noch weg.

Das ist wesentlich besser als ein einfaches rotes Kreuz.

Allerdings würde ich noch häufiger den konkreten Lernfortschritt benennen.

| Allgemeines Feedback | Kompetenzbezogenes Feedback                  |
| -------------------- | -------------------------------------------- |
| Richtig!             | Du hast alle Fluchtfelder erkannt!           |
| Geschafft!           | Du hast deine Figuren erfolgreich beschützt. |
| Noch mal!            | Achte diesmal darauf, was Schwarz angreift.  |
| Drei Sterne!         | Du hast alle Aufgaben ohne Hilfe gelöst.     |

Damit erfahren Kinder nicht nur, **dass** sie erfolgreich sind, sondern auch, **warum**.

## **5. Der größte didaktische Mangel: die Wiederholung**

Im aktuellen Rohbau wird der erreichte Sternestand gespeichert. Das System erkennt aber noch nicht ausreichend, welche konkreten Fähigkeiten das Kind langfristig beherrscht.

Ein Kind kann im Oktober die Springerbewegung lernen und im Dezember Schwierigkeiten damit haben, ohne dass Cat-Attack gezielt darauf reagiert.

Gerade bei deinem zweiwöchigen Unterrichtsrhythmus ist das entscheidend.

Zeitlich verteilte Wiederholung, aktives Abrufen und das Mischen verschiedener Aufgabentypen sind wissenschaftlich gut untersuchte Lernstrategien. Auch eine aktuelle Metaanalyse zum Lernen in Schulklassen berichtet positive durchschnittliche Effekte dieser Verfahren.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://doi.org\&sz=32)

doi.org+1



### **Mein Vorschlag: Miras Trainingsplatz**

Bei einem neuen Besuch bietet Mira drei bis fünf kurze Wiederholungsaufgaben an.

# **🐱**

**Meisterin Mira**

Schön, dass du wieder da bist! Trainieren wir kurz, bevor dein Abenteuer weitergeht?

Dein heutiges Training

# **♞**

SpringerbewegungWiederholung

1 Aufgabe

# **♜**

Figuren beschützenZuletzt Schwierigkeiten

2 Aufgaben

# **♛**

Matt in 1Aktuelles Lernziel

2 Aufgaben

5 Aufgaben · etwa 3 Minuten

Konzeptentwurf für die spätere Spieloberfläche

Dafür muss noch keine künstliche Intelligenz eingesetzt werden. Ein einfaches System, das Fehler, Hilfestellungen und den Zeitpunkt der letzten erfolgreichen Bearbeitung speichert, reicht zunächst vollkommen aus.

Diese Erweiterung hätte für mich eine höhere Priorität als zusätzliche Minispiele.

## **6. Die Geschichte**

Ich habe die vollständige Geschichte der ersten fünf Kapitel in `story.js` gelesen.

Die Figuren funktionieren grundsätzlich:

- **Meisterin Mira:** Sicherheit, Unterstützung und Orientierung.
- **Baron von Schnurr:** Herausforderung, Rivalität und Humor.
- **Königin Samtpfote:** Bedeutung des Königs und Erweiterung der Spielwelt.
- **Eigene Katze:** Identifikation des Kindes mit seinem Fortschritt.

Besonders gefällt mir, dass der Baron am Ende des fünften Kapitels seine Niederlage anerkennt und dem Spieler die Pfote reicht.

Was mir noch fehlt, ist ein übergeordnetes Ziel.

Momentan reist das Kind von einem Ort zum nächsten, ohne dass sich daraus bereits ein wirklich großes Abenteuer ergibt.

Ich würde von Anfang an das **Große Katzenturnier** als langfristiges Ziel etablieren. Die einzelnen Kapitel könnten Qualifikationen für dieses Turnier darstellen. Dadurch bekämen auch die Kapitelprüfungen einen erzählerischen Sinn.

Die Geschichte sollte weiterhin kurz bleiben. Für Zehn- bis Zwölfjährige würde ich außerdem auf eine zu niedliche oder verniedlichende Darstellung verzichten. Der Humor des Barons passt dagegen gut zur Altersgruppe.

Quelle: [Geschichte im Quellcode](https://github.com/shlosbergmikhail-ship-it/Kat-Attack/blob/main/js/story.js?utm_source=chatgpt.com).

## **7. Gamification – was ich einbauen würde**

Ich würde die Gamification auf drei Ebenen beschränken.

**Kurzfristig – Sterne**

Rückmeldung nach einer Station. Das Kind erlebt einen unmittelbaren Erfolg.

**Mittelfristig – Abzeichen**

Springerspezialist, Meister der Verteidigung, Mattmeister. Jedes Abzeichen steht für eine tatsächlich erworbene Kompetenz.

**Langfristig – Abenteuer**

Neue Regionen, Entwicklung der eigenen Katze und Qualifikation für das große Turnier.

Auf tägliche Login-Belohnungen, verlierbare Serien, öffentliche Ranglisten und künstlichen Zeitdruck würde ich verzichten.

Das Programm soll Lust auf Schach machen, nicht auf das Sammeln möglichst vieler digitaler Belohnungen.

## **8. Konkrete Befunde im Quellcode**

Neben den konzeptionellen Fragen sind mir folgende Punkte aufgefallen:

| Priorität | Befund                                                                                                                                                                              |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hoch      | Kapitel 5: Die sechs Prüfungsaufgaben werden zufällig aus einem Pool sehr unterschiedlicher Schwierigkeitsgrade gezogen. Die Prüfungen sind dadurch nicht ausreichend vergleichbar. |
| Hoch      | Kapitel 5: Wenn der Generator einer bestimmten Mattfigur scheitert, greift er auf eine Damenmatt-Aufgabe zurück. Dadurch kann die Aufgabenstellung vom Lernziel abweichen.          |
| Hoch      | Kapitel 3: Das Gewinnen einer Partie ist der einzige Nachweis für das Weiterkommen.                                                                                                 |
| Mittel    | Kapitel 1: Bei Sammelaufgaben beeinflussen falsche Züge die Sterne nicht unmittelbar. Entscheidend sind vor allem die Anzahl erfolgreicher Züge und die Tippnutzung.                |
| Mittel    | Kapitel 4: Die Prüfung enthält drei Schach- und drei Abwehraufgaben, stellt aber nicht sicher, dass alle drei Abwehrmöglichkeiten geprüft werden.                                   |
| Mittel    | Kapitel 5: Für einige Generatoren fehlt an der Aufrufstelle eine robuste Behandlung des Falls, dass keine geeignete Stellung gefunden wird.                                         |
| Mittel    | Der Lernfortschritt wird derzeit lokal im Browser gespeichert. Für den Wechsel zwischen Schul-PC und Zuhause ist das langfristig unzureichend.                                      |

Quellen: [app.js](https://github.com/shlosbergmikhail-ship-it/Kat-Attack/blob/main/js/app.js?utm_source=chatgpt.com), [k3.js](https://github.com/shlosbergmikhail-ship-it/Kat-Attack/blob/main/js/k3.js?utm_source=chatgpt.com), [k4.js](https://github.com/shlosbergmikhail-ship-it/Kat-Attack/blob/main/js/k4.js?utm_source=chatgpt.com), [k5.js](https://github.com/shlosbergmikhail-ship-it/Kat-Attack/blob/main/js/k5.js?utm_source=chatgpt.com).

## **9. Meine Gesamtbewertung**

Subjektive fachlich-didaktische Bewertung des Rohbaus

Didaktischer Grundaufbau

9/10

Schachliche Lernmechanik

9/10

Abwechslungsreichtum

9/10

Fehlerkultur und Hilfesystem

8/10

Spielpsychologie

7.5/10

Geschichte

7/10

Kompetenzüberprüfung

6/10

Nachhaltige Wissensfestigung

5/10

Gesamteindruck

# **7,6 / 10**

Ein didaktisch vielversprechender Rohbau mit erkennbarem Entwicklungspotenzial.

## **10. Was Claude jetzt machen sollte**

In dieser Reihenfolge würde ich weiterarbeiten:

**Entwicklungsplan**

0/8

Kapitelprüfungen didaktisch überarbeiten.

Kompetenzbezogene Fehler- und Fortschrittsspeicherung einführen.

Miras Wiederholungstraining entwickeln.

Kapitel 5 nach Mattmotiven strukturieren.

Schwierigkeitsgrade der Prüfungsaufgaben vereinheitlichen.

Geschichte mit einem langfristigen Turnierziel verbinden.

Grafische Umsetzung mit Scenario.ai parallel fortsetzen.

Kapitel 6 als Übergang zur vollständigen Schachpartie entwickeln.

&#x20;Entwicklungsplan für Claude kopieren

**Mein Fazit:** Ich würde keines der fünf Kapitel grundsätzlich neu bauen. Das Fundament trägt. Auch mit der Grafikproduktion würde ich bereits beginnen.

Was Cat-Attack langfristig von einem gewöhnlichen Schachlernspiel unterscheiden könnte, wäre die Fähigkeit, zu erkennen, **was ein Kind bereits beherrscht, was es vergessen hat und was es als Nächstes trainieren sollte.**

Darin sehe ich momentan das größte Entwicklungspotenzial.

*Prüfgrenze: Ich habe den aktuellen GitHub-Quellcode, die Kapiteldefinitionen, die Geschichte, die Matt-Aufgabendaten und die relevanten Lernmechaniken ausgewertet. Ich habe diesmal keine automatisierten Tests ausgeführt und keinen interaktiven Durchlauf im Browser oder mit Kindern durchgeführt. Die spielpsychologischen Bewertungen sind deshalb fachliche Prognosen und keine empirischen Testergebnisse. Am Repository habe ich nichts verändert.*
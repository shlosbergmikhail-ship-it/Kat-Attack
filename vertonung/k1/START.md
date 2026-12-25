# Kat-Attack • Katzendorf | Schach-AG

**Erstes Ziel für die RTX 5090**  
Vier eigene Stimmen entwickeln. Pro Rolle drei Varianten erzeugen, dann zwölf deutsche Sätze mit den ausgewählten Stimmen sprechen lassen. Erst anhören, dann über weitere Aufnahmen entscheiden. Es werden keine Stimmen von Kindern oder anderen realen Personen benötigt. Kein Training, keine Musik.

**Zum Lesen und Bewerten**  
Ordner komplett entpacken, Hoerprobe.html per Doppelklick öffnen. Vor der Erzeugung sind nur Texte und Regie sichtbar. Wer die kleine Rückgabe-ZIP bekommen hat, braucht kein Python. In dieser ZIP sind nur die Casting- und Hörtest-Aufnahmen enthalten. In der Ansicht „Hörtest“ bleiben. Urteile vor dem Schließen als JSON sichern.

## 1  Installation für die Person am KI-Rechner

Empfohlen sind 64-Bit-Python 3.12, ein aktueller NVIDIA-Treiber mit CUDA-12.8-Unterstützung, Internet zum Laden der Pakete und Modelle sowie reichlich freier Speicher. Zuerst nvidia-smi prüfen. Auf Windows Python mit dem py-Launcher installieren. Einen kurzen beschreibbaren Pfad verwenden. Für die Python-Abhängigkeit sox empfiehlt sich das Programm SoX im PATH, besonders bei einer Fehlermeldung zu sox. Unter Ubuntu ggf. python3.12-venv, sox und libsndfile1 installieren. Die beiden Qwen-Modelle sind nicht in diesem Paket. Die Skripte laden sie bei der ersten Verwendung über Hugging Face. Die eigentliche Sprachberechnung läuft lokal. Keine externe Sprach-API. Keine Dokumente, Sprachdateien oder Namen hochladen.

Windows PowerShell im entpackten Ordner öffnen. Die Befehle einzeln ausführen.

    .\setup.ps1
    .\.venv\Scripts\Activate.ps1

Wenn die Skriptrichtlinie die Ausführung verhindert, die Befehle aus setup.ps1 einzeln in PowerShell ausführen. Statt der Aktivierung kann bei allen folgenden Befehlen python durch .\.venv\Scripts\python.exe ersetzt werden. Die Systemrichtlinie muss nicht verändert werden.

Linux oder WSL2 mit GPU-Zugriff im entpackten Ordner

    bash setup.sh
    source .venv/bin/activate

Die Installation verwendet eine eigene .venv, PyTorch und torchaudio 2.8.0 mit cu128 sowie qwen-tts 0.1.1. Kein FlashAttention-Build nötig. Bei Abbruch zuerst die letzte Fehlermeldung prüfen. Falls der GPU-Test scheitert, Treiber und die richtige Python-Umgebung prüfen. Für einen reinen Textcheck genügt Python.

## 2  Casting und Hörprobe

    python studio.py check
    python studio.py casting

Das Casting erzeugt zwölf WAV-Dateien in casting/. Bei knappem Speicher andere GPU-Anwendungen schließen. Der optionale Schnelltest nur mit Mira lautet „python studio.py casting --rolle mira“. Für den kompletten Hörtest werden vier Rollen benötigt.

Hoerprobe.html öffnen, „Rollen und je drei Hörproben“ aufklappen. Worttreue ist wichtig, weil der gehörte Text der Referenz mit ihrer Vorlage übereinstimmen muss. Je Rolle einen guten Take wählen. Erst den angezeigten Befehl für die eigene Auswahl ausführen. Die folgenden Zahlen sind nur ein Beispiel.

    python studio.py wahl --auswahl mira=2 kruemel=1 brezel=3 baron=2
    python studio.py probe
    python studio.py bericht
    python rueckgabe.py

Die Wahl kopiert die vier Referenzen samt Text nach stimmen/. Aufbewahren! „probe“ spricht alle zwölf Zeilen in wav/. Der Bericht schreibt manifest.json mit den gemessenen WAV-Längen. Die Rückgabe ist die Datei Katzendorf-Hoertest.zip. Bitte nur diese kleine ZIP und die vier gewählten Nummern an die Projektleitung zurückgeben. Kein Modellordner und keine .venv. Bei einer geänderten Stimmenwahl oder geänderten Texten die betroffenen Clips mit --neu erneut erstellen, z. B. python studio.py probe --rolle mira --neu. Die Auswahl im Browser allein ändert keine Stimmen.

## 3  Worauf wir hören

Mira soll geduldig bleiben, wenn sie „Stopp!“ ruft. Bei „Schachmatt“ soll jedes Wort verständlich sein. Krümel soll beim Pferderennen mit seiner Antwort so schnell sein wie mit seiner Ausrede. Der Baron soll „Mit der Pfote“ todernst sagen. Brezel darf sich erschrecken, ohne zu kreischen. Pro Satz prüfen, ob der Wortlaut stimmt, die Stimme stabil bleibt und die Pointe sitzt. Einmal mit geschlossenen Augen die Rollen erkennen. Bei „L“ wird „Ell“ gesprochen. Bei sehr kurzen Clips auf erfundene Wörter und abgeschnittene Enden achten.

Einzelne Zeile mit anderer Zufallszahl und derselben Stimme wiederholen. Vorher die gute WAV samt JSON sichern.

    python studio.py einzeln --id k1-kekse-2 --take 2 --neu

Für eine zweite Interpretation mit konkreter Regieanweisung

    python studio.py regie --id k1-kekse-2 --take 2

**Unterschied**  
Base erzeugt die Serie mit der gewählten Referenz und dem Sprechtext. Die Regiespalte ist dabei eine Höranweisung für Menschen. VoiceDesign im Modus regie bekommt sie zusätzlich als Anweisung. Die Stimme kann sich dadurch ändern. Diese Varianten landen getrennt in varianten/ und sind für einen Vergleich gedacht. Sie werden nicht automatisch freigegeben oder in die App eingebaut.

## 4  Nach der Freigabe

    python studio.py kern
    python studio.py spiel
    python studio.py bericht

Bestehende Dateien bleiben ohne --neu erhalten. Nach einem Abbruch denselben Befehl wiederholen. „kern“ enthält den Hörtest bereits. Für optionale Karten- oder Lernzieltexte zunächst z. B. python studio.py optional --rolle mira verwenden. Wer die kurzen Einwürfe der vier Katzenfarben mit einer gemeinsamen fünften Stimme testen will, führt danach diese Befehle aus. Die Zahl 1 durch die gewählte Nummer ersetzen.

    python studio.py casting --rolle katze
    python studio.py wahl --auswahl katze=1
    python studio.py optional
    python studio.py bericht

„alle“ verlangt alle fünf Rollen. Wiederholte Zeilen nutzen dieselbe WAV. Siehe verweise.json. Kurze Katzenantworten erst nach der Hauptstimme oder nur als Text zeigen. Die Spielwelt soll beim Nachdenken ruhig bleiben.

## 5  Dateien und Umfang

- sprechbuch.csv ist die Arbeitsquelle. UTF-8 mit BOM und Semikolon. Beim Bearbeiten als Text importieren, IDs und Dateinamen stabil halten. Nach Änderungen python studio.py check und python pult.py ausführen. Das baut die HTML-Ansicht neu auf.
- 100 Kernclips enthalten 24 Hauptdialoge inklusive Prolog, 31 Vorführzeilen in sieben Vorführungen, 30 unterschiedliche Einstiege für 32 Stationen und 15 Prüfungszeilen. Zwei Renntexte werden wiederverwendet.
- 167 Spielclips mit Hilfen, Rückmeldungen, Mini-Spielen und weiteren Spielaufträgen. Auch bedingte Varianten sind enthalten. Vor einer Komplettproduktion mit der aktuellen App abgleichen.
- 120 optionale Clips enthalten 48 Katzenantworten, 40 Kartentexte und 32 Lernziele. Für den ersten Versuch weglassen.
- dynamisch.csv ist eine technische Prüfliste mit Ausdrücken aus dem Spiel, keine Aufnahmevorlage. Einige sind schon als feste Varianten im Sprechbuch aufgelöst. Bei zufälligen Wörtern, Rekorden, Zugzahlen oder wechselnden Wegen auf der Karte nur passende fertige Sätze abspielen. Sonst Text stehen lassen oder eine bereits vorhandene Vorlesefunktion verwenden. Persönliche Namen werden ausgelassen. Der Prolog spricht „Hallo!“. Beim Begrüßungstext land-demo-5 korrigiert die Tonfassung „der Bauern“ zu „der Bauer“. Den Anzeigetext im Spiel später angleichen.
- pruefliste.csv ist für gemeinsame Notizen. Alternativ die Urteile im Browser exportieren. Die Lautstärke der fertigen Aufnahmen gemeinsam prüfen. Die WAV-Dateien als Originale behalten. Erst nach Freigabe separate Webdateien erzeugen.
- INTEGRATION.md enthält Hinweise für die App-Entwicklung. Weder der Hauptzweig noch die Prüfseite werden durch diese Werkzeuge verändert.

Stand der Texte ist der separate Redaktionszweig von Kat-Attack, Commit 74de3d204bbb22055c341080e7cd23ee693b261d. Das Paket deckt die Kerntexte und ausgewählte weitere Spielzustände ab. Es ist kein vollständiger Mitschnitt aller möglichen Laufzeittexte.

Technische Referenzen  
https://github.com/QwenLM/Qwen3-TTS  
https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign  
https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base  
https://pytorch.org/get-started/previous-versions/  
https://pypi.org/project/qwen-tts/0.1.1/

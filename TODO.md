# To-dos

## Als Nächstes

### Lern-App: anonyme Auswertung pro Aufgabe (gebaut und online seit 21.12.2026)
Supabase-Projekt «NuT Gaming» (EU, Irland). Tabellen `lernapp_klassen`, `lernapp_antworten`, Funktion `lernapp_auswertung`. Lernende dürfen nur einfügen (mit aktivem Klassencode, max. 3000 pro Klasse und Tag), nichts lesen. Die alten Tabellen `players`, `challenge_results` sind unberührt.
- [x] Lern-App-Gerüst hochgeladen (Version 13).
- [ ] In der Claude-App prüfen: Supabase-Connector aus der Planungs-App (Computer und iPhone). Ungetestet.
- [ ] Erster echter Durchgang: Code erstellen, mit Link üben, Ergebnisse laden. Bisher nur mit nachgebauter Gegenstelle getestet.
- [ ] Datenschutz mit der Schulleitung bzw. den Vorgaben der Gemeinde klären.
- Bekannt: Das Connector-Werkzeug `execute_sql` darf in der Planungs-App beliebiges SQL ausführen; die App nutzt nur Einfügen/Deaktivieren von Codes und die Lese-Funktion.
- Bekannt: Im Gratis-Plan pausiert Supabase ein Projekt nach rund einer Woche ohne Nutzung; dann gehen keine Ergebnisse ein.
- Bekannt: «Erster Versuch» zählt pro Gerät und Browser.

### Digitale Arbeitsblätter / Lernkontrolle (gebaut 21.12.2026, online seit 22.12.2026)
Supabase-Tabellen `lernapp_blaetter` (mit Lösungen, für Lernende nicht lesbar) und `lernapp_abgaben`; Lernende nutzen nur die Funktionen `lernapp_blaetter_liste` (ohne Lösungen) und `lernapp_abgeben`.
- [x] Lern-App-Gerüst Version 14 hochgeladen.
- [ ] Erster echter Durchgang mit einer Klasse (bisher nur mit nachgebauter Gegenstelle getestet).
- Arbeitsblätter sind nur anonym (Entscheid 21.12.2026: keine Nummern/Pseudonyme). Keine Einzelergebnisse, keine Noten.
- Bekannt: Lückentext verlangt exakte Schreibweise (ohne Gross-/Kleinschreibung); Tippfehler geben 0 Punkte.
- Bekannt: Bewertungen offener Antworten liegen in der Planungs-App, nicht in Supabase.

### Lern-App-Inhalte vor der Lektion (gebaut 22.12.2026, Lern-App Version 15)
Lektion → «2 Material» → «Lern-App für diese Lektion»: Claude erstellt, Alex gibt frei, Inhalte gehen über Supabase (`lernapp_inhalte`, für Lernende nur über `lernapp_inhalte_liste` mit aktivem Code) direkt in die Lern-App. Nach der Lektion schlägt Claude in «4 Veröffentlichen» Ergänzungen aus der Nachbesprechung vor.
- [ ] Erster echter Durchgang vor einer Lektion (bisher nur mit nachgebauter Gegenstelle getestet).
- Bekannt: Nur Geräte mit Klassenlink sehen die Inhalte. Wer das Kapitel ohne Code oder später in der Repetition will, legt es zusätzlich fürs GitHub-Archiv frei (`/workflow-app-sync`). Dann steht es in `thema.js`; Doppel mit den Supabase-Inhalten werden in der Lern-App übersprungen.
- Bekannt: Neue Inhalte erscheinen beim nächsten Öffnen der Lern-App (oder nach einigen Sekunden auf der Startseite), nicht mitten in einer Übung.
- Bekannt: Die «Repetition nach der Prüfung» wirkt nur auf Kapitel im GitHub-Archiv, nicht auf reine Supabase-Inhalte.

### Mit echten Daten testen
- Ferienplan der Schulgemeinde hochladen (PDF lesen in claude.ai ungeprüft; sonst Foto/Text).
- Jahresplanung für eine Klasse vorschlagen, anpassen, übernehmen.
- Lektion planen, Material erstellen, Nachbesprechung.

### Am iPhone prüfen
- Mikrofon und Vorlesen im «Gespräch mit Claude».
- Versionswarnung des Lern-App-Gerüsts weg?

## Bekannte Schwächen
- iPhone: Tabs einer Klasse überlappen sich.
- Zeitleiste der Jahresplanung wird bei vielen Blöcken lang.

## Aufräumen (Entscheid offen)
- Repos «Workflow» und «Lernapp-Geruest» sind öffentlich (GitHub Pages braucht beim Gratis-Konto ein öffentliches Repo).
- Alter Branch `claude/nur-planungsapp` in der MuI-App (Klasse-Wartmann) löschen.

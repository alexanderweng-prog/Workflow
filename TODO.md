# To-dos

## Als Nächstes

### Lern-App: anonyme Auswertung pro Aufgabe (gebaut 21.12.2026, noch nicht live)
Supabase-Projekt «NuT Gaming» (EU, Irland). Tabellen `lernapp_klassen`, `lernapp_antworten`, Funktion `lernapp_auswertung`. Lernende dürfen nur einfügen (mit aktivem Klassencode, max. 3000 pro Klasse und Tag), nichts lesen. Die alten Tabellen `players`, `challenge_results` sind unberührt.
- [ ] Lern-App-Gerüst hochladen (lokal gespeichert, wartet auf Freigabe).
- [ ] In der Claude-App prüfen: Supabase-Connector aus der Planungs-App (Computer und iPhone). Ungetestet.
- [ ] Erster echter Durchgang: Code erstellen, mit Link üben, Ergebnisse laden. Bisher nur mit nachgebauter Gegenstelle getestet.
- [ ] Datenschutz mit der Schulleitung bzw. den Vorgaben der Gemeinde klären.
- Bekannt: Das Connector-Werkzeug `execute_sql` darf in der Planungs-App beliebiges SQL ausführen; die App nutzt nur Einfügen/Deaktivieren von Codes und die Lese-Funktion.
- Bekannt: Im Gratis-Plan pausiert Supabase ein Projekt nach rund einer Woche ohne Nutzung; dann gehen keine Ergebnisse ein.
- Bekannt: «Erster Versuch» zählt pro Gerät und Browser.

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

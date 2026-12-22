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

### Lern-App nur noch über Supabase (gebaut 22.12.2026, Lern-App Version 16)
Entscheid Alex 22.12.2026: alles in der Planungs-App freigeben, kein `/workflow-app-sync` mehr (Skill entfernt), nur mit Klassenlink, jede Klasse sieht nur ihre Inhalte.
- Supabase: `lernapp_kapitel` (aktuell/Repetition pro Klasse und Kapitel), Funktion `lernapp_stand(c)` (Titel, Inhalte, Bereiche) für die Lern-App.
- Planungs-App: Themen-Tabelle mit Knopf «aktuell ⇄ Repetition»; «Prüfung geschrieben» setzt die Repetition direkt; neue Inhalte zu einem Thema in der Repetition machen es wieder aktuell. Ansicht «Lern-Apps» und GitHub-Archiv entfernt.
- Lern-App: ohne Klassenlink leeres Gerüst mit Hinweis; Titel = Klassenname.
- [ ] Erster echter Durchgang (bisher nur mit nachgebauter Gegenstelle getestet).
- [ ] Probetest: kam bisher aus `thema.js`, lässt sich über die Planungs-App noch nicht freigeben. Ersatz vorerst: digitales Arbeitsblatt zur Repetition. Entscheiden, ob ein Probetest über Supabase gebaut werden soll.
- [ ] Alte Funktion `lernapp_inhalte_liste` löschen, wenn keine Geräte mehr Version 15 nutzen (z. B. nach den Sportferien).
- Bekannt: Ohne Klassenlink sieht man das Platzhalter-Kapitel des Gerüsts.

### Nächtliche Sicherung (gebaut 22.12.2026, noch nicht eingerichtet)
Alles (Klassen, Kapitel, Inhalte, Arbeitsblätter mit Lösungen, Abgaben, Antworten) jede Nacht in ein privates Repo. Vorlage: `vorlagen/lernapp-sicherung/` (GitHub Action + `sichern.mjs`). Supabase-Funktion `lernapp_sicherung(t)` gibt die Daten nur mit dem Schlüssel heraus; gespeichert ist nur dessen SHA-256.
- [x] Privates Repo `alexanderweng-prog/Sicherung-Workflow-App` angelegt, Sicherung eingespielt (22.12.2026).
- [x] Schlüssel erstellt und als Secret eingetragen (22.12.2026).
- [x] Erster Lauf 22.12.2026 erfolgreich (noch 0 Datensätze, weil noch keine Klasse angelegt ist). Mit echten Daten nochmals prüfen.
- Offen: Wie lange Abgaben und Antworten aufbewahren (Datenschutz mit der Schule klären). Wiederherstellen: von Hand mit Claude.
- Unklar: Ob der nächtliche Abruf Supabase vor dem Pausieren bewahrt.

### Design der Unterlagen und HTML (gebaut 22.12.2026)
Word, PowerPoint, PDF und HTML folgen dem Halingen-Design (`planungs-app/design.js`): Farbe und Titelschrift pro Thema, Logo, Mindestschrift. HTML gibt es für alle Unterlagen.
- [ ] Alex: in echtem Word und PowerPoint ansehen (geprüft nur mit LibreOffice).
- [x] Stil-Pool (Retro, Schulheft-Kritzel, Comic, Blaupause): Probe-Blätter abgenommen und eingebaut (`planungs-app/stile.js`, `schriften.js`). Automatisch pro Thema, umstellbar; Präparationen klassisch; Prüfungen und Dossiers mit lesbarer Textschrift.
- Bekannt: Keine passenden Zeichnungen in den Stilen (Comic hat keine automatischen Bilder).
- Bekannt: Das PDF nutzt Ersatzschriften (Times/Helvetica) und schreibt H₂O im klassischen Stil sowie im Fliesstext bei Comic und Kritzel als H2O.
- Bekannt: Die App liest die Design-Skills nicht selbst; geänderte Vorgaben muss Claude in `design.js` nachführen.

### Idee (noch nicht bauen): Unterrichtsbereich mit laufender Freigabe (QR-Code)
Wunsch Alex 22.12.2026, am selben Tag präzisiert. Erst planen, dann bauen.

Ablauf im Unterricht:
1. Die Lernenden scannen den QR-Code (oder öffnen den Link) und sind in der Unterrichtslektion.
2. Alex öffnet in der Planungs-App einen eigenen Bereich «Unterricht» zur Lektion. Dort steht alles Material mit einem Schalter: freigegeben oder gesperrt.
3. Alex gibt die Sachen nach und nach frei; die Seite der Lernenden aktualisiert sich.

Freigeben lassen sich einzeln: Präsentation, Arbeitsblätter, Informationsblätter, Arbeitsaufträge, Aufgaben, Lern-App-Inhalte, Zusatzaufgaben für Schnelle, Hausaufgaben (falls es welche gibt).
- Die Unterlagen erscheinen als HTML (Export für alle Unterlagen vorhanden seit 22.12.2026).
- Material nach Unterrichtsphasen gliedern; zusätzlich ein Knopf für die ganze nächste Phase.
- Die Planungs-App erzeugt den QR-Code und legt ihn in die erste Folie.
- Gesperrte Inhalte erst nach der Freigabe vom Server liefern, nicht nur ausblenden (sonst sind sie im Quelltext sichtbar). Lösungen und Unterlagen nur für die Lehrperson nie anbieten, ausser Alex gibt eine Lösung ausdrücklich frei.
- «Einloggen» = Link/QR-Code ohne Konto und ohne Namen (passt zum Entscheid: nur anonym).
- Offene Fragen:
  - Ein QR-Code pro Lektion oder ein fester pro Klasse, der immer die aktuelle Lektion zeigt?
  - Bleibt das Freigegebene nach der Lektion sichtbar (Hausaufgaben, Nachholen), und wie lange?
  - Lässt sich eine Freigabe zurücknehmen?
  - Eigene Seite oder Teil der Lern-App?
  - Schaltet Alex am iPhone oder am Computer? Die Supabase-Verbindung am iPhone ist noch ungetestet.
  - Wie schnell müssen die Geräte reagieren (alle paar Sekunden abfragen oder Live-Verbindung)?
  - Sieht Alex, wie viele fertig sind (nur anonym als Anzahl)?
  - Wie ist das WLAN im Schulzimmer?
- Baut auf dem Vorhandenen auf: Klassencode, Supabase, Freigaben aus der Planungs-App, digitale Arbeitsblätter, HTML-Export.

### Frage (offen): Supabase oder eigener Server
- Supabase pausiert Gratis-Projekte nach rund einer Woche ohne Nutzung; in den Ferien ist das sicher der Fall. Ein pausiertes Projekt muss von Hand wieder gestartet werden.
- Möglichkeiten:
  1. Supabase-Bezahlplan (pausiert nicht).
  2. Regelmässiger automatischer Aufruf, damit das Projekt aktiv bleibt (Graubereich, Wirkung unsicher).
  3. Eigener Server: Datenschutz in der Schweiz besser kontrollierbar. Aber Wartung, Updates, Sicherungen und HTTPS liegen bei Alex.
- Klären vor einem Umzug:
  - Server: eigener Rechner, auf dem Programme laufen können (Antwort Alex 22.12.2026). Noch offen:
    - Bekannt: steht zu Hause, macOS, Docker vorhanden, 16 GB Arbeitsspeicher.
    - Läuft rund um die Uhr (Antwort Alex). Noch prüfen: Ruhezustand aus, Neustart nach Stromausfall, Docker startet selbst.
    - Offen: Erreichbarkeit per Tunnel (eigene Domain), Sicherung der Datenbank.
    - Weg für die Planungs-App: Artifacts dürfen keine beliebigen Server aufrufen (keine solche Fähigkeit vorhanden, Stand 22.12.2026), nur Connectors. Möglich wäre ein eigener Connector (MCP-Server) auf dem Mac, in claude.ai als eigener Connector eingetragen. Ungetestet.
  - Einschätzung 22.12.2026:
    - Supabase selbst betreiben passt von der Leistung her. Die Lern-App müsste dann nur Adresse und Schlüssel wechseln.
    - Haken: Der Supabase-Connector der Planungs-App spricht nur mit Supabase in der Cloud, nicht mit einem eigenen Server. Für die Planungs-App braucht es einen anderen Weg. Erst testen.
  - Varianten: Supabase selbst betreiben (Docker, mehrere Dienste, braucht mehr Arbeitsspeicher) oder ein schlankes eigenes Backend (ein Programm mit SQLite-Datenbank). Das zweite ist einfacher zu warten, heisst aber: die Lern-App und Planungs-App umbauen.
  - Kann das Planungs-App-Artifact einen eigenen Server überhaupt erreichen? Heute läuft das über den Supabase-Connector. Ungeprüft.
  - Was verlangen Schule und Gemeinde beim Datenschutz?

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

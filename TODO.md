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

### Geplant (noch nicht bauen): Lern-App nur noch über Supabase
Entscheid Alex 22.12.2026: Variante 1. Alles wird in der Planungs-App freigegeben, kein `/workflow-app-sync` mehr nötig.
- Das GitHub-Archiv als Veröffentlichungsweg fällt weg. `inhalt/thema.js` enthält nur noch das leere Gerüst.
- Sichtbarkeit: nur mit Klassenlink (Entscheid: Lösung 2). Jede Klasse sieht nur ihre eigenen Inhalte. Ohne Link zeigt die App das leere Gerüst; ein Hinweis «Öffne den Link deiner Klasse» wäre sinnvoll.
- Pro Kapitel in der Planungs-App einstellbar: «aktuell» oder «Repetition». «Prüfung geschrieben → Themen in Repetition» setzt das direkt in Supabase statt über ein Paket.
- Wegfallen bzw. umbauen: Knopf «Fürs GitHub-Archiv freigeben», Ansicht «Lern-Apps» (Pakete), Typ `archivieren`, Skill `workflow-app-sync`, Hinweise im Handbuch.
- Offen:
  - Nächtliche Sicherungskopie nach GitHub: ja (Entscheid Alex 22.12.2026). Nur Sicherung, nicht zum Veröffentlichen.
    - Ablauf: GitHub-Zeitplan (Action) holt jede Nacht die Inhalte aus Supabase und speichert sie als JSON. Braucht einen Supabase-Schlüssel als GitHub-Secret.
    - Achtung: Workflow und Lernapp-Geruest sind öffentlich. Arbeitsblätter mit Lösungen und Abgaben (offene Antworten können Namen enthalten) dürfen dort nicht hin. Vorschlag: eigenes privates Repo nur für die Sicherung.
    - Entscheid Alex 22.12.2026: alles sichern (Lern-App-Inhalte, Klassen, Arbeitsblätter mit Lösungen, Abgaben, Antworten der Auswertung) in ein eigenes privates Repo (Name z. B. «Lernapp-Sicherung», anlegen beim Bauen).
    - Offen: Wiederherstellen von Hand (mit Claude) oder per Knopf? Wie lange alte Stände behalten (Git-Verlauf behält alles)?
  - Wie gross darf eine Klasse an Inhalten werden (heute max. 200 Lektionen pro Abfrage)?
- Bekannt: Pausiert Supabase, bekommen neue Geräte nichts; Geräte, die die App schon geöffnet haben, behalten den letzten Stand.

### Idee (noch nicht bauen): Lektionsseite per QR-Code mit Phasen-Freigabe
Wunsch Alex 22.12.2026. Erst planen, dann bauen.
- Pro Lektion eine HTML-Seite mit allen Unterlagen (Präsentation, Arbeitsblätter, Lern-App-Inhalte, Zusatzaufgaben für Schnelle).
- Die Planungs-App erzeugt einen QR-Code zur Seite und legt ihn in die PowerPoint (erste Folie).
- Die Unterlagen sind nach Unterrichtsphasen gegliedert. Alex schaltet die nächste Phase per Knopf für alle frei (z. B. Präsentation → Arbeitsblatt → Ergänzungen → nächste Phase).
- Gesperrte Inhalte erst nach der Freigabe vom Server liefern, nicht nur ausblenden (sonst sind sie im Quelltext sichtbar).
- Offene Fragen:
  - Wo drückt Alex den Knopf (Planungs-App auf dem iPhone, eigene Lehrer-Seite)?
  - Wie schnell müssen die Geräte reagieren (alle paar Sekunden abfragen oder Live-Verbindung)?
  - Sieht Alex, wer fertig ist (nur anonym als Anzahl)?
  - Wie ist das WLAN im Schulzimmer?
- Baut auf dem Vorhandenen auf: Klassencode, Supabase, Freigaben aus der Planungs-App, digitale Arbeitsblätter.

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

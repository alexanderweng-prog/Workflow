# To-dos

## Als Nächstes

### Lern-App: anonyme Auswertung pro Aufgabe (geplant, noch nicht gebaut)
Ziel: Pro Klasse und Kapitel sehen, wie viele Versuche einer Aufgabe richtig waren, damit der Unterricht angepasst werden kann. Formativ, nicht summativ.

1. **Zuerst testen:** Darf die Planungs-App (Artifact in claude.ai) den eigenen Server per HTTPS erreichen?
   - Auf dem eigenen Server eine Testadresse einrichten, die eine kurze Antwort gibt und Anfragen von fremden Seiten erlaubt (CORS).
   - In der Planungs-App einen Testknopf einbauen, der diese Adresse aufruft.
   - In der Claude-App (Computer und iPhone) drücken: kommt eine Antwort oder wird die Verbindung blockiert?
2. **Wenn der Test klappt:** alles auf dem eigenen Server (Daten bleiben bei mir).
   - Endpunkt «Ergebnis senden» (nur einfügen) und «Auswertung lesen» (nur für die Planungs-App, geschützt).
   - Kleine Datenbank, automatische Backups, Server muss dauernd laufen.
3. **Wenn nicht:** Ausweichlösung Supabase (EU-Region, vorhandener Account), Lesen über den Supabase-Connector – auch das vorher prüfen.
4. Gespeichert wird nur: Klassencode, Kapitel, Aufgabe, richtig/falsch, erster/wiederholter Versuch, Datum. Keine Namen, kein Login, keine Geräte-Kennung.
5. Lern-App-Gerüst: Senden nur mit gesetztem Klassencode, Hinweis an die Lernenden.
6. Planungs-App: Klassencode pro Klasse, Auswertung pro Thema (schwächste Aufgaben zuerst, Verlauf), «Mit Claude auswerten» → Vorschläge für die nächste Lektion.
7. Datenschutz mit der Schulleitung bzw. den Vorgaben der Gemeinde klären.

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

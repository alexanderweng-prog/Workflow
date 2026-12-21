# To-dos

## Als Nächstes

### Lern-App: anonyme Auswertung pro Aufgabe (geplant, noch nicht gebaut)
Ziel: Pro Klasse und Kapitel sehen, wie viele Versuche einer Aufgabe richtig waren, damit der Unterricht angepasst werden kann. Formativ, nicht summativ.

1. **Entscheid (21.12.2026): Supabase** (EU-Region), nicht der eigene Server.
   - Lern-App schreibt per Supabase-REST mit öffentlichem Schlüssel; Regeln erlauben nur Einfügen, kein Lesen.
   - Planungs-App liest über den Supabase-Connector (Artifact-Capability `mcp`, Werkzeug `execute_sql`). Achtung: Dieses Werkzeug kann beliebiges SQL ausführen; die App ruft nur eine Lese-Funktion auf.
   - Offen: welches Supabase-Projekt (bestehend oder neu).
2. Vor dem Bau prüfen: Funktioniert der Connector-Aufruf aus der Planungs-App in der Claude-App (Computer und iPhone)?
3. Schutz gegen Missbrauch: gültige Klassencodes, Grössen- und Ratenbegrenzung.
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

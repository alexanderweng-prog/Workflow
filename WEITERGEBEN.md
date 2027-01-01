# Planungs-App: eigene Version einrichten

Für Lehrpersonen mit eigenem Claude-Konto. Du bekommst eine eigene, private App mit leerer Datenbank. Niemand sonst sieht deine Daten, auch nicht die Person, von der du sie hast.

## Einrichten

1. Öffne Claude Code (im Browser, in der Claude-App oder am Computer). Im gewöhnlichen Chat kann Claude die Dateien eventuell nicht hochladen.
2. Gib Claude den Ordner oder das ZIP mit diesen Dateien und schreibe:

> Erstelle aus diesem Ordner ein privates Artifact mit dem Titel «Unterrichtsplanung». Ändere nichts am Code. Halte dich an den Abschnitt «Für Claude» in der Anleitung.

3. Öffne die App. Erlaube Claude, Datenbank und Downloads, wenn sie danach fragt.
4. Einstellungen → «Schule und Lern-App»: Name der Schule, Logo, Zielgruppe.
5. Einstellungen → «Schuljahr und Ferienplan», danach Übersicht → «+ Klasse / Fach».
6. Nur für OneDrive: In claude.ai unter Einstellungen → Connectors «Microsoft 365» mit deinem Konto verbinden.

Die Bedienung steht in der App unter «Hilfe».

## Was geht, was nicht

- Ohne weitere Einrichtung: Jahresplanung, Lektionen, Unterlagen (Word, PowerPoint, PDF, HTML), Beamer, Nachbesprechung, Grobkonzept und Präparation für die PH, Sicherung als ZIP.
- Die Hilfe beschreibt auch Lern-App, Freigaben und Auswertung. Sie sind ausgeschaltet, bis du eine eigene Lern-App und ein eigenes Supabase-Projekt einträgst. Eine Anleitung für die Datenbank dahinter gibt es noch nicht.
- Die KI läuft über dein Claude-Konto und zählt zu deinem Kontingent.
- Neue Versionen kommen nicht von selbst. Bitte Claude, die Dateien der App zu ersetzen. Die Daten bleiben.

## Datenschutz

Trage keine Namen oder Daten von Lernenden ein. Kläre mit deiner Schulleitung, ob du Claude und OneDrive dafür verwenden darfst. Teile die App nicht als Ganzes: Wer sie bearbeiten darf, sieht alle deine Daten.

## Für Claude

- Alle Dateien ausser `ANLEITUNG.md` bzw. `WEITERGEBEN.md` mit ihrem Pfad hochladen (`index.html` im Hauptverzeichnis, Bibliotheken unter `lib/`). Artifact privat lassen.
- Kommen die Dateien direkt aus dem Repo statt aus dem neutralen Ordner: `werkzeuge/neutral.sh <Zielordner>` erstellt ihn.
- Diese Fähigkeiten deklarieren:

```json
{"assets":{},"db":{"rules":[{"path":"","read":"admin","write":"admin"}]},"dictation":{},"downloads":{},"mcp":{"servers":[{"server":"Microsoft 365","tools":["sharepoint_folder_search","sharepoint_create_folder","sharepoint_upload_file"]}]},"sample":{"images":true},"tts":{},"ui":{"claims":"all"}}
```

- Mit eigener Lern-App zusätzlich den Server `Supabase` mit dem Werkzeug `execute_sql`.
- Keine Beispieldaten anlegen: Die App startet leer.

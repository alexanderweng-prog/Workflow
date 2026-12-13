---
name: workflow
description: Ablauf nach einer Lektion. Alex sagt kurz, was drankam (Fach, Klasse, Thema, Inhalt). Daraus entstehen Arbeitsblatt und Folien im OneDrive-Ordner und neue Lernkarten, Übungen und Sortieraufgaben für die passende Lern-App (MuI = Globi, Sport = Sporttheorie). App-Inhalte gehen erst nach Freigabe live. Auslöser: "/workflow", "Lektion von heute", "heute kam dran", "Nachbereitung Lektion".
---

# Workflow: Nachbereitung einer Lektion

Sprache: Schweizer Hochdeutsch, kein ß, kurze Sätze, keine Floskeln. Zielgruppe der Inhalte: Sekundarstufe I (Thurgau), Niveau der angegebenen Klasse.
Konfiguration: `config/apps.json` in diesem Repo.

## 1. Angaben klären
Nötig: **Fach** (MuI, Sport, NuT), **Klasse**, **Thema**, **was drankam** (Stichworte genügen), Datum (Standard: heute).
Fehlt etwas Wesentliches, einmal gezielt nachfragen. Nichts erfinden, was nicht genannt wurde; Lücken ehrlich benennen.

## 2. Lektions-Paket erstellen
Datei `lektionen/<datum>_<fach>_<kapitel-id>.json` nach dem Muster `vorlagen/lektion-beispiel.json`:
- `kapitel`: bestehende `id` aus der App wiederverwenden, wenn das Thema dazu passt (dann werden Karten angehängt), sonst neue id (Kleinbuchstaben, Bindestriche).
- 2–4 Lernkarten (titel, text, merksatz).
- 6–10 Übungen, gemischt: auswahl, mehrfach, zuordnen; höchstens 1 offen. Jede mit `erklaerung`. Falsche Optionen plausibel, nicht lächerlich.
- 0–1 Sortieraufgabe (2–4 Kisten, mind. 4 Begriffe), nur wenn sich das Thema dafür eignet.
- Keine Namen oder Daten von Schülerinnen und Schülern.

## 3. App-Repo holen und prüfen
App-Repo laut `config/apps.json` klonen (mit `add_repo`, für das spätere Veröffentlichen mit `access: "push"`). Dann:
```
node werkzeuge/lektion.mjs pruefen  lektionen/<datei>.json --app <pfad-app-repo>
node werkzeuge/lektion.mjs vorschau lektionen/<datei>.json --app <pfad-app-repo>
```
Fehler beheben, bis `pruefen` OK meldet. Geprüft wird mit den Regeln aus `gemeinsam.js` der App selbst.

## 4. Unterlagen erstellen
- **Arbeitsblatt** als .docx (Skill `anthropic-skills:docx`), 1–2 Seiten: Titel, kurze Theorie, 3–5 Aufgaben, Platz zum Schreiben. Lösungsblatt als zweite Datei.
- **Folien** als .pptx (Skill `anthropic-skills:pptx`), 5–8 Folien: Einstieg, Inhalt, Merksätze, eine Übungsfolie.
- Gibt es den Skill `halingen-unterricht-design`, dessen Gestaltung verwenden.
- Dateinamen: `<datum> <Thema> Arbeitsblatt.docx`, `... Lösung.docx`, `... Folien.pptx`.

## 5. Freigabe einholen (Pflicht)
Alex die Vorschau (Schritt 3) und die Unterlagen zeigen. Fragen:
«Soll ich die Unterlagen in OneDrive ablegen und die neuen Fragen in der App veröffentlichen?»
Ohne ausdrückliches Ja nichts hochladen und nichts pushen. Änderungswünsche einarbeiten, dann erneut prüfen.

## 6. Nach dem Ja: OneDrive
Mit dem Microsoft-365-Connector:
1. `sharepoint_folder_search` nach dem Hauptordner (`onedrive.hauptordner`). Fehlt er, mit `sharepoint_create_folder` anlegen (Wurzel des OneDrive). Ebenso Fach- und Lektionsordner, eine Ebene pro Aufruf.
2. Dateien mit `sharepoint_upload_file` hochladen (binär als Dateireferenz `sha256:<hash>:<pfad>`), `conflictBehavior: "fail"`; bei Konflikt nachfragen statt überschreiben.
3. Den `webUrl` des Lektionsordners notieren.

OneNote: Nicht direkt beschreibbar. Alex legt in OneNote pro Lektion eine Seite an und fügt den Ordner-Link ein. Den Link deshalb am Schluss deutlich ausgeben.
Freigabe an die Klasse (Link, nur Ansehen) macht Alex in OneDrive selbst; der Connector kann keine Freigaben setzen.

## 7. Nach dem Ja: App veröffentlichen
```
node werkzeuge/lektion.mjs einfuegen lektionen/<datei>.json --app <pfad-app-repo>
```
Im App-Repo: `git diff --stat` prüfen, Commit «Lektion <datum>: <Thema>», Push auf `main` (Vercel baut in etwa 1 Minute).
Ohne Push-Recht: geänderte `inhalt/thema.js` als Datei an Alex geben mit dem Hinweis aus der App-README (GitHub → inhalt → Add file → Upload files).
Im Workflow-Repo das Lektions-Paket committen und pushen (Protokoll).

## 8. Abschluss an Alex
Kurz: was hochgeladen wurde (Links), wie viele Karten/Übungen/Sortieraufgaben neu sind, was übersprungen wurde, was offen ist.

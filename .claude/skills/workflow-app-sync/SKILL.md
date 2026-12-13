---
name: workflow-app-sync
description: Überträgt in der Planungs-App freigegebene Lern-App-Pakete (Status «bereit») in das Lern-App-Gerüst (einzige verbundene Lern-App) und verschiebt nach Prüfungen Kapitel in die Repetition. Verwenden bei "/workflow-app-sync", «Lern-App aktualisieren», «Pakete veröffentlichen», «Sync».
---

# Lern-App-Sync aus der Planungs-App

Die Planungs-App ist das Artifact «Unterrichtsplanung», Slug `607545b3-2446-455e-86e0-e367ce2b89bb`
(https://claude.ai/artifact/Cuqo7FyJoG79q1PDTy5g4r). Ihre Datenbank ist die Quelle der Wahrheit für Klassen,
Jahresplanung, Lektionen, Erfahrungen und Pakete. Die Markdown-Dateien unter `faecher/` sind nur noch Ablage für
Sitzungen ohne App.

## Ablauf
1. Pakete lesen: mit den Artifact-Datenbank-Werkzeugen (`db_query` / `db_list` / `db_get`) die Sammlung `pakete`
   des Slugs lesen, nur Einträge mit `status: "bereit"`. Alex hat diese in der App ausdrücklich freigegeben.
   `entwurf` und `verworfen` nie anfassen.
2. Nur Pakete, deren `repo` gleich `config/apps.json` → `lernapp.repo` ist (das Gerüst). Andere Repos (z. B. MuI, Sporttheorie) nie anfassen, Paket auf `fehler` setzen. Repo ggf. mit `add_repo`
   (push) anhängen und klonen, `main` aktuell holen.
3. Je nach `typ`:
   - `lektion`: `paket` als JSON-Datei speichern, dann
     `node werkzeuge/lektion.mjs pruefen <datei> --app <pfad>`, `vorschau`, und nur wenn fehlerfrei `einfuegen`.
   - `archivieren`: `node werkzeuge/lektion.mjs archivieren --kapitel <kapitel kommagetrennt> --app <pfad>`.
4. `node werkzeuge/lektion.mjs app-pruefen --app <pfad>`. Bei Fehler: nichts pushen.
5. Commit im App-Repo («Lern-App: <thema> (<datum>)» bzw. «Repetition: <kapitel>»), auf `main` pushen
   (das ist die Freigabe aus der App), Deploy prüfen, falls ein Hoster verbunden ist (siehe `config/apps.json`). `lektion.mjs` verweigert Schreiben in andere Repos.
6. Paket-Status in der Datenbank setzen: `veroeffentlicht` mit `veroeffentlicht: <ms-Zeitstempel>` und `commit`,
   oder `fehler` mit `fehler: "<kurzer Grund>"`. Nur dieses Feld und diese Zusatzfelder ändern.
7. Kopie des Pakets nach `faecher/<fach>-<klasse>/app-pakete/<datum>-<kapitel>.json`, Workflow-Repo committen und pushen.
8. Alex kurz melden: was live ist, was fehlgeschlagen ist und warum.

## Regeln
- Keine Namen von Schüler/innen, keine Noten in Pakete oder Commits.
- Kapitel sind Themen, nie Termine (prüft `lektion.mjs`).
- Pakete mit `repo` leer: überspringen und melden (Fach ohne Lern-App, z. B. NuT).

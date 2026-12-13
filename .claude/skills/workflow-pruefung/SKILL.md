---
name: workflow-pruefung
description: Nach einer Prüfung die Themen der Prüfung in der Lern-App in den Bereich Repetition verschieben (Schüler/innen können sie dort an- oder abwählen), den Probetest auf die nächste Prüfung umstellen und die Jahresplanung nachführen. Auslöser: "Prüfung war", "Test ist vorbei", "nach der Prüfung", "neues Thema beginnt".
---

# Prüfung abschliessen

1. Prüfung in `faecher/<fach>-<klasse>/jahresplanung.md` finden: Kapitel-ids der Prüfung. Mit `node werkzeuge/lektion.mjs kapitel --app <app>` abgleichen. Unklar → Alex fragen.
2. Alex fragen: Wie lief die Prüfung? Welche Themen sassen nicht? Ergebnis kurz (ohne Namen, ohne Einzelnoten) in der Jahresplanung und, wenn übertragbar, in `erfahrungen.md` festhalten.
3. Vorschlag zeigen:
   - Diese Kapitel kommen in die Repetition (bleiben in der App, Schüler/innen wählen sie an oder ab).
   - Probetest: durch einen neuen für die nächste Prüfung ersetzen (Fragen aus den aktuellen Kapiteln, Zeit und Punkte von Alex) oder bis dahin entfernen. Der alte Probetest wird in `faecher/<fach>-<klasse>/probetests/<datum>.json` gesichert.
   - Titel und Begrüssung der App auf das nächste Thema anpassen. Fach und Stufe nicht ändern (daran hängt der Fortschritt der Schüler/innen).
4. Nach Ja:
   `node werkzeuge/lektion.mjs archivieren --kapitel <id1>,<id2> --app <app>`, dann Probetest und Titel in `inhalt/thema.js` anpassen und mit `node werkzeuge/lektion.mjs app-pruefen --app <app>` prüfen.
   Commit «Prüfung <Nr> abgeschlossen: <Themen> in Repetition», Push auf `main`.
5. Jahresplanung: Prüfung auf «geschrieben», Änderungsprotokoll. Workflow-Repo committen und pushen.
Kommt ein Thema später wieder dran, holt `einfuegen` das Kapitel automatisch aus der Repetition zurück.

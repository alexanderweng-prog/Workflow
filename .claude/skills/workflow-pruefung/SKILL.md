---
name: workflow-pruefung
description: Nach einer Prüfung die Themen der Prüfung in der Lern-App in den Bereich Repetition verschieben (Schüler/innen können sie dort an- oder abwählen), den Probetest auf die nächste Prüfung umstellen und die Jahresplanung nachführen. Auslöser: "Prüfung war", "Test ist vorbei", "nach der Prüfung", "neues Thema beginnt".
---

# Prüfung abschliessen

1. Prüfung in der Planungs-App (Klasse → «Themen & Prüfungen») bzw. in `faecher/<fach>-<klasse>/jahresplanung.md` finden: Themen und Kapitel-ids der Prüfung. Unklar → Alex fragen.
2. Alex fragen: Wie lief die Prüfung? Welche Themen sassen nicht? Ergebnis kurz (ohne Namen, ohne Einzelnoten) in der Jahresplanung und, wenn übertragbar, in `erfahrungen.md` festhalten.
3. Alex in der Planungs-App «Prüfung geschrieben → Themen in Repetition» klicken lassen. Die Themen kommen damit über Supabase sofort in den Bereich «Repetition» der Lern-App (Lernende wählen sie dort an oder ab). Einzelne Themen lassen sich unter «Themen» mit dem Knopf «aktuell ⇄ Repetition» umschalten.
4. Nicht mehr nötig: `inhalt/thema.js` ändern, Probetest oder Titel der App anpassen. Das Gerüst bleibt leer; der Titel kommt aus dem Klassennamen. Einen Probetest gibt es zurzeit nicht (offen, siehe TODO.md); als Ersatz ein digitales Arbeitsblatt zur Repetition vorschlagen.
5. Jahresplanung: Prüfung auf «geschrieben», Änderungsprotokoll. Workflow-Repo committen und pushen.
Kommt ein Thema später wieder dran: Werden in der Planungs-App neue Lern-App-Inhalte dazu freigegeben, wird das Thema automatisch wieder «aktuell».

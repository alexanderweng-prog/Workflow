/* Teil 4: Handbuch. Seite #hilfe, Abschnitte direkt erreichbar über #hilfe-<abschnitt>. */
{
"use strict";
const P = window.__P;

const K = (t) => `<kbd style="border:1px solid var(--line);border-radius:4px;padding:0 5px;background:var(--plane2);font:inherit;font-size:.9em">${t}</kbd>`;
const KAPITEL = [
  ["start", "Schnellstart", `
<p>Die App begleitet eine Lektion von der Jahresplanung bis zur Lern-App. Der Ablauf für eine neue Klasse:</p>
<ol>
<li><strong>Klasse anlegen:</strong> Übersicht → ${K("+ Klasse / Fach")}. Pro Kombination aus Fach und Klasse ein Eintrag, z. B. «MuI 7a» und «Sport 7a».</li>
<li><strong>Einstellungen der Klasse:</strong> erster und letzter Schultag, Lektionen pro Wochentag, Ferien. Ohne diese Angaben kann die App keine Termine berechnen.</li>
<li><strong>Jahresplanung:</strong> Themen, Prüfungen und Wünsche eintragen, ${K("Weiter: Lektionen pro Thema")}, Claudes Vorschlag anpassen, dann ${K("Jahresplanung erstellen")}.</li>
<li><strong>Lektion planen:</strong> Lektion anklicken → Tab «1 Planung» → ${K("Neu planen mit Claude")} oder von Hand.</li>
<li><strong>Material:</strong> Tab «2 Material» → ${K("Alles erstellen")}: Unterlagen, Präparation und Methodenerklärung. Dort auch die Inhalte für die Lern-App erstellen und freigeben, damit die Klasse sie schon in der Lektion nutzen kann.</li>
<li><strong>Im Unterricht:</strong> Tab «3 Unterricht» → ${K("QR-Code und Link erstellen")}, dann Phase für Phase freigeben (<a href="#hilfe-unterricht">Unterricht</a>).</li>
<li><strong>Nach der Lektion:</strong> Tab «4 Nachbesprechung» → Gespräch mit Claude → ${K("Zusammenfassen und Planung anpassen")}.</li>
<li><strong>Veröffentlichen:</strong> Tab «5 Veröffentlichen» → Material in OneDrive, Text für OneNote, Ergänzungen für die Lern-App.</li>
</ol>
<p>Fast alles lässt sich auch per <a href="#hilfe-sprache">Gespräch mit Claude</a> eintragen.</p>`],
  ["klassen", "Klassen und Fächer", `
<p>Eine «Klasse» in der App ist immer Fach + Klasse. Unterrichtest du in der 7a MuI und Sport, legst du zwei Einträge an.</p>
<ul>
<li><strong>Einstellungen</strong> (Tab in der Klasse): Fach, Klasse, Schuljahr, Farbe, erster und letzter Schultag, Lektionen pro Wochentag (45′ oder Doppellektion 90′), Ferien und Ausfälle.</li>
<li><strong>Ferien:</strong> Der Ferienplan für alle Klassen gehört unter <a href="#hilfe-schuljahr">Schuljahr und Ferienplan</a>. In der Klasse nur, was zusätzlich nur sie betrifft, eine Zeile pro Eintrag, z. B. <code>14.06.2027-18.06.2027 Lager</code>.</li>
<li><strong>Termine neu berechnen:</strong> nach einer Änderung von Wochentagen oder Ferien. Lektionen mit Inhalt werden verschoben, nicht gelöscht; was nicht mehr Platz hat, wird «fällt aus».</li>
<li><strong>Notizen zur Klasse:</strong> was Claude beim Planen wissen soll (z. B. «braucht viel Bewegung am Morgen»). Keine Namen von Schülerinnen und Schülern.</li>
<li><strong>Lern-App verwenden:</strong> ist das Häkchen gesetzt, kannst du für die Klasse Inhalte und Arbeitsblätter in die Lern-App freigeben (braucht einen Klassencode, siehe <a href="#hilfe-auswertung">Lern-App-Auswertung</a>).</li>
<li><strong>Lektionen löschen …</strong> (Einstellungen der Klasse): nur die noch nicht gehaltenen oder alle Lektionen, auf Wunsch auch Themen und Prüfungen. Material dieser Lektionen wird mitgelöscht.</li>
<li>${K("Klasse archivieren …")}: Die Klasse verschwindet aus Übersicht und Woche, bleibt aber mit allem gespeichert. Siehe <a href="#hilfe-archiv">Archiv</a>.</li>
<li>${K("Klasse löschen …")} entfernt die Klasse endgültig. Vergangene Lektionen bleiben im Archiv, ausser du nimmst das Häkchen weg.</li>
</ul>`],
  ["schuljahr", "Schuljahr und Ferienplan", `
<p>Unter <a href="#einstellungen">Einstellungen</a> → «Schuljahr und Ferienplan». Einmal pro Schuljahr, gilt für alle Klassen.</p>
<ol>
<li>Den Ferienplan deiner Schulgemeinde als <strong>PDF</strong> oder <strong>Foto</strong> wählen, oder den Text einfügen. ${K("Mit Claude auslesen")}.</li>
<li>Claude liest Ferien, Feiertage, besondere Tage (Projektwoche, Sporttag, Lager, Weiterbildung) und Zeugnistermine aus. Was unklar war, steht unter «Unsicher».</li>
<li><strong>Prüfen</strong>, dann ${K("Übernehmen (ersetzt die Liste unten)")} oder ${K("Nur ergänzen")}. Danach lässt sich jede Zeile von Hand ändern, löschen oder ergänzen.</li>
</ol>
<ul>
<li><strong>Art:</strong> «Ferien» trennen die Jahresplanung in Abschnitte. Feiertage und besondere Tage fallen nur aus.</li>
<li><strong>Zeugnistermine:</strong> der erste gilt als Semesterende. Ohne Eintrag rechnet die App mit dem 31. Januar.</li>
<li><strong>Puffer in %:</strong> wie viele Lektionen Claude als Reserve einplanen soll (Standard 12 %).</li>
<li>Erster und letzter Schultag gelten für alle Klassen, solange eine Klasse keine eigenen Daten hat. Ferien in den Einstellungen einer Klasse (z. B. Lager) kommen zusätzlich dazu.</li>
<li>Die Datei geht nur an Claude und wird nicht gespeichert. Gescannte PDFs werden als Bild gelesen. Daten aus Fotos immer kontrollieren.</li>
</ul>`],
  ["lehrmittel", "Themen aus einem Lehrmittel", `
<p>Claude liest das <strong>Inhaltsverzeichnis</strong> eines Lehrbuchs, du wählst die Kapitel. Neue Klasse: Tab «Jahresplanung». Klasse mit laufender Planung: Tab «Themen & Prüfungen».</p>
<ol>
<li>${K("Aus einem Lehrmittel: Inhaltsverzeichnis einlesen")} öffnen. Fotos (höchstens 8) oder ein PDF wählen (gelesen werden die ersten 12 Seiten), oder den Text einfügen. ${K("Mit Claude auslesen")}.</li>
<li>Titel und Seitenzahlen <strong>prüfen</strong>, Kapitel an- oder abwählen, mit ${K("↑")} ${K("↓")} umstellen. Bei grossen Kapiteln: ${K("Jedes Unterkapitel als eigenes Thema")}.</li>
<li>${K("Als Themen übernehmen")}: Die Kapitel stehen danach im Feld «Themen». Weiter wie gewohnt mit ${K("Weiter: Lektionen pro Thema")}. Im Tab «Themen & Prüfungen» legt ${K("Gewählte Kapitel als Themen anlegen")} sie ohne Lektionen an.</li>
</ol>
<ul>
<li>Lehrmittel und Seiten stehen danach beim Thema und in jeder Lektion des Themas. Ändern kannst du sie unter «Themen & Prüfungen».</li>
<li>Claude kennt nur Titel und Seitenzahlen, nicht den Inhalt des Buchs. Die Lektionszahlen sind darum grobe Schätzungen.</li>
<li>Lade nicht das ganze Buch hoch. Die Datei wird nicht gespeichert, nur die Kapitelliste.</li>
</ul>`],
  ["jahresplanung", "Jahresplanung", `
<p>Tab «Jahresplanung» in der Klasse. Zuerst den <a href="#hilfe-schuljahr">Ferienplan</a> erfassen. Die App zeigt dann die <strong>Abschnitte zwischen den Ferien</strong> mit der Anzahl Lektionen (à 45′, Doppellektion = 2).</p>
<ol>
<li><strong>Themen</strong> in der gewünschten Reihenfolge eintragen (mit Lehrmittel oder Kapitel) oder <a href="#hilfe-lehrmittel">aus einem Lehrmittel einlesen</a>, dazu Prüfungswünsche und weitere Wünsche (Schwerpunkte, feste Reihenfolge, Jahreszeit).</li>
<li>${K("Weiter: Lektionen pro Thema")}: Claude schätzt die Lektionen pro Thema, begründet sie und stellt Rückfragen. Die Antworten schreibst du direkt unter die Fragen; sie fliessen in ${K("Nochmals schätzen lassen")} und in den Vorschlag ein. Zahlen anpassen.</li>
<li>${K("Jahresplanung vorschlagen")}: Claude verteilt Blöcke auf die Abschnitte: Themen, Puffer (mit Grund), Prüfungen, Besprechungen, bei langen Themen über die Ferien eine Sicherung davor und einen Wiedereinstieg danach.</li>
<li>Die <strong>App prüft</strong> den Vorschlag und zeigt das Ergebnis oben: zu viele Lektionen in einem Abschnitt, weniger als 2 Prüfungen pro Semester, Prüfung als erste Lektion nach den Ferien, Besprechung fehlt oder liegt nach dem Zeugnis, zu wenig Puffer, Themen über die Ferien ohne Wiedereinstieg, Prüfungsdichte (gleiche Klasse in einem anderen Fach in derselben Woche, viele Prüfungen zum Korrigieren). Bei Fehlern fragt die App Claude einmal automatisch nach. Die Hinweise sind Hinweise: Verschoben wird nichts von selbst.</li>
<li><strong>Zeitleiste bearbeiten:</strong> pro Block ${K("−")} ${K("+")} (Lektionen), ${K("↑")} ${K("↓")} (verschieben, auch in den Abschnitt davor oder danach), ${K("✕")} (entfernen). Pro Abschnitt ${K("+ Puffer")}, ${K("+ Prüfung")}, ${K("+ Besprechung")} oder ein Thema, eine Sicherung oder einen Wiedereinstieg hinzufügen. Bei Prüfungen Titel und geprüfte Themen wählen. ${K("Abschnitt leeren")} entfernt alle Blöcke eines Abschnitts (die Lektionen zählen dann als Puffer). Haben Blöcke keinen Platz mehr («kein Termin»), entfernt ${K("Überzähliges entfernen")} sie in einem Schritt.</li>
<li><strong>Themen im Entwurf</strong> (aufklappbar oben): ${K("✕ Entfernen")} nimmt ein Thema mit allen Blöcken aus dem Entwurf. Unter «Neues Thema» lässt sich eines ergänzen; es erscheint dann in der Auswahl jedes Abschnitts. Das Thema selbst löschst du unter «Themen & Prüfungen».</li>
<li>Oder unter «Was soll anders sein?» in eigenen Worten schreiben und ${K("Mit Claude überarbeiten")}.</li>
<li>${K("Übernehmen …")}: Die Vorschau zeigt, wie viele Lektionen neu entstehen, verschoben oder gelöscht werden. Erst jetzt wird gespeichert.</li>
</ol>
<h3>Im Nachhinein ändern</h3>
<ul>
<li>${K("Jahresplanung bearbeiten")} (oben in der Jahresplanung) macht aus den Lektionen ab heute wieder eine Zeitleiste. Gleich bearbeiten wie oben, oder ${K("Claude neu verteilen lassen")}.</li>
<li><strong>Gehaltene Lektionen bleiben fest.</strong> Lektionen mit Planung, Material oder Nachbesprechung wandern mit ihrem Thema an den neuen Termin. Leere Lektionen ohne Platz werden gelöscht; Lektionen mit Inhalt ohne Platz werden nur als «fällt aus» markiert. Geplante Prüfungen wandern mit.</li>
<li>Vor jedem Übernehmen macht die App eine <strong>Sicherung</strong> (die letzten drei). ${K("Vorherige Jahresplanung wiederherstellen")} holt Daten, Themen-Zuteilung und Prüfungen zurück. Planung und Material bleiben, wie sie sind.</li>
<li><strong>Ausfall:</strong> Setzt du eine Lektion auf «fällt aus», erscheint ${K("Mit Puffer auffangen")}. Die Lektion wird am nächsten Termin nachgeholt, die folgenden rücken nach bis zum nächsten Puffer vor den Ferien, der dafür entfällt. Verschiebt sich dabei eine Prüfung, sagt es die App vorher.</li>
<li>Per <a href="#hilfe-sprache">Gespräch</a>: «Verschieb die Prüfung zu Internet nach die Herbstferien» erstellt einen Entwurf, den du in der Zeitleiste prüfst und übernimmst.</li>
<li>${K("Übersicht nach Abschnitten")}: aufklappbar, zeigt die Blöcke ab heute.</li>
<li>Bei langen Plänen ist nur der erste Abschnitt offen. Die anderen zeigen eine Zusammenfassung; ein Klick auf den Titel öffnet sie.</li>
</ul>
<ul>
<li>${K("Nur Termine anlegen")}: leere Lektionen ohne Claude.</li>
<li>${K("Als Text kopieren")}: die Planung als Liste, z. B. für ein Dokument.</li>
<li>Neu beginnen: Einstellungen der Klasse → ${K("Lektionen löschen …")} mit «Auch Themen und Prüfungen löschen».</li>
</ul>`],
  ["themen", "Themen und Prüfungen", `
<ul>
<li>Ein <strong>Thema</strong> ist gleichzeitig ein Kapitel der Lern-App. Kapitel entstehen nach Themen, nicht nach Datum.</li>
<li>Zu jedem Thema kannst du LP21-Kompetenzen notieren.</li>
<li>${K("+ Thema")} (nach der Jahresplanung): Titel, LP21 und optional, was dazugehört. ${K("Claude fragen")} schlägt vor, wie viele Lektionen das Thema braucht, mit Begründung und allfälliger Rückfrage. Zahl anpassen, Startdatum wählen, ${K("Anlegen und verteilen")}.</li>
<li>Verteilt wird ab dem Startdatum der Reihe nach auf: Lektionen ohne Thema, dann Puffer-Lektionen (abschaltbar), dann neue Lektionen an freien Terminen. Bereits geplante Lektionen anderer Themen werden <strong>nicht</strong> verschoben. Reicht der Platz nicht, meldet die App, wie viele Lektionen fehlen.</li>
<li>${K("Lektionen verteilen")} bei einem bestehenden Thema: weitere Lektionen zuteilen, gleich wie oben.</li>
<li>Auf Wunsch schreibt Claude für die zugeteilten Lektionen Ziele in sinnvoller Abfolge (nur wo noch kein Ziel steht).</li>
<li>Bei einer <strong>Prüfung</strong> wählst du die geprüften Themen. Nach der Prüfung: ${K("Prüfung geschrieben → Themen in Repetition")}. Die Themen kommen in der Lern-App sofort in den Bereich «Repetition» (Lernende können sie dort an- und abwählen). Einzelne Themen schaltest du in der Tabelle «Themen» mit dem Knopf in der Spalte «Lern-App» zwischen «aktuell» und «Repetition» um. Gibst du später neue Inhalte zu einem Thema in der Repetition frei, wird es wieder «aktuell».</li>
</ul>`],
  ["planung", "Lektion planen", `
<p>Tab «1 Planung» einer Lektion.</p>
<ul>
<li><strong>Wünsche an die Planung:</strong> Methode, Sozialform, vorhandenes Material, was in der Klasse los ist. Dann ${K("Neu planen mit Claude")}. Claude berücksichtigt die Jahresplanung, die letzte Nachbesprechung, deine Erfahrungen und den Methodenkatalog.</li>
<li><strong>Titel, Ziel, Lernziele:</strong> ein Lernziel pro Zeile («Die SuS können …»).</li>
<li><strong>Ablauf:</strong> Phasen mit Minuten, Inhalt/Auftrag, Sozialform, Methode und Material. Mit ${K("+ Phase")} ergänzen, mit ↑ verschieben, mit ✕ löschen. Ersetzt «Neu planen» einen Ablauf, bleibt der alte über <em>Vorherige zurückholen</em> erhalten. Die App zeigt die Summe der Minuten im Vergleich zur Lektionsdauer.</li>
<li><strong>${K("3–5 Methoden vorschlagen")}:</strong> Claude schlägt 3–5 Methoden aus dem <a href="#hilfe-methoden">Methodenkatalog</a> mit Begründung und Ablauf vor. ${K("Übernehmen")} setzt eine Methode in eine bestehende oder neue Phase.</li>
<li>Alles wird automatisch gespeichert, sobald du ein Feld verlässt.</li>
<li><strong>Lektion löschen:</strong> ${K("🗑 Löschen")} oben rechts in der Lektion. Planung, Nachbesprechung und Material der Lektion werden mitgelöscht; das lässt sich nicht rückgängig machen. Fällt eine Lektion nur aus, setze besser den Status «fällt aus».</li>
</ul>`],
  ["methoden", "Methodenkatalog", `
<p>Unter <a href="#einstellungen">Einstellungen</a> → «Methodenkatalog».</p>
<ul>
<li>Eine Methode pro Zeile: <code>Name – Kurzbeschreibung</code>. Zeilen ohne «–» sind Überschriften.</li>
<li>Neue Methoden über die Felder «Neue Methode» und «Kurzbeschreibung» oder direkt in der Liste ergänzen.</li>
<li>${K("Fehlende Standardmethoden ergänzen")} fügt die Startliste wieder hinzu, ohne deine Einträge zu löschen.</li>
<li>Claude schlägt nur Methoden aus dieser Liste vor. Die Startliste ist nicht Zeile für Zeile mit der Methodenkartei Oldenburg abgeglichen.</li>
</ul>`],
  ["lehrplan", "Lehrplanbezug", `
<ol>
<li><strong>Hochladen:</strong> Einstellungen → Lehrplan. Fach eintragen, PDF wählen. Am besten geht das Plakat des Kantons («Poster»): Die App liest es direkt, mit Zyklus und verbindlichen Inhalten. Andere PDF mit auswählbarem Text liest Claude. Die Anwendungskompetenzen in Medien und Informatik haben keinen eigenen Code und fehlen darum.</li>
<li><strong>Prüfen:</strong> Die App vergleicht jeden Code und Wortlaut mit dem PDF. Was nicht übereinstimmt, ist abgewählt und markiert. Mach Stichproben, ob etwas fehlt, dann ${K("Geprüft, Liste verwenden")}.</li>
<li><strong>Wählen:</strong> beim Thema (Klasse → Themen & Prüfungen) oder in der Lektion (Tab «1 Planung»). ${K("Claude schlägt vor")} kreuzt nur Einträge aus deiner Liste an. Eine Lektion ohne eigene Auswahl übernimmt die des Themas.</li>
<li><strong>Präparation:</strong> Beim Erstellen setzt die App den Abschnitt «Lehrplanbezug» ein: Code, Kompetenzbereich, Kompetenz, Stufe, Bezug zu den Lernzielen, Quelle. Der Wortlaut kommt aus der Liste, nicht von Claude. Für eine bestehende Präparation: ${K("In die Präparation einsetzen")}.</li>
</ol>
<p>Für die Abgabe an der PH gibt es eine eigene Unterlage: <a href="#hilfe-ph">Präparation für die PH</a>.</p>`],
  ["ph", "Präparation für die PH", `
<p>Tab «2 Material» einer Lektion, Karte «Präparation für die PH». Aufbau nach den Beispielpräparationen der PHSG: Deckblatt, dann Verlauf mit Zeit, Sozialform, Lernziel, Gliederung und Material. Ein Schullogo ist nicht darauf.</p>
<ol>
<li><strong>Kompetenzen wählen:</strong> im Tab «1 Planung» unter Lehrplanbezug.</li>
<li><strong>${K("Angaben fürs Deckblatt")}:</strong> Namen, Ort, Beginn, Anzahl Mädchen und Knaben, Zielsetzungen aus der letzten Lehrübung. Leere Angaben erscheinen als Linie. Namen gehen nicht an Claude.</li>
<li><strong>${K("PH-Präparation erstellen")}:</strong> Claude schreibt Lernziele und Verlauf aus deinem Ablauf. Uhrzeiten, Kompetenzen und Beilagen setzt die App ein.</li>
<li><strong>Noch offen:</strong> Die App prüft Deckblatt, Zeiten, Sozialformen, Material, ob jedes Lernziel vorkommt, und die Beilagen.</li>
<li><strong>${K("Deckblatt auffrischen")}:</strong> nach neuen Unterlagen oder anderen Kompetenzen. Der Verlauf bleibt.</li>
</ol>
<p>Beim Bearbeiten von Hand: «⏎» macht in einer Tabellenzelle eine neue Zeile. Die Abkürzungen stehen am Schluss. Vergleiche sie mit dem Merkblatt der PH. Kläre auch, welche Regeln die PH für KI bei Leistungsnachweisen hat.</p>`],
  ["material", "Material, Präparation und Methodenerklärung", `
<p>Tab «2 Material» einer Lektion. Voraussetzung: Die Lektion hat einen Ablauf.</p>
<h3>Alles auf einmal</h3>
<p>Im Kasten «Alles für die Lektion erstellen» ankreuzen, was du brauchst, optional Wünsche eintragen, dann ${K("Alles erstellen")}:</p>
<ul>
<li><strong>Unterlagen für die Klasse:</strong> die Materialien, die die Planung vorschlägt und die noch fehlen. Zuerst prüft Claude, ob im Ablauf etwas gebraucht wird, das nicht geplant ist (z. B. ein Kartensatz oder Quizfragen), und ergänzt es.</li>
<li><strong>Lösungsblätter:</strong> aus den Lösungen in den Arbeitsblättern. Für OneDrive und Freigabe sind sie nicht vorgewählt.</li>
<li><strong>Präparation:</strong> Rahmen, Lernziele, Voraussetzungen, Verlaufsplanung als Tabelle (Zeit, Phase, Tätigkeit Lehrperson, Tätigkeit Schülerinnen und Schüler, Sozialform/Methode, Material), Differenzierung, Vorbereitung, im Sport Sicherheit, Reserve/Plan B, Hausaufgabe, Beobachtungsschwerpunkte.</li>
<li><strong>Methodenerklärung:</strong> für jede Methode im Ablauf: worum es geht, Ablauf Schritt für Schritt, Umsetzung in dieser Lektion, Vorbereitung, Stolpersteine, Varianten.</li>
</ul>
<p>Präparation und Methodenerklärung sind <strong>nur für dich</strong>: Sie gehen nie in OneDrive der Klasse und nie in die Lern-App. Gibt es schon eine, ersetzt die neue sie; die alte bleibt über «Rückgängig» erhalten.</p>
<h3>Einzelnes Dokument</h3>
<p>Art und Titel wählen, Wünsche eintragen, ${K("Mit Claude erstellen")}. Oder ${K("Eigene Datei hinzufügen")} für eigene Word-, PowerPoint- oder PDF-Dateien (sie bleiben bis zum Veröffentlichen nur in diesem Fenster).</p>
<h3>Anpassen</h3>
<ul>
<li>${K("Ansehen")}: Vorschau. Darunter beschreibst du eine Änderung, Claude überarbeitet.</li>
<li>${K("Bearbeiten")}: von Hand. Titel, Texte, Listen (eine Zeile pro Punkt), Tabellen (erste Zeile = Kopf, Spalten mit <code>|</code> trennen), Aufgaben mit Punkten und Schreiblinien. Abschnitte hinzufügen, löschen (✕), nach oben schieben (↑). ${K("Speichern")} oder ${K("Abbrechen")}.</li>
<li>${K("Letzte Änderung rückgängig")}: stellt die Fassung vor der letzten Änderung her. Nochmals klicken stellt die Änderung wieder her.</li>
<li>${K("Lösung dazu erstellen")}: Lösungsblatt zu Arbeitsblättern, Dossiers und weiteren Klassenunterlagen.</li>
<li><strong>Design:</strong> Alle Dateien folgen dem Halingen-Design mit Logo. Für die Klasse gibt es neun Stile: Retro, Schulheft-Kritzel, Comic, Blaupause, Feldbuch (Biologie), Pixel (Informatik), Akte (Chemie, Forschen), Hallenboden (Sport) und Halingen Grün (die erste Vorlage mit Logo oben), dazu «Klassisch Halingen» in der Farbe des Fachs. «Design für das Fach» kennt NuT, MuI, TZ, Informatik, Sport und Sonstiges. «Automatisch» richtet sich nach dem Fach der Klasse. Die App wählt den Stil passend zum Thema und wechselt zwischen Themen ab. Unter «Stil der Unterlagen» (Tab «Material») kannst du ihn ändern; das gilt für alle Unterlagen des Themas, auch für bestehende beim nächsten Herunterladen. Prüfungen und Dossiers behalten eine gut lesbare Textschrift, Präparationen bleiben klassisch. PDF und HTML zeigen den Stil genau; Word und PowerPoint nutzen ähnliche Systemschriften, damit du sie bearbeiten kannst. Die Blaupause ist am Bildschirm dunkelblau und druckt hell.</li>
<li>${K("Word")}, ${K("PowerPoint")}, ${K("PDF")}: herunterladen. Präparationen sind im Querformat.</li>
<li>${K("HTML")} (alle Unterlagen): eine einzige Datei, die in jedem Browser läuft, auch auf Handy und Tablet und ohne Internet. Dokumente passen sich der Bildschirmbreite an und lassen sich auf A4 drucken; ausfüllen kann man sie am Bildschirm nicht, dafür gibt es das digitale Arbeitsblatt. Bei Präsentationen: weiter mit Pfeiltaste, Leertaste, Wischen oder den Knöpfen unten; ⛶ für Vollbild. Die Notizen für die Lehrperson sind nicht drin. Auch beim Hochladen in OneDrive wählbar. Ob OneDrive HTML-Dateien direkt als Präsentation anzeigt, ist ungeprüft; sicher geht: herunterladen und im Browser öffnen.</li>
</ul>`],
  ["lerninhalt", "Lern-App für die Lektion (vor dem Unterricht)", `
<p>Damit die Klasse schon in der Lektion mit der Lern-App arbeiten kann, erstellst du die Inhalte vorher.</p>
<ol>
<li>Lektion öffnen, Tab «2 Material», Karte «Lern-App für diese Lektion». Voraussetzung: Die Lektion hat ein Thema (= Kapitel der App).</li>
<li>${K("Lern-App-Inhalte mit Claude erstellen")}: Claude macht aus Lernzielen, Ablauf und Material Lernkarten, 6 bis 10 Übungen und evtl. eine Sortieraufgabe. Wünsche (z. B. «einfache Sprache») ins Feld darüber.</li>
<li>Vorschau prüfen. ${K("Zuklappen")} und ${K("Ansehen")} blenden den Inhalt aus und ein. Einzelne Karten, Fragen oder Sortieraufgaben mit ✕ entfernen oder mit ${K("Mit Claude überarbeiten")} ändern lassen.</li>
<li>${K("Für die Lern-App freigeben")}: Die Inhalte gehen direkt über Supabase in die Lern-App, ohne Claude Code.</li>
</ol>
<ul>
<li><strong>Wer sieht es:</strong> nur Geräte, die den Klassenlink (mit Klassencode) geöffnet haben. Den Code erstellst du in der Klasse → Tab «Lern-App-Auswertung». Ohne Code ist Freigeben gesperrt.</li>
<li><strong>Wann:</strong> beim nächsten Öffnen oder Neuladen der Lern-App. Ist die Startseite offen, erscheint es nach wenigen Sekunden; mitten in einer Übung nicht.</li>
<li><strong>Ändern:</strong> nach dem Freigeben weiter bearbeiten, dann ${K("Änderungen freigeben")}. ${K("Zurückziehen")} blendet die Inhalte aus, ${K("Löschen")} entfernt sie ganz. Wird die Lektion gelöscht, verschwinden auch ihre Inhalte aus der Lern-App.</li>
<li><strong>Nach der Lektion:</strong> Tab «5 Veröffentlichen» → ${K("Ergänzungen vorschlagen")}. Claude nutzt die Nachbesprechung (was offen blieb).</li>
<li><strong>Ohne Klassenlink</strong> zeigt die Lern-App nur das leere Gerüst und den Hinweis, den Link der Klasse zu öffnen. Jede Klasse sieht nur ihre eigenen Inhalte.</li>
<li>Offline zeigt die Lern-App den zuletzt geladenen Stand.</li>
</ul>`],
  ["arbeitsblatt", "Digitale Arbeitsblätter (Lernkontrolle)", `
<p>Statt eines Arbeitsblatts auf Papier löst die Klasse ein Blatt in der Lern-App. Du siehst danach pro Aufgabe, was gut und was schlecht ging, und kannst die Aufgaben mit Claude anpassen.</p>
<ol>
<li><strong>Voraussetzung:</strong> Die Klasse hat einen Klassencode, und die Geräte haben den Link einmal geöffnet (siehe <a href="#hilfe-auswertung">Lern-App-Auswertung</a>).</li>
<li><strong>Erstellen:</strong> Lektion → Tab «2 Material» → «Digitales Arbeitsblatt»: ${K("Arbeitsblatt mit Claude erstellen")} (aus Ziel und Ablauf der Lektion) oder ${K("Leer anlegen")}.</li>
<li><strong>Prüfen und bearbeiten:</strong> Jede Aufgabe lässt sich ändern, verschieben (↑ ↓) und löschen (✕). Claude kann sich irren: Lösungen immer kontrollieren.</li>
<li><strong>Freigeben:</strong> ${K("Freigeben")}. Das Blatt erscheint in der Lern-App unter «Arbeitsblätter». ${K("Zurückziehen")} blendet es aus; Abgaben bleiben.</li>
<li><strong>Auswerten:</strong> Tab «Auswertung» → ${K("Abgaben laden")}. Pro Aufgabe: Anteil der Punkte, Lösung, häufige falsche Antworten. Offene Antworten bewertest du hier.</li>
<li><strong>Zu korrigieren:</strong> Warten offene Antworten auf Punkte, steht oben auf jeder Seite ein gelber Knopf mit der Anzahl. Antippen zeigt die Blätter, ${K("Antworten korrigieren")} öffnet das Blatt bei der ersten offenen Antwort. ${K("Nicht bewerten")} nimmt ein Blatt aus der Liste, bis neue Abgaben kommen. Leere Antworten zählen nicht mit. Auf dem Beamer-Bildschirm erscheint der Knopf nicht. Die App schaut alle 3 Minuten nach.</li>
<li><strong>Anpassen:</strong> ${K("Aufgaben anpassen mit Claude")} schlägt eine überarbeitete Fassung vor. Nach ${K("Übernehmen")} prüfen und als neue Version freigeben.</li>
</ol>
<h3>Aufgabenarten</h3>
<ul>
<li><strong>Auswahl / Mehrfachauswahl:</strong> eine Antwort pro Zeile, richtige mit <code>*</code> am Anfang. Mehrfachauswahl gibt nur Punkte, wenn genau alle richtigen gewählt sind.</li>
<li><strong>Zuordnen:</strong> eine Zeile pro Paar, <code>links = rechts</code>. Die rechte Seite wird gemischt. Punkte anteilig.</li>
<li><strong>Lückentext:</strong> Lücken in eckigen Klammern, gleichwertige Antworten mit <code>|</code>: <code>Wasser siedet bei [100|hundert] °C.</code> Gross-/Kleinschreibung und Leerzeichen zählen nicht, Tippfehler schon.</li>
<li><strong>Zahl:</strong> richtige Zahl, Toleranz (±) und Einheit. Komma und Punkt sind beide erlaubt.</li>
<li><strong>Offene Antwort:</strong> Musterlösung bzw. Kriterien eintragen. ${K("Mit Claude vorkorrigieren")} schlägt Punkte mit Begründung vor; ${K("Alle Vorschläge übernehmen")} trägt sie ein. Du kannst jede Zahl ändern. Der Text der Lernenden geht dabei an Claude.</li>
</ul>
<h3>Freitexte automatisch korrigieren</h3>
<ul>
<li>Klasse → «Einstellungen» → «Freitexte automatisch von Claude korrigieren». Das gilt pro Klasse und ist zuerst ausgeschaltet. Beim Einschalten kommen auch die schon wartenden Antworten dran.</li>
<li>Claude arbeitet nur, solange die Planungs-App geöffnet und sichtbar ist. Sonst holt es alles beim nächsten Öffnen nach. Die App schaut alle 3 Minuten nach neuen Abgaben.</li>
<li>Sichere Bewertungen trägt Claude ein, mit dem Vermerk «von Claude eingetragen» und einem Grund. Du kannst jede Zahl ändern. Deine eigenen Punkte überschreibt Claude nie.</li>
<li>Ist Claude unsicher oder fehlt die Musterlösung, gibt es nur einen Vorschlag. Die Antwort bleibt bei «zu korrigieren», mit ${K("Übernehmen")} trägst du die Punkte ein.</li>
<li>Claude kann sich irren, auch wenn es sicher ist. Vergleiche am Anfang etwa 20 Antworten mit deiner Bewertung. Für Noten ist es nicht gedacht.</li>
<li>Die Antworten gehen ohne weiteren Klick an Claude, auch wenn jemand einen Namen hineinschreibt. Kläre das mit der Schulleitung.</li>
</ul>
<h3>Anonym</h3>
<ul>
<li>Arbeitsblätter sind immer anonym: kein Name, keine Nummer, kein Login. Du siehst, wie die Klasse pro Aufgabe abgeschnitten hat, nicht wer was geantwortet hat.</li>
<li>Für eine Note pro Person eignet sich das Blatt deshalb nicht; es ist eine formative Lernkontrolle.</li>
<li>«Nach der Abgabe Lösungen und Punkte zeigen»: Die Lernenden sehen nach dem Abgeben ihre Punkte und die Lösungen. Bei einem Blatt, das andere später noch lösen, ausschalten.</li>
<li>Offene Antworten: Schreibt jemand seinen Namen in eine Antwort, ist sie nicht mehr anonym. Beim Vorkorrigieren geht der Text an Claude.</li>
</ul>
<h3 id="hilfe-ausfuellen">Normale Arbeitsblätter ausfüllen lassen</h3>
<ul>
<li>Arbeitsblätter, Dossiers, Merkblätter und Postenblätter mit Aufgaben füllt die Klasse direkt am Gerät aus, sobald du sie im Tab «3 Unterricht» freigibst. Die Abgaben landen in der gleichen Auswertung.</li>
<li>Tab «2 Material», beim Arbeitsblatt: ${K("Aufgaben prüfen")} zeigt, wie jede Aufgabe beantwortet wird und was als richtig gilt. ${K("Mit Claude umwandeln")} macht aus Lückentexten, Reihenfolgen und Zuordnungen Aufgaben, die sich selbst korrigieren. Kontrolliere danach die Lösungen.</li>
<li>Was die App nicht sicher korrigieren kann, ist eine offene Antwort: Du bewertest sie, Claude kann vorkorrigieren. Aufgaben zum Zeichnen oder Beschriften bleiben auf Papier.</li>
<li>Lösungen sieht die Klasse nach der Abgabe nur, wenn du «Nach der Abgabe Lösungen und Punkte zeigen» einschaltest.</li>
<li><strong>Kästchen in Tabellen</strong> (☐, z. B. Ampel grün/gelb/rot) lassen sich antippen, auf den Geräten und auf dem Beamer. Bei Ampel, Ja/Nein und Skalen gilt ein Kreuz pro Zeile. Du siehst sie nur als Summe der Klasse (z. B. «Zyklus: 5 grün · 8 gelb · 4 rot»), in der Live-Statistik und in der Auswertung des Arbeitsblatts, und erst ab 5 Geräten. Dafür braucht das Blatt mindestens eine Aufgabe, die am Gerät ausfüllbar ist. Kreuze auf dem Beamer zählen nicht und sind weg, sobald du die Planungs-App neu lädst.</li>
<li>Häkchen bei «Klasse kann am Gerät ausfüllen» weg: Das Blatt ist nur zum Lesen da.</li>
</ul>
<h3>Versionen</h3>
<p>Änderst du ein freigegebenes Blatt, gibst du es als neue Version frei. Ältere Abgaben werden mit der Version ausgewertet, für die sie abgegeben wurden. Die Übersicht pro Aufgabe zeigt nur die aktuelle Version.</p>`],
  ["folge", "Folgeblätter (Differenzierung)", `
<p>Nach der Abgabe eines Arbeitsblatts schlägt die App je nach Antworten ein weiteres Blatt vor: «Nochmals üben» oder «Weiterdenken». Die Lernenden dürfen auch das andere wählen.</p>
<ol>
<li><strong>Erstellen:</strong> Beim Arbeitsblatt (Tab «2 Material» → ${K("Aufgaben prüfen")}, oder im digitalen Arbeitsblatt) auf ${K("Folgeblätter mit Claude erstellen")}. Wünsche kannst du vorher eintragen.</li>
<li><strong>Prüfen:</strong> Beide Blätter öffnen, Einleitung, Aufgaben und Lösungen lesen, anpassen, dann ${K("Geprüft, so verwenden")}. Vorher bekommt sie niemand.</li>
<li><strong>Freigeben:</strong> Sie gehen zusammen mit dem Arbeitsblatt online. War es schon frei, erscheint ${K("Änderung freigeben")}. Wer dann schon abgegeben hat, bekommt den Vorschlag beim nächsten Öffnen.</li>
</ol>
<ul>
<li><strong>Grenze:</strong> ab 60 % der Punkte «Weiterdenken», sonst «Nochmals üben». Du kannst sie pro Blatt auf 40 bis 80 % stellen. 60 % ist ein Startwert, kein geprüfter Richtwert.</li>
<li><strong>Was zählt:</strong> alle Aufgaben, die sich selbst korrigieren, und Freitexte mit Musterlösung. Mit dem Häkchen ${K("Zählt für das Folgeblatt")} nimmst du einzelne heraus. Bei weniger als 4 Aufgaben entscheidet schnell der Zufall, bei Auswahlaufgaben auch das Raten.</li>
<li><strong>Freitexte</strong> zählen, sobald sie bewertet sind, von dir oder von Claude (Klasse → «Einstellungen» → «Freitexte automatisch von Claude korrigieren»). Bis dahin sieht die Klasse einen vorläufigen Vorschlag aus den übrigen Aufgaben, mit dem Hinweis, dass er sich noch ändern kann. Ist die Lektion von heute, schaut die App dafür alle 20 Sekunden nach neuen Abgaben. Sie muss geöffnet und sichtbar sein; das Beamer-Fenster allein genügt nicht.</li>
<li>Unsichere Freitexte zählen erst, wenn du die Punkte einträgst. Leere zählen als 0 Punkte. Wer schon ein Folgeblatt geöffnet hat, bleibt darin.</li>
<li><strong>Live-Statistik:</strong> rechnet die Vorschläge ohne Freitexte. Sie zeigt, wie oft welches Blatt vorgeschlagen wurde, wie viele Geräte es geöffnet haben und wie die Aufgaben darin gehen. Du siehst nicht, wer welches Blatt hat.</li>
<li><strong>Sperren</strong> des Arbeitsblatts sperrt auch die Folgeblätter. Lass es offen, solange noch jemand daran arbeitet.</li>
<li>Beim Übernehmen aus dem Archiv kommen die Folgeblätter mit.</li>
</ul>`],
  ["dateien", "Eigene Dateien, Bilder, Videos, Links", `
<p>Tab «2 Material» einer Lektion.</p>
<h3>Hochladen</h3>
<ul>
<li>${K("Dateien wählen")} oder Dateien hineinziehen. Höchstens 32 MB pro Datei.</li>
<li><strong>Word (.docx) und PowerPoint (.pptx)</strong> werden zu bearbeitbaren Unterlagen in deinem Design. Text, Listen, Tabellen, Aufgaben, Bilder und Links kommen mit, das genaue Aussehen nicht. Textfelder, Diagramme und Animationen fehlen; die App meldet, was sie erkannt und nicht übernommen hat. ${K("Original")} lädt deine Datei unverändert herunter.</li>
<li><strong>PDF</strong> bleibt genau, wie es ist (höchstens 60 Seiten). ${K("Bearbeitbar machen (Claude)")} erstellt daraus ein neues Dokument. Vergleiche es mit dem Original.</li>
<li><strong>Bilder und Videos</strong> (MP4, WebM). MOV-Videos zuerst als MP4 speichern.</li>
</ul>
<h3>Bearbeiten und einfügen</h3>
<ul>
<li>${K("Bearbeiten")} beim Dokument. Unter jedem Abschnitt steht «Darunter einfügen» mit Text, Liste, Tabelle, Aufgabe, <strong>Bild, Link und Video</strong>. Mit ↑ und ↓ verschiebst du, ✕ löscht.</li>
<li>Bei Folien liegt alles unter «Bild, Video, Link».</li>
<li>Ein kopiertes Bild fügst du mit Cmd+V (Mac) oder Strg+V ein.</li>
<li>Selber von Grund auf schreiben: Titel eingeben, ${K("Leer beginnen und selber schreiben")}.</li>
</ul>
<h3>Gut zu wissen</h3>
<ul>
<li>YouTube und andere Webseiten lassen sich nicht einbetten. Sie erscheinen als Link und öffnen in einem neuen Tab.</li>
<li>Eigene Videos laufen am Beamer. Auf die Geräte der Klasse und in Word, PowerPoint oder PDF kommen sie nicht, dort steht ein Hinweis.</li>
<li>Die Dateien liegen privat in dieser App. Lade keine Fotos von Schülerinnen und Schülern und keine Namen hoch. Beachte das Urheberrecht.</li>
<li>Belegter Speicher: Einstellungen → ${K("Speicher anzeigen")}.</li>
</ul>`],
  ["beamer", "Beamer", `
<p>Tab «3 Unterricht» einer Lektion. Der Beamer zeigt der Klasse Material und bis zu vier Werkzeuge.</p>
<h3>Mit dem Mac und Apple TV</h3>
<ol>
<li>Bildschirm am Mac als <strong>separates Display</strong> verbinden, nicht synchronisieren.</li>
<li>${K("Beamer in neuem Fenster öffnen")} und das Fenster auf den Beamer ziehen.</li>
<li>Dort ${K("Vollbild")} und ${K("Steuerung ausblenden (H)")}. Die Taste H holt sie zurück. Der Klick erlaubt auch den Ton des Timers.</li>
<li>Steuere vom Tab «3 Unterricht» aus. Der Beamer folgt.</li>
</ol>
<h3>Steuern</h3>
<ul>
<li><strong>Phase:</strong> übernimmt Zeit und Sozialform aus deiner Planung und stellt die Lautstärke dazu ein.</li>
<li><strong>Zeigen:</strong> Unterlagen, eigene Dateien, Videos, Aufträge, QR-Code oder eigener Text. Folien blätterst du mit den Pfeiltasten, Blätter schiebst du mit ↑ und ↓. Links öffnen in einem neuen Tab.</li>
<li><strong>Textfeld:</strong> Was du dort schreibst, steht unten auf dem Beamer in einem Band über die ganze Breite, zusätzlich zu Material und Werkzeugen. ${K("Schrift grösser")}, ${K("Schrift kleiner")}, ${K("Sichtbar")} (ein- und ausblenden) und ${K("Leeren")}. Langer Text wird automatisch kleiner. Sind Material und Werkzeuge aus, füllt der Text den ganzen Bildschirm. Der Text gehört zur Lektion und kommt nicht in Vorlagen.</li>
<li><strong>Werkzeuge:</strong> Timer, Ampel, Sozialform, Lautstärke, Uhr, Materialliste, Abgaben, Zufallsgruppen, QR-Code, Notiz, Klassenziel. «Zufall» arbeitet mit Nummern. Gruppen mit Namen: «Zeigen» → ${K("Gruppen")}, siehe Abschnitt «Gruppen einteilen».</li>
</ul>
<h3>Mitschauen auf den Geräten</h3>
<ul>
<li>In der Steuerung bei «Geräte» auf ${K("Mitschauen starten")}. Die Geräte der Klasse zeigen dann, was auf dem Beamer steht, und blättern bei Folien und PDF-Seiten mit. Von selbst startet das nie.</li>
<li>Der Start braucht bis etwa 6 Sekunden, das Blättern danach 1 bis 3. Ist die Lektion nicht auf heute datiert, dauert der Start bis zu einer Minute.</li>
<li>Gezeigt wird nur, was du freigegeben hast. Bei Gesperrtem, Videos, QR-Code und eigenem Text steht auf den Geräten «Schau nach vorne». Das Textfeld und die Werkzeuge bleiben auf dem Beamer. Mit ${K("Freigeben")} daneben holst du das Material auf die Geräte.</li>
<li>Bei Arbeitsblättern und Bildern folgt nur das Blatt, nicht das Schieben und Vergrössern.</li>
<li>Die Lernenden können mit ${K("Selber weiterarbeiten")} aussteigen und wieder einsteigen. Eingaben in Arbeitsblättern bleiben erhalten.</li>
<li>${K("Mitschauen beenden")} bringt alle dorthin zurück, wo sie vorher waren. Es endet auch, wenn du die Lektion schliesst, oder 3 Stunden nach der letzten Änderung.</li>
</ul>
<h3>Speichern</h3>
<ul>
<li>Alles wird automatisch pro Lektion gespeichert. Unten in der Steuerung steht, wann zuletzt.</li>
<li>${K("Als Vorlage speichern")} merkt sich Werkzeuge, Timer und Notiz unter einem Namen. Die Vorlage gibt es danach in jeder Lektion.</li>
<li>Der Beamer zeigt auch, was für die Geräte der Klasse noch gesperrt ist. Zeigst du ein Lösungsblatt, sieht es die Klasse.</li>
</ul>`],
  ["gruppen", "Gruppen einteilen", `
<ol>
<li>Klasse → Tab «Gruppen»: einmal die Spitznamen eingeben, einer pro Zeile oder mit Komma getrennt. Sie bleiben gespeichert.</li>
<li>Anzahl Gruppen (2 bis 8) oder Teamgrösse (2er bis 6er) antippen.</li>
<li>Beim ersten Mal in einer Lektion fragt die App: ${K("Wer fehlt?")}. Danach merkt sie es sich für diese Lektion. Kommt jemand später: ${K("Ändern")}.</li>
<li>${K("Nochmals mischen")} macht neue Gruppen, ${K("Gross zeigen")} füllt den Bildschirm.</li>
<li>Auf dem Beamer: «Zeigen» → ${K("Gruppen")}. Hast du heute schon eingeteilt, erscheint diese Einteilung. Ohne Spitznamen stehen dort Nummern.</li>
</ol>
<ul>
<li>Nimm Spitznamen, keine echten Namen. Die Liste liegt privat in dieser App und in deiner Sicherung. Sie geht nicht an Claude und nicht in die Lern-App.</li>
<li>Die App führt keine Absenzenliste: Gespeichert ist nur, wer in der letzten Lektion fehlte.</li>
<li>Beim neuen Mischen kommen möglichst wenige wieder zusammen, die gerade zusammen waren.</li>
<li>Geht es nicht auf, sind einzelne Gruppen um eine Person grösser oder kleiner.</li>
<li>Löschst du die Klasse endgültig, verschwinden auch die Spitznamen.</li>
</ul>`],
  ["archiv", "Archiv", `
<p>Menü «Archiv»: alle vergangenen Lektionen mit Ablauf und Unterlagen, auch von archivierten Klassen. Du musst nichts ablegen, sie stehen nach dem Unterricht von selbst dort.</p>
<ul>
<li>Suche nach Thema, Titel, Ziel, Methode oder Unterlage. Filter für Fach, Stufe und Schuljahr.</li>
<li>${K("Ansehen")} zeigt zuerst, was laut Nachbesprechung beim nächsten Mal anders sein soll.</li>
<li>${K("Übernehmen …")} kopiert die Lektion in eine geplante Lektion. Planung und Unterlagen sind einzeln wählbar. In einer Lektion geht das auch über ${K("Aus dem Archiv übernehmen")}.</li>
<li>${K("Ganzes Thema übernehmen …")} verteilt alle Lektionen des Themas der Reihe nach auf die neue Klasse. Lektionen mit Inhalt bleiben unberührt.</li>
<li>${K("Mit Claude anpassen")} in der neuen Lektion nimmt den bewährten Ablauf und ändert nur, was Rückmeldung, Wünsche oder eine andere Dauer verlangen.</li>
<li>Nicht kopiert werden Abgaben, Ergebnisse, Klassencode, Freigaben und Dateien, die nur in OneDrive liegen. In der neuen Klasse ist alles gesperrt, bis du es freigibst.</li>
<li>Eine geplante Lektion nimmst du mit ${K("Ins Archiv")} oben in der Lektion von Hand auf.</li>
</ul>
<h3>Ganze Klasse übernehmen</h3>
<ol>
<li>Neue Klasse anlegen und in ihren Einstellungen Schultage und Ferien eintragen.</li>
<li>Archiv → ${K("Ganze Klasse übernehmen …")} (oder in der neuen Klasse ${K("Aus einer früheren Klasse übernehmen …")}), Vorlage und neue Klasse wählen, ${K("Entwurf erstellen")}.</li>
<li>Die App verteilt Themen und Prüfungen in der alten Reihenfolge gleichmässig auf das neue Schuljahr. Freie Termine sind Puffer. Mit ${K("−")} ${K("+")} ${K("↑")} ${K("↓")} änderst du Umfang und Termine. «Was kommt auf welchen Termin?» zeigt die Zuordnung.</li>
<li>${K("Übernehmen …")} legt Lektionen und Prüfungen an und kopiert danach Ablauf und Unterlagen. Lass die App so lange offen. Bricht es ab, geht es mit ${K("Fortsetzen")} weiter.</li>
</ol>
<ul>
<li>Zwei Einzellektionen kommen zusammen in eine Doppellektion. Eine Doppellektion auf Einzellektionen: Der ganze Ablauf steht am ersten Termin, der zweite bleibt frei zum Aufteilen.</li>
<li>Was keinen Platz hat, wird angezeigt und bleibt im Archiv. Ausgefallene Lektionen und leere Puffer kommen nicht mit.</li>
<li>Nicht kopiert werden auch Probetests, Spitznamen, Klassenziel und Rückmeldungen zu Prüfungen. Daten in Texten (z. B. «bis 12. März») passt du selbst an.</li>
</ul>
<h3>Klasse archivieren</h3>
<p>Klasse → Einstellungen → ${K("Klasse archivieren …")}. Dabei kannst du den Zugang zur Lern-App schliessen. Unten auf der Seite «Archiv» holst du die Klasse zurück. Nach dem Schliessen braucht sie einen neuen Klassencode.</p>`],
  ["live", "Live-Statistik", `
<p>Tab «3 Unterricht» einer Lektion. Während die Klasse ein Arbeitsblatt ausfüllt, siehst du pro Aufgabe, wie viele sie richtig, teilweise, falsch oder noch nicht gelöst haben.</p>
<ul>
<li>Das Feld läuft von selbst, sobald ein ausfüllbares Arbeitsblatt freigegeben ist. Es schaut alle 5 Sekunden nach.</li>
<li><strong>Achtung:</strong> Sind bei einer Aufgabe mindestens 60 % der Antworten falsch, erscheint eine Meldung (ab 4 Antworten). Die Grenze stellst du auf 50, 60 oder 70 %. ${K("Besprochen")} blendet die Meldung aus.</li>
<li>${K("Stopp")} an der Meldung stellt die Ampel auf dem Beamer auf Rot, hält den Timer an und zeigt die Aufgabe gross, ohne Lösung. ${K("Weiter arbeiten")} stellt den Stand von vorher her. Das geschieht nie von selbst. Auf den Geräten der Klasse ändert sich nichts.</li>
<li>Auf eine Aufgabe tippen zeigt, was gewählt wurde, die häufigsten falschen Antworten und die Lösung.</li>
<li>«Teilweise» heisst: mindestens die Hälfte stimmt. Halb Ausgefülltes zählt erst, wenn das Gerät bei einer späteren Aufgabe ist oder abgegeben hat.</li>
<li>Offene Antworten zählen nur als ausgefüllt.</li>
<li>Das Feld ist nur bei dir zu sehen, nie auf dem Beamer. Dafür muss der Beamer als separates Display laufen.</li>
<li>Die Klasse liest auf dem Blatt, dass du schon während dem Ausfüllen mitsiehst.</li>
</ul>
<h3>Datenschutz</h3>
<p>Jedes Gerät bekommt pro Blatt eine zufällige Nummer, sonst würden Korrekturen doppelt zählen. Die App zeigt diese Nummer nicht. Texte aus offenen Aufgaben werden erst mit der Abgabe gesendet. Zwischenstände, die älter als 20 Stunden sind, löscht die App beim nächsten Gebrauch. In die Auswertung kommt nur, was abgegeben wurde.</p>`],
  ["unterricht", "Unterricht mit QR-Code", `
<p>Tab «3 Unterricht» einer Lektion. Die Klasse scannt einen QR-Code und sieht nur, was du freigegeben hast.</p>
<h3>Vorbereiten</h3>
<ol>
<li>${K("QR-Code und Link erstellen")}: Jede Lektion bekommt einen eigenen QR-Code. Der Link daneben ist derselbe Zugang zum Verschicken (${K("Link kopieren")}). Alles ist zuerst gesperrt. Hat die Klasse noch keinen Klassencode, entsteht er dabei.</li>
<li>${K("Aufträge aus dem Ablauf erstellen (Claude)")} schreibt kurze Arbeitsaufträge für die Klasse. Eigene Aufträge, Infos, Zusatzaufgaben, Hausaufgaben und Links ergänzt du mit den Knöpfen daneben.</li>
<li>${K("Vorschau")} beim Freigeben zeigt einen Teil so, wie ihn die Klasse bekommt. ${K("Bearbeiten")} öffnet Unterlagen und Aufträge direkt auf dieser Seite. Digitale Arbeitsblätter ohne Unterlage und Lern-App-Inhalte öffnen ihre eigene Ansicht. PDF und Bilder lassen sich nur ansehen.</li>
<li>${K("Einteilen")}: Du bestimmst, in welcher Phase ein Teil erscheint. ${K("Fertig")} blendet das wieder aus.</li>
<li>Präsentation danach herunterladen: Der QR-Code steht auf der ersten Folie. ${K("QR gross zeigen")} zeigt ihn am Beamer.</li>
</ol>
<h3>Im Unterricht</h3>
<ul>
<li>Am Computer steht alles auf einer Seite: links die Steuerung des Beamers, rechts die Live-Statistik und das Freigeben. Auf dem Handy steht es untereinander. Datum, Dauer, Thema und Status der Lektion findest du in den anderen Tabs.</li>
<li>${K("Nächste Phase freigeben")} schaltet alles aus der nächsten Phase frei, die Schalter einzelne Teile. Die Geräte zeigen es nach etwa 5 Sekunden von selbst.</li>
<li>Schalter nochmals drücken sperrt den Teil wieder. Wer ihn gerade offen hat, kommt zur Übersicht zurück.</li>
<li>Lösungen gibst du nur einzeln frei. Präparation, Methodenerklärung und Notizen zu den Folien sieht die Klasse nie.</li>
<li>Änderst du Material nach der Freigabe, erscheint ${K("Änderung freigeben")}.</li>
<li>Arbeitsblätter füllt die Klasse direkt dort aus und gibt sie ab. ${K("Abgaben zählen")} zeigt, wie viele es sind, ${K("Auswertung")} die Ergebnisse. Lass abgeben, bevor du sperrst: Nicht Abgegebenes kommt nicht in die Auswertung. Gibst du ein digitales Arbeitsblatt oder Lern-App-Inhalte hier frei, erscheinen sie auch in der Lern-App; beim Sperren verschwinden sie auch dort.</li>
</ul>
<h3>Nach der Lektion</h3>
<ul><li>Die Lektion bleibt offen, damit die Klasse Hausaufgaben und Unterlagen findet. ${K("Lektion schliessen")} beendet den Zugang.</li></ul>
<h3>Gut zu wissen</h3>
<ul>
<li>Kein Konto, keine Namen. Wer den Link hat, kommt hinein; du siehst nicht, wer drin ist.</li>
<li>Angefangene Antworten bleiben auf dem Gerät gespeichert, auch nach dem Neuladen. Auf einem anderen Gerät sind sie nicht da.</li>
<li>Hochgeladene PDF und Bilder gibst du wie anderes Material frei, die Klasse sieht die Seiten als Bilder. Dateien, die nur in OneDrive liegen, erscheinen als Link. Ob die Klasse sie öffnen darf, bestimmt die Freigabe in OneDrive.</li>
<li>Es braucht Internet, bei dir und bei der Klasse.</li>
</ul>`],
  ["nach", "Nachbesprechung", `
<p>Tab «4 Nachbesprechung», nachdem du die Lektion gehalten hast.</p>
<ul>
<li>${K("Nachbesprechung beginnen")}: Claude geht die Lektion Phase für Phase mit dir durch (wie lief es, wie lange dauerte es, was machst du nächstes Mal anders). Antworten tippen oder diktieren.</li>
<li>Rechts im <strong>Ergebnis</strong> bewertest du jede Phase (+, ~, −) und trägst die tatsächliche Zeit ein. Claude füllt das beim Zusammenfassen aus; du kannst alles anpassen.</li>
<li>${K("Zusammenfassen und Planung anpassen")}: Claude schlägt Erfahrungen und Anpassungen der nächsten Lektionen vor. Du übernimmst nur, was du willst.</li>
<li>Keine Namen von Schülerinnen und Schülern («eine Schülerin», «drei Gruppen»).</li>
</ul>`],
  ["publ", "Veröffentlichen", `
<p>Tab «5 Veröffentlichen».</p>
<ul>
<li><strong>OneDrive:</strong> Material ankreuzen, Format wählen, hochladen. Ordner: Hauptordner / Fach Klasse / Thema. Lösungen und Dokumente «nur für dich» sind nicht vorausgewählt bzw. nicht in der Liste. Die Freigabe für die Klasse (Link, nur Ansehen) setzt du einmal in OneDrive auf dem Klassen- oder Themenordner. PDF gehen bis etwa 740 KB, HTML bis etwa 930 KB, Word und PowerPoint grösser.</li>
<li><strong>OneNote:</strong> OneNote lässt sich nicht direkt beschreiben. Die App erstellt einen Text mit Zielen und Links; ${K("Kopieren")} und in die Seite der Lektion einfügen.</li>
<li><strong>Lern-App:</strong> Nach der Lektion schlägt Claude mit ${K("Ergänzungen vorschlagen")} anhand der Nachbesprechung neue oder zu entfernende Fragen vor. ${K("Übernehmen")}, dann ${K("Änderungen freigeben")}. Siehe <a href="#hilfe-lerninhalt">Lern-App für die Lektion</a>.</li>
</ul>`],
  ["lernapps", "Lern-App und Sicherung", `
<ul>
<li>Verbunden ist nur das <strong>Lern-App-Gerüst</strong> (<a href="https://alexanderweng-prog.github.io/Lernapp-Geruest/" target="_blank" rel="noopener">online ansehen</a>). Die MuI- und die Sporttheorie-App sind nicht verbunden und bleiben unverändert.</li>
<li>Alles, was in die Lern-App kommt, gibst du hier frei: Inhalte pro Lektion, Arbeitsblätter, «aktuell» oder «Repetition» pro Thema. Es geht über Supabase direkt in die Lern-App, ohne Claude Code.</li>
<li><strong>Sicherung:</strong> Jede Nacht kopiert GitHub alle Lern-App-Daten aus Supabase in ein privates Repo. Einrichten: <a href="#einstellungen">Einstellungen</a> → «Sicherung» → ${K("Schlüssel für die Sicherung erstellen")}, Schlüssel im privaten Repo als Secret <code>LERNAPP_SICHERUNG</code> eintragen. Wiederherstellen macht Claude bei Bedarf von Hand.</li>
<li>Pausiert Supabase (Gratis-Plan nach rund einer Woche ohne Nutzung), bekommen neue Geräte nichts; Geräte, die die Lern-App schon geöffnet haben, behalten den letzten Stand.</li>
</ul>`],
  ["auswertung", "Lern-App-Auswertung", `
<p>Die Lern-App kann anonym melden, welche Aufgaben richtig oder falsch gelöst wurden. So siehst du pro Thema, wo die Klasse Mühe hat. Die Ergebnisse sind <strong>formativ</strong>: freiwillig, unbeaufsichtigt, mehrere Versuche möglich. Sie zeigen Tendenzen und ersetzen keine Prüfung.</p>
<ol>
<li><strong>Einmal:</strong> In claude.ai den Connector «Supabase» verbinden und in dieser App den Zugriff erlauben.</li>
<li>Klasse → Tab «Lern-App-Auswertung» (nur bei Klassen mit «Lern-App verwenden») → ${K("Klassencode erstellen")}.</li>
<li>${K("Link kopieren")} und der Klasse geben, z. B. als QR-Code oder in OneNote. Jedes Gerät öffnet die Lern-App einmal mit diesem Link. Danach meldet es die Ergebnisse, auch wenn die Lern-App später ohne Link geöffnet wird.</li>
<li><strong>Mehrere Fächer:</strong> Öffnen dieselben Lernenden mehrere Klassenlinks (z. B. NuT und MuI), erscheint oben in der Lern-App «Meine Klassen» zum Umschalten. Die Liste liegt nur auf diesem Gerät. Punkte und Pokale gelten für alle Fächer zusammen.</li>
<li>${K("Laden")} zeigt pro Kapitel den Anteil richtiger Antworten und pro Aufgabe die Versuche, «richtig» und «1. Versuch richtig». Schwächste Kapitel und Aufgaben stehen zuoberst.</li>
<li>${K("Mit Claude auswerten")}: Claude nennt Schwachstellen, vermutet Ursachen und schlägt Massnahmen für die nächste Lektion vor. ${K("Als Erfahrung speichern")} legt das Ergebnis unter Erfahrungen ab, damit Claude es beim Planen berücksichtigt.</li>
</ol>
<ul>
<li><strong>Gespeichert</strong> werden nur: Klassencode, Kapitel, Aufgabe (Text), Art der Aufgabe, Modus (Üben, Spielen, Probetest), richtig/falsch, erster Versuch auf diesem Gerät ja/nein, Datum. Keine Namen, kein Login, keine Geräte-Kennung, keine Uhrzeit.</li>
<li>Ausgewertet werden Auswahl-, Mehrfach- und Zuordnungsaufgaben. Offene Antworten (Selbstbewertung) und das Sortier-Rennen nicht.</li>
<li>«1. Versuch» zählt pro Gerät. Wer auf zwei Geräten übt oder den Browser-Speicher löscht, zählt erneut als erster Versuch.</li>
<li>Bei weniger als 5 Versuchen ist eine Aufgabe grau: Die Quote ist dann Zufall.</li>
<li>Die Lern-App zeigt den Lernenden unten einen Hinweis, dass anonym ausgewertet wird. Mit <code>?klasse=aus</code> am Ende der Adresse hört ein Gerät auf zu senden.</li>
<li>${K("Code deaktivieren …")}: Die Lern-App kann für diese Klasse nichts mehr senden. Die bisherigen Daten bleiben in Supabase, sind aber in der App nicht mehr sichtbar.</li>
<li>Gespeichert wird im Supabase-Projekt «NuT Gaming» (Rechenzentrum in Irland). Lernende können dort nur Ergebnisse einfügen, nichts lesen. Lesen kann nur, wer Zugang zu deinem Supabase-Konto hat.</li>
<li>Im Gratis-Plan pausiert Supabase ein Projekt nach rund einer Woche ohne Nutzung. Dann gehen keine Ergebnisse ein, bis du es im Supabase-Dashboard wieder startest.</li>
</ul>`],
  ["probetest", "Probetest vor der Prüfung", `
<p>Pro Prüfung ein Übungstest in der Lern-App, mit Zeit, Punkten und Note.</p>
<ol>
<li>Klasse → Tab «Themen & Prüfungen»: Prüfung anlegen und die Themen ankreuzen.</li>
<li>${K("Probetest mit Claude erstellen")}. Claude nimmt Lernziele, Lernkarten und Unterlagen der Lektionen bis zum Prüfungsdatum und stellt andere Fragen als die Übungen der Lern-App.</li>
<li>«Ansehen und bearbeiten»: Fragen, Antworten, richtige Lösung, Punkte und Zeit ändern, Fragen entfernen.</li>
<li>${K("Für die Lern-App freigeben")}. Die Klasse sieht den Probetest beim nächsten Öffnen auf der Startseite.</li>
</ol>
<ul>
<li>Claude kennt deine richtige Prüfung nicht. Vergleiche beide, damit nicht zufällig die gleichen Fragen vorkommen.</li>
<li>Offene Fragen bewerten die Lernenden selbst mit der Musterlösung. Die Note ist deshalb nur eine Schätzung (Formel: 1 + 5 × Punkte / Maximum, auf Viertelnoten).</li>
<li>Die Lösungen liegen auf dem Gerät. Wer sucht, kann sie finden. Für eine echte Prüfung ist das nicht geeignet.</li>
<li>Die Ergebnisse geschlossener Fragen erscheinen anonym in der Lern-App-Auswertung beim Thema. Die Note bleibt auf dem Gerät.</li>
<li>«Prüfung geschrieben» zieht den Probetest zurück.</li>
</ul>`],
  ["klassenziel", "Klassenziel", `
<p>Die ganze Klasse sammelt richtige Antworten in der Lern-App, z. B. 1’000 bis zur Prüfung. Alle sehen denselben Balken, niemand sieht, wer wie viel beigetragen hat.</p>
<ol>
<li>Klasse → Tab «Lern-App-Auswertung» → «Klassenziel»: Anzahl, Belohnung und Zeitraum eingeben, ${K("Ziel starten")}.</li>
<li>Die Klasse sieht das Ziel auf der Startseite der Lern-App.</li>
<li>Auf dem Beamer: Werkzeug «Klassenziel» einschalten. Der Stand erneuert sich etwa alle 30 Sekunden.</li>
</ol>
<ul>
<li>Es zählen richtige Antworten aus Üben, Lernen & Spielen und Probetest. Offene Fragen und Arbeitsblätter zählen nicht.</li>
<li>Jede Aufgabe zählt höchstens 25-mal pro Tag. Das bremst Durchklicken, verhindert es aber nicht ganz.</li>
<li>Die Lern-App sendet Antworten gebündelt, der Balken kann bis zu einer Minute nachhinken.</li>
<li>Pro Klasse läuft ein Ziel. Für ein neues: Beginn auf heute setzen und speichern.</li>
<li>Erstellst du einen neuen Klassencode, beginnt die Zählung bei null.</li>
</ul>`],
  ["punkte", "Punkte, Pokale, Abzeichen", `
<p>In der Lern-App sammeln die Lernenden Punkte, 5 Pokale und 20 Abzeichen. Dazu gibt es jeden Tag eine Tagesaufgabe, und mit den Punkten schalten sie Fellfarben, Hüte und Brillen für den Hund frei. Klasse → Tab «Lern-App-Auswertung» → «Punkte und Pokale»: ein- oder ausschalten und einstellen, wie viel Prozent mehr Lernen gibt als Spielen (Standard 5 %).</p>
<ul>
<li>«Lernen & Spielen»: 100 Punkte pro richtige Antwort. Üben und Probetest: 100 Punkte plus dein Bonus. Neue Lernkarte: 20 Punkte.</li>
<li>Dieselbe Frage gibt am gleichen Tag nur noch rund 10 Punkte, damit sich Durchklicken nicht lohnt.</li>
<li>Tagesaufgabe: 5 Fragen aus den aktuellen Kapiteln, zuerst solche, die vorher falsch waren oder lange zurückliegen. Falsche kommen am Schluss nochmals. Danach 100 Extrapunkte. Sie erscheint, sobald die Klasse mindestens 5 Auswahl-, Mehrfach- oder Zuordnungsfragen hat.</li>
<li>Für den Hund geben die Lernenden keine Punkte aus: Neues kommt mit der Gesamtzahl dazu.</li>
<li>Schaltest du die Punkte aus, verschwinden auch Tagesaufgabe und Hund gestalten.</li>
<li>Offene Fragen geben keine Punkte, weil sich die Lernenden dort selbst bewerten. Die Spiele geben auch keine, dort zählen Rekorde.</li>
<li>Es verfällt nichts, wenn jemand ein paar Tage nicht lernt.</li>
<li>Alles liegt nur auf dem Gerät: Bei einem Gerätewechsel beginnt die Sammlung neu, und auf einem gemeinsamen Gerät sammeln alle zusammen. Eine geänderte Einstellung gilt für neue Antworten.</li>
</ul>`],
  ["wiederholung", "Wiederholung", `
<p>Aufgaben, die der Klasse schwerfielen, kommen nach einigen Wochen in der Lern-App als Kapitel «Nochmals üben» wieder.</p>
<ol>
<li>Klasse → Tab «Lern-App-Auswertung» → «Wiederholung» → ${K("Fällige Aufgaben suchen")}. Die App nimmt Aufgaben aus der Lern-App und von digitalen Arbeitsblättern mit weniger als 60 % richtig und mindestens 5 Antworten, die länger als die Wartezeit zurückliegen (2 bis 6 Wochen, einstellbar).</li>
<li>Auswahl anpassen. ${K("Mit Claude neue Aufgaben erstellen")} macht zu jeder Aufgabe eine neue mit gleichem Lernziel und dazu kurze Lernkarten. ${K("Gleiche Aufgaben nehmen")} übernimmt sie unverändert.</li>
<li>Entwurf prüfen, Unpassendes mit ✕ entfernen, dann ${K("Für die Lern-App freigeben")}.</li>
</ol>
<ul>
<li>Ohne deine Freigabe sieht die Klasse nichts. Pro Klasse läuft eine Runde; die nächste ersetzt sie.</li>
<li>Bleibt eine Aufgabe auch in der Wiederholung unter 60 %, kommt sie nach der Wartezeit nochmals. Ist sie besser, verschwindet sie aus der Liste.</li>
<li>Lückentexte und Zahlen kann nur Claude umformen. Offene Antworten kommen nicht vor.</li>
<li>Die Ergebnisse sind anonym: Alle bekommen dieselben Aufgaben, nicht jede Person ihre eigenen Fehler.</li>
</ul>`],
  ["woche", "Wochenüberblick", `
<p>Menü «Woche»: alle Lektionen einer Woche mit dem, was noch fehlt. Ab Freitag 14 Uhr zeigt er die nächste Woche, mit ← und → wechselst du.</p>
<ul>
<li><strong>Ablauf fehlt, Material fehlt:</strong> Die Knöpfe daneben führen direkt an die richtige Stelle. Braucht eine Lektion keine Unterlagen (z. B. Sport), tippe auf ${K("Braucht keines")}.</li>
<li><strong>Drucken:</strong> Arbeitsblätter, Dossiers, Merkblätter und Postenkarten mit PDF-Knopf. Abhaken, wenn gedruckt, oder ${K("Nicht drucken")}, wenn die Klasse am Gerät arbeitet.</li>
<li><strong>Bereitlegen:</strong> kommt aus der Spalte «Material» im Ablauf.</li>
<li><strong>Ausserdem:</strong> offene Nachbesprechungen und fällige Wiederholungen. Die Zahl der fälligen Aufgaben stammt von der letzten Suche.</li>
<li>${K("Als Text kopieren")} gibt eine Liste zum Abhaken. Die App schickt keine Erinnerung.</li>
</ul>`],
  ["erfahrungen", "Erfahrungen", `
<ul>
<li>Was in deinem Unterricht funktioniert hat und was nicht, nach Bereichen (Sozialformen, Methoden, Material, Zeitplanung, Klassen).</li>
<li>Einträge entstehen bei der Nachbesprechung, im Gespräch mit Claude oder mit ${K("+ Eintrag")}.</li>
<li>Claude liest diese Liste bei jeder Planung. Veraltete Einträge löschen (✕), damit sie die Planung nicht mehr beeinflussen.</li>
</ul>`],
  ["sprache", "Gespräch mit Claude", `
<p>Der gelbe Knopf ${K("🎙 Mit Claude sprechen")} unten rechts ist auf jeder Seite da. Du kannst dich mit Claude frei über deinen Unterricht unterhalten: Lektionen durchdenken, nach einer schwierigen Stunde reflektieren, Methoden abwägen, Ideen für Material sammeln. Claude kennt deine Klassen, Themen und Lektionen und bezieht sich darauf, gibt ehrliche Einschätzungen und widerspricht auch.</p>
<ul>
<li>Die Antwort erscheint laufend und wird Satz für Satz vorgelesen.</li>
<li>Das Gespräch bleibt gespeichert, auch nach dem Schliessen. ${K("Neues Gespräch")} beginnt von vorn.</li>
<li><strong>Am Computer (Chrome, Edge, Claude-Desktop-App):</strong> ${K("🎙 Sprechen")}, reden, ${K("⏹ Fertig")}. Der Text wird automatisch gesendet (abschaltbar).</li>
<li><strong>Am iPhone/iPad:</strong> Die App versucht, die Spracherkennung des iPhones direkt zu nutzen (${K("🎙 Sprechen")} wie am Computer). Lässt die Claude-App das nicht zu, verschwindet der Knopf mit einem Hinweis. Dann: ins Feld tippen, auf der Tastatur das 🎙 Mikrofon antippen, sprechen, ${K("Senden")}.</li>
<li><strong>Gesprächsmodus</strong> (Häkchen unten im Fenster): Nach jeder Antwort hört die App wieder zu, ohne Tippen. Bei einem Vorschlag genügt «Ja» (übernimmt) oder «Nein» (verwirft). Ob das Gerät das automatische Weiterhören erlaubt, zeigt sich beim Versuch; sonst wieder auf ${K("🎙 Sprechen")} tippen.</li>
<li>Claude weiss, wo du gerade bist. Auf einer Lektion kennt es deren Ablauf und Nachbesprechung, sonst die Klassen und die Lektionen rund um heute.</li>
<li>Fehlt etwas (welche Lektion, wie viele Minuten, welche Bewertung), fragt Claude nach.</li>
<li><strong>Nichts wird gespeichert</strong>, bevor du ${K("Übernehmen")} klickst. ${K("Verwerfen")} lässt alles, wie es ist. ${K("Letzte Übernahme rückgängig machen")} stellt den vorherigen Stand her.</li>
<li><strong>Neues Thema:</strong> Claude fragt, wie viele Lektionen es braucht, und nennt einen Vorschlag. Nach «Übernehmen» teilt die App die Lektionen zu wie bei ${K("+ Thema")}.</li>
<li><strong>Lektion löschen</strong> per Sprache: Claude nennt Datum und Titel, bevor es das Löschen vorschlägt. Hier lässt es sich mit «Rückgängig» wiederherstellen.</li>
<li>Was geht: Klassen, Themen (mit Lektionen), Prüfungen, neue Lektionen und Lektionen löschen, Titel, Ziele, Ablauf, Nachbesprechung, Erfahrungen, Material in Auftrag geben, Jahresplanung als Entwurf ändern (übernehmen musst du in der Zeitleiste). «Neu planen» und «Zusammenfassen» laufen über die Knöpfe.</li>
<li><strong>Vorlesen:</strong> abschaltbar, 🔇 stoppt. Am iPhone mit der Stimme des Geräts; bleibt es stumm, den Lautlos-Schalter prüfen.</li>
</ul>
<p><strong>Beispiele:</strong> «Lege eine Klasse Sport 8b an, Montag eine Lektion, Donnerstag Doppellektion.» · «Plane die Lektion: Einstieg 5 Minuten Blitzlicht, dann 25 Minuten Gruppenpuzzle, Sicherung 15 Minuten.» · «Nachbesprechung: Der Einstieg dauerte 8 Minuten und lief gut, die Gruppenarbeit war zu lang.»</p>`],
  ["einstellungen", "Einstellungen und Daten", `
<ul>
<li><strong>Schuljahr und Ferienplan:</strong> siehe <a href="#hilfe-schuljahr">Schuljahr und Ferienplan</a>.</li>
<li><strong>OneDrive:</strong> Hauptordner für alle Klassen. Es gilt das Microsoft-Konto, das in claude.ai unter Einstellungen → Connectors mit «Microsoft 365» verbunden ist.</li>
<li><strong>Lehrplan:</strong> siehe <a href="#hilfe-lehrplan">Lehrplanbezug</a>.</li>
<li><strong>Methodenkatalog:</strong> siehe <a href="#hilfe-methoden">Methodenkatalog</a>.</li>
<li><strong>Sicherung:</strong> ${K("Vollständige Sicherung herunterladen")} erstellt eine ZIP-Datei mit allen Daten und hochgeladenen Dateien. Im Ordner «Unterlagen» liegt jedes Dokument als HTML und lässt sich ohne Claude öffnen. Mach das vor den Ferien und vor grossen Änderungen.</li>
<li><strong>Wiederherstellen:</strong> ${K("Sicherung einlesen")} und das ZIP wählen (nicht entpacken). Du siehst zuerst, was fehlt und was anders ist. «Nur Fehlendes ergänzen» holt Gelöschtes zurück, «Auch Geändertes zurücksetzen» ersetzt Neueres. Gelöscht wird nichts.</li>
<li>Nicht in der Sicherung: Abgaben der Klasse und Antworten aus der Lern-App. Sie liegen in Supabase. Löschst du ein freigegebenes Arbeitsblatt, sind seine Abgaben weg, auch nach dem Wiederherstellen.</li>
<li>Die Daten liegen bei dieser App in claude.ai und sind privat, solange du die App nicht teilst.</li>
</ul>`],
  ["probleme", "Häufige Probleme", `
<dl>
<dt><strong>«Claude ist in dieser Ansicht nicht verfügbar»</strong></dt><dd>Die App in claude.ai öffnen (nicht als heruntergeladene Datei) und den Zugriff auf Claude erlauben.</dd>
<dt><strong>«Claude ist gerade ausgelastet»</strong></dt><dd>Eine Minute warten, dann nochmals.</dd>
<dt><strong>«Die Antwort war zu lang»</strong></dt><dd>In kleineren Schritten arbeiten: weniger Wünsche auf einmal, ein Dokument statt alle.</dd>
<dt><strong>Jahresplanung erstellt keine Termine</strong></dt><dd>Es fehlen erster/letzter Schultag (Schuljahr oder Klasse) oder die Wochentage der Klasse.</dd>
<dt><strong>Das PDF des Ferienplans lässt sich nicht lesen</strong></dt><dd>Ein Foto (Screenshot) des Plans wählen oder den Text einfügen.</dd>
<dt><strong>Die Jahresplanung ist nicht mehr sichtbar</strong></dt><dd>Sie erscheint nur, solange die Klasse keine Lektionen hat. Einstellungen der Klasse → «Lektionen löschen …».</dd>
<dt><strong>Ein neues Thema bekommt zu wenig Lektionen</strong></dt><dd>Es gibt ab dem Startdatum keine freien Lektionen oder Termine mehr. Früheres Startdatum wählen, Lektionen anderer Themen umstellen (Thema in der Lektion ändern) oder Termine unter «Einstellungen» prüfen.</dd>
<dt><strong>Es wurde nicht alles Material erstellt</strong></dt><dd>Im Kasten «Alles für die Lektion erstellen» steht, was fehlt und warum. ${K("Fehlende nachholen")} macht dort weiter, ohne etwas doppelt zu erstellen. Lass die App dabei offen und das Gerät entsperrt. ${K("Fehlt noch etwas?")} vergleicht den Ablauf mit den Unterlagen und ergänzt die Vorschläge. Bilder und Grafiken kann Claude nicht erstellen, die fügst du unter ${K("Bearbeiten")} ein.</dd>
<dt><strong>«Alles erstellen» ist nicht sichtbar</strong></dt><dd>Die Lektion hat noch keinen Ablauf. Zuerst im Tab «1 Planung» planen.</dd>
<dt><strong>OneDrive-Upload schlägt fehl</strong></dt><dd>In claude.ai den Connector «Microsoft 365» verbinden und den Zugriff in dieser App erlauben.</dd>
<dt><strong>Lern-App-Auswertung: «Supabase-Connector ist nicht verbunden»</strong></dt><dd>In claude.ai unter Einstellungen → Connectors «Supabase» verbinden und den Zugriff in dieser App erlauben.</dd>
<dt><strong>Lern-App-Auswertung: keine neuen Ergebnisse</strong></dt><dd>Prüfen: Haben die Geräte den Link mit Klassencode geöffnet? Ist das Supabase-Projekt pausiert (Supabase-Dashboard)? Ergebnisse werden gesammelt und alle paar Antworten oder beim Verlassen der App gesendet.</dd>
<dt><strong>Kein 🎙-Knopf im Gesprächsfenster</strong></dt><dd>Der Browser oder das Gerät bietet das Diktat nicht an (z. B. iPhone). Das Mikrofon der Tastatur verwenden.</dd>
<dt><strong>Inhalt von Claude stimmt nicht</strong></dt><dd>Claude kann sich irren, besonders bei LP21-Codes und Fachdetails. In Inhalten für die Klasse stehen keine Prüfhinweise. Was Claude nicht sicher weiss, steht im Kasten «Bitte kontrollieren», den nur du siehst; ${K("Kontrolliert")} blendet ihn aus. In deinen eigenen Dokumenten (Planung, Präparation) steht weiterhin «prüfen». Alles vor dem Einsatz lesen.</dd>
</dl>`],
  ["datenschutz", "Datenschutz", `
<ul>
<li><strong>Keine Namen oder Personendaten von Schülerinnen und Schülern</strong> eintragen, auch nicht im Gespräch mit Claude und in der Nachbesprechung.</li>
<li>Texte, die du an Claude schickst (Planung, Nachbesprechung, Gespräch), werden von Claude verarbeitet.</li>
<li>Material für die Klasse geht erst nach deinem Klick in OneDrive und erst nach deiner Freigabe in die Lern-App.</li>
<li><strong>Digitale Arbeitsblätter</strong> sind anonym. Offene Antworten gehen beim Vorkorrigieren an Claude, bei eingeschalteter automatischer Korrektur ohne weiteren Klick. Siehe <a href="#hilfe-arbeitsblatt">Digitale Arbeitsblätter</a>.</li>
<li><strong>Lern-App-Auswertung:</strong> anonym, aber eine Datenbearbeitung bei einem Anbieter ausserhalb der Schule (Supabase, Irland). Vor dem Einsatz mit der Schulleitung klären. Bei kleinen Klassen und wenigen Geräten lassen sich Ergebnisse unter Umständen einzelnen Lernenden zuordnen. Details: <a href="#hilfe-auswertung">Lern-App-Auswertung</a>.</li>
</ul>`],
];
window.__HILFE_KAPITEL = KAPITEL.map(([id, t]) => [id, t]);

function ansicht(ziel) {
  if (ziel) requestAnimationFrame(() => { const el = document.getElementById("h-" + ziel); if (el) el.scrollIntoView({ block: "start" }); });
  return `<p><button class="klein ghost" data-a="hilfe-zurueck">← zurück</button></p>
  <h1>Handbuch</h1>
  <p class="mut">Wie du mit der Unterrichtsplanung arbeitest. Neben den meisten Ansichten führt ein «? Hilfe» direkt zum passenden Abschnitt.</p>
  <nav class="karte flach" aria-label="Inhalt" style="margin:16px 0 24px"><h2 style="margin-top:0">Inhalt</h2>
    <ol style="columns:2 220px;margin:0">${KAPITEL.map(([id, t]) => `<li><a href="#hilfe-${id}">${t}</a></li>`).join("")}</ol></nav>
  ${KAPITEL.map(([id, t, html]) => `<section id="h-${id}" class="hilfe-teil" style="scroll-margin-top:80px;margin-bottom:28px;padding-bottom:12px;border-bottom:1px solid var(--line)">
    <h2>${t}</h2>${html}<p class="klein-t"><a href="#hilfe">↑ zum Inhalt</a></p></section>`).join("")}`;
}
window.__HILFE = ansicht;
P.aktionen["hilfe-zurueck"] = () => { if (history.length > 1) history.back(); else location.hash = "start"; };
// Hilfe-Link zum Abschnitt, der zur aktuellen Ansicht passt
window.__HILFE_LINK = (abschnitt) => `<a class="hilfe-link klein-t" href="#hilfe-${abschnitt}" style="margin-left:auto;align-self:center;white-space:nowrap">? Hilfe</a>`;
if (location.hash.startsWith("#hilfe")) P.render();
}

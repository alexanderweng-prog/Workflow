/* Teil 4: Handbuch. Seite #hilfe, Abschnitte direkt erreichbar über #hilfe-<abschnitt>. */
{
"use strict";
const P = window.__P;

const K = (t) => `<kbd style="border:1px solid var(--line);border-radius:4px;padding:0 5px;background:var(--plane2);font:inherit;font-size:.9em">${t}</kbd>`;
const KAPITEL = [
  ["start", "So läuft es", `
<ol>
<li><strong>Einmal:</strong> <a href="#einstellungen">Einstellungen</a> → Ferienplan als PDF oder Foto einlesen. Übersicht → ${K("+ Klasse / Fach")}, Schultage eintragen, Jahresplanung erstellen.</li>
<li><strong>1 Planung:</strong> ${K("Neu planen mit Claude")} oder selber schreiben.</li>
<li><strong>2 Material:</strong> ${K("+ Neu")} → «Alles aus der Planung».</li>
<li><strong>3 Unterricht:</strong> QR-Code zeigen, Phase für Phase freigeben. Nur hier gibst du etwas für die Klasse frei.</li>
<li><strong>4 Nachbesprechung:</strong> kurz mit Claude durchgehen, zusammenfassen.</li>
</ol>
<p>Die Übersicht zeigt die Woche: was noch geplant, erstellt oder gedruckt werden muss. Ab Freitag 14 Uhr erscheint die nächste Woche. Braucht eine Lektion keine Unterlagen (z. B. Sport), tippe auf ${K("Braucht keines")}.</p>`],
  ["klassen", "Klasse und Jahresplanung", `
<ul>
<li>Eine «Klasse» ist immer Fach + Klasse, z. B. «MuI 7a» und «Sport 7a».</li>
<li><strong>Jahresplanung:</strong> Themen eintragen oder das Inhaltsverzeichnis eines Lehrmittels einlesen, Lektionen pro Thema prüfen, ${K("Jahresplanung vorschlagen")}, Zeitleiste anpassen, ${K("Übernehmen …")}. Vorher zeigt die App, was sich ändert.</li>
<li><strong>Später ändern:</strong> ${K("Jahresplanung bearbeiten")}. Gehaltene Lektionen bleiben fest, Lektionen mit Inhalt wandern mit. ${K("Vorherige Jahresplanung wiederherstellen")} macht es rückgängig.</li>
<li><strong>Lektion fällt aus:</strong> Status auf «fällt aus», dann ${K("Mit Puffer auffangen")}.</li>
<li><strong>Themen und Prüfungen:</strong> Ein Thema ist zugleich ein Kapitel der Lern-App. ${K("+ Thema")} verteilt es auf freie Lektionen. Nach der Prüfung: ${K("Prüfung geschrieben → Themen in Repetition")}.</li>
<li><strong>Löschen</strong> (Lektionen, Klasse) steht in den Einstellungen der Klasse. ${K("Klasse archivieren …")} behält alles.</li>
</ul>`],
  ["planung", "Lektion planen", `
<ul>
<li>Wünsche eintragen, dann ${K("Neu planen mit Claude")}. Claude kennt Jahresplanung, letzte Nachbesprechung, deine Erfahrungen und den Methodenkatalog. Der alte Ablauf lässt sich zurückholen.</li>
<li>Jedes Feld lässt sich ändern. Gespeichert wird von selbst.</li>
<li>Zugeklappt sind Lehrplanbezug, Methoden-Vorschläge, Differenzierung und Hausaufgabe. Daneben steht, ob schon etwas eingetragen ist.</li>
<li><strong>Lehrplan:</strong> Zuerst unter Einstellungen das PDF des Kantons einlesen und prüfen. Danach wählst du Kompetenzen beim Thema oder in der Lektion. Der Wortlaut kommt aus dem PDF, nicht von Claude.</li>
<li><strong>Methodenkatalog</strong> (Einstellungen): eine Methode pro Zeile, <code>Name – Kurzbeschreibung</code>.</li>
</ul>`],
  ["material", "Material", `
<ul>
<li>${K("+ Neu")} ist der einzige Ort zum Erstellen: alles aus der Planung, ein einzelnes Dokument, Üben in der Lern-App, PH-Präparation oder eine eigene Datei.</li>
<li>${K("Öffnen")} zeigt das Dokument. Dort kannst du es bearbeiten oder Claude sagen, was anders sein soll.</li>
<li>${K("Mehr")} hat Word, PowerPoint, PDF, HTML, Original und Löschen. Bei Arbeitsblättern auch die Aufgaben für das Ausfüllen am Gerät.</li>
<li><strong>Punkte kontrollieren:</strong> was Claude nicht sicher weiss. Nur du siehst das. Lies trotzdem alles, bevor du es brauchst.</li>
<li><strong>Bilder:</strong> beim Bearbeiten unter «Darunter einfügen» oder mit Cmd+V / Strg+V. Claude kann keine Bilder erstellen.</li>
<li><strong>Eigene Dateien:</strong> Word und PowerPoint werden bearbeitbar, das genaue Aussehen geht verloren. PDF, Bilder und MP4 bleiben, wie sie sind. Höchstens 32 MB. Videos laufen nur am Beamer.</li>
<li><strong>OneDrive:</strong> unten aufklappen, ankreuzen, hochladen. PDF gehen bis etwa 740 KB. Den Link für die Klasse setzt du einmal in OneDrive auf dem Ordner.</li>
</ul>`],
  ["ph", "Präparation für die PH", `
<ol>
<li>Im Tab «1 Planung» Ablauf erstellen und unter «Lehrplanbezug» Kompetenzen wählen.</li>
<li>Tab «2 Material» → ${K("+ Neu")} → «PH-Präparation». Zuerst ${K("Angaben fürs Deckblatt")}: Namen gehen nicht an Claude.</li>
<li>Danach steht sie unter «Nur für dich», mit einer Liste, was noch offen ist. ${K("Deckblatt auffrischen")} übernimmt neue Unterlagen und Kompetenzen.</li>
</ol>
<p><strong>Grobkonzept:</strong> Klasse → Jahresplanung → «Grobkonzept für die PH». Thema wählen, Kompetenzen ${K("Aus Lehrplan")} holen, ${K("Claude füllt Leeres aus")}, durchlesen, als Word, PDF oder HTML speichern.</p>
<p>Vergleiche die Abkürzungen am Schluss mit dem Merkblatt der PH. Kläre, welche Regeln für KI bei Leistungsnachweisen gelten.</p>`],
  ["arbeitsblatt", "Arbeitsblätter am Gerät", `
<ul>
<li>Jedes Arbeitsblatt mit Aufgaben kann die Klasse am Gerät ausfüllen. «Arbeitsblatt nur am Gerät» gibt es nicht als Dokument, dafür korrigiert es fast alles selbst.</li>
<li><strong>Aufgaben prüfen:</strong> beim Dokument unter ${K("Mehr")}, sonst mit ${K("Öffnen")}. Kontrolliere die Lösungen. Schreibweise: richtige Auswahl mit <code>*</code> am Anfang, Lücken in <code>[eckigen Klammern]</code>, gleichwertige Antworten mit <code>|</code>.</li>
<li><strong>Auswertung:</strong> pro Aufgabe, was gut und schlecht ging. Abgaben sind anonym, eine Note pro Person geht damit nicht.</li>
<li><strong>Freitexte:</strong> Oben erscheint ein gelber Knopf, wenn etwas zu korrigieren ist. Automatisch geht es mit Klasse → Einstellungen → «Freitexte automatisch von Claude korrigieren». Die App muss dafür offen sein. Vergleiche am Anfang etwa 20 Antworten mit deiner Bewertung.</li>
<li><strong>Folgeblätter:</strong> Nach der Abgabe schlägt die App «Nochmals üben» oder «Weiterdenken» vor, Grenze 60 % (einstellbar, kein geprüfter Richtwert). Erstellen in der Ansicht des Arbeitsblatts, beide prüfen, dann mit dem Arbeitsblatt freigeben.</li>
<li>Änderst du ein freigegebenes Blatt, gib im Unterricht die Änderung frei. Frühere Abgaben bleiben.</li>
</ul>`],
  ["unterricht", "Unterricht", `
<ul>
<li>${K("QR-Code und Link erstellen")}: Jede Lektion hat einen eigenen Code. Zuerst ist alles gesperrt.</li>
<li>${K("Nächste Phase freigeben")} oder einzelne Schalter. Die Geräte zeigen es nach etwa 5 Sekunden.</li>
<li>${K("Mehr")} bei einem Teil: Vorschau, Bearbeiten, Auswertung, andere Phase.</li>
<li><strong>Vor dem Sperren abgeben lassen.</strong> Nicht Abgegebenes kommt nicht in die Auswertung.</li>
<li>Arbeitsblätter und Übungen, die du hier freigibst, erscheinen auch in der Lern-App. Beim Sperren verschwinden sie auch dort.</li>
<li>Präparation, Methodenerklärung und Foliennotizen sieht die Klasse nie. Lösungen gibst du nur einzeln frei.</li>
<li><strong>Live-Statistik:</strong> Sind bei einer Aufgabe 60 % der Antworten falsch, kommt eine Meldung. ${K("Stopp")} stellt die Ampel auf Rot und zeigt die Aufgabe am Beamer.</li>
<li>Nach der Lektion bleibt der Zugang offen, bis du ${K("Lektion schliessen")} drückst.</li>
</ul>`],
  ["beamer", "Beamer", `
<ul>
<li>Den Beamer am Mac als separates Display verbinden, nicht synchronisieren. ${K("Beamer in neuem Fenster öffnen")}, Fenster hinüberziehen, Vollbild. Taste H blendet die Steuerung aus und ein.</li>
<li>Steuere im Tab «3 Unterricht»: Phase, was gezeigt wird, eingeschaltete Werkzeuge. Weitere Werkzeuge, Textfeld und Vorlagen stehen hinter ${K("Mehr")}.</li>
<li>Der Beamer zeigt auch Gesperrtes. Zeigst du ein Lösungsblatt, sieht es die Klasse.</li>
<li><strong>${K("Mitschauen starten")}:</strong> Die Geräte zeigen, was auf dem Beamer steht, aber nur Freigegebenes. Bei anderem steht «Schau nach vorne».</li>
<li>Mit ${K("Als Vorlage speichern")} hast du deine Werkzeuge in jeder Lektion.</li>
</ul>`],
  ["nach", "Nachbesprechung und Erfahrungen", `
<ul>
<li>${K("Nachbesprechung beginnen")}: Claude geht die Phasen mit dir durch. ${K("Zusammenfassen und Planung anpassen")} schlägt Erfahrungen und Änderungen für die nächsten Lektionen vor. Du übernimmst nur, was du willst.</li>
<li>Claude liest die <a href="#erfahrungen">Erfahrungen</a> bei jeder Planung. Lösche veraltete. Gesammelt exportieren geht dort als Word, PDF oder HTML, pro Klasse oder für alle.</li>
<li>Unten: Ergänzungen für die Lern-App und der Text für OneNote zum Kopieren.</li>
</ul>`],
  ["auswertung", "Lern-App", `
<ul>
<li>Klasse → Tab «Lern-App» → ${K("Klassencode erstellen")}, Link der Klasse geben. Jedes Gerät öffnet ihn einmal.</li>
<li>${K("Laden")} zeigt, welche Kapitel und Aufgaben Mühe machen. Unter 5 Versuchen ist die Zahl Zufall. Die Ergebnisse sind freiwillig geübt und ersetzen keine Prüfung.</li>
<li><strong>Punkte und Pokale:</strong> ein- und ausschalten, Bonus für Lernen einstellen. Alles liegt nur auf dem Gerät der Lernenden.</li>
<li>Im Gratis-Plan pausiert Supabase nach rund einer Woche ohne Nutzung. Dann kommt nichts Neues an, bis du es dort wieder startest.</li>
<li>Welche Lern-App verbunden ist, steht unter Einstellungen → «Schule und Lern-App».</li>
</ul>`],
  ["zusatz", "Zusatzfunktionen", `
<p><a href="#einstellungen">Einstellungen</a> → «Zusatzfunktionen». Ausgeschaltet sind sie nur versteckt.</p>
<ul>
<li><strong>Gruppen</strong> (Klasse → Gruppen): Spitznamen eingeben, keine echten Namen. Beim Mischen kommen möglichst wenige wieder zusammen. Am Beamer unter «Zeigen».</li>
<li><strong>Wiederholung</strong> (Klasse → Lern-App): Aufgaben unter 60 % richtig kommen nach 2 bis 6 Wochen als «Nochmals üben» wieder.</li>
<li><strong>Probetest</strong> (Klasse → Themen & Prüfungen): Übungstest mit Zeit und geschätzter Note. Claude kennt deine Prüfung nicht. Vergleiche, damit nicht die gleichen Fragen vorkommen. «Prüfung geschrieben» zieht ihn zurück.</li>
<li><strong>Klassenziel</strong> (Klasse → Lern-App): Die Klasse sammelt richtige Antworten, der Balken erscheint in der Lern-App und am Beamer.</li>
</ul>`],
  ["archiv", "Archiv", `
<ul>
<li>Vergangene Lektionen stehen von selbst im <a href="#archiv">Archiv</a>. ${K("Übernehmen …")} kopiert eine Lektion, ${K("Ganzes Thema übernehmen …")} ein Thema, ${K("Ganze Klasse übernehmen …")} ein Schuljahr mit neuen Terminen.</li>
<li>Nicht kopiert werden Abgaben, Ergebnisse und Freigaben.</li>
<li>Archivierte Klassen holst du unten auf der Seite zurück.</li>
</ul>`],
  ["sprache", "Gespräch mit Claude", `
<ul>
<li>Der gelbe Knopf ist überall da. Claude kennt deine Klassen und Lektionen und weiss, wo du gerade bist.</li>
<li>Claude kann Klassen, Themen, Lektionen, Abläufe und Nachbesprechungen eintragen. Gespeichert wird erst mit ${K("Übernehmen")}, rückgängig geht auch.</li>
<li>Beispiel: «Plane die Lektion: 5 Minuten Blitzlicht, 25 Minuten Gruppenpuzzle, 15 Minuten Sicherung.»</li>
<li>iPhone: Fehlt der Knopf ${K("🎙 Sprechen")}, ins Feld tippen und das Mikrofon der Tastatur nehmen. Bleibt die Stimme stumm, den Lautlos-Schalter prüfen.</li>
</ul>`],
  ["sicherung", "Sicherung und Datenschutz", `
<ul>
<li>${K("Vollständige Sicherung herunterladen")} (Einstellungen) vor den Ferien und vor grossen Änderungen. Von selbst sichert die Planungs-App nicht. ${K("Sicherung einlesen")} holt Gelöschtes zurück und löscht nichts.</li>
<li>Die Daten der Lern-App sichert GitHub jede Nacht in dein privates Repo.</li>
<li>Löschst du ein freigegebenes Arbeitsblatt, sind seine Abgaben endgültig weg.</li>
<li>Keine Namen und Personendaten von Schülerinnen und Schülern eintragen, auch nicht im Gespräch. Was du an Claude schickst, wird dort verarbeitet, auch offene Antworten beim Korrigieren.</li>
<li>Die Ergebnisse liegen bei Supabase in Irland. Kläre das vor dem Einsatz mit der Schulleitung. Bei wenigen Geräten lassen sich Antworten eventuell zuordnen.</li>
</ul>`],
  ["probleme", "Häufige Probleme", `
<ul>
<li><strong>Claude, OneDrive oder Supabase nicht verfügbar:</strong> die App in claude.ai öffnen, dort unter Einstellungen → Connectors verbinden, Zugriff erlauben.</li>
<li><strong>Nicht alles Material erstellt:</strong> ${K("Fehlende nachholen")} im Tab «2 Material». App offen und Gerät entsperrt lassen.</li>
<li><strong>Antwort zu lang:</strong> weniger Wünsche auf einmal oder ein Dokument nach dem anderen.</li>
<li><strong>Keine Termine:</strong> Erster und letzter Schultag oder die Wochentage der Klasse fehlen.</li>
<li><strong>Keine neuen Ergebnisse:</strong> Haben die Geräte den Klassenlink geöffnet? Ist Supabase pausiert?</li>
<li><strong>«Nicht gespeichert» unten am Bildschirm:</strong> App offen lassen, sie versucht es weiter.</li>
</ul>`],
];
// Frühere Abschnitte und wo sie jetzt stehen
const JETZT = { schuljahr: "klassen", lehrmittel: "klassen", jahresplanung: "klassen", themen: "klassen", methoden: "planung", lehrplan: "planung", lerninhalt: "material", dateien: "material", publ: "material", folge: "arbeitsblatt", live: "unterricht", erfahrungen: "nach", lernapps: "auswertung", punkte: "auswertung", gruppen: "zusatz", wiederholung: "zusatz", probetest: "zusatz", klassenziel: "zusatz", woche: "start", einstellungen: "sicherung", datenschutz: "sicherung" };
window.__HILFE_KAPITEL = KAPITEL.map(([id, t]) => [id, t]);

function ansicht(ziel) {
  if (ziel) requestAnimationFrame(() => { const el = document.getElementById("h-" + (JETZT[ziel] || ziel)); if (el) el.scrollIntoView({ block: "start" }); });
  return `<p><button class="klein ghost" data-a="hilfe-zurueck">← zurück</button></p>
  <h1>Handbuch</h1>
  <p class="mut">«? Hilfe» neben einer Ansicht führt direkt zum passenden Abschnitt.</p>
  <nav class="karte flach" aria-label="Inhalt" style="margin:16px 0 24px"><h2 style="margin-top:0">Inhalt</h2>
    <ol style="columns:2 220px;margin:0">${KAPITEL.map(([id, t]) => `<li><a href="#hilfe-${id}">${t}</a></li>`).join("")}</ol></nav>
  ${KAPITEL.map(([id, t, html]) => `<section id="h-${id}" class="hilfe-teil" style="scroll-margin-top:80px;margin-bottom:28px;padding-bottom:12px;border-bottom:1px solid var(--line)">
    <h2>${t}</h2>${html}<p class="klein-t"><a href="#hilfe">↑ zum Inhalt</a></p></section>`).join("")}`;
}
window.__HILFE = ansicht;
P.aktionen["hilfe-zurueck"] = () => { if (history.length > 1) history.back(); else location.hash = "start"; };
// Hilfe-Link zum Abschnitt, der zur aktuellen Ansicht passt
window.__HILFE_LINK = (abschnitt) => `<a class="hilfe-link klein-t" href="#hilfe-${JETZT[abschnitt] || abschnitt}" style="margin-left:auto;align-self:center;white-space:nowrap">? Hilfe</a>`;
if (location.hash.startsWith("#hilfe")) P.render();
}

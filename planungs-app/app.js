/* Unterrichtsplanung – Planungs-App
   Daten: db (Artifact-Datenbank). KI: sample. OneDrive: mcp (Microsoft 365). Lern-App-Auswertung: mcp (Supabase). Dateien: docx, pptxgenjs, jspdf (lib/). */
{
"use strict";

// ---------- Grundlagen ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = (n) => String(n).padStart(2, "0");
const isoLokal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const heute = () => isoLokal(new Date());
const alsDatum = (iso) => { const [y, m, d] = String(iso).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const TAGE_LANG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const fmt = (iso, mitTag = true) => { if (!iso) return ""; const d = alsDatum(iso); return `${mitTag ? TAGE[d.getDay()] + " " : ""}${d.getDate()}.${d.getMonth() + 1}.`; };
const fmtLang = (iso) => { if (!iso) return ""; const d = alsDatum(iso); return `${TAGE_LANG[d.getDay()]}, ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`; };
const plusTage = (iso, n) => { const d = alsDatum(iso); d.setDate(d.getDate() + n); return isoLokal(d); };
function kw(iso) { const d = alsDatum(iso); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const j = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - j) / 864e5 + 1) / 7); }
// Kennung eines Kapitels: Die Lern-App kennt nur a-z, 0-9 und Bindestrich
const kapId = (s) => /^[a-z0-9-]{1,60}$/.test(s || "") ? s : slug(s);
const slug = (s) => String(s || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "thema";

let toastT;
function toast(t, ms = 3500) { let el = $(".toast"); if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.append(el); } el.textContent = t; clearTimeout(toastT); toastT = setTimeout(() => el.remove(), ms); }

const SOZIALFORMEN = ["Plenum", "Einzelarbeit", "Partnerarbeit", "Gruppenarbeit", "Halbklasse", "Stationen", "Mannschaften"];
const METHODEN_START = `Einstieg / Aktivierung
ABC-Liste – zu jedem Buchstaben einen Begriff zum Thema notieren
Advance Organizer – Überblick über Lektion oder Thema als Strukturbild zu Beginn
Blitzlicht – reihum ein Satz zu einer Frage, ohne Diskussion
Brainstorming – Ideen sammeln ohne Bewertung, danach ordnen
Concept Cartoon – Figuren mit verschiedenen Vorstellungen, Lernende begründen, wer recht hat
Kartenabfrage – Antworten auf Karten, an der Wand clustern
Mindmap – Thema in der Mitte, Äste mit Unterbegriffen
Stummer Impuls – Bild, Gegenstand oder Zitat ohne Kommentar zeigen
Vier-Ecken-Methode – Lernende stellen sich zu einer von vier Antworten in eine Raumecke
Meinungslinie – Aufstellen auf einer Linie zwischen zwei Positionen
Murmelgruppe / Bienenkorb – kurzer Austausch mit dem Nachbarn
Erarbeitung
Lehrervortrag / Input – kurze, strukturierte Darbietung durch die Lehrperson
Lehrgespräch – fragend-entwickelnd im Plenum
Demonstration – Vorgang vorzeigen, Lernende beobachten mit Auftrag
Experiment – Vermutung, Durchführung, Beobachtung, Auswertung
Fallstudie – an einem konkreten Fall analysieren und entscheiden
Fünf-Schritt-Lesemethode – überfliegen, Fragen stellen, gründlich lesen, zusammenfassen, wiederholen
Reziprokes Lesen – Text in Rollen (Fragen, Klären, Zusammenfassen, Vorhersagen) erschliessen
Gruppenpuzzle – Stammgruppe, Expertengruppe, zurück in die Stammgruppe
Lernen durch Lehren – Lernende erarbeiten einen Teil und erklären ihn der Klasse
Lerntempoduett – wer fertig ist, sucht sich einen fertigen Partner
Mystery – Leitfrage mit Informationskärtchen lösen und Zusammenhänge legen
Partnerinterview – sich gegenseitig befragen und vorstellen
Placemat – einzeln in Feldern notieren, Gruppe einigt sich in der Mitte
Stationenlernen – Aufgaben an Posten in eigener Reihenfolge
Werkstattunterricht – Pflicht- und Wahlaufgaben im eigenen Tempo
Wochenplan – Aufgaben über mehrere Lektionen selbst einteilen
Think-Pair-Share – allein denken, zu zweit austauschen, im Plenum teilen
Expertenbefragung – Fachperson wird von der Klasse befragt
Projektarbeit – Lernende planen und erstellen selbstständig ein Produkt
Webquest – Rechercheauftrag mit vorgegebenen Quellen
Diskussion / Austausch
Fishbowl – Innenkreis diskutiert, Aussenkreis beobachtet, Plätze wechseln
Kugellager – Innen- und Aussenkreis, Gesprächspartner wechseln
Pro-Contra-Debatte – Positionen vorbereiten und strukturiert debattieren
Rollenspiel – Situation in Rollen durchspielen und auswerten
Planspiel – komplexe Situation über längere Zeit in Rollen simulieren
Schreibgespräch – stumme Diskussion auf einem Plakat
Talkshow – Rollen mit Positionen, moderierte Gesprächsrunde
World Café – Tischgruppen wechseln, Gastgeber fasst zusammen
Kopfstandmethode – Frage umkehren («Wie erreichen wir das Gegenteil?»), dann zurückübersetzen
Brainwriting / 6-3-5 – Ideen schriftlich reihum weiterentwickeln
Sicherung / Übung
Concept Map – Begriffe mit beschrifteten Pfeilen verbinden
Strukturlegetechnik – Begriffskarten legen und Beziehungen erklären
Lernplakat – Gruppe hält Ergebnisse auf einem Plakat fest
Galeriegang – Gruppenprodukte aufhängen, Rundgang mit Rückmeldung
Graffiti – Gruppen schreiben rotierend auf Plakate zu Teilfragen
Steckbrief – Informationen in festen Rubriken zusammenfassen
Lernkartei – Begriffe mit Frage und Antwort auf Karten üben
Partnercheck / Tandembogen – Partner fragen sich gegenseitig, Lösung auf dem Blatt
Quiz – kurze Fragerunde analog oder digital (z. B. Kahoot, Lern-App)
Lernrallye – Fragen an Posten im Schulhaus lösen
Rätselparcours / Escape Room – Rätsel lösen, um weiterzukommen
Lernlandkarte – Lernweg und Zusammenhänge als Karte darstellen
Reflexion / Feedback
Ampelmethode – Selbsteinschätzung mit Farbkarten (grün, gelb, rot)
Daumenprobe – Daumen hoch, seitlich oder runter als schnelle Abfrage
Exit-Ticket – kurze schriftliche Frage am Lektionsende
Fünf-Finger-Feedback – Rückmeldung entlang von fünf Fingern
Lerntagebuch – Lernende halten Erkenntnisse und Fragen fest
Peer-Feedback – Rückmeldung zu einem Produkt nach Kriterien
Zielscheibe – Selbsteinschätzung oder Feedback mit Punkten auf einer Scheibe
Sport
Bewegungsaufgabe – offene Aufgabe, Lernende finden eigene Lösungen
Methodische Übungsreihe – vom Leichten zum Schweren zur Zielbewegung
Spiel-Übung-Spiel – Spielsituation, gezielte Übung, Spiel mit neuem Können
Stationentraining / Circuit – Posten mit fester Belastungs- und Pausenzeit
Partnerkorrektur mit Beobachtungsbogen – ein Merkmal beobachten und rückmelden
Videofeedback – Bewegung filmen, mit Musterbild vergleichen
Kleine Spiele – Fang-, Lauf- und Reaktionsspiele zum Aufwärmen oder Abschluss
Wettkampfform – Übung als Staffel, Turnier oder Punktejagd`;
const PHASEN = ["Einstieg", "Erarbeitung", "Übung", "Sicherung", "Ausstieg", "Einlaufen", "Hauptteil", "Spiel", "Ausklang"];
const MATERIALARTEN = { praeparation: "Präparation", praepph: "PH-Präparation", methoden: "Methodenerklärung", arbeitsblatt: "Arbeitsblatt", dossier: "Dossier", loesung: "Lösung", merkblatt: "Merkblatt", postenblatt: "Posten-/Auftragskarten", praesentation: "Präsentation" };
// Dokumente nur für die Lehrperson: nie in OneDrive der Klasse, nie in die Lern-App
const NUR_LP = new Set(["praeparation", "praepph", "methoden"]);
// Punkte sieht die Klasse nur bei Prüfungen und Probeprüfungen, erkannt am Titel. Sonst rechnet die App nur im Hintergrund damit
const mitPunkten = (...titel) => /prüfung|probetest|\btest\b|lernkontrolle/i.test(titel.filter(Boolean).join(" ").replace(/überprüfung|prüfungsvorbereitung|vorbereitung (auf|für) (die |eine )?(prüfung|lernkontrolle|test)/gi, ""));
const ART_REIHE = ["praeparation", "praepph", "methoden"];
const BEREICHE = ["Sozialformen", "Methoden", "Material", "Zeitplanung", "Klassen"];
const STATUS = { geplant: "geplant", gehalten: "gehalten", besprochen: "besprochen", ausfall: "fällt aus" };
// Verbundene Lern-App: Einstellungen → Schule und Lern-App (schule.js)
const lernapp = (k) => (k && !k.lernappAus && window.__SCH?.lernapp()) || "";

// ---------- Daten ----------
const KOLL = ["klassen", "themen", "pruefungen", "lektionen", "material", "erfahrungen", "pakete", "einstellungen", "blaetter", "lerninhalte", "unterricht", "beamer", "lehrplan"];
const S = Object.fromEntries(KOLL.map(k => [k, {}]));
const geladen = new Set();
let db = null, sample = null, mcp = null, downloads = null, diktat = null, tts = null, assets = null;
let dbFehler = "";

const warteschlange = new Map();
function speichern(koll, id, daten) {
  daten = { ...daten, geaendert: Date.now() };
  S[koll][id] = daten;
  if (!db) return Promise.resolve();
  const key = koll + "/" + id;
  const vorher = warteschlange.get(key) || Promise.resolve();
  const jetzt = vorher.catch(() => {}).then(() => { const lang = setTimeout(() => { fehlgeschlagen.set(key, "Das Speichern dauert ungewöhnlich lange."); ungespeichert.add(key); warteschlange.delete(key); warnung(); nochmals(); }, 12000); return db.doc(key).set(S[koll][id] ?? daten).finally(() => clearTimeout(lang)); }).then(() => { if (fehlgeschlagen.delete(key)) { if (!verzoegert.has(key)) ungespeichert.delete(key); warnung(); } }, e => { fehlgeschlagen.set(key, e.code === "quota_exceeded" ? "Der Speicher ist voll." : ""); ungespeichert.add(key); warnung(); nochmals(); throw e; });
  warteschlange.set(key, jetzt);
  return jetzt;
}
const verzoegert = new Map(), ungespeichert = new Set();
// Scheitert das Speichern (z. B. WLAN weg), bleibt die Eingabe hier, ein Hinweis bleibt stehen, und die App versucht es weiter, bis es klappt
const fehlgeschlagen = new Map(); let nochT = null, nochMs = 10000;
function warnung() {
  let el = $("#sp-warn"); if (!fehlgeschlagen.size) { if (el) { el.remove(); toast("Alles gespeichert."); } nochMs = 10000; clearTimeout(nochT); nochT = null; return; }
  if (!el) { el = document.createElement("div"); el.id = "sp-warn"; el.setAttribute("role", "alert"); document.body.append(el); }
  el.innerHTML = `<span><strong>Noch nicht gespeichert.</strong> ${esc([...fehlgeschlagen.values()].find(Boolean) || "Keine Verbindung.")} Lass die App offen, sie versucht es weiter.</span> <button class="klein" data-a="sp-nochmals">Jetzt versuchen</button>`;
}
function nochmals() { if (nochT) return; nochT = setTimeout(() => { nochT = null; nochMs = Math.min(nochMs * 2, 60000); nachholen(); }, nochMs); }
function nachholen() {
  for (const key of [...fehlgeschlagen.keys()]) { const i = key.indexOf("/"), koll = key.slice(0, i), id = key.slice(i + 1); if (S[koll][id]) speichern(koll, id, S[koll][id]).catch(() => {}); else { fehlgeschlagen.delete(key); ungespeichert.delete(key); } }
  warnung();
}
window.addEventListener("online", nachholen);
// Beim Wechseln oder Schliessen der App nicht auf die Verzögerung warten
function sofort() { for (const [key, t] of [...verzoegert]) { clearTimeout(t); verzoegert.delete(key); const i = key.indexOf("/"), koll = key.slice(0, i), id = key.slice(i + 1); if (!S[koll][id]) continue; speichern(koll, id, S[koll][id]).then(() => { if (!verzoegert.has(key)) ungespeichert.delete(key); }, () => {}); } }
document.addEventListener("visibilitychange", () => { if (document.hidden) sofort(); }); window.addEventListener("pagehide", sofort);
window.addEventListener("beforeunload", (ev) => { if (fehlgeschlagen.size || entwurfOffen()) ev.preventDefault(); sofort(); });
function spaeterSpeichern(koll, id) {
  const key = koll + "/" + id; ungespeichert.add(key);
  clearTimeout(verzoegert.get(key));
  const t = setTimeout(() => { if (!S[koll][id]) { verzoegert.delete(key); return ungespeichert.delete(key); } speichern(koll, id, S[koll][id]).catch(() => {}).finally(() => { if (verzoegert.get(key) === t) { verzoegert.delete(key); if (!fehlgeschlagen.has(key)) ungespeichert.delete(key); } }); }, 700);
  verzoegert.set(key, t);
}
async function loeschen(koll, id) { if (window.__UN && S[koll][id]) await window.__UN.vorLoeschen(koll, id, S[koll][id]); const alt = S[koll][id]; if (koll === "lektionen" && S.beamer[id]) await loeschen("beamer", id); delete S[koll][id]; if (db) await db.doc(koll + "/" + id).delete(); if (koll === "material" && alt && window.__MED) await window.__MED.nachLoeschen(alt); }
const hl = (x) => window.__HILFE_LINK ? window.__HILFE_LINK(x) : "";
const anz = (n, e, m) => `${n} ${n === 1 ? e : m}`;
// Archivierte Klassen bleiben gespeichert, erscheinen aber in keiner Übersicht (siehe archiv.js)
const klassenAktiv = () => liste("klassen", k => !k.archiviert);
const lektionAktiv = (l) => !S.klassen[l.klasseId]?.archiviert;
const liste = (koll, filter = () => true) => Object.entries(S[koll]).map(([id, v]) => ({ id, ...v })).filter(filter);
const einst = () => S.einstellungen.allgemein || {};
const methodenKatalog = () => (einst().methoden ?? METHODEN_START).split("\n").map(z => z.trim()).filter(z => z && /\s[–-]\s/.test(z)).map(z => { const [name, ...rest] = z.split(/\s+[–-]\s+/); return { name: name.trim(), text: rest.join(" – ").trim() }; });

// ---------- Zugeklappte Teile ----------
// Selten Gebrauchtes steht hinter einer Zeile. Offen oder zu merkt sich die App bis zum Schliessen. __allesAuf: nur für Tests
const istAuf = (k, start = false) => !!window.__allesAuf || (ui.auf?.[k] ?? start);
const klapp = (k, titel, kurz, inhalt, start) => inhalt ? `<details class="klapp" data-klapp="${esc(k)}" ${istAuf(k, start) ? 'open data-war="1"' : ""}><summary><strong>${esc(titel)}</strong>${kurz ? ` <span class="mut klein-t">${esc(kurz)}</span>` : ""}</summary><div class="klapp-i">${inhalt}</div></details>` : "";
document.addEventListener("toggle", (ev) => { const d = ev.target, k = d.dataset?.klapp; if (!k || d.open === !!d.dataset.war) return; (ui.auf ||= {})[k] = d.open; if (d.open) d.dataset.war = "1"; else delete d.dataset.war; }, true);
const oeffne = (k) => { (ui.auf ||= {})[k] = true; };
// Zusatzfunktionen: sichtbar, wenn eingeschaltet oder schon benutzt
const ZUSATZ = { gruppen: ["Gruppen einteilen", "Gruppen und Teams auslosen, auch auf dem Beamer"], wiederholung: ["Wiederholung", "schwache Aufgaben nach einigen Tagen nochmals stellen"], probetest: ["Probetest", "Übungstest vor einer Prüfung in der Lern-App"], klassenziel: ["Klassenziel", "die Klasse sammelt gemeinsam richtige Antworten"] };
const benutzt = { gruppen: () => Object.keys(S.einstellungen).some(k => k.startsWith("gr-")), wiederholung: () => liste("lerninhalte", x => x.wiederholung).length > 0, probetest: () => liste("lerninhalte", x => x.pruefungId).length > 0, klassenziel: () => Object.keys(S.lerninhalte).some(k => k.startsWith("kz-")) };
const zusatz = (k) => !!window.__allesAuf || (einst().zusatz?.[k] ?? benutzt[k]());

// ---------- Rendern ----------
let renderAusstehend = false;
function formularAktiv() { const a = document.activeElement; return a && $("#app").contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
function planeRender() {
  if (formularAktiv()) { renderAusstehend = true; return; }
  cancelAnimationFrame(planeRender.f); planeRender.f = requestAnimationFrame(render);
}
// Dateiauswahl: Baut sich die Seite neu auf, solange die Auswahl offen ist (am iPhone oft beim Zurückkehren), hängt das Feld nicht mehr
// in der Seite und seine Auswahl ginge ohne Meldung verloren. Dann wird das Feld kurz wieder eingehängt und das Ereignis nachgeholt.
document.addEventListener("click", (ev) => {
  const el = ev.target; if (el?.type !== "file" || el._wacht) return; el._wacht = true;
  el.addEventListener("change", () => { if (el.isConnected) return; el.hidden = true; document.body.append(el); el.dispatchEvent(new Event("change", { bubbles: true })); el.remove(); });
}, true);
document.addEventListener("focusout", () => setTimeout(() => { if (renderAusstehend && !formularAktiv() && !$("#dlg").open) { renderAusstehend = false; render(); } }, 50));

const ui = { klasseTab: "plan", lektionTab: "planung", erfFilter: "", busy: {} };
function route() { let h = location.hash.slice(1) || "start"; if (h === "woche") h = "start"; const m = h.match(/^([a-z]+)-(.+)$/); return m ? { r: m[1], id: m[2] } : { r: h }; }

function render() {
  const { r, id } = route();
  $$("#nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r || (r === "k" || r === "l" || r === "b") && a.dataset.r === "start"));
  const app = $("#app"), be = r === "beamer" && db && window.__BE;
  document.body.classList.toggle("nur-beamer", !!be); if (be) return window.__BE.vollbild(id);
  let html;
  try {
    if (!db && !dbFehler) html = `<p class="mut">Daten werden geladen …</p>`;
    else if (r === "k" && S.klassen[id] && !S.klassen[id].nurArchiv) html = ansichtKlasse(id);
    else if (r === "l" && S.lektionen[id]) html = ansichtLektion(id);
    else if (r === "b" && S.blaetter[id] && window.__BLATT) html = window.__BLATT.ansicht(id);
    else if ((r === "archiv" || r === "k" && S.klassen[id]) && window.__AR) html = window.__AR.ansicht();
    else if (r === "lehrplan" && S.lehrplan[id] && window.__LP) html = window.__LP.ansicht(id);
    else if (r === "erfahrungen") html = ansichtErfahrungen();
    else if (r === "einstellungen") html = ansichtEinstellungen();
    else if (r === "hilfe" || r === "hilfe-") html = window.__HILFE ? window.__HILFE(id) : "";
    else html = ansichtStart();
  } catch (e) { console.error(e); html = `<div class="hinweis fehler">Anzeigefehler: ${esc(e.message)}</div>`; }
  // Fokus und angefangene Eingaben unter «+ Neu» überstehen das Neuzeichnen
  const scroll = window.scrollY, ak = document.activeElement, gleich = app.contains(ak) && ak.dataset.a ? { ...ak.dataset } : null;
  const entwurf = app.dataset.ort === location.hash ? $$("#m-art, #m-titel, #m-wunsch, #alles-wunsch").map(e => [e.id, e.value]) : [];
  app.dataset.ort = location.hash;
  app.innerHTML = (dbFehler ? `<div class="hinweis fehler">${esc(dbFehler)}</div>` : "") + html;
  for (const [i, v] of entwurf) { const e = document.getElementById(i); if (e && v) e.value = v; }
  if (gleich) $$("[data-a]").find(e => app.contains(e) && ["a", "id", "v"].every(k => e.dataset[k] === gleich[k]))?.focus({ preventScroll: true });
  window.scrollTo(0, scroll);
  nachRender(); if (window.__BE) window.__BE.nachRender(); if (window.__LV) window.__LV.nachRender(); if (window.__KO) window.__KO.zeichne();
}
let letzteRoute = "";
window.addEventListener("hashchange", () => { const h = location.hash; if (h !== letzteRoute) { letzteRoute = h; window.scrollTo(0, 0); render(); } });

// ---------- Ansicht: Übersicht ----------
function farbe(k) { return k.farbe || "#d8d8d4"; }
function lektionenVon(kid) { return liste("lektionen", l => l.klasseId === kid).sort((a, b) => (a.datum || "").localeCompare(b.datum || "") || (a.nr || 0) - (b.nr || 0)); }
function themaVon(l) { return l.themaId ? S.themen[l.themaId] : null; }
function klassenName(k) { return k ? `${k.fach} ${k.klasse}` : ""; }

function lektionZeile(l, mitKlasse) {
  const k = S.klassen[l.klasseId], t = themaVon(l);
  return `<a class="lz" href="#l-${esc(l.id)}">
    <span class="punkt" style="background:${esc(farbe(k || {}))}"></span>
    <span style="flex:1 1 220px"><strong>${mitKlasse ? esc(klassenName(k)) + " · " : ""}${esc(l.titel || t?.titel || "Lektion")}</strong><br>
    <span class="mut klein-t">${esc(fmt(l.datum))}${l.dauer ? " · " + esc(l.dauer) + "′" : ""}${t ? " · " + esc(t.titel) : ""}${l.ziel ? " · " + esc(l.ziel) : ""}</span></span>
    <span class="chip ${esc(l.status || "geplant")}">${esc(STATUS[l.status || "geplant"])}</span></a>`;
}

function ansichtStart() {
  const klassen = klassenAktiv().sort((a, b) => klassenName(a).localeCompare(klassenName(b)));
  const h = heute();
  const offen = liste("lektionen", l => l.datum < h && (l.status || "geplant") !== "besprochen" && l.status !== "ausfall" && lektionAktiv(l)).sort((a, b) => b.datum.localeCompare(a.datum)).slice(0, 8);
  const prOffen = pruefungenOffen();
  return `
  <div class="reihe zwischen"><h1>${esc(fmtLang(h))}</h1>${hl("start")}</div>
  ${klassen.length ? `<nav class="reihe kl-schnell" aria-label="Klassen">${klassen.map(k => `<a class="btn klein" href="#k-${esc(k.id)}" style="border-inline-start:6px solid ${esc(farbe(k))}">${esc(klassenName(k))}</a>`).join("")}</nav>` : ""}
  ${prOffen.length ? `<div class="hinweis" id="pr-offen"><strong>${prOffen.length === 1 ? "Eine Prüfung ist" : prOffen.length + " Prüfungen sind"} vorbei, aber noch auf «geplant»:</strong>${prOffen.map(pruefungZeile).join("")}</div>` : ""}
  ${offen.length ? klapp("nb-offen", "Nachbesprechung offen", anz(offen.length, "Lektion", "Lektionen"), offen.map(l => lektionZeile(l, true)).join(""), offen.length < 4) : ""}
  ${klassen.length && window.__WO ? window.__WO.ansicht() : ""}
  <section style="margin-top:28px">
    <div class="reihe zwischen"><h2>Klassen und Fächer</h2><div class="reihe"><button class="pri" data-a="klasse-neu">+ Klasse / Fach</button></div></div>
    ${klassen.length ? `<div class="raster">${klassen.map(klassenKarte).join("")}</div>` :
      `<div class="leer"><p><strong>Noch keine Klasse.</strong></p><p class="mut">Lege für jede Kombination aus Fach und Klasse einen Eintrag an, z. B. «MuI 7a» und «Sport 7a». Danach erstellst du die Jahresplanung.</p><button class="pri" data-a="klasse-neu">Erste Klasse anlegen</button></div>`}
    ${Object.values(S.klassen).some(k => k.archiviert && !k.nurArchiv) ? `<p style="margin-top:14px"><a href="#archiv">Archivierte Klassen ansehen</a></p>` : ""}
  </section>`;
}
// Datum vorbei, aber noch nicht abgeschlossen
const pruefungenOffen = () => liste("pruefungen", p => p.datum && p.datum < heute() && p.status !== "geschrieben" && S.klassen[p.klasseId] && lektionAktiv(p)).sort((a, b) => a.datum.localeCompare(b.datum));
const pruefungZeile = (p) => `<div class="reihe zwischen" style="margin-top:6px"><span>${esc(klassenName(S.klassen[p.klasseId]))}: ${esc(p.titel || "Prüfung")}, ${esc(fmt(p.datum))}</span><button class="klein" data-a="pr-zu" data-id="${esc(p.klasseId)}">Abschliessen oder Datum ändern</button></div>`;
function klassenKarte(k) {
  const ls = lektionenVon(k.id).filter(l => l.status !== "ausfall");
  const fertig = ls.filter(l => l.status === "gehalten" || l.status === "besprochen").length;
  const naechste = ls.find(l => l.datum >= heute());
  const pr = liste("pruefungen", p => p.klasseId === k.id && p.status !== "geschrieben" && p.datum >= heute()).sort((a, b) => a.datum.localeCompare(b.datum))[0];
  return `<a class="karte" href="#k-${esc(k.id)}" style="text-decoration:none;border-top:6px solid ${esc(farbe(k))}">
    <h3>${esc(klassenName(k))}</h3>
    <p class="mut klein-t">${esc(k.schuljahr || "")}${lernapp(k) ? " · Lern-App verbunden" : ""}</p>
    <div class="balken" aria-label="${fertig} von ${ls.length} Lektionen gehalten"><span style="width:${ls.length ? Math.round(100 * fertig / ls.length) : 0}%"></span></div>
    <p class="klein-t">${fertig} von ${ls.length} Lektionen gehalten</p>
    <p class="klein-t">${naechste ? `Nächste: ${esc(fmt(naechste.datum))} · ${esc(themaVon(naechste)?.titel || naechste.titel || "")}` : "Keine kommende Lektion"}</p>
    ${pr ? `<p class="klein-t"><strong>Prüfung ${esc(fmt(pr.datum))}:</strong> ${esc(pr.titel)}</p>` : ""}
  </a>`;
}

// ---------- Ansicht: Klasse ----------
function ansichtKlasse(id) {
  const k = S.klassen[id];
  const tabs = [["plan", "Jahresplanung"], ["themen", "Themen & Prüfungen"], ...(lernapp(k) && window.__AUSW ? [["ausw", "Lern-App"]] : []), ...(window.__GR && zusatz("gruppen") ? [["gruppen", "Gruppen"]] : []), ["einst", "Einstellungen"]];
  if (ui.klasseTab === "gruppen" && !zusatz("gruppen")) ui.klasseTab = "plan";
  if (ui.klasseTab === "ausw" && !(lernapp(k) && window.__AUSW)) ui.klasseTab = "plan";
  let inhalt = "";
  if (ui.klasseTab === "themen") inhalt = klasseThemen(id);
  else if (ui.klasseTab === "ausw") inhalt = window.__AUSW.ansicht(id);
  else if (ui.klasseTab === "gruppen" && window.__GR) inhalt = window.__GR.ansicht(id);
  else if (ui.klasseTab === "einst") inhalt = klasseEinstellungen(id);
  else inhalt = klassePlan(id);
  return `<p class="klein-t"><a href="#start">← Übersicht</a></p>
  <div class="reihe zwischen"><h1 style="border-inline-start:10px solid ${esc(farbe(k))};padding-inline-start:12px">${esc(klassenName(k))}</h1><span class="mut">${esc(k.schuljahr || "")}</span></div>
  <div class="tabs" role="tablist">${tabs.map(([t, n]) => `<button role="tab" aria-selected="${ui.klasseTab === t}" class="${ui.klasseTab === t ? "on" : ""}" data-a="ktab" data-v="${t}">${n}</button>`).join("")}${hl({ plan: "jahresplanung", themen: "themen", ausw: "auswertung", gruppen: "gruppen", einst: "klassen" }[ui.klasseTab] || "klassen")}</div>
  ${window.__AR ? window.__AR.banner(id) : ""}${inhalt}`;
}

function klassePlan(id) {
  const k = S.klassen[id];
  if (k.jpEntwurf && window.__JAHR) return window.__JAHR.entwurfAnsicht(id);
  const ls = lektionenVon(id);
  const sj = S.einstellungen.schuljahr || {}, kStart = k.start || sj.start, kEnde = k.ende || sj.ende;
  if (!ls.length) return `
    <div class="karte flach">
      <h2>Jahresplanung erstellen</h2>
      ${window.__UE ? `<p>${window.__UE.knopf(`data-nach="${esc(id)}"`, "Aus einer früheren Klasse übernehmen …")}</p>` : ""}
      <p>Die Termine rechnet die App aus Schuljahr, Ferienplan und Wochentagen (${esc(fmt(kStart, false))}${kStart ? kStart.slice(0, 4) : "?"} bis ${esc(fmt(kEnde, false))}${kEnde ? kEnde.slice(0, 4) : "?"}, ${esc((k.tage || []).map(t => TAGE[t.tag] + " " + t.dauer + "′").join(", ") || "keine Wochentage")}, ${(sj.ferien || []).length} Einträge im Ferienplan).
      Claude schlägt die Verteilung vor, die App prüft sie, du passt sie an und übernimmst.</p>
      ${!(sj.ferien || []).length ? `<div class="hinweis">Noch kein Ferienplan: unter <a href="#einstellungen">Einstellungen → Schuljahr und Ferienplan</a> einmal für alle Klassen hochladen.</div>` : ""}
      ${!kStart || !kEnde || !(k.tage || []).length ? `<div class="hinweis">Zuerst Schuljahresbeginn und -ende (Einstellungen der App) und die Wochentage (Einstellungen der Klasse) eintragen.</div>` : ""}
      ${window.__JAHR ? window.__JAHR.abschnittUebersicht(k, id) : ""}
      ${window.__LM ? window.__LM.karte(id, "plan") : ""}
      <div class="feld"><label for="jp-themen">Themen in gewünschter Reihenfolge, mit Lehrmittel oder Kapitel, wenn vorhanden</label>
        <textarea id="jp-themen" rows="6" placeholder="z. B.&#10;Internet: Aufbau, IP-Adresse, Router&#10;Online-Bewertungen&#10;Künstliche Intelligenz&#10;Programmieren mit Scratch">${esc(k.jpThemen || "")}</textarea></div>
      <div class="feld"><label for="jp-pruef">Prüfungen (Anzahl, ungefähre Termine, welche Themen)</label>
        <textarea id="jp-pruef" rows="3" placeholder="z. B. eine Prüfung vor den Herbstferien zu Internet und Bewertungen, eine im Januar zu KI">${esc(k.jpPruef || "")}</textarea></div>
      <div class="feld"><label for="jp-wunsch">Weitere Wünsche (Projektwochen, Schwerpunkte, Klasse)</label>
        <textarea id="jp-wunsch" rows="2">${esc(k.jpWunsch || "")}</textarea></div>
      ${window.__TH ? window.__TH.jpSchritt(k, id) : ""}
    </div>`;
  const nachKw = new Map();
  for (const l of ls) { const key = l.datum ? `${alsDatum(l.datum).getFullYear()}-${pad(kw(l.datum))}` : "ohne"; if (!nachKw.has(key)) nachKw.set(key, []); nachKw.get(key).push(l); }
  const prs = liste("pruefungen", p => p.klasseId === id);
  const gehalten = ls.filter(l => l.status === "gehalten" || l.status === "besprochen").length;
  return `
  <div class="reihe zwischen" style="margin-bottom:10px">
    <p class="mut" style="margin:0">${gehalten} von ${ls.filter(l => l.status !== "ausfall").length} Lektionen gehalten · ${liste("themen", t => t.klasseId === id).length} Themen · ${prs.length} Prüfungen</p>
    <div class="reihe"><button class="klein" data-a="lektion-neu">+ Lektion</button><button class="klein" data-a="jp-export">Als Text kopieren</button></div>
  </div>
  ${window.__JAHR ? window.__JAHR.planKopf(id) : ""}
  ${window.__GK ? window.__GK.box(id) : ""}
  ${[...nachKw.entries()].map(([key, arr]) => {
    const pr = prs.filter(p => arr.some(l => kw(l.datum) === kw(p.datum) && l.datum.slice(0, 4) === p.datum.slice(0, 4)));
    return `<div class="woche"><div><strong>KW ${esc(key.split("-")[1] || "")}</strong><br><span class="mut klein-t">${esc(fmt(arr[0].datum, false))}</span></div>
    <div>${arr.map(l => lektionZeile(l, false)).join("")}${pr.map(p => `<p class="klein-t"><span class="chip besprochen">Prüfung ${esc(fmt(p.datum))}</span> ${esc(p.titel)}</p>`).join("")}</div></div>`;
  }).join("")}`;
}

function klasseThemen(id) {
  const ts = liste("themen", t => t.klasseId === id).sort((a, b) => (a.reihe || 0) - (b.reihe || 0));
  const prs = liste("pruefungen", p => p.klasseId === id).sort((a, b) => (a.datum || "").localeCompare(b.datum || ""));
  const ls = lektionenVon(id);
  return `
  <section>
    <div class="reihe zwischen"><h2>Themen</h2><button class="klein" data-a="thema-neu">+ Thema</button></div>
    <p class="mut klein-t">Ein Thema ist ein Kapitel der Lern-App. Kapitel werden nach Themen gebildet, nicht nach Terminen.</p>
    ${window.__LM ? window.__LM.karte(id, "themen") : ""}
    ${ts.length ? `<table class="stack"><thead><tr><th>Thema</th><th>Kapitel-id</th><th>LP 21</th><th>Lektionen</th><th>Lern-App</th><th></th></tr></thead><tbody>
    ${ts.map(t => { const n = ls.filter(l => l.themaId === t.id); const g = n.filter(l => l.status === "gehalten" || l.status === "besprochen").length;
      return `<tr><td><input data-b="themen|${esc(t.id)}|titel" value="${esc(t.titel)}" aria-label="Titel">${t.buch != null ? `<input class="klein-t" style="margin-top:4px" data-b="themen|${esc(t.id)}|buch" value="${esc(t.buch)}" placeholder="Lehrmittel, Seiten" aria-label="Lehrmittel und Seiten zu ${esc(t.titel)}">` : ""}</td>
      <td><input data-b="themen|${esc(t.id)}|kapitelId" value="${esc(t.kapitelId)}" aria-label="Kapitel-id" pattern="[a-z0-9-]+"></td>
      <td><input data-b="themen|${esc(t.id)}|lp21" value="${esc(t.lp21 || "")}" aria-label="LP 21">${window.__LP ? window.__LP.knopfThema(t.id) : ""}</td>
      <td>${g} / ${n.length}</td><td><button class="klein ${t.bereich === "repetition" ? "" : "ghost"}" data-a="thema-bereich" data-id="${esc(t.id)}" title="Bereich in der Lern-App umschalten" aria-label="Lern-App-Bereich: ${t.bereich === "repetition" ? "Repetition" : "aktuell"}, umschalten">${t.bereich === "repetition" ? "Repetition" : "aktuell"} ⇄</button></td>
      <td><div class="reihe" style="flex-wrap:nowrap"><button class="klein" data-a="thema-verteilen" data-id="${esc(t.id)}">Lektionen verteilen</button><button class="klein ghost" data-a="thema-weg" data-id="${esc(t.id)}" aria-label="Thema löschen">✕</button></div></td></tr>`; }).join("")}
    </tbody></table>` : `<p class="mut">Noch keine Themen.</p>`}
  </section>
  <section style="margin-top:28px">
    <div class="reihe zwischen"><h2>Prüfungen</h2><button class="klein" data-a="pruefung-neu">+ Prüfung</button></div>
    ${prs.length ? prs.map(p => `<div class="karte" style="margin-bottom:10px">
      <div class="zwei"><div class="feld"><label>Titel</label><input data-b="pruefungen|${esc(p.id)}|titel" value="${esc(p.titel)}"></div>
      <div class="feld"><label>Datum</label><input type="date" data-b="pruefungen|${esc(p.id)}|datum" value="${esc(p.datum || "")}"></div></div>
      <fieldset style="border:0;padding:0;margin:0 0 10px"><legend class="mut klein-t">Themen der Prüfung</legend><div class="reihe">
      ${ts.map(t => `<label class="chip" style="color:inherit"><input type="checkbox" style="width:auto" data-a="pruefung-thema" data-id="${esc(p.id)}" data-v="${esc(t.id)}" ${(p.themen || []).includes(t.id) ? "checked" : ""}> ${esc(t.titel)}</label>`).join("") || '<span class="mut">Zuerst Themen anlegen.</span>'}</div></fieldset>
      <div class="reihe zwischen"><span class="chip ${p.status === "geschrieben" ? "besprochen" : ""}">${p.status === "geschrieben" ? "geschrieben" : "geplant"}</span>
      <div class="reihe">${p.status !== "geschrieben" ? `<button class="klein akzent" data-a="pruefung-fertig" data-id="${esc(p.id)}">Prüfung geschrieben → Themen in Repetition</button>` : ""}
      <button class="klein ghost" data-a="pruefung-weg" data-id="${esc(p.id)}">Löschen</button></div></div>${window.__PT && zusatz("probetest") ? window.__PT.karte(p.id) : ""}</div>`).join("") : `<p class="mut">Noch keine Prüfungen.</p>`}
    ${window.__PT ? window.__PT.verwaist(id) : ""}
  </section>`;
}

function klasseEinstellungen(id) {
  const k = S.klassen[id];
  const tage = k.tage || [];
  return `<div class="zwei">
  <div>
    <div class="zwei"><div class="feld"><label for="k-fach">Fach</label><input id="k-fach" list="faecher" data-b="klassen|${esc(id)}|fach" value="${esc(k.fach)}"><datalist id="faecher"><option>MuI</option><option>Sport</option><option>NuT</option></datalist></div>
    <div class="feld"><label for="k-kl">Klasse</label><input id="k-kl" data-b="klassen|${esc(id)}|klasse" value="${esc(k.klasse)}"></div></div>
    <div class="zwei"><div class="feld"><label for="k-sj">Schuljahr</label><input id="k-sj" data-b="klassen|${esc(id)}|schuljahr" value="${esc(k.schuljahr || "")}" placeholder="2026/27"></div>
    <div class="feld"><label for="k-farbe">Farbe</label><input id="k-farbe" type="color" data-b="klassen|${esc(id)}|farbe" value="${esc(k.farbe || "#d8d8d4")}" style="height:44px"></div></div>
    <div class="zwei"><div class="feld"><label for="k-start">Erster Schultag</label><input id="k-start" type="date" data-b="klassen|${esc(id)}|start" value="${esc(k.start || "")}"></div>
    <div class="feld"><label for="k-ende">Letzter Schultag</label><input id="k-ende" type="date" data-b="klassen|${esc(id)}|ende" value="${esc(k.ende || "")}"></div></div>
    <fieldset class="feld" style="border:1px solid var(--line);border-radius:8px"><legend>Lektionen pro Wochentag</legend>
      ${[1, 2, 3, 4, 5].map(t => { const e = tage.find(x => x.tag === t); return `<div class="reihe" style="margin:4px 0"><span style="width:110px">${TAGE_LANG[t]}</span>
      <select data-a="k-tag" data-v="${t}" aria-label="${TAGE_LANG[t]}"><option value="0">keine</option><option value="45" ${e?.dauer === 45 ? "selected" : ""}>1 Lektion (45′)</option><option value="90" ${e?.dauer === 90 ? "selected" : ""}>Doppellektion (90′)</option></select></div>`; }).join("")}
    </fieldset>
  </div>
  <div>
    <div class="feld"><label for="k-ferien">Ferien und Ausfälle (eine Zeile pro Eintrag: TT.MM.JJJJ–TT.MM.JJJJ Bezeichnung)</label>
      <textarea id="k-ferien" rows="7" data-b="klassen|${esc(id)}|ferien" placeholder="04.10.2026-18.10.2026 Herbstferien&#10;24.12.2026-03.01.2027 Weihnachtsferien">${esc(k.ferien || "")}</textarea>
      <p class="mut klein-t">Der Ferienplan für alle Klassen gehört unter <a href="#einstellungen">Einstellungen → Schuljahr und Ferienplan</a>. Hier nur, was zusätzlich nur diese Klasse betrifft (z. B. Lager, Exkursion). Leere Felder «Erster/Letzter Schultag» übernehmen das Schuljahr.</p></div>
    <div class="feld"><label style="display:flex;align-items:center;gap:10px"><input type="checkbox" style="width:22px;height:22px;min-height:0;flex:none;margin:0" data-a="k-lernapp" ${lernapp(k) ? "checked" : ""} ${window.__SCH.lernapp() ? "" : "disabled"}> Lern-App verwenden</label>
      <p class="mut klein-t">${window.__SCH.lernapp() ? `Verbunden: <code>${esc(window.__SCH.lernapp())}</code>. Andere Lern-Apps bleiben unverändert.` : "Noch keine Lern-App eingetragen: Einstellungen → «Schule und Lern-App»."}</p></div>
    ${lernapp(k) && window.__KO ? `<div class="feld"><label style="display:flex;align-items:center;gap:10px"><input type="checkbox" style="width:22px;height:22px;min-height:0;flex:none;margin:0" data-a="k-autokorr" ${k.autoKorr ? "checked" : ""}> Freitexte automatisch von Claude korrigieren</label>
      <p class="mut klein-t">Solange diese App geöffnet ist. Die Antworten gehen ohne weiteren Klick an Claude. Unsichere bleiben bei «zu korrigieren». Nicht für Noten. <a href="#hilfe-arbeitsblatt">Mehr dazu</a></p></div>` : ""}
    <div class="feld"><label for="k-notiz">Notizen zur Klasse (ohne Namen von Schüler/innen)</label><textarea id="k-notiz" data-b="klassen|${esc(id)}|notiz">${esc(k.notiz || "")}</textarea></div>
  </div></div>
  <div class="reihe" style="margin-top:16px"><button data-a="termine-neu">Termine neu berechnen</button><button class="ghost" data-a="lektionen-alle-weg">Lektionen löschen …</button>${window.__AR && !k.archiviert ? `<button data-a="ar-k-weg">Klasse archivieren …</button>` : ""}<button class="ghost" data-a="klasse-weg">Klasse löschen …</button></div>`;
}

// ---------- Ansicht: Lektion ----------
function ansichtLektion(id) {
  const l = S.lektionen[id], k = S.klassen[l.klasseId] || {}, t = themaVon(l);
  const ts = liste("themen", x => x.klasseId === l.klasseId).sort((a, b) => (a.reihe || 0) - (b.reihe || 0));
  const tabs = [["planung", "1 Planung"], ["material", "2 Material"], ...(window.__UN ? [["unterricht", "3 Unterricht"]] : []), ["nach", "4 Nachbesprechung"]];
  let inhalt;
  if (ui.lektionTab === "material") inhalt = lektionMaterial(id);
  else if (ui.lektionTab === "unterricht" && window.__UN) inhalt = window.__UN.ansicht(id);
  else if (ui.lektionTab === "nach") inhalt = lektionNach(id);
  else inhalt = lektionPlanung(id);
  const ls = lektionenVon(l.klasseId), i = ls.findIndex(x => x.id === id);
  return `<p class="klein-t"><a href="#k-${esc(l.klasseId)}">← ${esc(klassenName(k))}</a></p>
  <div class="reihe zwischen"><h1>${esc(l.titel || t?.titel || "Lektion")}</h1>
    <div class="reihe">${i > 0 ? `<a class="btn klein" href="#l-${esc(ls[i - 1].id)}" aria-label="Vorherige Lektion">←</a>` : ""}${i < ls.length - 1 ? `<a class="btn klein" href="#l-${esc(ls[i + 1].id)}" aria-label="Nächste Lektion">→</a>` : ""}${window.__AR ? window.__AR.knopf(id) : ""}${ui.lektionTab === "planung" || window.__allesAuf ? `<button class="klein ghost" data-a="lektion-weg" aria-label="Lektion löschen" title="Lektion löschen">🗑 Löschen</button>` : ""}</div></div>
  ${ui.lektionTab === "planung" || window.__allesAuf ? `<div class="reihe l-kopf" style="margin-bottom:6px">
    <input type="date" data-b="lektionen|${esc(id)}|datum" value="${esc(l.datum || "")}" style="width:auto" aria-label="Datum">
    <select data-b="lektionen|${esc(id)}|dauer" style="width:auto" aria-label="Dauer"><option value="45" ${+l.dauer !== 90 ? "selected" : ""}>45′</option><option value="90" ${+l.dauer === 90 ? "selected" : ""}>90′</option></select>
    <select data-b="lektionen|${esc(id)}|themaId" style="width:auto;max-width:260px" aria-label="Thema"><option value="">– Thema –</option>${ts.map(x => `<option value="${esc(x.id)}" ${x.id === l.themaId ? "selected" : ""}>${esc(x.titel)}</option>`).join("")}</select>
    <select data-b="lektionen|${esc(id)}|status" style="width:auto" aria-label="Status">${Object.entries(STATUS).map(([v, n]) => `<option value="${v}" ${(l.status || "geplant") === v ? "selected" : ""}>${n}</option>`).join("")}</select>
    <span class="mut">${esc(fmtLang(l.datum))}</span>${t?.buch ? `<span class="chip" title="Lehrmittel zum Thema">📖 ${esc(t.buch)}</span>` : ""}
  </div>` : `<p class="mut l-kopf">${[esc(fmtLang(l.datum)), +l.dauer === 90 ? "90′" : "45′", esc(t?.titel || "ohne Thema"), esc(STATUS[l.status || "geplant"])].join(" · ")}</p>`}
  <div class="tabs" role="tablist">${tabs.map(([v, n]) => `<button role="tab" aria-selected="${ui.lektionTab === v}" class="${ui.lektionTab === v ? "on" : ""}" data-a="ltab" data-v="${v}">${n}</button>`).join("")}${hl({ planung: "planung", material: "material", unterricht: "unterricht", nach: "nach" }[ui.lektionTab] || "planung")}</div>
  ${inhalt}`;
}

function methodenBox(id) {
  const l = S.lektionen[id], vs = l.methodenVorschlaege || [], ph = l.phasen || [];
  return `<section class="karte">
    <div class="reihe zwischen"><h2 style="margin:0">Methoden-Vorschläge</h2>
    <button data-a="meth-ki" ${ui.busy["meth" + id] ? "disabled" : ""}>${ui.busy["meth" + id] ? '<span class="lade"></span> Claude wählt …' : vs.length ? "Neue Vorschläge" : "3–5 Methoden vorschlagen"}</button></div>
    <p class="mut klein-t">Aus deinem Methodenkatalog (Einstellungen), passend zu Zielen, Phasen und Erfahrungen.</p>
    ${vs.map((v, i) => `<div class="methode">
      <div class="reihe zwischen"><strong>${esc(v.methode)}</strong><span class="chip">${esc(v.phase || "")}${v.sozialform ? " · " + esc(v.sozialform) : ""}${v.minuten ? " · " + esc(v.minuten) + "′" : ""}</span></div>
      ${v.imKatalog === false ? `<p class="klein-t" style="color:var(--schlecht)">Nicht im Katalog, bitte prüfen.</p>` : ""}
      <p class="klein-t" style="margin:4px 0">${esc(v.warum || "")}</p>
      ${v.ablauf ? `<p class="klein-t mut" style="margin:4px 0">${esc(v.ablauf)}</p>` : ""}
      <div class="reihe"><select id="meth-ph-${i}" aria-label="Phase wählen">${ph.map((p, j) => `<option value="${j}" ${(p.phase || "").toLowerCase() === (v.phase || "").toLowerCase() ? "selected" : ""}>${esc(p.phase || "Phase " + (j + 1))}</option>`).join("")}<option value="neu" ${ph.some(p => (p.phase || "").toLowerCase() === (v.phase || "").toLowerCase()) ? "" : "selected"}>als neue Phase</option></select>
      <button class="klein" data-a="meth-ok" data-v="${i}">Übernehmen</button></div>
    </div>`).join("")}
  </section>`;
}
function lektionPlanung(id) {
  const l = S.lektionen[id];
  const ph = l.phasen || [];
  const summe = ph.reduce((s, p) => s + (+p.minuten || 0), 0), dauer = +l.dauer || 45;
  return `
  ${window.__AR ? window.__AR.herkunft(id) : ""}
  <div class="karte flach" style="margin-bottom:18px">
    <div class="feld"><label for="pl-wunsch">Wünsche an die Planung (Methode, Sozialform, vorhandenes Material, was in der Klasse los ist)</label>
    <textarea id="pl-wunsch" rows="2" data-b="lektionen|${esc(id)}|wunsch">${esc(l.wunsch || "")}</textarea></div>
    <button class="pri" data-a="plan-ki" ${ui.busy["plan" + id] ? "disabled" : ""}>${ui.busy["plan" + id] ? '<span class="lade"></span> Claude plant …' : l.aus?.ablauf && ph.length ? "Mit Claude anpassen" : ph.length ? "Neu planen mit Claude" : "Mit Claude planen"}</button>
    ${window.__AR ? `<button data-a="ar-suchen">Aus dem Archiv übernehmen</button>` : ""}
    <span class="mut klein-t">Berücksichtigt Jahresplanung, letzte Nachbesprechung und deine Erfahrungen.</span>
    ${l.planVorher ? `<div class="hinweis" id="plan-vorher" style="margin:12px 0 0"><p style="margin:0 0 8px">Claude hat die Planung ersetzt (${esc(fmtZeit(l.planVorher.zeit))}). Die vorherige mit ${anz((l.planVorher.phasen || []).length, "Phase", "Phasen")} ist noch da.</p><div class="reihe"><button class="klein" data-a="plan-zurueck">Vorherige zurückholen</button><button class="klein ghost" data-a="plan-behalten">Diese behalten</button></div></div>` : ""}
  </div>
  <div class="zwei">
    <div class="feld"><label for="pl-titel">Titel der Lektion</label><input id="pl-titel" data-b="lektionen|${esc(id)}|titel" value="${esc(l.titel || "")}"></div>
    <div class="feld"><label for="pl-ziel">Ziel in einem Satz (für die Jahresplanung)</label><input id="pl-ziel" data-b="lektionen|${esc(id)}|ziel" value="${esc(l.ziel || "")}"></div>
  </div>
  <div class="feld"><label for="pl-ziele">Lernziele (eine Zeile pro Ziel: Die SuS können …)</label><textarea id="pl-ziele" rows="3" data-b="lektionen|${esc(id)}|ziele">${esc(l.ziele || "")}</textarea></div>
  ${window.__LP ? klapp("lp-" + id, "Lehrplanbezug", ((n) => n ? anz(n, "Kompetenz", "Kompetenzen") : "keine Kompetenz gewählt")(window.__LP.kompVon(l).length), window.__LP.boxLektion(id)) : ""}
  <div class="reihe zwischen"><h2>Ablauf</h2><span class="${summe === dauer ? "mut" : ""}" ${summe !== dauer ? 'style="color:var(--schlecht)"' : ""}>${summe}′ von ${dauer}′</span></div>
  <div class="scroll"><table class="phasen stack"><thead><tr><th style="width:130px">Phase</th><th style="width:70px">Min.</th><th>Inhalt / Auftrag</th><th style="width:150px">Sozialform</th><th style="width:160px">Methode</th><th style="width:150px">Material</th><th style="width:90px"></th></tr></thead><tbody>
  ${ph.map((p, i) => `<tr>
    <td><input list="phasenliste" data-b="lektionen|${esc(id)}|phasen.${i}.phase" value="${esc(p.phase)}" aria-label="Phase"></td>
    <td><input type="number" min="1" max="90" data-b="lektionen|${esc(id)}|phasen.${i}.minuten" value="${esc(p.minuten)}" aria-label="Minuten"></td>
    <td><textarea data-b="lektionen|${esc(id)}|phasen.${i}.inhalt" aria-label="Inhalt">${esc(p.inhalt)}</textarea></td>
    <td><input list="sozialliste" data-b="lektionen|${esc(id)}|phasen.${i}.sozialform" value="${esc(p.sozialform)}" aria-label="Sozialform"></td>
    <td><input data-b="lektionen|${esc(id)}|phasen.${i}.methode" value="${esc(p.methode)}" aria-label="Methode"></td>
    <td><input data-b="lektionen|${esc(id)}|phasen.${i}.material" value="${esc(p.material)}" aria-label="Material"></td>
    <td><div class="reihe" style="gap:2px"><button class="klein ghost" data-a="ph-hoch" data-v="${i}" aria-label="nach oben" ${i ? "" : "disabled"}>↑</button><button class="klein ghost" data-a="ph-weg" data-v="${i}" aria-label="Phase löschen">✕</button></div></td>
  </tr>`).join("")}
  </tbody></table></div>
  <datalist id="phasenliste">${PHASEN.map(p => `<option>${p}</option>`).join("")}</datalist>
  <datalist id="sozialliste">${SOZIALFORMEN.map(p => `<option>${p}</option>`).join("")}</datalist>
  <button class="klein" data-a="ph-neu" style="margin:8px 0 18px">+ Phase</button>
  ${klapp("meth-" + id, "Methoden-Vorschläge", (l.methodenVorschlaege || []).length ? anz(l.methodenVorschlaege.length, "Vorschlag", "Vorschläge") : "aus deinem Katalog", methodenBox(id))}
  ${klapp("diff-" + id, "Differenzierung und Hausaufgabe", [l.differenzierung && "Differenzierung", l.hausaufgabe && "Hausaufgabe"].filter(Boolean).join(" und ") ? [l.differenzierung && "Differenzierung", l.hausaufgabe && "Hausaufgabe"].filter(Boolean).join(" und ") + " eingetragen" : "leer", `<div class="zwei">
    <div class="feld"><label for="pl-diff">Differenzierung</label><textarea id="pl-diff" data-b="lektionen|${esc(id)}|differenzierung">${esc(l.differenzierung || "")}</textarea></div>
    <div class="feld"><label for="pl-ha">Hausaufgabe / Sicherheit und Organisation</label><textarea id="pl-ha" data-b="lektionen|${esc(id)}|hausaufgabe">${esc(l.hausaufgabe || "")}</textarea></div>
  </div>`)}
  ${l.materialVorschlaege?.length ? `<div class="hinweis"><strong>Material laut Planung:</strong> ${l.materialVorschlaege.map(m => esc(MATERIALARTEN[m.art] || m.art) + " «" + esc(m.titel) + "»").join(", ")}. <button class="klein" data-a="ltab" data-v="material">Zum Material</button></div>` : ""}`;
}

function lektionMaterial(id) {
  const l = S.lektionen[id], nach = (a, b) => (a.erstellt || 0) - (b.erstellt || 0), rang = (m) => { const i = ART_REIHE.indexOf(m.art); return i < 0 ? 9 : i; };
  const ms = liste("material", m => m.lektionId === id), fuerDich = (m) => NUR_LP.has(m.art) || m.art === "loesung";
  const klasse = ms.filter(m => !fuerDich(m)).sort(nach), dich = ms.filter(fuerDich).sort((a, b) => rang(a) - rang(b) || nach(a, b));
  const blaetter = window.__BLATT ? window.__BLATT.zeilen(id) : "", app = window.__LI ? window.__LI.karte(id) : "", eig = eigeneDateien(id);
  const hoch = klasse.filter(m => m.onedriveUrl).length;
  return `
  ${window.__KP.status(id)}
  ${neuesMaterial(id, !ms.length && !blaetter && !app)}
  <h2 class="mat-t">Für die Klasse</h2>
  ${klasse.length || blaetter || app ? klasse.map(materialKarte).join("") + blaetter + app + `<p class="mut klein-t">Freigeben für die Klasse: Tab «3 Unterricht».</p>` : `<p class="mut">Noch kein Material.</p>`}
  ${dich.length ? klapp("dich-" + id, "Nur für dich", dich.map(m => m.art === "loesung" ? "Lösung" : MATERIALARTEN[m.art]).filter((x, i, a) => a.indexOf(x) === i).join(", ") + ` (${dich.length})`, (window.__PH && dich.some(m => m.art === "praepph") ? window.__PH.box(id) : "") + dich.map(materialKarte).join("")) : ""}
  ${klasse.length || eig.length || dich.length ? klapp("od-" + id, "In OneDrive hochladen", eig.length ? `${anz(eig.length, "Datei", "Dateien")} noch nicht hochgeladen` : hoch ? `${hoch} von ${klasse.length} hochgeladen` : "", oneDrive(id)) : ""}
  ${window.__D ? klapp("stil", "Aussehen der Unterlagen", "Stil, Farbe und Schrift für das Thema", window.__D.karte(id)) : ""}`;
}
// Ein einziger Ort zum Erstellen: «+ Neu», dann die Art wählen
function neuesMaterial(id, leer) {
  const l = S.lektionen[id], ph = (l.phasen || []).length, vs = window.__KP.offene(id), busy = ui.busy["alles" + id];
  const arten = [["plan", "Alles aus der Planung"], ["dok", "Einzelnes Dokument"], ...(window.__LI?.neu(id) ? [["app", "Üben in der Lern-App"]] : []), ...(window.__PH && ph && !liste("material", m => m.lektionId === id && m.art === "praepph").length ? [["ph", "PH-Präparation"]] : []), ...(window.__MED ? [["datei", "Eigene Datei"]] : [])];
  const wahl = ui.matNeu?.[id] ?? (leer ? "plan" : ""), an = arten.some(([v]) => v === wahl) ? wahl : "", zeig = (v) => window.__allesAuf || an === v;
  const FORM = {
    plan: () => !ph ? `<p class="mut">Zuerst im Tab «1 Planung» den Ablauf erstellen. Daraus entstehen die Unterlagen.</p>` : `
      <p>${vs.length ? `Noch nicht erstellt: ${vs.map(v => esc((MATERIALARTEN[v.art] || v.art) + " «" + v.titel + "»")).join(", ")}.` : "Alles, was in der Planung steht, ist erstellt."}</p>
      ${window.__KP.loesFeld(id)}
      <div class="feld" style="margin-top:8px"><label for="alles-wunsch">Wünsche für alle Dokumente (optional)</label><input id="alles-wunsch" placeholder="z. B. einfache Sprache, 2 Niveaus, Bezug zum Lehrmittel"></div>
      <div class="reihe"><button class="pri" data-a="alles-ki" ${busy ? "disabled" : ""}>${busy ? '<span class="lade"></span> ' + esc(ui.allesStatus?.[id] || "Claude erstellt …") : "Alles erstellen"}</button>${window.__KP.fehltKnopf(id)}</div>`,
    dok: () => { const b = ui.busy["mat" + id] || ui.busy["blatt" + id]; return `
      ${vs.length ? `<p class="klein-t">Aus der Planung: ${vs.map((v, i) => `<button class="klein" data-a="mat-vorschlag" data-v="${i}">${esc(MATERIALARTEN[v.art] || v.art)}: ${esc(v.titel)}</button>`).join(" ")}</p>` : ""}
      <div class="zwei"><div class="feld"><label for="m-art">Art</label><select id="m-art">${Object.entries(MATERIALARTEN).filter(([v]) => !/^praep/.test(v)).flatMap(([v, n]) => v === "arbeitsblatt" ? [[v, n], ["digital", "Arbeitsblatt nur am Gerät (Lernkontrolle)"]] : v === "methoden" ? [] : [[v, n]]).concat([["methoden", "Methodenerklärung (nur für dich)"]]).map(([v, n]) => `<option value="${v}">${n}</option>`).join("")}</select></div>
      <div class="feld"><label for="m-titel">Titel</label><input id="m-titel" placeholder="z. B. Phishing-Mails erkennen"></div></div>
      <div class="feld"><label for="m-wunsch">Wünsche (Umfang, Niveau, Aufgabentypen, Bezug zu Lehrmittel)</label><textarea id="m-wunsch" rows="2"></textarea></div>
      <div class="reihe"><button class="pri" data-a="mat-ki" ${b ? "disabled" : ""}>${b ? '<span class="lade"></span> Claude erstellt …' : "Mit Claude erstellen"}</button><button data-a="mat-leer">Leer beginnen</button></div>
      <p class="mut klein-t" style="margin:8px 0 0">Ein Arbeitsblatt lässt sich drucken und am Gerät ausfüllen. «Nur am Gerät» korrigiert sich ganz selbst.</p>`; },
    app: () => window.__LI.neu(id), ph: () => window.__PH.box(id), datei: () => window.__MED.karteHoch(id)
  };
  if (!an && !window.__allesAuf) return `<div class="reihe" style="margin-bottom:14px"><button class="pri" data-a="mn" data-v="${vs.length && ph ? "plan" : "dok"}">+ Neu</button>${vs.length ? `<span class="klein-t">${anz(vs.length, "Unterlage aus der Planung fehlt", "Unterlagen aus der Planung fehlen")} noch</span>` : ""}</div>`;
  return `<section class="karte mat-neu" id="mat-neu"><div class="reihe zwischen"><h2>Neues Material</h2>${leer ? "" : `<button class="klein ghost" data-a="mn" data-v="">Schliessen</button>`}</div>
    <div class="wahl" role="group" aria-label="Was erstellen?">${arten.map(([v, n]) => `<button data-a="mn" data-v="${v}" aria-pressed="${an === v}">${n}</button>`).join("")}</div>
    ${arten.map(([v]) => zeig(v) ? `<div class="mn-form">${FORM[v]()}</div>` : "").join("")}</section>`;
}
const neuFertig = (id) => { if (ui.matNeu) ui.matNeu[id] = ""; };
const eigene = new Map(); // lektionId -> File[]
const eigeneDateien = (id) => eigene.get(id) || [];

function materialKarte(m) {
  const praes = m.art === "praesentation", i = m.inhalt || {}, offen = ui.offen === m.id, bearb = ui.bearbeiten === m.id, id = esc(m.id), lp = NUR_LP.has(m.art), d = m.datei;
  const frei = S.unterricht[m.lektionId]?.frei?.["m:" + m.id]?.an, dl = (v, n) => `<button class="klein" data-a="dl" data-id="${id}" data-v="${v}">${n}</button>`;
  const mehr = `<div class="reihe mat-mehr">${d ? window.__MED.dateiKnoepfe(m) : `${praes ? dl("pptx", "PowerPoint") : dl("docx", "Word")}${dl("pdf", "PDF")}${dl("html", "HTML")}${m.original ? `<button class="klein ghost" data-a="mat-original" data-id="${id}">Original</button>` : ""}`}
      <button class="klein ghost" data-a="mat-weg" data-id="${id}" aria-label="${esc(m.titel)} löschen">Löschen</button></div>${window.__BLATT && !bearb && !d ? window.__BLATT.materialZeile(m.id) : ""}`;
  return `<article class="karte mat-k" ${offen || bearb ? 'data-offen="1"' : ""}>
    <div class="reihe zwischen"><div class="mat-n"><strong>${esc(m.titel)}</strong><br><span class="mut klein-t">${esc(d ? window.__MED.dateiArt(m) : MATERIALARTEN[m.art] || m.art || "Datei")}${m.onedriveUrl && /^https:\/\//.test(m.onedriveUrl) ? ` · <a href="${esc(m.onedriveUrl)}">in OneDrive</a>` : ""}</span>${frei ? ` <span class="chip gehalten">freigegeben</span>` : ""}</div>
    <div class="reihe">${m.inhalt || d ? `<button class="klein" data-a="mat-zeigen" data-id="${id}" aria-expanded="${offen}">${offen ? "Zuklappen" : "Öffnen"}</button>` : ""}<button class="klein ghost" data-a="mat-mehr" data-id="${id}" aria-expanded="${istAuf("mm-" + m.id)}">Mehr</button></div></div>
    ${istAuf("mm-" + m.id) ? mehr : ""}
    ${m.inhalt && !lp ? window.__PR.kasten("material", m.id, m.inhalt) : ""}
    ${bearb ? editor(m) : m.inhalt && (offen || window.__allesAuf) ? `<div class="reihe" style="margin-top:12px"><button data-a="mat-edit" data-id="${id}">Bearbeiten</button>${m.vorher ? `<button class="ghost" data-a="mat-undo" data-id="${id}">Letzte Änderung rückgängig</button><span class="mut klein-t">geändert ${esc(fmtZeit(m.geaendertInhalt))}</span>` : ""}</div>` : ""}
    ${!bearb && offen ? d ? window.__MED.dateiAnsicht(m) : `<div style="margin-top:12px">
      <div class="feld"><label for="rev-${id}">Was soll Claude ändern?</label><textarea id="rev-${id}" rows="2" placeholder="z. B. Aufgabe 3 einfacher, eine Zuordnungsaufgabe ergänzen"></textarea></div>
      <div class="reihe" style="margin-bottom:14px"><button data-a="mat-rev" data-id="${id}" ${ui.busy["rev" + m.id] ? "disabled" : ""}>${ui.busy["rev" + m.id] ? '<span class="lade"></span> Claude überarbeitet …' : "Überarbeiten"}</button>
      ${m.art !== "loesung" && !praes && !lp ? `<button data-a="mat-loesung" data-id="${id}" ${ui.busy["loe" + m.id] ? "disabled" : ""}>${ui.busy["loe" + m.id] ? '<span class="lade"></span> …' : "Lösung dazu erstellen"}</button>` : ""}</div>
      ${praes ? folienVorschau(i) : dokVorschau(i, mitPunkten(m.titel, i.titel))}</div>` : ""}
  </article>`;
}
const fmtZeit = (t) => t ? new Date(t).toLocaleString("de-CH", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
const ABSCHNITT_TYPEN = { text: "Text", liste: "Liste", merke: "Merke", tabelle: "Tabelle", formel: "Formel", aufgabe: "Aufgabe", bild: "Bild", link: "Link", video: "Video" };
// Editor: arbeitet auf ui.entwurf (Kopie des Inhalts), gespeichert wird erst mit «Speichern»
function editor(m) {
  const d = ui.entwurf || {}, praes = m.art === "praesentation";
  const f = (pfad, wert, typ = "text", label = "", zeilen = 2) => `<div class="feld"><label>${esc(label)}</label>${typ === "einzeilig" ? `<input data-ed="${pfad}" value="${esc(wert ?? "")}">` : typ === "zahl" ? `<input type="number" min="0" data-ed="${pfad}" data-edt="zahl" value="${esc(wert ?? "")}" style="max-width:120px">` : `<textarea rows="${zeilen}" data-ed="${pfad}" ${typ === "zeilen" ? 'data-edt="zeilen"' : typ === "tabelle" ? 'data-edt="tabelle"' : ""}>${esc(wert ?? "")}</textarea>`}</div>`;
  const knopf = (i, n) => `<div class="reihe" style="gap:4px"><button class="klein ghost" data-a="ed-hoch" data-v="${i}" ${i ? "" : "disabled"} aria-label="nach oben">↑</button><button class="klein ghost" data-a="ed-runter" data-v="${i}" ${i < (d.folien || d.abschnitte || []).length - 1 ? "" : "disabled"} aria-label="nach unten">↓</button><button class="klein ghost" data-a="ed-weg" data-v="${i}" aria-label="entfernen">✕</button></div>`;
  const teile = praes
    ? (d.folien || []).map((s, i) => `<fieldset class="ed-teil" data-teil="${i}"><div class="reihe zwischen"><strong>Folie ${i + 1}</strong>${knopf(i)}</div>
        ${f(`folien.${i}.titel`, s.titel, "einzeilig", "Titel")}
        <div class="reihe"><div class="feld"><label for="ed-lay-${i}">Aufbau</label><select id="ed-lay-${i}" data-ed="folien.${i}.layout" style="width:auto">${[["liste", "Aufzählung"], ["zahl", "Grosse Zahl"], ["ablauf", "Ablauf mit Pfeilen (2–5 Punkte)"]].map(([v, n]) => `<option value="${v}" ${(s.layout || "liste") === v ? "selected" : ""}>${n}</option>`).join("")}</select></div>${f(`folien.${i}.zahl`, s.zahl, "einzeilig", "Grosse Zahl oder Kernbegriff (nur für «Grosse Zahl»)")}</div>
        ${f(`folien.${i}.punkte`, (s.punkte || []).join("\n"), "zeilen", "Punkte (eine Zeile pro Punkt)", 4)}${f(`folien.${i}.notiz`, s.notiz, "text", "Sprechernotiz")}${window.__MED.editorFelder(s, i, f, "folien")}<button class="klein ghost" data-a="ed-neu" data-v="folie" data-nach="${i}">+ Folie darunter</button></fieldset>`).join("")
    : (d.abschnitte || []).map((x, i) => `<fieldset class="ed-teil" data-teil="${i}"><div class="reihe zwischen"><strong>${esc(ABSCHNITT_TYPEN[x.typ] || "Text")}</strong>${knopf(i)}</div>
        ${!["merke", "aufgabe", "bild", "link", "video"].includes(x.typ) ? f(`abschnitte.${i}.ueberschrift`, x.ueberschrift, "einzeilig", "Überschrift") : ""}
        ${x.typ === "liste" ? f(`abschnitte.${i}.punkte`, (x.punkte || []).join("\n"), "zeilen", "Punkte (eine Zeile pro Punkt)", 5)
          : x.typ === "tabelle" ? f(`abschnitte.${i}`, [...(x.ohneKopf ? [] : [x.kopf || []]), ...(x.zeilen || [])].map(z => z.join(" | ")).join("\n"), "tabelle", `Tabelle: ${x.ohneKopf ? "" : "erste Zeile = Kopf, "}Spalten mit | trennen${m.art === "praepph" ? ", ⏎ = neue Zeile, **fett** = Titel einer Phase" : ""}`, 8)
          : x.typ === "aufgabe" ? f(`abschnitte.${i}.text`, x.text, "text", "Auftrag", 3) + f(`abschnitte.${i}.optionen`, (x.optionen || []).join("\n"), "zeilen", "Antworten zum Ankreuzen (optional, eine pro Zeile)", 3)
              + `<div class="reihe">${mitPunkten(m.titel, d.titel) ? f(`abschnitte.${i}.punkte`, x.punkte, "zahl", "Punkte") : ""}${f(`abschnitte.${i}.linien`, x.linien, "zahl", "Schreiblinien")}</div>` + f(`abschnitte.${i}.loesung`, x.loesung, "text", "Lösung (optional)")
          : window.__MED.editorFelder(x, i, f, "abschnitte") || f(`abschnitte.${i}.text`, x.text, "text", "Text", 4)}<div class="reihe ed-dazu"><span class="mut klein-t">Darunter einfügen:</span>${Object.entries(ABSCHNITT_TYPEN).map(([v, n]) => `<button class="klein ghost" data-a="ed-neu" data-typ="${v}" data-nach="${i}">+ ${n}</button>`).join("")}</div></fieldset>`).join("");
  return `<div class="editor" style="margin-top:12px">
    ${f("titel", d.titel, "einzeilig", "Titel")}${f("untertitel", d.untertitel, "einzeilig", "Untertitel")}
    ${teile}
    <div class="reihe" style="margin:10px 0">${praes ? `<button class="klein" data-a="ed-neu" data-v="folie">+ Folie</button>` : `<select id="ed-typ" style="width:auto" aria-label="Art des neuen Abschnitts">${Object.entries(ABSCHNITT_TYPEN).map(([v, n]) => `<option value="${v}">${n}</option>`).join("")}</select><button class="klein" data-a="ed-neu">+ Abschnitt</button>`}</div>
    <p class="mut klein-t">Bilder kannst du auch kopieren und hier einfügen (Cmd+V oder Strg+V).</p>
    <div class="reihe ed-leiste"><button class="pri" data-a="ed-save" data-id="${esc(m.id)}" ${ui.busy.edbild ? "disabled" : ""}>Speichern</button><button class="ghost" data-a="ed-abbr">Abbrechen</button></div>
  </div>`;
}
function dokVorschau(d, pkt) {
  let n = 0;
  return `<div class="vorschau"><h2>${esc(d.titel)}</h2>${d.untertitel ? `<p class="mut">${esc(d.untertitel)}</p>` : ""}
  ${(d.abschnitte || []).map(a => {
    if (["bild", "link", "video"].includes(a.typ)) return window.__MED.ansehen(a);
    if (a.typ === "merke") return `<div class="merke"><strong>Merke:</strong> ${esc(a.text)}</div>`;
    if (a.typ === "aufgabe") { n++; return `<p><strong>Aufgabe ${n}${pkt && a.punkte ? ` (${esc(a.punkte)} P.)` : ""}:</strong> ${esc(a.text)}</p>${(a.optionen || []).length ? `<ul>${a.optionen.map(o => `<li>☐ ${esc(o)}</li>`).join("")}</ul>` : ""}${a.loesung ? `<p class="klein-t"><em>Lösung: ${esc(a.loesung)}</em></p>` : ""}${"<div class='linie'></div>".repeat(Math.min(+a.linien || 0, 6))}`; }
    if (a.typ === "liste") return `${a.ueberschrift ? `<h3>${esc(a.ueberschrift)}</h3>` : ""}<ul>${(a.punkte || []).map(p => `<li>${esc(p)}</li>`).join("")}</ul>`;
    if (a.typ === "tabelle") return `${a.ueberschrift ? `<h3>${esc(a.ueberschrift)}</h3>` : ""}<div class="scroll"><table><thead><tr>${(a.kopf || []).map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${(a.zeilen || []).map(z => `<tr>${z.map(c => { const t = esc(c).replace(/\s*⏎\s*/g, "<br>"), b = /^\*\*(.*)\*\*$/.exec(t); return `<td>${b ? `<strong>${b[1]}</strong>` : t}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
    return `${a.ueberschrift ? `<h3>${esc(a.ueberschrift)}</h3>` : ""}<p>${esc(a.text)}</p>`;
  }).join("")}</div>`;
}
function folienVorschau(d) {
  return `<div class="raster">${[{ titel: d.titel, punkte: d.untertitel ? [d.untertitel] : [] }, ...(d.folien || [])].map((f, i) => `<div class="folie"><span class="mut klein-t">${i + 1}</span><h4>${esc(f.titel)}</h4>${f.layout === "zahl" && f.zahl ? `<p style="font-size:28px;font-weight:700;margin:0">${esc(f.zahl)}</p>` : ""}<ul class="klein-t">${(f.punkte || []).map(p => `<li>${esc(p)}</li>`).join("")}</ul>${window.__MED.ansehen(f)}</div>`).join("")}</div>`;
}

function lektionNach(id) {
  const l = S.lektionen[id], fb = l.feedback || {};
  const chat = fb.chat || [];
  const ph = l.phasen || [];
  const z = ui.zusammenfassung?.lektionId === id ? ui.zusammenfassung : null;
  return `
  <div class="hinweis">Keine Namen von Schüler/innen nennen («eine Schülerin», «drei Gruppen»). Das Gespräch wird bei der Lektion gespeichert.</div>
  <div class="zwei">
  <section class="karte">
    <h2>Gespräch mit Claude</h2>
    <div class="chat" id="chat" aria-live="polite">${chat.length ? chat.map(m => `<div class="msg ${m.role === "user" ? "ich" : "ai"}">${esc(m.content)}</div>`).join("") : `<p class="mut">Claude geht die Lektion Phase für Phase mit dir durch: wie sie lief, wie lange sie dauerte, was du nächstes Mal anders machst.</p>`}
      ${ui.busy["chat" + id] ? `<div class="msg ai" id="chat-live"><span class="lade"></span></div>` : ""}</div>
    ${chat.length ? `<div class="feld" style="margin-top:10px"><label for="chat-in">Deine Antwort</label><textarea id="chat-in" rows="3"></textarea></div>
      <div class="reihe"><button class="pri" data-a="chat-senden" ${ui.busy["chat" + id] ? "disabled" : ""}>Senden</button>
      <button data-a="diktat" id="mic" hidden>🎙 Diktieren</button>
      <button class="ghost" data-a="chat-neu">Gespräch neu beginnen</button></div>`
      : `<button class="pri" data-a="chat-start" ${ui.busy["chat" + id] || !ph.length ? "disabled" : ""}>Nachbesprechung beginnen</button>${!ph.length ? `<p class="mut klein-t">Die Lektion hat noch keinen Ablauf. Trage unter «Planung» die Phasen ein, wie sie tatsächlich waren.</p>` : ""}`}
  </section>
  <section>
    <h2>Ergebnis</h2>
    <p class="mut klein-t">Füllt Claude beim Zusammenfassen aus. Du kannst alles direkt anpassen.</p>
    <table class="stack"><thead><tr><th>Phase</th><th>Bewertung</th><th>Beobachtung</th></tr></thead><tbody>
    ${ph.map((p, i) => { const f = (fb.phasen || [])[i] || {}; return `<tr><td>${esc(p.phase)}<br><span class="mut klein-t">${esc(p.sozialform)} · ${esc(p.methode)}</span></td>
      <td><div class="bew" role="group" aria-label="Bewertung ${esc(p.phase)}">${[["+", "plus"], ["~", "mitte"], ["−", "minus"]].map(([z, c]) => `<button class="klein ${c} ${f.bewertung === z ? "an" : ""}" data-a="bew" data-v="${i}" data-z="${z}" aria-pressed="${f.bewertung === z}">${z}</button>`).join("")}</div>
      <input type="number" min="0" data-b="lektionen|${esc(id)}|feedback.phasen.${i}.zeitReal" value="${esc(f.zeitReal ?? "")}" placeholder="Min. real" aria-label="Zeit real" style="margin-top:6px"></td>
      <td><textarea data-b="lektionen|${esc(id)}|feedback.phasen.${i}.beobachtung" aria-label="Beobachtung" rows="2">${esc(f.beobachtung || "")}</textarea>
      <input data-b="lektionen|${esc(id)}|feedback.phasen.${i}.naechstes" value="${esc(f.naechstes || "")}" placeholder="Nächstes Mal …" aria-label="Nächstes Mal"></td></tr>`; }).join("")}
    </tbody></table>
    <div class="feld" style="margin-top:12px"><label for="fb-err">Wie weit gekommen / Ziele erreicht</label><textarea id="fb-err" data-b="lektionen|${esc(id)}|feedback.erreicht">${esc(fb.erreicht || "")}</textarea></div>
    <div class="feld"><label for="fb-off">Offen für die nächste Lektion</label><textarea id="fb-off" data-b="lektionen|${esc(id)}|feedback.offen">${esc(fb.offen || "")}</textarea></div>
    <button class="pri" data-a="fb-zus" ${ui.busy["zus" + id] || !chat.length && !(fb.phasen || []).length ? "disabled" : ""}>${ui.busy["zus" + id] ? '<span class="lade"></span> Claude fasst zusammen …' : "Zusammenfassen und Planung anpassen"}</button>
  </section></div>
  ${z ? zusammenfassungsVorschlag(id, z) : ""}
  <div style="margin-top:20px">${window.__LI?.vonLektion(id) ? klapp("lin-" + id, "Lern-App ergänzen", "Claude schlägt vor, was noch fehlt", window.__LI.nachher(id), !!ui.liVorschlag?.[id]) : ""}
  ${klapp("on-" + id, "Text für OneNote", "", oneNote())}
  <p class="klein-t"><a href="#erfahrungen">Alle gesammelten Erfahrungen ansehen (${Object.keys(S.erfahrungen).length})</a></p></div>`;
}

function zusammenfassungsVorschlag(id, z) {
  return `<section class="karte" style="margin-top:20px;border:2px solid var(--ink)">
    <h2>Vorschlag von Claude</h2>
    ${z.erkenntnisse?.length ? `<h3>Erkenntnisse für «Erfahrungen»</h3>${z.erkenntnisse.map((e, i) => `<label class="reihe" style="color:inherit;align-items:flex-start;margin:6px 0"><input type="checkbox" style="width:auto;margin-top:5px" id="erk-${i}" checked> <span><span class="chip">${esc(e.bereich)}</span> ${esc(e.text)}</span></label>`).join("")}` : ""}
    ${z.anpassungen?.length ? `<h3>Anpassung der Jahresplanung</h3><p class="klein-t">${esc(z.begruendung || "")}</p>
      <table class="stack"><thead><tr><th></th><th>Lektion</th><th>bisher</th><th>neu</th></tr></thead><tbody>
      ${z.anpassungen.map((a, i) => { const l = S.lektionen[a.lektionId]; if (!l) return ""; const tNeu = liste("themen", t => t.klasseId === l.klasseId && t.kapitelId === a.kapitelId)[0];
        return `<tr><td><input type="checkbox" style="width:auto" id="anp-${i}" checked aria-label="übernehmen"></td><td>${esc(fmt(l.datum))}</td><td>${esc(themaVon(l)?.titel || "")}: ${esc(l.ziel || "")}</td><td>${esc(tNeu?.titel || themaVon(l)?.titel || "")}: ${esc(a.ziel || "")}${a.notiz ? `<br><span class="mut klein-t">${esc(a.notiz)}</span>` : ""}</td></tr>`; }).join("")}
      </tbody></table>` : `<p class="mut">Keine Änderung der Jahresplanung nötig.</p>`}
    ${z.warnung ? `<div class="hinweis fehler">${esc(z.warnung)}</div>` : ""}
    <div class="reihe" style="margin-top:12px"><button class="pri" data-a="zus-ok">Ausgewähltes übernehmen</button><button class="ghost" data-a="zus-weg">Verwerfen</button></div>
  </section>`;
}

function oneDrive(id) {
  const l = S.lektionen[id], k = S.klassen[l.klasseId] || {}, t = themaVon(l), eig = eigeneDateien(id);
  const ms = liste("material", m => m.lektionId === id && !NUR_LP.has(m.art) && (m.inhalt || m.datei));
  const ordner = `${einst().hauptordner || "Workflow Unterricht"} / ${klassenName(k)} / ${t?.titel || "ohne Thema"}`;
  return `<p class="klein-t mut">Ordner: ${esc(ordner)}. Den Link für die Klasse (nur Ansehen) setzt du einmal in OneDrive auf dem Ordner.</p>
    ${!t ? `<div class="hinweis">Die Lektion hat kein Thema. Der Ordner wird nach dem Thema benannt.</div>` : ""}
    <fieldset style="border:0;padding:0;margin:0"><legend class="klein-t mut">Was soll für die Klasse in OneDrive?</legend>
      ${ms.map(m => `<div class="reihe" style="margin:6px 0"><label class="reihe" style="color:inherit;margin:0;flex:1"><input type="checkbox" style="width:auto" data-pub="${esc(m.id)}" ${m.art !== "loesung" ? "checked" : ""}> ${esc(MATERIALARTEN[m.art] || m.art)}: ${esc(m.titel)}</label>
        <select data-pubfmt="${esc(m.id)}" style="width:auto" aria-label="Format">${m.datei ? `<option value="original">Originaldatei</option>` : m.art === "praesentation" ? `<option value="pdf">PDF</option><option value="pptx">PowerPoint</option><option value="html">HTML (Browser)</option>${m.original ? `<option value="original">Mein Original</option>` : ""}` : `<option value="pdf">PDF</option><option value="docx">Word</option><option value="html">HTML (Browser)</option>${m.original ? `<option value="original">Mein Original</option>` : ""}`}</select>
        ${m.onedriveUrl ? `<span class="chip gehalten">hochgeladen</span>` : ""}</div>`).join("")}
      ${eig.map((f, i) => `<label class="reihe" style="color:inherit;margin:6px 0"><input type="checkbox" style="width:auto" data-pubeigen="${i}" checked> ${esc(f.name)}</label>`).join("")}
      <label class="reihe" style="color:inherit;margin:10px 0"><input type="checkbox" style="width:auto" id="pub-ersetzen"> Vorhandene Dateien mit gleichem Namen ersetzen</label>
    </fieldset>
    <div class="reihe"><button class="pri" data-a="pub-od" ${ui.busy.od ? "disabled" : ""}>${ui.busy.od ? '<span class="lade"></span> ' + esc(ui.odStatus || "lädt hoch …") : "In OneDrive hochladen"}</button>
    <label class="btn klein ghost" style="margin:0;color:inherit">Andere Datei dazulegen<input type="file" data-a="mat-datei" multiple hidden></label></div>`;
}
const oneNote = () => { const id = route().id; return `<p class="klein-t mut">In die OneNote-Seite der Lektion einfügen. Die App kann OneNote nicht selbst beschreiben.</p>
    <textarea id="onenote" rows="8" readonly aria-label="Text für OneNote">${esc(oneNoteText(id))}</textarea>
    <button class="klein" data-a="kopieren" data-v="onenote">Kopieren</button>`; };
function oneNoteText(id) {
  const l = S.lektionen[id], k = S.klassen[l.klasseId] || {}, t = themaVon(l);
  const ms = liste("material", m => m.lektionId === id && m.onedriveUrl);
  return [`${fmtLang(l.datum)} – ${klassenName(k)}`, `Thema: ${t?.titel || ""}${l.titel && l.titel !== t?.titel ? " – " + l.titel : ""}`, "",
    "Heute lernst du:", ...String(l.ziele || "").split("\n").filter(Boolean).map(z => "• " + z.replace(/^die sus können\s*/i, "")), "",
    "Unterlagen:", ...(ms.length ? ms.map(m => `• ${m.titel}: ${m.onedriveUrl}`) : ["(noch nicht hochgeladen)"]),
    ...(t?.onedriveUrl ? ["", `Alle Unterlagen zum Thema: ${t.onedriveUrl}`] : []),
    ...(l.hausaufgabe ? ["", "Hausaufgabe: " + l.hausaufgabe] : [])].join("\n");
}

// ---------- Ansicht: Erfahrungen, Einstellungen ----------
const erfListe = () => liste("erfahrungen", e => !ui.erfFilter || e.klasseId === ui.erfFilter).sort((a, b) => (b.datum || "").localeCompare(a.datum || ""));
// Export: was der Klassenfilter zeigt, eine Tabelle pro Bereich
function erfDokument() {
  const f = ui.erfFilter, es = erfListe().filter(e => String(e.text || "").trim()), bereiche = [...new Set([...BEREICHE, ...es.map(e => e.bereich || "Weitere")])];
  const tag = (d) => d ? fmt(d, false) + d.slice(0, 4) : "";
  return { art: "methoden", klasseId: f || "", titel: "Erfahrungen" + (f ? " " + klassenName(S.klassen[f]) : ""), inhalt: { titel: "Erfahrungen aus dem Unterricht", untertitel: `${f ? klassenName(S.klassen[f]) : "Alle Klassen"} · ${anz(es.length, "Eintrag", "Einträge")} · Stand ${tag(heute())}`,
    abschnitte: bereiche.flatMap(b => { const x = es.filter(e => (e.bereich || "Weitere") === b); return x.length ? [{ typ: "tabelle", ueberschrift: b, kopf: ["Datum", ...(f ? [] : ["Klasse"]), "Lektion", "Erfahrung"], breiten: f ? [0.14, 0.24, 0.62] : [0.14, 0.14, 0.2, 0.52],
      zeilen: x.map(e => [tag(e.datum), ...(f ? [] : [S.klassen[e.klasseId] ? klassenName(S.klassen[e.klasseId]) : "alle"]), S.lektionen[e.lektionId]?.titel || "–", String(e.text).trim().replace(/\s*\n\s*/g, " ⏎ ")]) }] : []; }) } };
}
function ansichtErfahrungen() {
  const f = ui.erfFilter, es = erfListe();
  return `<div class="reihe zwischen"><h1>Erfahrungen</h1>${hl("erfahrungen")}</div>
  <p class="mut">Was in deinem Unterricht funktioniert hat und was nicht. Claude liest diese Liste bei jeder Planung.</p>
  <div class="reihe" style="margin-bottom:14px"><select id="erf-filter" style="width:auto" aria-label="Klasse"><option value="">Alle Klassen</option>${liste("klassen", k => !k.archiviert || k.id === f || liste("erfahrungen", e => e.klasseId === k.id).length).map(k => `<option value="${esc(k.id)}" ${f === k.id ? "selected" : ""}>${esc(klassenName(k))}</option>`).join("")}</select>
  <button class="klein" data-a="erf-neu">+ Eintrag</button></div>
  ${es.some(e => String(e.text || "").trim()) ? `<div class="reihe" style="margin-bottom:14px"><span class="klein-t">${f ? "Diese Klasse" : "Alle"} exportieren:</span>${[["docx", "Word"], ["pdf", "PDF"], ["html", "HTML"]].map(([v, n]) => `<button class="klein" data-a="erf-export" data-v="${v}">${n}</button>`).join("")}</div>` : ""}
  ${BEREICHE.map(b => { const x = es.filter(e => e.bereich === b); return x.length ? `<h2 style="margin-top:20px">${b}</h2>${x.map(e => `<div class="reihe" style="align-items:flex-start;border-bottom:1px solid var(--line);padding:8px 0">
    <span class="mut klein-t" style="width:110px">${esc(fmt(e.datum, false))}${e.datum ? e.datum.slice(0, 4) : ""}<br>${esc(klassenName(S.klassen[e.klasseId]))}</span>
    <textarea style="flex:1 1 300px" rows="2" data-b="erfahrungen|${esc(e.id)}|text" aria-label="Erfahrung">${esc(e.text)}</textarea>
    <button class="klein ghost" data-a="erf-weg" data-id="${esc(e.id)}" aria-label="Löschen">✕</button></div>`).join("")}` : ""; }).join("") || `<div class="leer">Noch keine Einträge. Sie entstehen bei der Nachbesprechung.</div>`}`;
}

function ansichtEinstellungen() {
  const e = einst(), sj = S.einstellungen.schuljahr || {}, wann = e.sicherungZuletzt;
  return `<div class="reihe zwischen"><h1>Einstellungen</h1>${hl("einstellungen")}</div>
  ${window.__JAHR ? klapp("e-sj", "Schuljahr und Ferienplan", sj.start ? `${fmt(sj.start, false)}${sj.start.slice(0, 4)} bis ${fmt(sj.ende, false)}${String(sj.ende || "").slice(0, 4)}` : "noch nicht eingetragen", window.__JAHR.karte(), !sj.start) : ""}
  ${window.__SCH.karte()}
  ${klapp("e-zu", "Zusatzfunktionen", "ein- und ausblenden", `<p class="klein-t">Ausgeschaltet verschwinden sie nur aus der Ansicht. Es wird nichts gelöscht.</p>${Object.entries(ZUSATZ).map(([k, [n, t]]) => `<label class="si-wahl"><input type="checkbox" data-zusatz="${k}" ${zusatz(k) ? "checked" : ""}><span><strong>${n}</strong><br><span class="mut klein-t">${t}</span></span></label>`).join("")}`)}
  ${klapp("e-od", "OneDrive", e.hauptordnerId ? "verbunden" : "noch nicht verbunden", `<div class="feld"><label for="e-haupt">Hauptordner</label><input id="e-haupt" data-b="einstellungen|allgemein|hauptordner" value="${esc(e.hauptordner || "Workflow Unterricht")}"></div>
    <p class="klein-t">Aufbau: Hauptordner / Fach Klasse / Thema / Dateien mit Datum im Namen.</p>
    <p class="klein-t">${e.hauptordnerId ? `Verbunden${e.hauptordnerUrl && /^https:\/\//.test(e.hauptordnerUrl) ? ` · <a href="${esc(e.hauptordnerUrl)}">Ordner öffnen</a>` : ""}` : "Noch nicht verbunden: Der Ordner wird beim ersten Hochladen angelegt."}</p>
    <button data-a="od-test" ${ui.busy.odtest ? "disabled" : ""}>${ui.busy.odtest ? '<span class="lade"></span> prüft …' : "Verbindung prüfen"}</button>
    <p class="mut klein-t">Es gilt das Microsoft-Konto, das in claude.ai unter Einstellungen → Connectors mit «Microsoft 365» verbunden ist.</p>`)}
  ${window.__LP ? klapp("e-lp", "Lehrplan", anz(Object.keys(S.lehrplan).length, "Liste", "Listen"), window.__LP.karte(), !!ui.busy.lp) : ""}
  ${klapp("e-meth", "Methodenkatalog", `${methodenKatalog().length} Methoden`, `<div class="zwei"><div class="feld"><label for="m-neu-name">Neue Methode</label><input id="m-neu-name" placeholder="z. B. Kugellager mit Bildkarten"></div>
    <div class="feld"><label for="m-neu-text">Kurzbeschreibung</label><input id="m-neu-text" placeholder="Wie läuft sie ab?"></div></div>
    <div class="reihe" style="margin-bottom:12px"><button class="pri" data-a="meth-neu">Methode ergänzen</button><button data-a="meth-std">Fehlende Standardmethoden ergänzen</button></div>
    <p class="klein-t">Eine Methode pro Zeile: <code>Name – Kurzbeschreibung</code>. Zeilen ohne «–» sind Überschriften. Claude bevorzugt beim Planen diese Liste. Die Startliste ist nicht Zeile für Zeile mit der <a href="https://www.methodenkartei.uni-oldenburg.de/methoden/">Methodenkartei Oldenburg</a> abgeglichen.</p>
    <div class="feld"><label for="e-meth">Methoden</label><textarea id="e-meth" rows="12" data-b="einstellungen|allgemein|methoden">${esc(e.methoden ?? METHODEN_START)}</textarea></div>`)}
  ${klapp("e-si", "Sicherung und Daten", wann ? "zuletzt " + fmt(wann, false) + String(wann).slice(0, 4) : "noch keine Sicherung", `${window.__SI ? window.__SI.karte() : ""}
    ${window.__MED ? window.__MED.speicherKarte() : ""}
    ${window.__LI ? window.__LI.sicherungKarte() : ""}`, !!ui.busy.sicher)}`;
}
document.addEventListener("change", (ev) => { const k = ev.target.dataset?.zusatz; if (!k) return; speichern("einstellungen", "allgemein", { ...einst(), zusatz: { ...(einst().zusatz || {}), [k]: ev.target.checked } }).catch(() => {}); });

// ---------- Nach dem Rendern ----------
function nachRender() {
  const c = $("#chat"); if (c) c.scrollTop = c.scrollHeight;
  const mic = $("#mic"); if (mic && diktat) mic.hidden = false;
  const f = $("#erf-filter"); if (f) f.onchange = () => { ui.erfFilter = f.value; render(); };
}

// ---------- Bindungen: Eingaben ----------
function setzePfad(obj, pfad, wert) {
  const teile = pfad.split("."); let o = obj;
  for (let i = 0; i < teile.length - 1; i++) { const t = teile[i], nt = teile[i + 1]; if (o[t] == null || typeof o[t] !== "object") o[t] = /^\d+$/.test(nt) ? [] : {}; else o[t] = Array.isArray(o[t]) ? [...o[t]] : { ...o[t] }; o = o[t]; }
  o[teile.at(-1)] = wert;
}
document.addEventListener("input", (ev) => {
  const ed = ev.target.closest("[data-ed]");
  if (ed && ui.entwurf) {
    const t = ed.dataset.edt, v = ed.value;
    if (t === "tabelle") {
      const z = v.split("\n").map(r => r.trim()).filter(Boolean).map(r => r.split("|").map(c => c.trim()));
      const ziel = ed.dataset.ed.split(".").reduce((o, k) => o[k], ui.entwurf); ziel.kopf = ziel.ohneKopf ? [] : z[0] || []; ziel.zeilen = z.slice(ziel.ohneKopf ? 0 : 1);
    } else setzePfad(ui.entwurf, ed.dataset.ed, t === "zeilen" ? v.split("\n").map(r => r.trim()).filter(Boolean) : t === "zahl" ? (v === "" ? undefined : Number(v)) : v);
    return;
  }
  const el = ev.target.closest("[data-b]"); if (!el) return;
  const [koll, id, pfad] = el.dataset.b.split("|");
  const alt = S[koll][id] || {};
  const neu = { ...alt };
  let wert = el.type === "number" ? (el.value === "" ? null : Number(el.value)) : el.value;
  if (pfad === "dauer") wert = Number(wert);
  setzePfad(neu, pfad, wert);
  S[koll][id] = neu;
  spaeterSpeichern(koll, id);
  if (el.tagName === "SELECT" || el.type === "date" || el.type === "color") { renderAusstehend = true; }
});
document.addEventListener("change", (ev) => {
  const el = ev.target;
  if (el.matches("[data-a=k-tag]")) {
    const id = route().id, k = { ...S.klassen[id] }; const t = +el.dataset.v, d = +el.value;
    k.tage = (k.tage || []).filter(x => x.tag !== t); if (d) k.tage.push({ tag: t, dauer: d }); k.tage.sort((a, b) => a.tag - b.tag);
    speichern("klassen", id, k);
  } else if (el.matches("[data-a=pruefung-thema]")) {
    const p = { ...S.pruefungen[el.dataset.id] }; const s = new Set(p.themen || []); el.checked ? s.add(el.dataset.v) : s.delete(el.dataset.v); p.themen = [...s]; speichern("pruefungen", el.dataset.id, p);
  } else if (el.matches("[data-a=k-lernapp]")) {
    const id = route().id; speichern("klassen", id, { ...S.klassen[id], lernappAus: !el.checked });
  } else if (el.matches("[data-a=mat-datei]")) {
    const id = route().id; eigene.set(id, [...eigeneDateien(id), ...el.files]); render();
  }
});

// ---------- Aktionen ----------
const aktionen = {};
document.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-a]"); if (!el || el.tagName === "INPUT" || el.tagName === "SELECT") return;
  const f = aktionen[el.dataset.a]; if (!f) return;
  ev.preventDefault();
  Promise.resolve(f(el, ev)).catch(e => { console.error(e); toast(fehlerText(e)); render(); });
});
function fehlerText(e) {
  const c = e?.code;
  if (c === "not_granted") return "Zugriff nicht erlaubt.";
  if (c === "rate_limited") return "Zu viele Anfragen. Bitte kurz warten.";
  if (c === "needs_reauth") return "Microsoft 365 neu verbinden: claude.ai → Einstellungen → Connectors.";
  if (c === "server_not_connected") return "Microsoft 365 ist nicht verbunden: claude.ai → Einstellungen → Connectors.";
  if (c === "approval_required") return "Die Anfrage braucht deine Zustimmung. Bitte nochmals klicken und erlauben.";
  if (c === "declined") return "Abgebrochen.";
  return e?.message || String(e);
}

aktionen.ktab = (el) => { ui.klasseTab = el.dataset.v; render(); };
aktionen.ltab = (el) => { ui.lektionTab = el.dataset.v; render(); window.scrollTo(0, 0); };

aktionen["klasse-neu"] = () => dialog(`<h2>Klasse / Fach anlegen</h2>
  <div class="zwei"><div class="feld"><label for="n-fach">Fach</label><input id="n-fach" list="nf" required><datalist id="nf"><option>MuI</option><option>Sport</option><option>NuT</option></datalist></div>
  <div class="feld"><label for="n-kl">Klasse</label><input id="n-kl" placeholder="7a" required></div></div>
  <div class="feld"><label for="n-sj">Schuljahr</label><input id="n-sj" placeholder="2026/27"></div>`, async (d) => {
  const fach = $("#n-fach", d).value.trim(), klasse = $("#n-kl", d).value.trim(); if (!fach || !klasse) return false;
  const id = neueId(); const farben = ["#ffe600", "#8fd3ff", "#ffb3a7", "#b8e986", "#d7b8ff", "#ffd59e"];
  await speichern("klassen", id, { fach, klasse, schuljahr: $("#n-sj", d).value.trim(), farbe: farben[Object.keys(S.klassen).length % farben.length], tage: [], erstellt: Date.now() });
  ui.klasseTab = "einst"; location.hash = "k-" + id;
});
// Klasse löschen und archivieren: archiv.js

// Termine
function ferienListe(text) {
  const r = [];
  for (const z of String(text || "").split("\n")) {
    const m = z.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})\s*(?:[-–]\s*(\d{1,2})\.(\d{1,2})\.(\d{4}))?\s*(.*)/); if (!m) continue;
    const von = `${m[3]}-${pad(m[2])}-${pad(m[1])}`, bis = m[4] ? `${m[6]}-${pad(m[5])}-${pad(m[4])}` : von;
    r.push({ von, bis, name: m[7].trim() || "Ausfall" });
  }
  return r;
}
function termine(k) {
  // Ferienplan des Schuljahrs (für alle Klassen) + Ferien/Ausfälle der Klasse + aufgefangene Ausfälle
  const sj = S.einstellungen.schuljahr || {};
  const fer = [...(sj.ferien || []).filter(f => f.von && f.bis), ...ferienListe(k.ferien), ...(k.ausfallTage || []).map(d => ({ von: d, bis: d, name: "Ausfall" }))];
  const start = k.start || sj.start, ende = k.ende || sj.ende; const out = [];
  if (!start || !ende || !(k.tage || []).length) return out;
  for (let d = start; d <= ende; d = plusTage(d, 1)) {
    const tag = alsDatum(d).getDay(); const e = k.tage.find(x => x.tag === tag); if (!e) continue;
    const f = fer.find(x => d >= x.von && d <= x.bis);
    out.push({ datum: d, dauer: e.dauer, ausfall: f ? (f.name || "Ausfall") : "" });
    if (out.length > 400) break;
  }
  return out;
}
aktionen["jp-leer"] = async () => {
  const id = route().id, k = S.klassen[id]; const ts = termine(k).filter(t => !t.ausfall);
  if (!ts.length) return toast("Keine Termine: Schuljahr und Wochentage unter «Einstellungen» eintragen.");
  let nr = 0; for (const t of ts) await speichern("lektionen", neueId(), { klasseId: id, datum: t.datum, dauer: t.dauer, nr: ++nr, status: "geplant", erstellt: Date.now() });
  toast(`${ts.length} Lektionen angelegt.`); render();
};
aktionen["termine-neu"] = async () => {
  const id = route().id, k = S.klassen[id]; const ts = termine(k).filter(t => !t.ausfall); const ls = lektionenVon(id);
  dialog(`<h2>Termine neu berechnen</h2><p>Die ${ls.length} bestehenden Lektionen bekommen der Reihe nach die neuen Termine (${ts.length}). Planung und Nachbesprechung bleiben bei der Lektion. ${ts.length > ls.length ? `${ts.length - ls.length} leere Lektionen kommen dazu.` : ts.length < ls.length ? `${ls.length - ts.length} Lektionen am Schluss haben keinen Termin mehr und werden als «fällt aus» markiert.` : ""}</p>`, async () => {
    const offen = ls.filter(l => l.status !== "gehalten" && l.status !== "besprochen"); const fix = ls.filter(l => !offen.includes(l));
    const frei = ts.filter(t => !fix.some(l => l.datum === t.datum));
    for (let i = 0; i < Math.max(offen.length, frei.length); i++) {
      if (offen[i] && frei[i]) await speichern("lektionen", offen[i].id, { ...S.lektionen[offen[i].id], datum: frei[i].datum, dauer: frei[i].dauer, status: offen[i].status === "ausfall" ? "geplant" : offen[i].status || "geplant" });
      else if (offen[i]) await speichern("lektionen", offen[i].id, { ...S.lektionen[offen[i].id], status: "ausfall" });
      else await speichern("lektionen", neueId(), { klasseId: id, datum: frei[i].datum, dauer: frei[i].dauer, status: "geplant", erstellt: Date.now() });
    }
    toast("Termine angepasst.");
  }, "Neu berechnen");
};
aktionen["lektion-neu"] = async () => { const id = route().id; const lid = neueId(); await speichern("lektionen", lid, { klasseId: id, datum: heute(), dauer: 45, status: "geplant", erstellt: Date.now() }); ui.lektionTab = "planung"; location.hash = "l-" + lid; };
aktionen["jp-export"] = async (el) => {
  const id = route().id; const k = S.klassen[id];
  const text = [`Jahresplanung ${klassenName(k)} ${k.schuljahr || ""}`, "", ...lektionenVon(id).map(l => `${l.datum}  KW${kw(l.datum)}  ${themaVon(l)?.titel || "-"}  ${l.ziel || ""}  [${STATUS[l.status || "geplant"]}]`)].join("\n");
  await kopieren(text);
};

// Themen und Prüfungen
aktionen["thema-neu"] = async () => { const id = route().id; const n = liste("themen", t => t.klasseId === id).length; await speichern("themen", neueId(), { klasseId: id, titel: "Neues Thema", kapitelId: "neues-thema-" + (n + 1), reihe: n + 1 }); render(); };
aktionen["thema-weg"] = (el) => { const t = S.themen[el.dataset.id]; dialog(`<h2>Thema «${esc(t.titel)}» löschen?</h2><p>Lektionen mit diesem Thema behalten ihre Planung, verlieren aber die Zuordnung.</p>`, async () => { await loeschen("themen", el.dataset.id); }, "Löschen"); };
aktionen["thema-bereich"] = async (el) => {
  const t = S.themen[el.dataset.id]; if (!t) return;
  const neu = { ...t, bereich: t.bereich === "repetition" ? "aktuell" : "repetition" };
  await speichern("themen", el.dataset.id, neu); render();
  const k = S.klassen[t.klasseId];
  if (!lernapp(k) || !window.__LI) return;
  try { const ok = await window.__LI.bereichSetzen(t.klasseId, [neu]); toast(ok ? `«${t.titel}» ist in der Lern-App jetzt ${neu.bereich === "repetition" ? "in der Repetition" : "aktuell"}.` : "Gespeichert. In der Lern-App gilt es, sobald die Klasse einen Klassencode hat."); }
  catch (e) { toast("Lern-App nicht erreicht: " + e.message, 7000); }
};
aktionen["pruefung-neu"] = async () => { const id = route().id; await speichern("pruefungen", neueId(), { klasseId: id, titel: "Prüfung", datum: heute(), themen: [], status: "geplant" }); render(); };
aktionen["pruefung-weg"] = (el) => dialog(`<h2>Prüfung löschen?</h2>${window.__PT?.da(el.dataset.id) ? "<p>Der Probetest dazu wird auch gelöscht, auch in der Lern-App.</p>" : ""}`, async () => { await window.__PT?.entfernen(el.dataset.id); await loeschen("pruefungen", el.dataset.id); }, "Löschen");
aktionen["pruefung-fertig"] = (el) => {
  const pid = el.dataset.id, p = S.pruefungen[pid], k = S.klassen[p.klasseId]; const ts = liste("themen", t => (p.themen || []).includes(t.id));
  if (!ts.length) return toast("Zuerst die Themen der Prüfung ankreuzen.");
  dialog(`<h2>Prüfung «${esc(p.titel)}» abschliessen</h2>
    <p>Diese Themen kommen in der Lern-App in den Bereich «Repetition». Alle Inhalte bleiben, die Schüler/innen wählen sie dort an oder ab:</p>
    <ul>${ts.map(t => `<li>${esc(t.titel)} (<code>${esc(t.kapitelId)}</code>)</li>`).join("")}</ul>
    ${lernapp(k) ? "" : `<p class="mut">Für diese Klasse ist keine Lern-App eingetragen; es wird nur die Prüfung als geschrieben markiert.</p>`}
    ${window.__PT?.aktiv(pid) ? "<p>Der Probetest wird aus der Lern-App zurückgezogen.</p>" : ""}
    <div class="feld"><label for="pf-notiz">Wie lief die Prüfung? Was sass nicht? (ohne Namen, ohne Einzelnoten)</label><textarea id="pf-notiz"></textarea></div>`, async (d) => {
    const notiz = $("#pf-notiz", d).value.trim();
    await speichern("pruefungen", pid, { ...S.pruefungen[pid], status: "geschrieben", notiz });
    for (const t of ts) await speichern("themen", t.id, { ...S.themen[t.id], bereich: "repetition" });
    let online = false;
    if (lernapp(k) && window.__LI) { try { await window.__PT?.zurueck(pid); online = await window.__LI.bereichSetzen(p.klasseId, ts.map(t => S.themen[t.id])); } catch (e) { toast("Lern-App nicht erreicht: " + e.message + ". Später unter Themen erneut umschalten.", 7000); return; } }
    if (notiz) await speichern("erfahrungen", neueId(), { klasseId: p.klasseId, datum: heute(), bereich: "Klassen", text: `Prüfung «${p.titel}»: ${notiz}` });
    toast(!lernapp(k) ? "Abgeschlossen." : online ? "Abgeschlossen. Die Themen sind in der Lern-App in der Repetition." : "Abgeschlossen. Die Lern-App wird angepasst, sobald die Klasse einen Klassencode hat.");
  }, "Abschliessen");
};

// Phasen
function lektionAendern(fn) { const id = route().id; const l = structuredClone(S.lektionen[id]); fn(l); speichern("lektionen", id, l); render(); }
function methodenText() { return einst().methoden ?? METHODEN_START; }
aktionen["meth-neu"] = async () => {
  const name = $("#m-neu-name").value.trim().replace(/\s+[–-]\s+/g, " "), text = $("#m-neu-text").value.trim();
  if (!name) return toast("Bitte einen Namen eingeben.");
  if (methodenKatalog().some(m => m.name.toLowerCase() === name.toLowerCase())) return toast(`«${name}» ist schon im Katalog.`);
  const zeilen = methodenText().replace(/\s+$/, "").split("\n");
  const i = zeilen.findIndex(z => z.trim() === "Eigene Methoden");
  if (i < 0) zeilen.push("Eigene Methoden", `${name} – ${text || "eigene Methode"}`); else zeilen.splice(i + 1, 0, `${name} – ${text || "eigene Methode"}`);
  await speichern("einstellungen", "allgemein", { ...einst(), methoden: zeilen.join("\n") });
  toast(`«${name}» ergänzt.`); render();
};
aktionen["meth-std"] = async () => {
  const da = new Set(methodenKatalog().map(m => m.name.toLowerCase()));
  const fehlt = METHODEN_START.split("\n").filter(z => /\s[–-]\s/.test(z) && !da.has(z.split(/\s+[–-]\s+/)[0].trim().toLowerCase()));
  if (!fehlt.length) return toast("Alle Standardmethoden sind schon drin.");
  await speichern("einstellungen", "allgemein", { ...einst(), methoden: methodenText().replace(/\s+$/, "") + "\nErgänzte Standardmethoden\n" + fehlt.join("\n") });
  toast(`${fehlt.length} Methoden ergänzt.`); render();
};
aktionen["meth-ok"] = (el) => { const i = +el.dataset.v, wahl = $("#meth-ph-" + i)?.value; lektionAendern(l => {
  const v = (l.methodenVorschlaege || [])[i]; if (!v) return; l.phasen ||= [];
  if (wahl === "neu" || wahl == null) l.phasen.push({ phase: v.phase || "", minuten: +v.minuten || 10, inhalt: v.ablauf || "", sozialform: v.sozialform || "", methode: v.methode, material: "" });
  else { const p = l.phasen[+wahl]; p.methode = v.methode; if (v.sozialform) p.sozialform = v.sozialform; if (v.ablauf && !p.inhalt) p.inhalt = v.ablauf; }
  v.uebernommen = true;
}); toast(`«${S.lektionen[route().id].methodenVorschlaege[i].methode}» übernommen.`); };
aktionen["ph-neu"] = () => lektionAendern(l => { (l.phasen ||= []).push({ phase: "", minuten: 5, inhalt: "", sozialform: "Plenum", methode: "", material: "" }); });
// Unterrichtsbereich und Beamer merken sich die Nummer der Phase: beim Verschieben und Löschen mitziehen. neu(i) = neue Nummer oder null
function phasenNummern(id, neu) {
  const u = S.unterricht[id], b = S.beamer[id], z = (p) => typeof p === "number" ? neu(p) : p;
  if (u?.phase || u?.teile) { const x = structuredClone(u); for (const [k, p] of Object.entries(x.phase || {})) { const n = z(p); if (n == null) delete x.phase[k]; else x.phase[k] = n; } for (const t of x.teile || []) if (typeof t.phase === "number") { const n = z(t.phase); if (n == null) delete t.phase; else t.phase = n; } speichern("unterricht", id, x).catch(() => {}); }
  if (typeof b?.phase === "number" && z(b.phase) !== b.phase) speichern("beamer", id, { ...b, phase: z(b.phase) ?? 0 }).catch(() => {});
}
aktionen["ph-weg"] = (el) => {
  const id = route().id, i = +el.dataset.v, p = S.lektionen[id].phasen[i], weg = () => { phasenNummern(id, n => n === i ? null : n > i ? n - 1 : n); lektionAendern(l => { l.phasen.splice(i, 1); if (l.feedback?.phasen) l.feedback.phasen.splice(i, 1); }); };
  return String(p?.inhalt || "").trim() ? dialog(`<h2>Phase «${esc(p.phase || "ohne Namen")}» löschen?</h2><p>Auftrag, Methode und Material dieser Phase gehen verloren.</p>`, async () => weg(), "Löschen") : weg();
};
aktionen["ph-hoch"] = (el) => {
  const i = +el.dataset.v; if (!i) return; phasenNummern(route().id, n => n === i ? i - 1 : n === i - 1 ? i : n);
  lektionAendern(l => { const tausch = (a) => { [a[i - 1], a[i]] = [a[i], a[i - 1]]; }; tausch(l.phasen); if (l.feedback?.phasen?.length) { const f = l.feedback.phasen; l.feedback.phasen = Array.from({ length: Math.max(f.length, i + 1) }, (_, n) => f[n] || {}); tausch(l.feedback.phasen); } });
};
// Planung vor dem letzten «Neu planen»: zurückholen tauscht, nochmals tippen stellt die neue wieder her
// Nach dem Neuplanen: gleich benannte Phasen behalten ihre Zuteilung, die anderen schlägt die App neu vor
const nachNamen = (alt, neu) => (n) => { const name = (p) => String(p?.phase || "").trim().toLowerCase(), a = name(alt[n]), wievielte = alt.slice(0, n).filter(p => name(p) === a).length, t = neu.map((p, i) => [name(p), i]).filter(([x]) => x && x === a)[wievielte]; return t ? t[1] : null; };
const PLANFELDER = ["titel", "ziel", "ziele", "phasen", "differenzierung", "hausaufgabe", "materialVorschlaege"];
const planStand = (l) => structuredClone({ ...Object.fromEntries(PLANFELDER.map(f => [f, l[f] ?? (/^(phasen|materialV)/.test(f) ? [] : "")])), bewertung: l.feedback?.phasen || [], zeit: Date.now() });
aktionen["plan-zurueck"] = () => { const id0 = route().id, l0 = S.lektionen[id0]; if (l0.planVorher) phasenNummern(id0, nachNamen(l0.phasen || [], l0.planVorher.phasen || [])); lektionAendern(l => { const v = l.planVorher; if (!v) return; l.planVorher = planStand(l); for (const f of PLANFELDER) l[f] = v[f]; if (l.feedback || v.bewertung?.length) l.feedback = { ...(l.feedback || {}), phasen: v.bewertung || [] }; }); toast("Vorherige Planung zurückgeholt. Nochmals tippen tauscht wieder.", 5000); };
aktionen["plan-behalten"] = () => lektionAendern(l => { l.planVorher = null; });
aktionen["sp-nochmals"] = () => nachholen();
aktionen["pr-zu"] = (el) => { ui.klasseTab = "themen"; location.hash = "k-" + el.dataset.id; };
aktionen.bew = (el) => lektionAendern(l => { l.feedback ||= {}; l.feedback.phasen ||= []; const i = +el.dataset.v; l.feedback.phasen[i] = { ...(l.feedback.phasen[i] || {}), bewertung: l.feedback.phasen[i]?.bewertung === el.dataset.z ? "" : el.dataset.z }; });

// Material
// Ein Entwurf, der noch nicht gespeichert ist, geht nicht ohne Rückfrage verloren
function entwurfOffen() { return !!(ui.entwurf && S.material[ui.bearbeiten] && JSON.stringify(ui.entwurf) !== JSON.stringify(S.material[ui.bearbeiten].inhalt || {})); }
function ohneVerlust(weiter) {
  if (!entwurfOffen()) return weiter();
  const m = S.material[ui.bearbeiten], l = S.lektionen[m.lektionId];
  dialog(`<h2>Entwurf noch nicht gespeichert</h2><p>Bei «${esc(m.titel)}»${l ? ` (Lektion vom ${esc(fmt(l.datum, false))})` : ""} hast du Änderungen, die noch nicht gespeichert sind.</p>`, async () => { setTimeout(weiter); }, "Änderungen verwerfen");
}
aktionen["mat-edit"] = (el) => { if (ui.bearbeiten === el.dataset.id && ui.entwurf) return $(".editor")?.scrollIntoView({ block: "start" }); return ohneVerlust(() => { const m = S.material[el.dataset.id]; ui.bearbeiten = el.dataset.id; ui.offen = el.dataset.id; ui.entwurf = structuredClone(m.inhalt || {}); render(); }); };
aktionen["ed-abbr"] = () => { ui.bearbeiten = null; ui.entwurf = null; render(); };
aktionen["ed-neu"] = (el) => {
  const d = ui.entwurf; if (!d) return;
  const da = (l, x) => l.splice(el.dataset.nach == null ? l.length : +el.dataset.nach + 1, 0, x);
  if (el.dataset.v === "folie") da(d.folien ||= [], { titel: "Neue Folie", punkte: [] });
  else { const typ = el.dataset.typ || $("#ed-typ")?.value || "text"; da(d.abschnitte ||= [], typ === "liste" ? { typ, punkte: [] } : typ === "tabelle" ? { typ, kopf: ["Spalte 1", "Spalte 2"], zeilen: [] } : typ === "aufgabe" ? { typ, text: "", linien: 3 } : typ === "bild" ? { typ, breite: "mittel", text: "" } : { typ, text: "" }); }
  render();
};
aktionen["ed-weg"] = (el) => { const d = ui.entwurf; const l = d.folien || d.abschnitte; l.splice(+el.dataset.v, 1); render(); };
aktionen["ed-hoch"] = (el) => { const d = ui.entwurf; const l = d.folien || d.abschnitte; const i = +el.dataset.v; if (i > 0) [l[i - 1], l[i]] = [l[i], l[i - 1]]; render(); };
aktionen["ed-runter"] = (el) => { const d = ui.entwurf; const l = d.folien || d.abschnitte; const i = +el.dataset.v; if (i < l.length - 1) [l[i + 1], l[i]] = [l[i], l[i + 1]]; render(); };
aktionen["ed-save"] = async (el) => {
  const mangel = window.__MED.pruefen(ui.entwurf); if (mangel) return toast(mangel, 6000);
  const id = el.dataset.id, m = S.material[id];
  await speichern("material", id, { ...m, inhalt: ui.entwurf, vorher: m.inhalt, geaendertInhalt: Date.now(), titel: ui.entwurf.titel || m.titel });
  ui.bearbeiten = null; ui.entwurf = null; toast("Gespeichert."); render();
};
aktionen["mat-undo"] = async (el) => {
  const id = el.dataset.id, m = S.material[id]; if (!m.vorher) return;
  await speichern("material", id, { ...m, inhalt: m.vorher, vorher: m.inhalt, geaendertInhalt: Date.now(), titel: m.vorher.titel || m.titel });
  toast("Rückgängig gemacht. Nochmals klicken stellt die Änderung wieder her."); render();
};
aktionen["mat-leer"] = () => { const art = $("#m-art").value; if (art === "digital") return aktionen["bl-neu"](); const titel = $("#m-titel").value.trim() || MATERIALARTEN[art]; return ohneVerlust(() => matLeer(route().id, art, titel)); };
async function matLeer(id, art, titel) {
  neuFertig(id);
  const mid = neueId(), praes = art === "praesentation";
  await speichern("material", mid, { lektionId: id, klasseId: S.lektionen[id].klasseId, art, titel, inhalt: { titel, untertitel: "", ...(praes ? { folien: [{ titel: "Neue Folie", punkte: [] }] } : { abschnitte: [{ typ: "text", ueberschrift: "", text: "" }] }) }, eigenes: true, erstellt: Date.now() });
  ui.bearbeiten = ui.offen = mid; ui.entwurf = structuredClone(S.material[mid].inhalt); render(); $(".editor")?.scrollIntoView({ block: "start" });
}
aktionen["mn"] = (el) => { (ui.matNeu ||= {})[route().id] = el.dataset.v; render(); };
aktionen["mat-mehr"] = (el) => { const k = "mm-" + el.dataset.id; (ui.auf ||= {})[k] = !istAuf(k); render(); };
aktionen["mat-zeigen"] = (el) => { ui.offen = ui.offen === el.dataset.id ? null : el.dataset.id; render(); };
aktionen["mat-weg"] = (el) => dialog(`<h2>Material löschen?</h2><p>Eine Kopie in OneDrive bleibt bestehen.${S.blaetter[window.__BLATT.bidVon(el.dataset.id)]?.supabaseId ? " Die Abgaben der Klasse zu diesem Arbeitsblatt werden auch gelöscht." : ""}</p>`, async () => { await loeschen("material", el.dataset.id); }, "Löschen");
aktionen["mat-vorschlag"] = (el) => { const v = window.__KP.offene(route().id)[+el.dataset.v]; $("#m-art").value = v.art in MATERIALARTEN ? v.art : "arbeitsblatt"; $("#m-titel").value = v.titel; $("#m-wunsch").value = v.zweck || ""; $("#m-wunsch").focus(); };
aktionen.dl = async (el) => {
  const m = S.material[el.dataset.id]; const fmt = el.dataset.v;
  if (!downloads) return toast("Herunterladen ist in dieser Ansicht nicht möglich.");
  el.disabled = true;
  try { const blob = await window.__K.datei(m, fmt); await downloads.save({ filename: window.__K.dateiname(m, fmt), data: blob }); }
  catch (e) { if (e?.code !== "declined") toast(fehlerText(e)); }
  finally { el.disabled = false; }
};
aktionen["erf-neu"] = async () => { await speichern("erfahrungen", neueId(), { klasseId: ui.erfFilter || "", datum: heute(), bereich: "Methoden", text: "" }); render(); };
aktionen["erf-export"] = async (el) => {
  const v = el.dataset.v, m = erfDokument();
  try { const data = await window.__K.datei(m, v); await downloads.save({ filename: window.__K.dateiname(m, v), data }); } catch (e) { if (e?.code !== "declined") toast(fehlerText(e), 6000); }
};
aktionen["erf-weg"] = (el) => { const id = el.dataset.id, t = String(S.erfahrungen[id]?.text || "").trim(), weg = () => loeschen("erfahrungen", id).then(render); return t ? dialog(`<h2>Erfahrung löschen?</h2><p>«${esc(t.length > 200 ? t.slice(0, 200) + "…" : t)}»</p>`, weg, "Löschen") : weg(); };
aktionen.kopieren = (el) => kopieren($("#" + el.dataset.v).value);
async function kopieren(text) { try { await navigator.clipboard.writeText(text); toast("Kopiert."); } catch { dialog(`<h2>Text</h2><textarea rows="12" readonly>${esc(text)}</textarea><p class="mut klein-t">Markieren und kopieren.</p>`, null); } }
aktionen.export = async () => {
  if (!downloads) return toast("Herunterladen ist in dieser Ansicht nicht möglich.");
  const daten = JSON.stringify({ exportiert: new Date().toISOString(), ...Object.fromEntries(KOLL.map(k => [k, S[k]])) }, null, 1);
  try { await downloads.save({ filename: `unterrichtsplanung-${heute()}.json`, data: daten }); } catch (e) { if (e?.code !== "declined") toast(fehlerText(e)); }
};

// ---------- Dialog ----------
function dialog(html, ok, okText = "Speichern") {
  const d = $("#dlg");
  d.innerHTML = `<form method="dialog">${html}<div class="reihe" style="margin-top:16px;justify-content:flex-end">${ok ? `<button value="nein" class="ghost">Abbrechen</button><button value="ja" class="pri">${esc(okText)}</button>` : `<button value="nein" class="pri">Schliessen</button>`}</div></form>`;
  const form = $("form", d);
  form.onsubmit = async (ev) => {
    const ja = ev.submitter?.value === "ja";
    if (!ja || !ok) return;
    ev.preventDefault();
    try { const r = await ok(d); if (r === false) return; d.close(); render(); } catch (e) { toast(fehlerText(e)); }
  };
  d.showModal();
  const erstes = $("input,textarea,select", d); if (erstes) erstes.focus();
}

// Weitere Aktionen (KI, Dateien, OneDrive) folgen in Teil 2.
window.__P = { S, KOLL, mitPunkten, ui, editor, ferienListe, aktionen, speichern, liste, render, esc, $, $$, toast, themaVon, klassenName, lektionenVon, fmt, fmtLang, heute, neueId, termine, kw, dialog, eigeneDateien, eigene, oneNoteText, klapp, istAuf, oeffne, zusatz, neuFertig, slug, kapId, lernapp, MATERIALARTEN, NUR_LP, BEREICHE, einst, methodenKatalog, fehlerText, kopieren, lektionAendern, planStand, phasenNummern, nachNamen, pruefungenOffen, pruefungZeile, klassenAktiv, lektionAktiv, get db() { return db; }, get sample() { return sample; }, get mcp() { return mcp; }, get downloads() { return downloads; }, get diktat() { return diktat; }, get tts() { return tts; }, get assets() { return assets; }, get bereit() { return geladen.size === KOLL.length; }, loeschen, STATUS, route };

// ---------- Start ----------
async function start() {
  render();
  const c = window.claude;
  if (!c || typeof c.use !== "function") { dbFehler = "Diese Seite läuft nur in Claude (claude.ai oder Claude-App). Die Daten sind dort gespeichert."; render(); return; }
  const timer = setTimeout(() => { if (!db) { dbFehler = "Die Datenbank antwortet nicht. Bitte später nochmals öffnen."; render(); } }, 15000);
  db = await c.use("db");
  clearTimeout(timer);
  if (!db) { dbFehler = "Die Datenbank ist in dieser Ansicht nicht verfügbar (angemeldet?)."; render(); return; }
  const ladeTimer = setTimeout(() => { if (geladen.size < KOLL.length) { dbFehler = "Einige Daten konnten noch nicht geladen werden. Was du siehst, ist vielleicht nicht aktuell."; render(); } }, 10000);
  for (const k of KOLL) {
    db.collection(k).onSnapshot((snap) => {
      for (const ch of snap.docChanges()) {
        const id = ch.doc.id;
        if (ch.type === "removed") delete S[k][id];
        else if (!ungespeichert.has(k + "/" + id)) S[k][id] = structuredClone(ch.doc.data());
      }
      if (!snap.metadata.fromCache) { geladen.add(k); if (geladen.size === KOLL.length) { clearTimeout(ladeTimer); if (dbFehler.startsWith("Einige")) dbFehler = ""; } }
      if (k === "beamer" && window.__BE) window.__BE.neu(); else planeRender();
    }, (e) => { dbFehler = e.code === "revoked" ? "Die Verbindung zur Datenbank wurde getrennt." : "Daten konnten nicht geladen werden (" + e.code + ")."; render(); });
  }
  [sample, mcp, downloads, diktat, tts, assets] = await Promise.all(["sample", "mcp", "downloads", "dictation", "tts", "assets"].map(n => c.use(n).catch(() => null)));
  render();
}
letzteRoute = location.hash;
start();
}

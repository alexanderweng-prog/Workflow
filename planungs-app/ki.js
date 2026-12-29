/* Teil 2: KI (sample), Dateien (Word, PowerPoint, PDF), OneDrive (Microsoft 365), Nachbesprechung */
{
"use strict";
const P = window.__P;
const { S, ui, aktionen, speichern, liste, render, esc, $, toast, themaVon, klassenName, lektionenVon, fmt, fmtLang, heute, neueId, termine, einst, methodenKatalog, fehlerText, eigene, eigeneDateien, MATERIALARTEN, NUR_LP, BEREICHE } = P;

// ---------- KI ----------
const REGELN = `Regeln: Schreibe Schweizer Hochdeutsch (nie ß, immer ss; Anführungszeichen «»). In Unterlagen für die Klasse Du-Form, Aufträge als klare Imperative (Beschreibe, Erkläre, Ordne zu). Keine Emojis. Zielgruppe: Sekundarstufe I im Kanton Thurgau, Lehrplan 21. Keine Namen oder Personendaten von Schülerinnen und Schülern. Kurze, klare Sätze, keine Floskeln. Wenn du etwas nicht sicher weisst (z. B. einen LP21-Code), schreibe «prüfen» statt zu raten.`;

function jsonAus(text) {
  const t = String(text || "").replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("Claude hat keine auswertbare Antwort geliefert.");
  return JSON.parse(t.slice(a, b + 1));
}
async function frage(prompt, { tier = "default", bilder = [] } = {}) {
  if (!P.sample) throw new Error("Claude ist in dieser Ansicht nicht verfügbar.");
  let r;
  try { r = await P.sample(prompt, { modelTier: tier, ...(bilder.length ? { images: bilder } : {}) }); }
  catch (e) { if (e.code === "not_granted") throw Object.assign(new Error("Claude-Zugriff wurde nicht erlaubt."), { code: "not_granted" }); if (e.code === "rate_limited") throw Object.assign(new Error("Claude ist gerade ausgelastet. Bitte in einer Minute nochmals."), { code: "rate_limited" }); throw e; }
  if (r.truncated) throw Object.assign(new Error("Die Antwort war zu lang und wurde abgeschnitten. Bitte mit weniger Inhalt nochmals versuchen."), { code: "zu_lang" });
  try { return jsonAus(r.text); } catch (e) { throw e instanceof SyntaxError ? new Error("Claude hat unvollständig geantwortet. Bitte nochmals versuchen.") : e; }
}
async function beschaeftigt(key, fn) {
  if (ui.busy[key]) return;
  ui.busy[key] = true; render();
  try { return await fn(); } finally { ui.busy[key] = false; render(); }
}

function erfahrungenText(kid) {
  const es = liste("erfahrungen", e => !e.klasseId || e.klasseId === kid).sort((a, b) => (b.datum || "").localeCompare(a.datum || "")).slice(0, 40);
  return es.length ? es.map(e => `- [${e.bereich}${e.klasseId === kid ? ", diese Klasse" : ""}] ${e.text}`).join("\n") : "(noch keine)";
}
function klasseText(k) { return `Fach: ${k.fach}, Klasse: ${k.klasse}, Schuljahr: ${k.schuljahr || "?"}.${k.notiz ? " Zur Klasse: " + k.notiz : ""}`; }
const buchText = (t) => t?.buch ? ` Lehrmittel zum ganzen Thema: ${t.buch}. Der Inhalt dieser Seiten liegt dir nicht vor: Du darfst auf das Lehrmittel verweisen, aber keine Inhalte, Aufgabennummern oder Zitate daraus erfinden.` : "";
function themenVon(kid) { return liste("themen", t => t.klasseId === kid).sort((a, b) => (a.reihe || 0) - (b.reihe || 0)); }
function phasenText(l) { return (l.phasen || []).map((p, i) => `${i + 1}. ${p.phase} (${p.minuten}′, ${p.sozialform}, ${p.methode}): ${p.inhalt}${p.material ? " – Material: " + p.material : ""}`).join("\n") || "(kein Ablauf erfasst)"; }

// Jahresplanung: siehe themen.js (Lektionen pro Thema, feste Zuteilung)
// Lektion planen
aktionen["plan-ki"] = () => beschaeftigt("plan" + location.hash.slice(3), async () => {
  const id = location.hash.slice(3), l = S.lektionen[id], k = S.klassen[l.klasseId], t = themaVon(l);
  const ls = lektionenVon(l.klasseId), i = ls.findIndex(x => x.id === id);
  const vorher = ls.slice(0, i).reverse().find(x => x.status === "besprochen" || x.status === "gehalten");
  const gleichesThema = ls.slice(0, i).filter(x => x.themaId === l.themaId);
  const danach = ls.slice(i + 1, i + 4);
  const prompt = `Du planst eine Lektion für eine Lehrperson. ${REGELN}

${klasseText(k)}
Lektion: ${fmtLang(l.datum)}, ${l.dauer || 45} Minuten. Thema: ${t ? `${t.titel} (LP21: ${t.lp21 || "?"})` : "(noch kein Thema)"}.${buchText(t)} Ziel laut Jahresplanung: ${l.ziel || "(keins)"}.
Bisher zu diesem Thema: ${gleichesThema.map(x => `${x.datum}: ${x.titel || x.ziel || ""}`).join("; ") || "nichts, dies ist der Einstieg"}.
Letzte gehaltene Lektion: ${vorher ? `${vorher.datum} ${vorher.titel || ""}. Erreicht: ${vorher.feedback?.erreicht || "?"}. Offen: ${vorher.feedback?.offen || "?"}` : "keine"}.
Danach geplant: ${danach.map(x => `${x.datum}: ${themaVon(x)?.titel || ""} – ${x.ziel || ""}`).join("; ") || "nichts"}.
${window.__AR ? window.__AR.grundlage(l) : ""}${window.__LP?.kompVon(l).length ? "Kompetenzen des Lehrplans für diese Lektion:\n" + window.__LP.textVon(l) + "\n" : ""}Wünsche der Lehrperson: ${l.wunsch || "(keine)"}
Erfahrungen der Lehrperson (berücksichtigen):
${erfahrungenText(l.klasseId)}

Methodenkatalog der Lehrperson (bevorzugen, Namen genau so schreiben):
${methodenKatalog().map(m => m.name).join(", ")}

Plane den Ablauf in Phasen (z. B. Einstieg, Erarbeitung, Übung, Sicherung, Ausstieg; im Sport Einlaufen, Hauptteil, Spiel, Ausklang). Die Minuten ergeben genau ${l.dauer || 45}. Wechsle Sozialformen sinnvoll. Nenne konkrete Methoden. Im Sport auch Sicherheit und Organisation.
«materialVorschlaege» ist vollständig: Jede Unterlage, die in einer Phase gelesen, ausgefüllt, gezeigt oder verteilt wird, steht dort (auch Kartensätze, Fragenlisten für ein Quiz, Kurzfälle, Exit-Tickets), mit gleichem Namen wie im Feld «material» und mit genauem Umfang in «zweck». Nicht dazu gehören Dinge zum Bereitlegen (Stifte, Zettel, Geräte) und Lösungsblätter.
Antworte nur mit JSON:
{"titel":"...","ziel":"ein Satz","ziele":["Die SuS können ..."],
 "phasen":[{"phase":"...","minuten":5,"inhalt":"konkreter Auftrag","sozialform":"Plenum|Einzelarbeit|Partnerarbeit|Gruppenarbeit|Halbklasse|Stationen|Mannschaften","methode":"...","material":"..."}],
 "differenzierung":"...","hausaufgabe":"... oder leer",
 "materialVorschlaege":[{"art":"arbeitsblatt|dossier|merkblatt|postenblatt|praesentation","titel":"...","zweck":"wozu, Umfang"}]}`;
  const r = await frage(prompt);
  const jetzt = S.lektionen[id]; if (!jetzt) return; const ersetzt = (jetzt.phasen || []).length > 0 || !!(jetzt.ziele || jetzt.differenzierung || jetzt.hausaufgabe);
  const neu = { ...jetzt, ...(ersetzt ? { planVorher: P.planStand(jetzt), ...(jetzt.feedback?.phasen?.length ? { feedback: { ...jetzt.feedback, phasen: [] } } : {}) } : {}), titel: r.titel || "", ziel: r.ziel || l.ziel || "", ziele: (r.ziele || []).join("\n"), phasen: r.phasen || [], differenzierung: r.differenzierung || "", hausaufgabe: r.hausaufgabe || "", materialVorschlaege: r.materialVorschlaege || [] };
  if (ersetzt) P.phasenNummern(id, P.nachNamen(jetzt.phasen || [], neu.phasen));
  await speichern("lektionen", id, neu);
  toast(ersetzt ? "Neu geplant. Die vorherige Planung kannst du oben zurückholen." : "Planung erstellt. Bitte durchsehen.", 5000);
});

// Methoden-Vorschläge
aktionen["meth-ki"] = () => beschaeftigt("meth" + location.hash.slice(3), async () => {
  const id = location.hash.slice(3), l = S.lektionen[id], k = S.klassen[l.klasseId], t = themaVon(l);
  const kat = methodenKatalog(); if (!kat.length) throw new Error("Der Methodenkatalog ist leer (Einstellungen).");
  const fruehere = lektionenVon(l.klasseId).filter(x => x.id !== id && x.datum < l.datum).slice(-6).flatMap(x => (x.phasen || []).map(p => p.methode)).filter(Boolean);
  const r = await frage(`Wähle für eine Lektion 3 bis 5 passende Unterrichtsmethoden aus. ${REGELN}

${klasseText(k)}
Lektion: ${l.dauer || 45} Minuten. Thema: ${t?.titel || "?"}. Ziel: ${l.ziel || "?"}.
Lernziele: ${l.ziele || "(noch keine)"}
Geplanter Ablauf: ${(l.phasen || []).map(p => `${p.phase} ${p.minuten}′: ${p.inhalt} [${p.sozialform}, ${p.methode}]`).join(" | ") || "(noch keiner)"}
Wünsche: ${l.wunsch || "(keine)"}
In den letzten Lektionen verwendet (Abwechslung beachten): ${[...new Set(fruehere)].join(", ") || "nichts"}
Erfahrungen der Lehrperson:
${erfahrungenText(l.klasseId)}

Methodenkatalog (nur daraus wählen, Namen exakt übernehmen):
${kat.map(m => `- ${m.name}${m.text ? ": " + m.text : ""}`).join("\n")}

Verteile die Vorschläge auf verschiedene Phasen (Einstieg, Erarbeitung, Sicherung, Ausstieg). Begründe knapp und konkret für dieses Thema und diese Klasse. «ablauf» beschreibt in 1–3 Sätzen, wie die Methode in dieser Lektion konkret läuft (Auftrag, Material).
Antworte nur mit JSON:
{"vorschlaege":[{"methode":"...","phase":"Einstieg","sozialform":"Plenum|Einzelarbeit|Partnerarbeit|Gruppenarbeit|Halbklasse|Stationen|Mannschaften","minuten":10,"warum":"...","ablauf":"..."}]}`);
  const namen = new Set(kat.map(m => m.name.toLowerCase()));
  const vs = (r.vorschlaege || []).filter(v => v && v.methode).slice(0, 5).map(v => ({ ...v, imKatalog: namen.has(String(v.methode).toLowerCase()) }));
  if (!vs.length) throw new Error("Claude hat keine Methoden vorgeschlagen. Bitte nochmals.");
  await speichern("lektionen", id, { ...S.lektionen[id], methodenVorschlaege: vs });
  toast(`${vs.length} Methoden vorgeschlagen.`);
});

// Material
const SCHEMA_DOK = `{"titel":"...","untertitel":"...","abschnitte":[
 {"typ":"text","ueberschrift":"...","text":"..."},
 {"typ":"liste","ueberschrift":"...","punkte":["..."]},
 {"typ":"merke","text":"..."},
 {"typ":"formel","text":"nur wenn das Thema eine Formel oder Gleichung braucht"},
 {"typ":"tabelle","kopf":["..."],"zeilen":[["..."]]},
 {"typ":"aufgabe","text":"Auftrag","optionen":["nur bei Ankreuzaufgaben"],"linien":3,"punkte":2,"loesung":"kurze Lösung, die Klasse sieht sie nicht"}]}
Aufgaben löst die Klasse auch am Gerät. Darum: Lücken im Text als ____ schreiben und in "loesung" genau die Lösungswörter in Reihenfolge, getrennt mit ; (gleichwertige mit /). Bei Ankreuzaufgaben in "loesung" die richtigen Optionen wörtlich, getrennt mit ;. Bei Reihenfolgen die Schritte gemischt in "optionen" und in "loesung" wörtlich «1. Schritt; 2. Schritt». In den Text gehören keine Hinweise für die Lehrperson.`;
const SCHEMA_PRAES = `{"titel":"...","untertitel":"...","folien":[{"titel":"...","punkte":["kurz, höchstens 5 pro Folie"],"notiz":"Sprechernotiz für die Lehrperson"},{"titel":"...","layout":"zahl","zahl":"100 °C","punkte":["was die Zahl bedeutet"]},{"titel":"...","layout":"ablauf","punkte":["Schritt 1","Schritt 2","Schritt 3"]}]}`;
function materialKontext(l) {
  const k = S.klassen[l.klasseId], t = themaVon(l);
  return `${klasseText(k)}\nLektion: ${l.titel || ""} (${fmtLang(l.datum)}). Thema: ${t?.titel || ""}.${buchText(t)}\nLernziele:\n${l.ziele || l.ziel || ""}\nAblauf:\n${phasenText(l)}`;
}
// Steht in den Wünschen ein Umfang («ca. 20 Fragen», «24 bis 28 Karten»), gilt nur dieser. Eine zweite Angabe im Auftrag hat Claude sonst vorgezogen
const UMFANG = /(\d+)(?:\s*(?:bis|[-–])\s*(\d+))?\s+(?:[a-zäöü]+e[nrs]?\s+)?(Folien|Fragen|Quizfragen|Aufgaben|Karten|Fälle|Kurzfälle|Seiten?|Begriffe|Posten)(?![a-zäöüß])/gi;
const umfang = (w) => [...String(w || "").matchAll(UMFANG)].map(m => ({ text: m[0], min: +m[1], was: m[3].toLowerCase() }));
// Liefert Claude deutlich weniger als gewünscht, steht das bei «Bitte kontrollieren»
function zuWenig(wunsch, r) {
  const ab = r?.abschnitte || [], auf = ab.filter(a => a.typ === "aufgabe").length, reihen = Math.max(0, ...ab.map(a => a.typ === "tabelle" ? (a.zeilen || []).length : a.typ === "liste" ? (a.punkte || []).length : 0));
  return umfang(wunsch).flatMap(u => { const n = /folien/.test(u.was) ? (r?.folien ? r.folien.length : null) : /fragen|aufgaben/.test(u.was) ? (r?.folien ? null : Math.max(auf, reihen)) : /karten|begriffe/.test(u.was) ? (r?.folien ? null : Math.max(reihen, auf)) : null; return n != null && n < u.min * 0.8 ? [`Gewünscht waren «${u.text}», gefunden hat die App nur ${n}. Unter «Ansehen» kannst du Claude den Rest ergänzen lassen.`] : []; });
}
function materialAuftrag(art, l, wunsch = "") {
  const u = umfang(wunsch).map(x => `«${x.text}»`).join(", "); if (!u) return standardAuftrag(art, l);
  return standardAuftrag(art, l).replace(/^5 bis 10 Folien/, `Umfang: ${u}`).replace(/^Ein bis zwei Seiten: kurze Einführung, dann 4 bis 8 abwechslungsreiche Aufgaben/, `Umfang: ${u}, vollständig, auch wenn das Dokument dadurch lang wird. Kurze Einführung, dann abwechslungsreiche Aufgaben`).replace(/^Eine Seite:/, `Umfang: ${u}.`).replace(/3 bis 6 Seiten\.$/, `Umfang: ${u}.`);
}
function standardAuftrag(art, l) {
  if (art === "praesentation") return `5 bis 10 Folien, wenig Text pro Folie, Sprechernotizen für die Lehrperson. Mindestens zwei Folien haben einen anderen Aufbau als eine Aufzählung: "layout":"zahl" (eine grosse, fachlich sichere Zahl oder ein Kernbegriff im Feld "zahl", höchstens 8 Zeichen, dazu 1–3 kurze Punkte) oder "layout":"ablauf" (3–5 Kästchen mit Pfeilen für Schritte, Ursache und Wirkung oder Zeitfolge, pro Kästchen höchstens 8 Wörter).`;
  if (art === "dossier") return "Ein Dossier mit mehreren Teilen: Theorie, Beispiele, Aufgaben, Merksätze. 3 bis 6 Seiten.";
  if (art === "postenblatt") return "Pro Posten ein Abschnitt (Überschrift «Posten 1: …») mit klarem Auftrag und Material.";
  if (art === "merkblatt") return "Eine Seite: das Wichtigste zum Nachschlagen, mit Merksätzen.";
  if (art === "praeparation") {
    const sport = /sport|bewegung/i.test(S.klassen[l.klasseId]?.fach || "");
    return `Eine Präparation (Lektionsplanung) für die Lehrperson, wie sie in der Schweizer Lehrpersonenbildung üblich ist. Abschnitte in dieser Reihenfolge:
1. typ "liste", Überschrift «Rahmen»: Klasse, Fach, Datum, Dauer, Thema, Raum/Anlage (wenn nicht bekannt: «prüfen»).
2. typ "liste", Überschrift «Lernziele»: die Lernziele der Lektion, überprüfbar formuliert («Die Schülerinnen und Schüler können …»)${window.__LP?.kompVon(l).length ? "" : ", mit LP21-Kompetenz, falls sicher, sonst «prüfen»"}.
3. typ "text", Überschrift «Voraussetzungen»: Vorwissen aus früheren Lektionen, ohne Namen.
4. typ "tabelle", Überschrift «Verlaufsplanung», kopf genau ["Zeit","Phase","Tätigkeit Lehrperson","Tätigkeit Schülerinnen und Schüler","Sozialform / Methode","Material"]. Eine Zeile pro Phase des Ablaufs, Zeit als Minutenbereich (z. B. «0–5'»). Konkret: Was sagt/zeigt die Lehrperson, welcher Auftrag genau, was tun die Lernenden.
5. typ "liste", Überschrift «Differenzierung»: für Schnelle und für Lernende mit Unterstützungsbedarf.
6. typ "liste", Überschrift «Vorbereitung und Material»: Checkliste, was vor der Lektion bereit sein muss (Kopien, Geräte, Aufbau).
${sport ? '7. typ "liste", Überschrift «Sicherheit»: Gefahren und Massnahmen (Aufbau, Hilfestellung, Abstände).\n' : ""}8. typ "liste", Überschrift «Reserve / Plan B»: was tun, wenn Zeit übrig bleibt oder etwas nicht funktioniert.
9. typ "text", Überschrift «Hausaufgabe» (oder «keine»).
10. typ "liste", Überschrift «Beobachtungsschwerpunkte für die Nachbesprechung»: woran erkenne ich, ob die Ziele erreicht wurden.
Keine Aufgaben mit Schreiblinien.`;
  }
  if (art === "methoden") {
    const kat = methodenKatalog(), ms = [...new Set((l.phasen || []).map(p => (p.methode || "").trim()).filter(Boolean))];
    const info = ms.map(n => { const e = kat.find(x => x.name.toLowerCase() === n.toLowerCase()); return `- ${n}${e ? `: ${e.text}` : ""}`; }).join("\n");
    return `Eine genaue Erklärung der Methoden dieser Lektion für die Lehrperson. Methoden:
${info || "- (keine angegeben: erkläre die Methoden, die der Ablauf nahelegt)"}
Für jede Methode diese Abschnitte, jede Überschrift beginnt mit dem Methodennamen:
- typ "text", Überschrift «<Methode>: Worum es geht»: Idee und Ziel in 2–4 Sätzen, wofür sie sich eignet.
- typ "liste", Überschrift «<Methode>: Ablauf Schritt für Schritt»: nummerierbare Schritte mit Zeitangaben und den Aufträgen, wie die Lehrperson sie formuliert.
- typ "liste", Überschrift «<Methode>: In dieser Lektion»: konkrete Umsetzung mit dem Thema dieser Lektion (Auftrag, Gruppengrösse, Material, Zeit).
- typ "liste", Überschrift «<Methode>: Vorbereitung»: was die Lehrperson bereitstellen muss.
- typ "liste", Überschrift «<Methode>: Stolpersteine und Tipps»: typische Probleme und was dagegen hilft.
- typ "liste", Überschrift «<Methode>: Varianten und Differenzierung».
Zum Schluss typ "merke" mit dem wichtigsten Punkt für das Gelingen. Beschreibe die Methoden so, wie sie in der Fachliteratur üblich sind; wenn du bei einer Methode unsicher bist, schreibe «prüfen». Keine Aufgaben mit Schreiblinien.`;
  }
  return "Ein bis zwei Seiten: kurze Einführung, dann 4 bis 8 abwechslungsreiche Aufgaben mit Schreiblinien.";
}
const VOLLSTAENDIG = `Vollständigkeit: Steht in den Wünschen ein Umfang (Seiten, Folien, Anzahl Fragen, Karten oder Fälle), gilt dieser und nicht die Angabe oben. Alles, was das Dokument braucht, steht ausformuliert darin: Karten als Tabelle mit einer Zeile pro Karte, Quizfragen, Kurzfälle, Wortlisten und Texte ganz ausgeschrieben, nie nur angekündigt. Jede Aufgabe hat eine Lösung. Du kannst keine Bilder erstellen: Verweise nie auf Grafiken, Abbildungen oder Bildserien, die nicht da sind, sondern nimm eine Tabelle, einen Ablauf oder eine Beschreibung.`;
const andereUnterlagen = (id, titel) => { const l = S.lektionen[id], t = [...new Set([...liste("material", m => m.lektionId === id && !NUR_LP.has(m.art)).map(m => m.titel), ...(l.materialVorschlaege || []).map(v => v.titel)])].filter(x => x && x !== titel); return t.length ? `\nAndere Unterlagen dieser Lektion (nur darauf darfst du verweisen, ihren Inhalt nicht wiederholen): ${t.map(x => "«" + x + "»").join(", ")}. Lösungsblätter entstehen automatisch aus dem Feld "loesung".` : ""; };
// Erstellt ein Dokument und speichert es. Präparation und Methodenerklärung gibt es pro Lektion nur einmal: eine neue ersetzt die alte (die alte bleibt als «vorher» erhalten).
async function erstelleMaterial(id, art, titel, wunsch, { vorschlag = "", kurz = false } = {}) {
  if (art === "praepph" && window.__PH) return window.__PH.erstelle(id, wunsch);
  const l = S.lektionen[id], praes = art === "praesentation";
  const prompt = `Erstelle ${NUR_LP.has(art) ? "ein Dokument für die Lehrperson" : "Unterrichtsmaterial"}: ${MATERIALARTEN[art]} «${titel}». ${NUR_LP.has(art) ? REGELN : window.__PR.REGELN_KLASSE}
${materialKontext(l)}
Wünsche: ${wunsch || "(keine)"}
${materialAuftrag(art, l, NUR_LP.has(art) ? "" : wunsch)}${NUR_LP.has(art) ? "" : "\n" + VOLLSTAENDIG + andereUnterlagen(id, titel)}${kurz ? "\nDie letzte Antwort war zu lang. Bleib vollständig, aber fasse dich deutlich kürzer." : ""}${art === "praeparation" && window.__LP ? "\n" + window.__LP.vorgabe(l) : ""}
Antworte nur mit JSON nach diesem Muster (Abschnitt-Typen nach Bedarf):
${praes ? SCHEMA_PRAES : SCHEMA_DOK}`;
  const tier = art === "dossier" || NUR_LP.has(art) ? "complex" : "default";
  const { r, pruefen } = NUR_LP.has(art) ? { r: await frage(prompt, { tier }) } : await window.__PR.frage(prompt, { tier });
  if (art === "praeparation" && window.__LP) window.__LP.einsetzen(l, r);
  const alt = NUR_LP.has(art) ? liste("material", m => m.lektionId === id && m.art === art)[0] : null;
  if (alt) { await speichern("material", alt.id, { ...S.material[alt.id], inhalt: r, vorher: S.material[alt.id].inhalt, geaendertInhalt: Date.now(), wunsch }); return alt.id; }
  const mid = neueId(), kontrolle = NUR_LP.has(art) || !window.__KP ? pruefen : window.__PR.dazu(pruefen, [...zuWenig(wunsch, r), ...window.__KP.luecken(r)]);
  await speichern("material", mid, { lektionId: id, klasseId: l.klasseId, art, titel, wunsch, inhalt: r, ...(vorschlag ? { vorschlag } : {}), ...(kontrolle?.length ? { pruefen: kontrolle } : {}), erstellt: Date.now() });
  return mid;
}
aktionen["mat-ki"] = () => {
  const art = $("#m-art").value, titel = $("#m-titel").value.trim(), wunsch = $("#m-wunsch").value.trim();
  if (!titel) { $("#m-titel").focus(); return toast("Bitte einen Titel eingeben."); }
  return beschaeftigt("mat" + location.hash.slice(3), async () => {
    ui.offen = await erstelleMaterial(location.hash.slice(3), art, titel, wunsch);
    toast("Material erstellt.");
  });
};
// «Alles erstellen»: siehe komplett.js
aktionen["mat-rev"] = (el) => { const wunsch = $("#rev-" + CSS.escape(el.dataset.id)).value.trim(); if (!wunsch) return toast("Bitte beschreiben, was geändert werden soll."); return beschaeftigt("rev" + el.dataset.id, async () => {
  const m = S.material[el.dataset.id], l = S.lektionen[m.lektionId], ph = m.art === "praepph" && window.__PH;
  const lp = NUR_LP.has(m.art), fr = async (p) => lp ? { r: await frage(p) } : window.__PR.frage(p);
  const { r, pruefen } = await fr(`Überarbeite dieses Unterrichtsmaterial (${MATERIALARTEN[m.art]}). ${lp ? REGELN : window.__PR.REGELN_KLASSE}
${materialKontext(l)}
Änderungswunsch: ${wunsch}
Bisheriges Material (JSON):
${JSON.stringify(ph ? window.__PH.ohneFest(m.inhalt) : m.inhalt)}${ph ? "\nIn Tabellen bleibt der Aufbau: «⏎» trennt Zeilen in einer Zelle, **1. Titel (5′)** ist der Titel einer Phase mit ihrer Dauer. Überschriften nicht ändern." : ""}
Abschnitte und Felder zu Bildern, Links und Videos (typ bild, link, video; Felder bild, url, video) unverändert an ihrem Platz lassen.
Antworte nur mit dem vollständigen überarbeiteten JSON im gleichen Aufbau.`);
  window.__MED.retten(m.inhalt, r); if (window.__LP && m.art === "praeparation") window.__LP.bewahren(m.inhalt, r); if (ph) window.__PH.mischen(m.inhalt, r);
  await speichern("material", el.dataset.id, { ...S.material[el.dataset.id], inhalt: r, ...(lp ? {} : { pruefen: window.__PR.dazu(m.pruefen, pruefen) }), vorher: m.inhalt, ueberarbeitet: Date.now(), geaendertInhalt: Date.now() });
  toast("Überarbeitet.");
}); };
async function erstelleLoesung(zu) {
  const m = S.material[zu], l = S.lektionen[m.lektionId];
  const { r, pruefen } = await window.__PR.frage(`Erstelle das Lösungsblatt zu diesem Material. Gleicher Aufbau, bei jeder Aufgabe das Feld "loesung" mit der vollständigen, korrekten Lösung (bei offenen Aufgaben eine Musterlösung), "linien" auf 0. Titel beginnt mit «Lösung: ». ${window.__PR.REGELN_KLASSE}
${materialKontext(l)}
Material (JSON):
${JSON.stringify(m.inhalt)}
Antworte nur mit JSON.`);
  window.__MED.retten(m.inhalt, r); if (window.__LP && m.art === "praeparation") window.__LP.bewahren(m.inhalt, r);
  const mid = neueId();
  await speichern("material", mid, { lektionId: m.lektionId, klasseId: m.klasseId, art: "loesung", titel: "Lösung " + m.titel, inhalt: r, ...(pruefen.length ? { pruefen } : {}), zu, erstellt: Date.now() });
  return mid;
}
aktionen["mat-loesung"] = (el) => beschaeftigt("loe" + el.dataset.id, async () => { ui.offen = await erstelleLoesung(el.dataset.id); toast("Lösung erstellt."); });

// ---------- Nachbesprechung ----------
function anleitung(l) {
  const k = S.klassen[l.klasseId], t = themaVon(l);
  return `Du führst mit einer Lehrperson die Nachbesprechung einer gehaltenen Lektion. ${REGELN}
${klasseText(k)}
Lektion: ${l.titel || ""}, ${fmtLang(l.datum)}, ${l.dauer || 45}′. Thema: ${t?.titel || ""}.
Lernziele:
${l.ziele || l.ziel || ""}
Geplanter Ablauf:
${phasenText(l)}

So gehst du vor:
- Gehe die Phasen der Reihe nach durch. Pro Nachricht eine Phase, eine bis zwei kurze Fragen: Wie lief sie? Wie lange dauerte sie wirklich? Passte die Sozialform bzw. Methode?
- Wenn die Lehrperson knapp antwortet, frage einmal gezielt nach, sonst weiter zur nächsten Phase.
- Gib eine kurze eigene Einschätzung, wenn sie hilft, auch kritisch (z. B. zu viel Stoff, Methode passt nicht zur Phase).
- Wenn die Lehrperson Namen von Schülerinnen oder Schülern nennt, übernimm sie nicht und weise kurz darauf hin.
- Zum Schluss: Welche Ziele wurden erreicht? Was ist offen für die nächste Lektion? Gibt es etwas zur Klasse, das für die Planung wichtig ist?
- Danach schreibe genau: «Fertig. Klicke auf «Zusammenfassen und Planung anpassen».»
- Kurze Nachrichten, höchstens 4 Sätze. Kein JSON.
Beginne mit einer kurzen Begrüssung und der ersten Phase.`;
}
async function chatSchritt(id) {
  const l = S.lektionen[id]; const chat = l.feedback?.chat || [];
  const msgs = [{ role: "user", content: anleitung(l) }, ...chat];
  if (msgs.at(-1).role !== "user") return;
  ui.busy["chat" + id] = true; render();
  try {
    const r = await P.sample(msgs, { cache: false, onText: ({ text }) => { const el = $("#chat-live"); if (el) el.textContent = text; } });
    const neu = structuredClone(S.lektionen[id]); neu.feedback ||= {}; neu.feedback.chat = [...(neu.feedback.chat || []), { role: "assistant", content: r.text.trim() }];
    if (!neu.status || neu.status === "geplant") neu.status = "gehalten";
    await speichern("lektionen", id, neu);
  } catch (e) { toast(e.code === "rate_limited" ? "Claude ist gerade ausgelastet. Bitte gleich nochmals senden." : fehlerText(e)); }
  finally { ui.busy["chat" + id] = false; render(); const i = $("#chat-in"); if (i) i.focus(); }
}
aktionen["chat-start"] = async () => {
  if (!P.sample) throw new Error("Claude ist in dieser Ansicht nicht verfügbar.");
  const id = location.hash.slice(3); const l = S.lektionen[id]; if (ui.busy["chat" + id]) return;
  // Erste Antwort: Claude beginnt. Die Anleitung ist die erste (unsichtbare) Nachricht.
  ui.busy["chat" + id] = true; render();
  try {
    const r = await P.sample([{ role: "user", content: anleitung(l) }], { cache: false, onText: ({ text }) => { const el = $("#chat-live"); if (el) el.textContent = text; } });
    const neu = structuredClone(S.lektionen[id]); if (!neu) return; (neu.feedback ||= {}).chat = [{ role: "assistant", content: r.text.trim() }]; // was du inzwischen geändert hast, bleibt
    if (!neu.status || neu.status === "geplant") neu.status = "gehalten";
    await speichern("lektionen", id, neu);
  } finally { ui.busy["chat" + id] = false; render(); const i = $("#chat-in"); if (i) i.focus(); }
};
aktionen["chat-senden"] = async () => {
  const id = location.hash.slice(3); const inp = $("#chat-in"); const text = inp.value.trim(); if (!text) return;
  const l = structuredClone(S.lektionen[id]); l.feedback ||= {};
  const chat = l.feedback.chat || [];
  // Claude braucht abwechselnde Rollen: die Anleitung steht vor einer Claude-Nachricht
  l.feedback.chat = [...chat, { role: "user", content: text }];
  await speichern("lektionen", id, l);
  inp.value = "";
  await chatSchritt(id);
};
document.addEventListener("keydown", (ev) => { if (ev.target.id === "chat-in" && ev.key === "Enter" && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); aktionen["chat-senden"](); } });
aktionen["chat-neu"] = () => P.dialog(`<h2>Gespräch neu beginnen?</h2><p>Der bisherige Verlauf wird gelöscht. Das Ergebnis rechts bleibt.</p>`, async () => { const id = location.hash.slice(3); const l = structuredClone(S.lektionen[id]); l.feedback.chat = []; await speichern("lektionen", id, l); }, "Neu beginnen");

let diktatAktiv = false, diktatVerbunden = false;
aktionen.diktat = (el) => {
  const d = P.diktat; if (!d) return;
  if (!diktatVerbunden) {
    diktatVerbunden = true;
    d.onFinal(({ text }) => { if (P.diktatZiel && P.diktatZiel !== "chat-in") return; const i = $("#chat-in"); if (i) i.value = (i.value ? i.value.trimEnd() + " " : "") + text; });
    d.onState(({ state }) => { if (P.diktatZiel && P.diktatZiel !== "chat-in") return; diktatAktiv = state === "listening"; const b = $("#mic"); if (b) { b.textContent = diktatAktiv ? "⏹ Diktat beenden" : "🎙 Diktieren"; b.classList.toggle("akzent", diktatAktiv); } });
  }
  if (diktatAktiv) return d.stop();
  P.diktatZiel = "chat-in";
  return d.start().catch(e => { if (e?.code === "not_granted") { el.hidden = true; toast("Diktieren ist nicht erlaubt. Du kannst tippen."); } });
};

// Zusammenfassen
aktionen["fb-zus"] = () => beschaeftigt("zus" + location.hash.slice(3), async () => {
  const id = location.hash.slice(3), l = S.lektionen[id], k = S.klassen[l.klasseId];
  const ls = lektionenVon(l.klasseId), i = ls.findIndex(x => x.id === id);
  const naechste = ls.slice(i + 1).filter(x => x.status !== "ausfall").slice(0, 8);
  const themen = themenVon(l.klasseId);
  const fb = l.feedback || {};
  const r = await frage(`Fasse die Nachbesprechung einer Lektion zusammen und schlage Anpassungen der Jahresplanung vor. ${REGELN}
${klasseText(k)}
Lektion ${fmtLang(l.datum)}: ${l.titel || ""}. Thema: ${themaVon(l)?.titel || ""}.
Lernziele:
${l.ziele || l.ziel || ""}
Ablauf (Phasen in dieser Reihenfolge):
${phasenText(l)}
Gespräch:
${(fb.chat || []).map(m => (m.role === "user" ? "Lehrperson: " : "Claude: ") + m.content).join("\n")}
Bereits notiert: ${JSON.stringify({ phasen: fb.phasen || [], erreicht: fb.erreicht || "", offen: fb.offen || "" })}
Themen der Klasse (kapitelId: Titel): ${themen.map(t => `${t.kapitelId}: ${t.titel}`).join("; ")}
Nächste Lektionen (lektionId; Datum; kapitelId; Ziel):
${naechste.map(x => `${x.id}; ${x.datum}; ${themaVon(x)?.kapitelId || ""}; ${x.ziel || ""}`).join("\n") || "(keine)"}

Aufgabe:
- Pro Phase (gleiche Reihenfolge, gleiche Anzahl wie der Ablauf): bewertung "+", "~" oder "−", zeitReal (Minuten, nur wenn genannt, sonst null), beobachtung, naechstes (was nächstes Mal anders).
- erreicht, offen.
- erkenntnisse: nur übertragbare Erfahrungen für künftige Planungen (bereich: ${BEREICHE.join(", ")}), höchstens 4, keine Namen.
- anpassungen: nur wenn nötig (Rückstand, Vorsprung, offen gebliebener Stoff): für betroffene nächste Lektionen neue kapitelId und neues Ziel, notiz mit Grund. Nur lektionId aus der Liste verwenden.
- warnung: wenn eine Prüfung oder das Themenende gefährdet ist, sonst leer.
Antworte nur mit JSON:
{"phasen":[{"bewertung":"+","zeitReal":null,"beobachtung":"...","naechstes":"..."}],"erreicht":"...","offen":"...",
 "erkenntnisse":[{"bereich":"Methoden","text":"..."}],"begruendung":"...","anpassungen":[{"lektionId":"...","kapitelId":"...","ziel":"...","notiz":"..."}],"warnung":""}`);
  const neu = structuredClone(S.lektionen[id]); neu.feedback ||= {};
  const anz = (neu.phasen || []).length;
  neu.feedback.phasen = Array.from({ length: anz }, (_, j) => ({ ...(neu.feedback.phasen?.[j] || {}), ...Object.fromEntries(Object.entries((r.phasen || [])[j] || {}).filter(([, v]) => v !== null && v !== "")) }));
  neu.feedback.erreicht = r.erreicht || neu.feedback.erreicht || "";
  neu.feedback.offen = r.offen || neu.feedback.offen || "";
  neu.status = "besprochen";
  await speichern("lektionen", id, neu);
  ui.zusammenfassung = { lektionId: id, ...r, anpassungen: (r.anpassungen || []).filter(a => S.lektionen[a.lektionId] && S.lektionen[a.lektionId].klasseId === l.klasseId) };
});
aktionen["zus-weg"] = () => { ui.zusammenfassung = null; render(); };
aktionen["zus-ok"] = async () => {
  const z = ui.zusammenfassung; if (!z) return;
  const l = S.lektionen[z.lektionId]; let n = 0, m = 0;
  for (const [i, e] of (z.erkenntnisse || []).entries()) if ($("#erk-" + i)?.checked) { await speichern("erfahrungen", neueId(), { klasseId: l.klasseId, datum: l.datum, bereich: BEREICHE.includes(e.bereich) ? e.bereich : "Methoden", text: e.text, lektionId: z.lektionId }); n++; }
  for (const [i, a] of (z.anpassungen || []).entries()) if ($("#anp-" + i)?.checked) {
    const x = structuredClone(S.lektionen[a.lektionId]); const t = themenVon(l.klasseId).find(t => t.kapitelId === a.kapitelId);
    if (t) x.themaId = t.id; if (a.ziel) x.ziel = a.ziel;
    if (a.notiz) x.wunsch = [`Aus der Nachbesprechung vom ${fmt(l.datum, false)}: ${a.notiz}`, x.wunsch || ""].filter(Boolean).join("\n");
    await speichern("lektionen", a.lektionId, x); m++;
  }
  ui.zusammenfassung = null;
  toast(`${n} Erfahrung${n === 1 ? "" : "en"} gespeichert, ${m} Lektion${m === 1 ? "" : "en"} angepasst. Die Lektion steht im Archiv.`);
  ui.lektionTab = "publ"; render();
};

// ---------- Prüfung von Lern-App-Fragen (für lerninhalt.js) ----------
function pruefeFrage(f) {
  if (!f || !f.frage) return false;
  if (f.typ === "auswahl") return Array.isArray(f.optionen) && f.optionen.length >= 2 && Number.isInteger(f.richtig) && f.richtig >= 0 && f.richtig < f.optionen.length;
  if (f.typ === "mehrfach") return Array.isArray(f.optionen) && f.optionen.length >= 2 && Array.isArray(f.richtig) && f.richtig.length > 0 && f.richtig.every(r => Number.isInteger(r) && r >= 0 && r < f.optionen.length);
  if (f.typ === "zuordnen") return Array.isArray(f.paare) && f.paare.length >= 2 && f.paare.every(p => p.links && p.rechts) && new Set(f.paare.map(p => p.rechts)).size === f.paare.length;
  if (f.typ === "offen") return !!f.musterloesung;
  return false;
}

// ---------- Dateien ----------
const libs = {};
function lade(src, globalName) {
  if (window[globalName]) return Promise.resolve(window[globalName]);
  return libs[src] ||= new Promise((ok, nein) => { const s = document.createElement("script"); s.src = src; s.onload = () => window[globalName] ? ok(window[globalName]) : nein(new Error(src + " ohne " + globalName)); s.onerror = () => { delete libs[src]; nein(new Error("Bibliothek konnte nicht geladen werden: " + src)); }; document.head.append(s); });
}
const sauber = (s) => String(s ?? "").replace(/[ \t]+\n/g, "\n");
function dateiname(m, fmtX) {
  if (fmtX === "original") return `${S.lektionen[m.lektionId]?.datum || heute()} ${window.__MED.originalName(m)}`;
  const l = S.lektionen[m.lektionId];
  return `${l?.datum || heute()} ${String(m.titel || "Material").replace(/[\\/:*?"<>|]+/g, "-").slice(0, 80)}.${fmtX}`;
}
// Word, PowerPoint, PDF und HTML entstehen in design.js (Halingen-Design)
async function datei(m, f) { if (f === "original") return window.__MED.original(m); return (window.__K.exporte[f] || window.__K.exporte.pdf)(m); }
window.__K = { erstelleLoesung, materialKontext, lade, sauber, datei, dateiname, erstelleMaterial, SCHEMA_DOK, jsonAus, REGELN, erfahrungenText, klasseText, frage, beschaeftigt, phasenText, pruefeFrage };

// ---------- OneDrive ----------
const SERVER = "Microsoft 365";
function bloecke(r) {
  const out = [];
  if (r?.structuredContent && typeof r.structuredContent === "object") out.push(r.structuredContent);
  for (const c of r?.content || []) if (c.type === "text") { try { out.push(JSON.parse(c.text)); } catch { /* Text ohne JSON */ } }
  return out;
}
async function m365(tool, input) {
  if (!P.mcp) throw new Error("Connectors sind in dieser Ansicht nicht verfügbar.");
  try { return bloecke(await P.mcp.callTool(SERVER, tool, input)); }
  catch (e) { if (e.code === "tool_error") { const err = new Error(e.message || "OneDrive meldet einen Fehler."); err.code = "tool_error"; throw err; } throw e; }
}
let dateiRoute = null;
async function hatDateiRoute() { if (dateiRoute === null) { try { dateiRoute = !!(await P.mcp.listTools()).fileArgs; } catch { dateiRoute = false; } } return dateiRoute; }
async function einstSetzen(daten) { await speichern("einstellungen", "allgemein", { ...einst(), ...daten }); }

async function hauptordner() {
  const e = einst(); const name = e.hauptordner || "Workflow Unterricht";
  if (e.hauptordnerId && e.driveId && e.hauptordnerName === name) return e;
  const treffer = (await m365("sharepoint_folder_search", { name, limit: 20, offset: 0 })).filter(x => x.id && x.driveId);
  const vorhanden = treffer.find(x => x.name === name && !x.folderPath);
  if (vorhanden) { await einstSetzen({ driveId: vorhanden.driveId, hauptordnerId: vorhanden.id, hauptordnerUrl: vorhanden.webUrl || "", hauptordnerName: name }); return einst(); }
  let driveId = treffer[0]?.driveId || e.driveId;
  for (const n of ["Dokumente", "Documents", "Desktop", "Bilder", "Pictures", "Anlagen", "Attachments"]) { if (driveId) break; driveId = (await m365("sharepoint_folder_search", { name: n, limit: 1, offset: 0 })).find(x => x.driveId)?.driveId; }
  if (!driveId) throw new Error(`OneDrive nicht gefunden. Lege in OneDrive einen Ordner «${name}» an und versuche es nochmals.`);
  const neu = (await m365("sharepoint_create_folder", { driveId, name, conflictBehavior: "fail" })).find(x => x.id);
  if (!neu) throw new Error("Ordner konnte nicht angelegt werden.");
  await einstSetzen({ driveId, hauptordnerId: neu.id, hauptordnerUrl: neu.webUrl || "", hauptordnerName: name });
  return einst();
}
async function unterordner(driveId, parentId, name) {
  try {
    const neu = (await m365("sharepoint_create_folder", { driveId, parentItemId: parentId, name, conflictBehavior: "fail" })).find(x => x.id);
    if (neu) return neu;
  } catch (e) { if (e.code !== "tool_error") throw e; }
  // existiert vermutlich schon: suchen
  const treffer = (await m365("sharepoint_folder_search", { name, limit: 20, offset: 0 })).filter(x => x.name === name && x.id);
  if (treffer.length === 1) return treffer[0];
  const passend = treffer.find(x => (x.parentReference?.id || x.parentId) === parentId);
  if (passend) return passend;
  const neu = (await m365("sharepoint_create_folder", { driveId, parentItemId: parentId, name, conflictBehavior: "rename" })).find(x => x.id);
  if (!neu) throw new Error("Ordner «" + name + "» konnte nicht angelegt werden.");
  return neu;
}
async function themenordner(l) {
  const e = await hauptordner(); const kid = l.klasseId, tid = l.themaId; const k = S.klassen[kid], t = tid && S.themen[tid];
  let kk = k;
  if (!kk.onedriveId || kk.onedriveHaupt !== e.hauptordnerId) { const o = await unterordner(e.driveId, e.hauptordnerId, klassenName(k).replace(/[\\/:*?"<>|]+/g, "-")); kk = { ...S.klassen[kid], onedriveId: o.id, onedriveUrl: o.webUrl || "", onedriveHaupt: e.hauptordnerId }; await speichern("klassen", kid, kk); }
  if (!t) return { driveId: e.driveId, id: kk.onedriveId, webUrl: kk.onedriveUrl };
  let tt = t;
  if (!tt.onedriveId || tt.onedriveKlasse !== kk.onedriveId) { const o = await unterordner(e.driveId, kk.onedriveId, t.titel.replace(/[\\/:*?"<>|]+/g, "-")); tt = { ...S.themen[tid], onedriveId: o.id, onedriveUrl: o.webUrl || "", onedriveKlasse: kk.onedriveId }; await speichern("themen", tid, tt); }
  return { driveId: e.driveId, id: tt.onedriveId, webUrl: tt.onedriveUrl };
}
const MIME = { pdf: "application/pdf", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", html: "text/html" };
async function blobBase64(b) { const buf = new Uint8Array(await b.arrayBuffer()); let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000)); return btoa(s); }
// Der Datei-Weg ($file) nimmt nur Office-Dateien an. Alles andere geht direkt im Aufruf mit, der höchstens 1 MiB gross sein darf (Base64 braucht ein Drittel mehr).
const OFFICE = new Set(["docx", "pptx", "xlsx"]), DIREKT = 760000, DIREKT_TEXT = 960000;
async function hochladen(ordner, name, blob, ersetzen) {
  const e = name.split(".").pop().toLowerCase(), feld = {};
  if (OFFICE.has(e) && await hatDateiRoute()) feld.contentBase64 = { $file: { data: blob, name, type: MIME[e] || blob.type } };
  else if (e === "html" && blob.size <= DIREKT_TEXT) feld.content = await blob.text();
  else if (blob.size <= DIREKT) feld.contentBase64 = await blobBase64(blob);
  else throw new Error(`Die Datei ist zu gross (${Math.round(blob.size / 1024)} KB, möglich sind etwa ${Math.round((e === "html" ? DIREKT_TEXT : DIREKT) / 1024)} KB). ${["pdf", "html"].includes(e) ? "Nimm Word oder PowerPoint, dort sind grössere Dateien möglich, oder lade sie" : "Lade sie"} von Hand in OneDrive.`);
  const r = await m365("sharepoint_upload_file", { driveId: ordner.driveId, parentItemId: ordner.id, filename: name, ...feld, conflictBehavior: ersetzen ? "replace" : "fail" });
  return r.find(x => x.webUrl) || r[0] || {};
}
aktionen["pub-od"] = () => {
  const id = location.hash.slice(3), l = S.lektionen[id];
  const ersetzen = $("#pub-ersetzen")?.checked;
  const auswahl = [...document.querySelectorAll("[data-pub]")].filter(c => c.checked).map(c => ({ m: { id: c.dataset.pub, ...S.material[c.dataset.pub] }, f: document.querySelector(`[data-pubfmt="${CSS.escape(c.dataset.pub)}"]`)?.value || "pdf" }));
  const eig = [...document.querySelectorAll("[data-pubeigen]")].filter(c => c.checked).map(c => eigeneDateien(id)[+c.dataset.pubeigen]);
  if (!auswahl.length && !eig.length) return toast("Nichts ausgewählt.");
  return beschaeftigt("od", async () => {
  const setStatus = (t) => { ui.odStatus = t; const b = document.querySelector("[data-a=pub-od]"); if (b) b.innerHTML = '<span class="lade"></span> ' + esc(t); };
  setStatus("Ordner prüfen …");
  const ordner = await themenordner(l);
  const fehler = []; let ok = 0;
  for (const { m, f } of auswahl) {
    try { setStatus(`${m.titel} (${f}) …`); const r = await hochladen(ordner, dateiname(m, f), await datei(m, f), ersetzen); await speichern("material", m.id, { ...S.material[m.id], onedriveUrl: r.webUrl || ordner.webUrl || "", onedriveFormat: f, hochgeladen: Date.now() }); ok++; }
    catch (e) { fehler.push(`${m.titel}: ${/exist|conflict|already/i.test(e.message) ? "existiert schon (Häkchen «ersetzen» setzen)" : fehlerText(e)}`); }
  }
  for (const fl of eig) {
    try { setStatus(`${fl.name} …`); const name = `${l.datum} ${fl.name}`; const r = await hochladen(ordner, name, fl, ersetzen); await speichern("material", neueId(), { lektionId: id, klasseId: l.klasseId, art: "datei", titel: fl.name, onedriveUrl: r.webUrl || ordner.webUrl || "", erstellt: Date.now() }); eigene.set(id, eigeneDateien(id).filter(x => x !== fl)); ok++; }
    catch (e) { fehler.push(`${fl.name}: ${/exist|conflict|already/i.test(e.message) ? "existiert schon" : fehlerText(e)}`); }
  }
  ui.odStatus = "";
  if (fehler.length) P.dialog(`<h2>${ok} hochgeladen, ${fehler.length} nicht</h2><ul>${fehler.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`, null);
  else toast(`${ok} Datei${ok === 1 ? "" : "en"} in OneDrive. Text für OneNote ist bereit.`);
}); };
aktionen["od-test"] = () => beschaeftigt("odtest", async () => {
  const e = await hauptordner();
  P.dialog(`<h2>OneDrive verbunden</h2><p>Hauptordner «${esc(e.hauptordnerName)}» ist bereit.</p>${e.hauptordnerUrl && /^https:\/\//.test(e.hauptordnerUrl) ? `<p><a href="${esc(e.hauptordnerUrl)}">In OneDrive öffnen</a></p>` : ""}`, null);
});
}

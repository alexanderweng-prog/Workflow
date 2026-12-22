/* Teil 2: KI (sample), Dateien (Word, PowerPoint, PDF), OneDrive (Microsoft 365), Nachbesprechung */
{
"use strict";
const P = window.__P;
const { S, ui, aktionen, speichern, liste, render, esc, $, toast, themaVon, klassenName, lektionenVon, fmt, fmtLang, heute, neueId, termine, einst, methodenKatalog, fehlerText, eigene, eigeneDateien, MATERIALARTEN, NUR_LP, BEREICHE } = P;

// ---------- KI ----------
const REGELN = `Regeln: Schreibe Schweizer Hochdeutsch (nie ß, immer ss; Anführungszeichen «»). Zielgruppe: Sekundarstufe I im Kanton Thurgau, Lehrplan 21. Keine Namen oder Personendaten von Schülerinnen und Schülern. Kurze, klare Sätze, keine Floskeln. Wenn du etwas nicht sicher weisst (z. B. einen LP21-Code), schreibe «prüfen» statt zu raten.`;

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
  catch (e) { if (e.code === "not_granted") throw new Error("Claude-Zugriff wurde nicht erlaubt."); if (e.code === "rate_limited") throw new Error("Claude ist gerade ausgelastet. Bitte in einer Minute nochmals."); throw e; }
  if (r.truncated) throw new Error("Die Antwort war zu lang und wurde abgeschnitten. Bitte mit weniger Inhalt nochmals versuchen.");
  return jsonAus(r.text);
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
function themenVon(kid) { return liste("themen", t => t.klasseId === kid).sort((a, b) => (a.reihe || 0) - (b.reihe || 0)); }
function phasenText(l) { return (l.phasen || []).map((p, i) => `${i + 1}. ${p.phase} (${p.minuten}′, ${p.sozialform}, ${p.methode}): ${p.inhalt}${p.material ? " – Material: " + p.material : ""}`).join("\n") || "(kein Ablauf erfasst)"; }

// Jahresplanung: siehe themen.js (Lektionen pro Thema, feste Zuteilung)
// Lektion planen
aktionen["plan-ki"] = () => beschaeftigt("plan", async () => {
  const id = location.hash.slice(3), l = S.lektionen[id], k = S.klassen[l.klasseId], t = themaVon(l);
  const ls = lektionenVon(l.klasseId), i = ls.findIndex(x => x.id === id);
  const vorher = ls.slice(0, i).reverse().find(x => x.status === "besprochen" || x.status === "gehalten");
  const gleichesThema = ls.slice(0, i).filter(x => x.themaId === l.themaId);
  const danach = ls.slice(i + 1, i + 4);
  const prompt = `Du planst eine Lektion für eine Lehrperson. ${REGELN}

${klasseText(k)}
Lektion: ${fmtLang(l.datum)}, ${l.dauer || 45} Minuten. Thema: ${t ? `${t.titel} (LP21: ${t.lp21 || "?"})` : "(noch kein Thema)"}. Ziel laut Jahresplanung: ${l.ziel || "(keins)"}.
Bisher zu diesem Thema: ${gleichesThema.map(x => `${x.datum}: ${x.titel || x.ziel || ""}`).join("; ") || "nichts, dies ist der Einstieg"}.
Letzte gehaltene Lektion: ${vorher ? `${vorher.datum} ${vorher.titel || ""}. Erreicht: ${vorher.feedback?.erreicht || "?"}. Offen: ${vorher.feedback?.offen || "?"}` : "keine"}.
Danach geplant: ${danach.map(x => `${x.datum}: ${themaVon(x)?.titel || ""} – ${x.ziel || ""}`).join("; ") || "nichts"}.
Wünsche der Lehrperson: ${l.wunsch || "(keine)"}
Erfahrungen der Lehrperson (berücksichtigen):
${erfahrungenText(l.klasseId)}

Methodenkatalog der Lehrperson (bevorzugen, Namen genau so schreiben):
${methodenKatalog().map(m => m.name).join(", ")}

Plane den Ablauf in Phasen (z. B. Einstieg, Erarbeitung, Übung, Sicherung, Ausstieg; im Sport Einlaufen, Hauptteil, Spiel, Ausklang). Die Minuten ergeben genau ${l.dauer || 45}. Wechsle Sozialformen sinnvoll. Nenne konkrete Methoden. Im Sport auch Sicherheit und Organisation.
Antworte nur mit JSON:
{"titel":"...","ziel":"ein Satz","ziele":["Die SuS können ..."],
 "phasen":[{"phase":"...","minuten":5,"inhalt":"konkreter Auftrag","sozialform":"Plenum|Einzelarbeit|Partnerarbeit|Gruppenarbeit|Halbklasse|Stationen|Mannschaften","methode":"...","material":"..."}],
 "differenzierung":"...","hausaufgabe":"... oder leer",
 "materialVorschlaege":[{"art":"arbeitsblatt|dossier|merkblatt|postenblatt|praesentation","titel":"...","zweck":"wozu, Umfang"}]}`;
  const r = await frage(prompt);
  const neu = { ...S.lektionen[id], titel: r.titel || "", ziel: r.ziel || l.ziel || "", ziele: (r.ziele || []).join("\n"), phasen: r.phasen || [], differenzierung: r.differenzierung || "", hausaufgabe: r.hausaufgabe || "", materialVorschlaege: r.materialVorschlaege || [] };
  await speichern("lektionen", id, neu);
  toast("Planung erstellt. Bitte durchsehen.");
});

// Methoden-Vorschläge
aktionen["meth-ki"] = () => beschaeftigt("meth", async () => {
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
 {"typ":"tabelle","kopf":["..."],"zeilen":[["..."]]},
 {"typ":"aufgabe","text":"Auftrag","optionen":["nur bei Ankreuzaufgaben"],"linien":3,"punkte":2,"loesung":"nur bei Lösungen"}]}`;
const SCHEMA_PRAES = `{"titel":"...","untertitel":"...","folien":[{"titel":"...","punkte":["kurz, höchstens 5 pro Folie"],"notiz":"Sprechernotiz für die Lehrperson"}]}`;
function materialKontext(l) {
  const k = S.klassen[l.klasseId], t = themaVon(l);
  return `${klasseText(k)}\nLektion: ${l.titel || ""} (${fmtLang(l.datum)}). Thema: ${t?.titel || ""}.\nLernziele:\n${l.ziele || l.ziel || ""}\nAblauf:\n${phasenText(l)}`;
}
function materialAuftrag(art, l) {
  if (art === "praesentation") return "5 bis 10 Folien, wenig Text pro Folie, Sprechernotizen für die Lehrperson.";
  if (art === "dossier") return "Ein Dossier mit mehreren Teilen: Theorie, Beispiele, Aufgaben, Merksätze. 3 bis 6 Seiten.";
  if (art === "postenblatt") return "Pro Posten ein Abschnitt (Überschrift «Posten 1: …») mit klarem Auftrag und Material.";
  if (art === "merkblatt") return "Eine Seite: das Wichtigste zum Nachschlagen, mit Merksätzen.";
  if (art === "praeparation") {
    const sport = /sport|bewegung/i.test(S.klassen[l.klasseId]?.fach || "");
    return `Eine Präparation (Lektionsplanung) für die Lehrperson, wie sie in der Schweizer Lehrpersonenbildung üblich ist. Abschnitte in dieser Reihenfolge:
1. typ "liste", Überschrift «Rahmen»: Klasse, Fach, Datum, Dauer, Thema, Raum/Anlage (wenn nicht bekannt: «prüfen»).
2. typ "liste", Überschrift «Lernziele»: die Lernziele der Lektion, überprüfbar formuliert («Die Schülerinnen und Schüler können …»), mit LP21-Kompetenz, falls sicher, sonst «prüfen».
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
// Erstellt ein Dokument und speichert es. Präparation und Methodenerklärung gibt es pro Lektion nur einmal: eine neue ersetzt die alte (die alte bleibt als «vorher» erhalten).
async function erstelleMaterial(id, art, titel, wunsch) {
  const l = S.lektionen[id], praes = art === "praesentation";
  const prompt = `Erstelle ${NUR_LP.has(art) ? "ein Dokument für die Lehrperson" : "Unterrichtsmaterial"}: ${MATERIALARTEN[art]} «${titel}». ${REGELN}
${materialKontext(l)}
Wünsche: ${wunsch || "(keine)"}
${materialAuftrag(art, l)}
Antworte nur mit JSON nach diesem Muster (Abschnitt-Typen nach Bedarf):
${praes ? SCHEMA_PRAES : SCHEMA_DOK}`;
  const r = await frage(prompt, { tier: art === "dossier" || NUR_LP.has(art) ? "complex" : "default" });
  const alt = NUR_LP.has(art) ? liste("material", m => m.lektionId === id && m.art === art)[0] : null;
  if (alt) { await speichern("material", alt.id, { ...S.material[alt.id], inhalt: r, vorher: S.material[alt.id].inhalt, geaendertInhalt: Date.now(), wunsch }); return alt.id; }
  const mid = neueId();
  await speichern("material", mid, { lektionId: id, klasseId: l.klasseId, art, titel, wunsch, inhalt: r, erstellt: Date.now() });
  return mid;
}
aktionen["mat-ki"] = () => {
  const art = $("#m-art").value, titel = $("#m-titel").value.trim(), wunsch = $("#m-wunsch").value.trim();
  if (!titel) { $("#m-titel").focus(); return toast("Bitte einen Titel eingeben."); }
  return beschaeftigt("mat", async () => {
    ui.offen = await erstelleMaterial(location.hash.slice(3), art, titel, wunsch);
    toast("Material erstellt.");
  });
};
aktionen["alles-ki"] = () => {
  const id = location.hash.slice(3), l = S.lektionen[id];
  if (!(l.phasen || []).length) return toast("Zuerst im Tab «Planung» den Ablauf erstellen.");
  const wunsch = $("#alles-wunsch")?.value.trim() || "";
  const auftraege = [];
  if ($("#alles-prae")?.checked) auftraege.push(["praeparation", "Präparation: " + (l.titel || "Lektion")]);
  if ($("#alles-meth")?.checked) auftraege.push(["methoden", "Methoden: " + (l.titel || "Lektion")]);
  if ($("#alles-mat")?.checked) {
    const da = liste("material", m => m.lektionId === id).map(m => m.titel);
    for (const v of l.materialVorschlaege || []) if (!da.includes(v.titel)) auftraege.push([MATERIALARTEN[v.art] ? v.art : "arbeitsblatt", v.titel, v.zweck || ""]);
  }
  if (!auftraege.length) return toast("Bitte mindestens etwas ankreuzen.");
  return beschaeftigt("alles", async () => {
    const fehler = []; let ok = 0;
    for (const [n, [art, titel, zusatz]] of auftraege.entries()) {
      ui.allesStatus = `${n + 1} von ${auftraege.length}: ${MATERIALARTEN[art]} …`; render();
      try { await erstelleMaterial(id, art, titel, [wunsch, zusatz].filter(Boolean).join(". ")); ok++; }
      catch (e) { fehler.push(`${titel}: ${fehlerText(e)}`); }
    }
    ui.allesStatus = "";
    if (fehler.length) toast(`${ok} von ${auftraege.length} erstellt. Nicht geklappt: ${fehler.join(" · ")}`);
    else toast(`${ok === 1 ? "1 Dokument" : ok + " Dokumente"} erstellt. Unten ansehen, überarbeiten oder bearbeiten.`);
  });
};
aktionen["mat-rev"] = (el) => { const wunsch = $("#rev-" + CSS.escape(el.dataset.id)).value.trim(); if (!wunsch) return toast("Bitte beschreiben, was geändert werden soll."); return beschaeftigt("rev" + el.dataset.id, async () => {
  const m = S.material[el.dataset.id], l = S.lektionen[m.lektionId];
  const r = await frage(`Überarbeite dieses Unterrichtsmaterial (${MATERIALARTEN[m.art]}). ${REGELN}
${materialKontext(l)}
Änderungswunsch: ${wunsch}
Bisheriges Material (JSON):
${JSON.stringify(m.inhalt)}
Antworte nur mit dem vollständigen überarbeiteten JSON im gleichen Aufbau.`);
  await speichern("material", el.dataset.id, { ...S.material[el.dataset.id], inhalt: r, vorher: m.inhalt, ueberarbeitet: Date.now(), geaendertInhalt: Date.now() });
  toast("Überarbeitet.");
}); };
aktionen["mat-loesung"] = (el) => beschaeftigt("loe" + el.dataset.id, async () => {
  const m = S.material[el.dataset.id], l = S.lektionen[m.lektionId];
  const r = await frage(`Erstelle das Lösungsblatt zu diesem Material. Gleicher Aufbau, bei jeder Aufgabe das Feld "loesung" mit der vollständigen, korrekten Lösung (bei offenen Aufgaben eine Musterlösung), "linien" auf 0. Titel beginnt mit «Lösung: ». ${REGELN}
${materialKontext(l)}
Material (JSON):
${JSON.stringify(m.inhalt)}
Antworte nur mit JSON.`);
  const mid = neueId();
  await speichern("material", mid, { lektionId: m.lektionId, klasseId: m.klasseId, art: "loesung", titel: "Lösung " + m.titel, inhalt: r, zu: el.dataset.id, erstellt: Date.now() });
  ui.offen = mid; toast("Lösung erstellt.");
});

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
  ui.busy.chat = true; render();
  try {
    const r = await P.sample(msgs, { cache: false, onText: ({ text }) => { const el = $("#chat-live"); if (el) el.textContent = text; } });
    const neu = structuredClone(S.lektionen[id]); neu.feedback ||= {}; neu.feedback.chat = [...(neu.feedback.chat || []), { role: "assistant", content: r.text.trim() }];
    if (!neu.status || neu.status === "geplant") neu.status = "gehalten";
    await speichern("lektionen", id, neu);
  } catch (e) { toast(e.code === "rate_limited" ? "Claude ist gerade ausgelastet. Bitte gleich nochmals senden." : fehlerText(e)); }
  finally { ui.busy.chat = false; render(); const i = $("#chat-in"); if (i) i.focus(); }
}
aktionen["chat-start"] = async () => {
  if (!P.sample) throw new Error("Claude ist in dieser Ansicht nicht verfügbar.");
  const id = location.hash.slice(3); const l = structuredClone(S.lektionen[id]); l.feedback ||= {}; l.feedback.chat = [];
  // Erste Antwort: Claude beginnt. Die Anleitung ist die erste (unsichtbare) Nachricht.
  ui.busy.chat = true; render();
  try {
    const r = await P.sample([{ role: "user", content: anleitung(l) }], { cache: false, onText: ({ text }) => { const el = $("#chat-live"); if (el) el.textContent = text; } });
    l.feedback.chat = [{ role: "assistant", content: r.text.trim() }];
    if (!l.status || l.status === "geplant") l.status = "gehalten";
    await speichern("lektionen", id, l);
  } finally { ui.busy.chat = false; render(); const i = $("#chat-in"); if (i) i.focus(); }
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
aktionen["fb-zus"] = () => beschaeftigt("zus", async () => {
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
  toast(`${n} Erfahrung${n === 1 ? "" : "en"} gespeichert, ${m} Lektion${m === 1 ? "" : "en"} angepasst.`);
  ui.lektionTab = "publ"; render();
};

// ---------- Lern-App-Paket ----------
function pruefeFrage(f) {
  if (!f || !f.frage) return false;
  if (f.typ === "auswahl") return Array.isArray(f.optionen) && f.optionen.length >= 2 && Number.isInteger(f.richtig) && f.richtig >= 0 && f.richtig < f.optionen.length;
  if (f.typ === "mehrfach") return Array.isArray(f.optionen) && f.optionen.length >= 2 && Array.isArray(f.richtig) && f.richtig.length > 0 && f.richtig.every(r => Number.isInteger(r) && r >= 0 && r < f.optionen.length);
  if (f.typ === "zuordnen") return Array.isArray(f.paare) && f.paare.length >= 2 && f.paare.every(p => p.links && p.rechts) && new Set(f.paare.map(p => p.rechts)).size === f.paare.length;
  if (f.typ === "offen") return !!f.musterloesung;
  return false;
}
aktionen["pak-ki"] = () => beschaeftigt("pak", async () => {
  const id = location.hash.slice(3), l = S.lektionen[id], k = S.klassen[l.klasseId], t = themaVon(l);
  const ms = liste("material", m => m.lektionId === id && m.inhalt && !NUR_LP.has(m.art)).map(m => `${MATERIALARTEN[m.art]} «${m.titel}»: ${JSON.stringify(m.inhalt).slice(0, 6000)}`);
  const r = await frage(`Erstelle Inhalte für eine Lern-App (Lernkarten, Übungsfragen, Sortieraufgabe) aus dem, was in dieser Lektion tatsächlich behandelt wurde. ${REGELN}
${klasseText(k)}
Thema (= Kapitel der App): ${t.titel}
Lektion ${fmtLang(l.datum)}: ${l.titel || ""}
Lernziele:
${l.ziele || l.ziel || ""}
Ablauf:
${phasenText(l)}
Nachbesprechung: erreicht: ${l.feedback?.erreicht || "?"}; offen: ${l.feedback?.offen || "?"}
Material:
${ms.join("\n") || "(keins)"}

Regeln für die App:
- 1 bis 4 Lernkarten (titel, text, merksatz) zum neuen Stoff.
- 6 bis 10 Übungen, gemischt. Typen: "auswahl" (optionen, richtig = Index ab 0), "mehrfach" (optionen, richtig = Liste von Indizes), "zuordnen" (paare mit links/rechts, rechte Seiten verschieden), höchstens 1 "offen" (musterloesung). Jede mit "erklaerung". Falsche Antworten plausibel. Schwerpunkt auf Stoff, der laut Nachbesprechung noch nicht sitzt. Nur Stoff, der wirklich drankam.
- 0 oder 1 Sortieraufgabe: titel, 2 bis 4 kategorien mit name und begriffe (mind. 4 Begriffe insgesamt), nur wenn das Thema sich eignet.
- icon: ein passendes Emoji für das Kapitel.
Antworte nur mit JSON:
{"icon":"📘","karten":[{"titel":"...","text":"...","merksatz":"..."}],"uebungen":[{"typ":"auswahl","frage":"...","optionen":["..."],"richtig":0,"erklaerung":"..."}],"sortieren":[{"titel":"...","kategorien":[{"name":"...","begriffe":["..."]}]}]}`);
  const uebungen = (r.uebungen || []).filter(pruefeFrage);
  const verworfen = (r.uebungen || []).length - uebungen.length;
  const sortieren = (r.sortieren || []).filter(s => s.titel && Array.isArray(s.kategorien) && s.kategorien.length >= 2 && s.kategorien.length <= 4 && s.kategorien.every(c => c.name && (c.begriffe || []).length));
  const paket = { datum: l.datum, fach: k.fach, klasse: k.klasse, thema: t.titel, notiz: l.ziel || l.titel || "",
    kapitel: { id: t.kapitelId, titel: t.titel, icon: r.icon || "📘", karten: (r.karten || []).filter(c => c.titel && c.text) }, uebungen, sortieren };
  for (const alt of liste("pakete", p => p.lektionId === id && p.status === "entwurf")) await P.speichern("pakete", alt.id, { ...alt, status: "verworfen" });
  await speichern("pakete", neueId(), { typ: "lektion", klasseId: l.klasseId, lektionId: id, fach: k.fach, repo: P.lernapp(k), paket, status: "entwurf", erstellt: Date.now() });
  if (verworfen) toast(`${verworfen} fehlerhafte Frage${verworfen > 1 ? "n" : ""} aussortiert.`);
});
aktionen["pak-ok"] = async (el) => { const p = S.pakete[el.dataset.id]; await speichern("pakete", el.dataset.id, { ...p, status: "bereit", freigegeben: Date.now() }); toast("Freigegeben. Veröffentlichen über «Lern-Apps»."); render(); };
aktionen["pak-weg"] = async (el) => { const p = S.pakete[el.dataset.id]; await speichern("pakete", el.dataset.id, { ...p, status: "verworfen" }); render(); };

// ---------- Dateien ----------
const libs = {};
function lade(src, globalName) {
  if (window[globalName]) return Promise.resolve(window[globalName]);
  return libs[src] ||= new Promise((ok, nein) => { const s = document.createElement("script"); s.src = src; s.onload = () => window[globalName] ? ok(window[globalName]) : nein(new Error(src + " ohne " + globalName)); s.onerror = () => { delete libs[src]; nein(new Error("Bibliothek konnte nicht geladen werden: " + src)); }; document.head.append(s); });
}
const sauber = (s) => String(s ?? "").replace(/[ \t]+\n/g, "\n");
function dateiname(m, fmtX) {
  const l = S.lektionen[m.lektionId];
  return `${l?.datum || heute()} ${String(m.titel || "Material").replace(/[\\/:*?"<>|]+/g, "-").slice(0, 80)}.${fmtX}`;
}
function kopf(m) { const l = S.lektionen[m.lektionId] || {}, k = S.klassen[m.klasseId] || {}; return `${klassenName(k)} · ${themaVon(l)?.titel || ""} · ${fmt(l.datum, false)}${l.datum ? l.datum.slice(0, 4) : ""}`; }

async function alsDocx(m) {
  const d = await lade("lib/docx.js", "docx");
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle, Header, AlignmentType, ShadingType } = d;
  const i = m.inhalt || {}; const kinder = [];
  const lp = NUR_LP.has(m.art), quer = m.art === "praeparation";
  if (!lp) kinder.push(new Paragraph({ children: [new TextRun({ text: "Name: ______________________    Datum: ____________", size: 20 })], spacing: { after: 240 } }));
  kinder.push(new Paragraph({ text: sauber(i.titel || m.titel), heading: HeadingLevel.TITLE }));
  if (i.untertitel) kinder.push(new Paragraph({ children: [new TextRun({ text: sauber(i.untertitel), italics: true, color: "555555" })], spacing: { after: 200 } }));
  let n = 0;
  const linie = () => new Paragraph({ text: "", border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "999999", space: 1 } }, spacing: { before: 280 } });
  for (const a of i.abschnitte || []) {
    if (a.ueberschrift && a.typ !== "aufgabe") kinder.push(new Paragraph({ text: sauber(a.ueberschrift), heading: HeadingLevel.HEADING_2, spacing: { before: 240 } }));
    if (a.typ === "merke") kinder.push(new Paragraph({ children: [new TextRun({ text: "Merke: ", bold: true }), new TextRun(sauber(a.text))], border: ["top", "bottom", "left", "right"].reduce((o, s) => (o[s] = { style: BorderStyle.SINGLE, size: 12, color: "111111", space: 6 }, o), {}), shading: { type: ShadingType.CLEAR, color: "auto", fill: "FFF7B3" }, spacing: { before: 200, after: 200 } }));
    else if (a.typ === "liste") for (const p of a.punkte || []) kinder.push(new Paragraph({ text: sauber(p), bullet: { level: 0 } }));
    else if (a.typ === "tabelle") kinder.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [a.kopf || [], ...(a.zeilen || [])].filter(z => z.length).map((z, zi) => new TableRow({ children: z.map(c => new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: sauber(c), bold: zi === 0 && !!(a.kopf || []).length, size: quer ? 18 : 22 })] })], shading: zi === 0 && (a.kopf || []).length ? { type: ShadingType.CLEAR, color: "auto", fill: "E6E6E2" } : undefined })) })) }));
    else if (a.typ === "aufgabe") {
      n++;
      kinder.push(new Paragraph({ children: [new TextRun({ text: `Aufgabe ${n}${a.punkte ? ` (${a.punkte} P.)` : ""}: `, bold: true }), new TextRun(sauber(a.text))], spacing: { before: 280, after: 80 } }));
      for (const o of a.optionen || []) kinder.push(new Paragraph({ text: "☐  " + sauber(o), indent: { left: 360 } }));
      if (a.loesung) kinder.push(new Paragraph({ children: [new TextRun({ text: "Lösung: ", bold: true, color: "1D6B3A" }), new TextRun({ text: sauber(a.loesung), color: "1D6B3A" })], indent: { left: 360 } }));
      for (let j = 0; j < Math.min(+a.linien || 0, 12); j++) kinder.push(linie());
    } else if (a.text) kinder.push(new Paragraph({ text: sauber(a.text), spacing: { after: 120 } }));
  }
  const doc = new Document({
    styles: { default: { document: { run: { font: "Arial", size: 22 } } } },
    sections: [{ properties: quer ? { page: { size: { orientation: d.PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 850, bottom: 850, left: 850, right: 850 } } } : {}, headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: kopf(m), size: 16, color: "777777" })] })] }) }, children: kinder }]
  });
  return Packer.toBlob(doc);
}
async function alsPptx(m) {
  const PG = await lade("lib/pptxgen.js", "PptxGenJS");
  const p = new PG(); p.layout = "LAYOUT_WIDE"; const i = m.inhalt || {};
  const t = p.addSlide(); t.background = { color: "FFFFFF" };
  t.addShape(p.ShapeType.rect, { x: 0, y: 0, w: 0.35, h: 7.5, fill: { color: "FFE600" } });
  t.addText(sauber(i.titel || m.titel), { x: 0.9, y: 2.3, w: 11.5, h: 1.4, fontFace: "Arial", fontSize: 40, bold: true, color: "111111" });
  if (i.untertitel) t.addText(sauber(i.untertitel), { x: 0.9, y: 3.7, w: 11.5, h: 0.8, fontFace: "Arial", fontSize: 22, color: "555555" });
  t.addText(kopf(m), { x: 0.9, y: 6.5, w: 11.5, h: 0.4, fontFace: "Arial", fontSize: 12, color: "777777" });
  for (const f of i.folien || []) {
    const s = p.addSlide(); s.background = { color: "FFFFFF" };
    s.addShape(p.ShapeType.rect, { x: 0.6, y: 1.25, w: 1.2, h: 0.08, fill: { color: "FFE600" } });
    s.addText(sauber(f.titel), { x: 0.6, y: 0.4, w: 12, h: 0.8, fontFace: "Arial", fontSize: 30, bold: true, color: "111111" });
    if ((f.punkte || []).length) s.addText(f.punkte.map(x => ({ text: sauber(x), options: { bullet: true, breakLine: true } })), { x: 0.6, y: 1.6, w: 12, h: 5.2, fontFace: "Arial", fontSize: 24, color: "111111", valign: "top", paraSpaceAfter: 10 });
    if (f.notiz) s.addNotes(sauber(f.notiz));
  }
  return p.write({ outputType: "blob" });
}
const pdfText = (s) => sauber(s).replace(/[→⇒]/g, "->").replace(/[←]/g, "<-").replace(/[✓✔]/g, "v").replace(/[☐□]/g, "[ ]").replace(/[“”„]/g, '"').replace(/[‘’‚]/g, "'").replace(/[^\x00-\xFF–—•€«»…]/g, "");
async function alsPdf(m) {
  const J = await lade("lib/jspdf.js", "jspdf");
  const praes = m.art === "praesentation", i = m.inhalt || {};
  const doc = new J.jsPDF({ orientation: praes || m.art === "praeparation" ? "landscape" : "portrait", unit: "mm", format: "a4" });
  const B = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), R = 18;
  let y = R;
  const platz = (h) => { if (y + h > H - R) { doc.addPage(); y = R; } };
  const absatz = (text, { size = 11, bold = false, einzug = 0, abstand = 2 } = {}) => {
    doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size);
    for (const z of doc.splitTextToSize(pdfText(text), B - 2 * R - einzug)) { platz(size * 0.45); doc.text(z, R + einzug, y); y += size * 0.45; }
    y += abstand;
  };
  // Tabelle mit Rahmen; Zeilen brechen um, eine Zeile wird nicht über zwei Seiten geteilt
  const tabelle = (a) => {
    const zeilen = [a.kopf || [], ...(a.zeilen || [])].filter(z => z.length); if (!zeilen.length) return;
    const n = Math.max(...zeilen.map(z => z.length)), breite = B - 2 * R, fs = n > 4 ? 8.5 : 10, lh = fs * 0.42;
    const gew = Array.from({ length: n }, (_, c) => Math.min(60, Math.max(13, ...zeilen.map(z => pdfText(z[c] || "").length))));
    const sum = gew.reduce((s, g) => s + g, 0), w = gew.map(g => breite * g / sum);
    y += 1;
    zeilen.forEach((z, zi) => {
      const kopfZ = zi === 0 && (a.kopf || []).length;
      doc.setFont("helvetica", kopfZ ? "bold" : "normal"); doc.setFontSize(fs);
      const teile = w.map((cw, c) => doc.splitTextToSize(pdfText(z[c] || ""), cw - 3));
      const h = Math.max(...teile.map(t => t.length)) * lh + 3;
      platz(h);
      let x = R;
      teile.forEach((t, c) => { if (kopfZ) { doc.setFillColor(230, 230, 226); doc.rect(x, y, w[c], h, "F"); } doc.setDrawColor(150); doc.rect(x, y, w[c], h); doc.text(t, x + 1.5, y + lh + 0.8); x += w[c]; });
      y += h;
    });
    y += 9;
  };
  if (praes) {
    const folien = [{ titel: i.titel || m.titel, punkte: i.untertitel ? [i.untertitel] : [] }, ...(i.folien || [])];
    folien.forEach((f, n) => { if (n) doc.addPage(); y = 30; doc.setFillColor(255, 230, 0); doc.rect(R, 22, 30, 2, "F"); absatz(f.titel, { size: n ? 24 : 32, bold: true, abstand: 8 }); for (const p of f.punkte || []) absatz("•  " + p, { size: 18, abstand: 4 }); doc.setFontSize(9); doc.setTextColor(120); doc.text(pdfText(kopf(m)), R, H - 8); doc.setTextColor(0); });
    return doc.output("blob");
  }
  doc.setFontSize(8); doc.setTextColor(120); doc.text(pdfText(kopf(m)), B - R, 10, { align: "right" }); doc.setTextColor(0);
  if (!NUR_LP.has(m.art)) absatz("Name: ______________________    Datum: ____________", { size: 10, abstand: 6 });
  absatz(i.titel || m.titel, { size: 20, bold: true, abstand: 2 });
  if (i.untertitel) absatz(i.untertitel, { size: 12, abstand: 4 });
  let n = 0;
  for (const a of i.abschnitte || []) {
    if (a.ueberschrift && a.typ !== "aufgabe") { y += 2; absatz(a.ueberschrift, { size: 14, bold: true }); }
    if (a.typ === "merke") { const z = doc.splitTextToSize(pdfText("Merke: " + a.text), B - 2 * R - 8); const h = z.length * 5 + 6; platz(h); doc.setFillColor(255, 247, 179); doc.setDrawColor(17); doc.rect(R, y - 4, B - 2 * R, h, "FD"); doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.text(z, R + 4, y + 1); y += h + 2; }
    else if (a.typ === "liste") for (const p of a.punkte || []) absatz("•  " + p, { einzug: 3, abstand: 1 });
    else if (a.typ === "tabelle") tabelle(a);
    else if (a.typ === "aufgabe") {
      n++; y += 2; absatz(`Aufgabe ${n}${a.punkte ? ` (${a.punkte} P.)` : ""}: ${a.text}`, { bold: false });
      for (const o of a.optionen || []) absatz("[ ]  " + o, { einzug: 4, abstand: 1 });
      if (a.loesung) { doc.setTextColor(29, 107, 58); absatz("Lösung: " + a.loesung, { einzug: 4 }); doc.setTextColor(0); }
      for (let j = 0; j < Math.min(+a.linien || 0, 12); j++) { platz(9); y += 7; doc.setDrawColor(160); doc.line(R, y, B - R, y); }
      y += 3;
    } else if (a.text) absatz(a.text);
  }
  return doc.output("blob");
}
// Präsentation als eine HTML-Datei: läuft offline in jedem Browser (Computer, Tablet, Handy), ohne Notizen der Lehrperson
function alsHtml(m) {
  const i = m.inhalt || {};
  const e = (v) => sauber(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const folien = [`<section class="titel"><h1>${e(i.titel || m.titel)}</h1>${i.untertitel ? `<p class="unter">${e(i.untertitel)}</p>` : ""}<p class="kopf">${e(kopf(m))}</p></section>`,
    ...(i.folien || []).map(f => `<section><h2>${e(f.titel)}</h2>${(f.punkte || []).length ? `<ul>${f.punkte.map(x => `<li>${e(x)}</li>`).join("")}</ul>` : ""}</section>`)];
  const html = `<!DOCTYPE html>
<html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(i.titel || m.titel)}</title>
<style>
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#111;font-family:Arial,Helvetica,sans-serif;color:#111}
main{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}
section{display:none;background:#fff;width:min(100vw,177.78vh);height:min(56.25vw,100vh);padding:5% 6%;flex-direction:column;justify-content:flex-start;overflow:auto;font-size:min(2.6vw,4.6vh)}
section.an{display:flex}
section.titel{justify-content:center;border-left:2.2em solid #ffe600}
h1{font-size:2.6em;margin:0 0 .4em;line-height:1.1}h2{font-size:1.9em;margin:0 0 .3em;line-height:1.15}
h2::after{content:"";display:block;width:3.2em;height:.18em;background:#ffe600;margin-top:.35em}
.unter{font-size:1.2em;color:#555;margin:0}.kopf{font-size:.6em;color:#777;margin-top:3em}
ul{margin:.6em 0 0;padding-left:1.2em}li{margin:.45em 0;line-height:1.3}
nav{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:999px;color:#fff;font-size:15px;opacity:.85}
nav button{font:inherit;background:#ffe600;color:#111;border:0;border-radius:999px;min-width:44px;min-height:44px;padding:0 14px;cursor:pointer}
nav button:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media print{body{background:#fff}main{position:static;display:block}nav{display:none}section{display:flex;width:100%;height:auto;min-height:95vh;page-break-after:always;font-size:20pt}}
</style></head><body>
<main id="f" aria-live="polite">${folien.join("\n")}</main>
<nav aria-label="Folien"><button id="z" aria-label="Vorherige Folie">←</button><span id="n"></span><button id="w" aria-label="Nächste Folie">→</button><button id="v" aria-label="Vollbild">⛶</button></nav>
<script>
(function(){var s=document.querySelectorAll("section"),i=0,m=location.hash.match(/^#(\\d+)$/);if(m)i=Math.min(s.length-1,Math.max(0,m[1]-1));
function zeige(n){i=Math.max(0,Math.min(s.length-1,n));s.forEach(function(x,k){x.classList.toggle("an",k===i)});document.getElementById("n").textContent=(i+1)+" / "+s.length;history.replaceState(null,"","#"+(i+1))}
document.getElementById("z").onclick=function(){zeige(i-1)};document.getElementById("w").onclick=function(){zeige(i+1)};
document.getElementById("v").onclick=function(){var d=document;if(d.fullscreenElement)d.exitFullscreen();else if(d.documentElement.requestFullscreen)d.documentElement.requestFullscreen()};
document.addEventListener("keydown",function(e){if(["ArrowRight","PageDown"," ","Enter"].indexOf(e.key)>=0&&e.target.tagName!=="BUTTON"){e.preventDefault();zeige(i+1)}else if(["ArrowLeft","PageUp","Backspace"].indexOf(e.key)>=0){e.preventDefault();zeige(i-1)}else if(e.key==="Home")zeige(0);else if(e.key==="End")zeige(s.length-1)});
var x0=null;document.addEventListener("touchstart",function(e){x0=e.touches[0].clientX},{passive:true});document.addEventListener("touchend",function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)zeige(i+(d<0?1:-1));x0=null});
zeige(i)})();
</script></body></html>`;
  return new Blob([html], { type: "text/html" });
}
async function datei(m, f) { if (f === "docx") return alsDocx(m); if (f === "pptx") return alsPptx(m); if (f === "html") return alsHtml(m); return alsPdf(m); }
window.__K = { datei, dateiname, erstelleMaterial, jsonAus, REGELN, erfahrungenText, klasseText, frage, beschaeftigt, phasenText, pruefeFrage };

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
const MIME = { pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", html: "text/html" };
async function blobBase64(b) { const buf = new Uint8Array(await b.arrayBuffer()); let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000)); return btoa(s); }
async function hochladen(ordner, name, blob, ersetzen) {
  const typ = MIME[name.split(".").pop().toLowerCase()] || blob.type || "application/octet-stream";
  let inhalt;
  if (await hatDateiRoute()) inhalt = { $file: { data: blob, name, type: typ } };
  else { if (blob.size > 1000000) throw new Error(`«${name}» ist grösser als 1 MB und kann hier nicht hochgeladen werden.`); inhalt = await blobBase64(blob); }
  const r = await m365("sharepoint_upload_file", { driveId: ordner.driveId, parentItemId: ordner.id, filename: name, contentBase64: inhalt, conflictBehavior: ersetzen ? "replace" : "fail" });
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

#!/usr/bin/env node
// Workflow: Lektions-Paket prüfen und in die thema.js einer Lern-App einfügen.
//
//   node werkzeuge/lektion.mjs pruefen   <lektion.json> --app <pfad-zur-app>
//   node werkzeuge/lektion.mjs vorschau  <lektion.json> --app <pfad-zur-app>
//   node werkzeuge/lektion.mjs einfuegen <lektion.json> --app <pfad-zur-app>
//
// Geprüft wird mit pruefeMaterial() aus gemeinsam.js der jeweiligen App,
// also mit denselben Regeln wie im Editor der App.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const [befehl, lektionDatei, ...rest] = process.argv.slice(2);
const appIdx = rest.indexOf("--app");
const appPfad = appIdx >= 0 ? rest[appIdx + 1] : null;
if (!["pruefen", "vorschau", "einfuegen"].includes(befehl) || !lektionDatei || !appPfad) {
  console.error("Aufruf: node werkzeuge/lektion.mjs <pruefen|vorschau|einfuegen> <lektion.json> --app <pfad-zur-app>");
  process.exit(2);
}

// ---------- App laden ----------
function ladePruefer(app) {
  const code = fs.readFileSync(path.join(app, "gemeinsam.js"), "utf8");
  const ctx = { window: {}, TextEncoder, Uint8Array, Uint32Array, DataView, Math, JSON, Set, Number, String, Array, Object };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  if (!ctx.window.Lernapp || typeof ctx.window.Lernapp.pruefeMaterial !== "function")
    throw new Error("pruefeMaterial() in gemeinsam.js nicht gefunden.");
  return ctx.window.Lernapp.pruefeMaterial;
}

const ANKER = /^window\.LERNINHALT\s*=\s*/m;
function ladeThema(app) {
  const datei = path.join(app, "inhalt", "thema.js");
  const text = fs.readFileSync(datei, "utf8");
  const m = ANKER.exec(text);
  if (!m) throw new Error(`${datei}: Zeile «window.LERNINHALT =» nicht gefunden.`);
  const start = m.index + m[0].length, ende = text.lastIndexOf("}");
  return { datei, kopf: text.slice(0, m.index), schluss: text.slice(ende + 1), material: JSON.parse(text.slice(start, ende + 1)) };
}
function schreibeThema(t) {
  fs.writeFileSync(t.datei, t.kopf + "window.LERNINHALT = " + JSON.stringify(t.material, null, 2) + t.schluss);
}

// ---------- Lektion prüfen ----------
const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();

function pruefeLektion(l) {
  const f = [];
  for (const feld of ["datum", "fach", "thema"]) if (!l[feld]) f.push(`Feld «${feld}» fehlt.`);
  if (l.datum && !/^\d{4}-\d{2}-\d{2}$/.test(l.datum)) f.push("«datum» muss JJJJ-MM-TT sein.");
  if (!l.kapitel || !l.kapitel.id) f.push("«kapitel.id» fehlt.");
  if (l.kapitel && !/^[a-z0-9-]+$/.test(l.kapitel.id || "")) f.push("«kapitel.id» nur Kleinbuchstaben, Ziffern und Bindestriche.");
  if (!Array.isArray(l.uebungen) || !l.uebungen.length) f.push("Es braucht mindestens eine Übung.");
  for (const [i, u] of (l.uebungen || []).entries()) {
    if (u.typ === "auswahl" && Array.isArray(u.optionen) && new Set(u.optionen.map(norm)).size !== u.optionen.length)
      f.push(`Übung ${i + 1}: zwei gleiche Antworten.`);
  }
  return f;
}

// ---------- Zusammenführen ----------
function zusammenfuehren(material, l) {
  const m = structuredClone(material);
  const bericht = { kapitelNeu: false, karten: 0, uebungen: 0, sortieren: 0, uebersprungen: [] };
  m.kapitel = m.kapitel || []; m.uebungen = m.uebungen || [];
  let kap = m.kapitel.find((k) => k.id === l.kapitel.id);
  if (!kap) {
    kap = { id: l.kapitel.id, titel: l.kapitel.titel, icon: l.kapitel.icon || "📘", karten: [] };
    if (l.kapitel.links) kap.links = l.kapitel.links;
    m.kapitel.push(kap);
    bericht.kapitelNeu = true;
  }
  const kartenTitel = new Set(kap.karten.map((k) => norm(k.titel)));
  for (const k of l.kapitel.karten || []) {
    if (kartenTitel.has(norm(k.titel))) { bericht.uebersprungen.push(`Karte «${k.titel}» gibt es schon.`); continue; }
    kap.karten.push(k); kartenTitel.add(norm(k.titel)); bericht.karten++;
  }
  const fragen = new Set(m.uebungen.map((u) => norm(u.frage)));
  for (const u0 of l.uebungen || []) {
    const u = { kapitel: l.kapitel.id, ...u0 };
    if (fragen.has(norm(u.frage))) { bericht.uebersprungen.push(`Frage «${u.frage}» gibt es schon.`); continue; }
    m.uebungen.push(u); fragen.add(norm(u.frage)); bericht.uebungen++;
  }
  if (Array.isArray(l.sortieren) && l.sortieren.length) {
    m.sortieren = m.sortieren || [];
    const titel = new Set(m.sortieren.map((s) => norm(s.titel)));
    for (const s of l.sortieren) {
      if (titel.has(norm(s.titel))) { bericht.uebersprungen.push(`Sortieraufgabe «${s.titel}» gibt es schon.`); continue; }
      m.sortieren.push(s); titel.add(norm(s.titel)); bericht.sortieren++;
    }
  }
  return { material: m, bericht };
}

// ---------- Vorschau für die Freigabe ----------
function vorschau(l, bericht) {
  const z = [];
  z.push(`# Freigabe: ${l.fach} – ${l.thema} (${l.datum}${l.klasse ? ", " + l.klasse : ""})`, "");
  z.push(`Kapitel: ${l.kapitel.icon || "📘"} ${l.kapitel.titel || l.kapitel.id} (${bericht.kapitelNeu ? "neu" : "wird ergänzt"})`, "");
  if ((l.kapitel.karten || []).length) {
    z.push("## Lernkarten");
    for (const k of l.kapitel.karten) z.push(`- **${k.titel}**: ${k.text}${k.merksatz ? ` _Merksatz: ${k.merksatz}_` : ""}`);
    z.push("");
  }
  z.push("## Übungen");
  (l.uebungen || []).forEach((u, i) => {
    z.push(`${i + 1}. [${u.typ}] ${u.frage}`);
    if (u.typ === "auswahl") u.optionen.forEach((o, j) => z.push(`   - ${j === u.richtig ? "✅" : "▫️"} ${o}`));
    if (u.typ === "mehrfach") u.optionen.forEach((o, j) => z.push(`   - ${u.richtig.includes(j) ? "✅" : "▫️"} ${o}`));
    if (u.typ === "zuordnen") u.paare.forEach((p) => z.push(`   - ${p.links} → ${p.rechts}`));
    if (u.typ === "offen") z.push(`   - Musterlösung: ${u.musterloesung}`);
    if (u.erklaerung) z.push(`   - _Erklärung: ${u.erklaerung}_`);
  });
  for (const s of l.sortieren || []) {
    z.push("", `## Sortieren: ${s.titel}`);
    for (const k of s.kategorien) z.push(`- **${k.name}**: ${k.begriffe.join(", ")}`);
  }
  z.push("", "## Ergebnis beim Einfügen",
    `- neue Karten: ${bericht.karten}, neue Übungen: ${bericht.uebungen}, neue Sortieraufgaben: ${bericht.sortieren}`);
  for (const u of bericht.uebersprungen) z.push(`- übersprungen: ${u}`);
  return z.join("\n");
}

// ---------- Ablauf ----------
try {
  const lektion = JSON.parse(fs.readFileSync(lektionDatei, "utf8"));
  const pruefe = ladePruefer(appPfad);
  const thema = ladeThema(appPfad);
  const fehlerL = pruefeLektion(lektion);
  const { material, bericht } = fehlerL.length ? { material: null, bericht: null } : zusammenfuehren(thema.material, lektion);
  const fehlerM = material ? Array.from(pruefe(material)) : [];
  const alle = [...fehlerL, ...fehlerM];
  if (alle.length) {
    console.error("FEHLER:\n- " + alle.join("\n- "));
    process.exit(1);
  }
  if (befehl === "pruefen") console.log(`OK: ${bericht.karten} Karten, ${bericht.uebungen} Übungen, ${bericht.sortieren} Sortieraufgaben würden eingefügt.` + (bericht.uebersprungen.length ? `\nÜbersprungen:\n- ${bericht.uebersprungen.join("\n- ")}` : ""));
  if (befehl === "vorschau") console.log(vorschau(lektion, bericht));
  if (befehl === "einfuegen") {
    thema.material = material;
    schreibeThema(thema);
    console.log(`Eingefügt in ${thema.datei}: ${bericht.karten} Karten, ${bericht.uebungen} Übungen, ${bericht.sortieren} Sortieraufgaben.`);
  }
} catch (e) {
  console.error("FEHLER: " + e.message);
  process.exit(1);
}

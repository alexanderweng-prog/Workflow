/* Design der Unterlagen (Word, PowerPoint, PDF, HTML) nach den Skills «halingen-unterricht-design» und
   «halingen-design-variation». Ändert Alex die Vorgaben, wird nur diese Datei angepasst. */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, aktionen, speichern, render, esc, toast, klassenName, themaVon, fmt, NUR_LP } = P;
const { lade } = K, ST = window.__ST;
// Zahl und Einheit nicht am Zeilenende trennen
const sauber = (s) => K.sauber(s).replace(/(\d) (?=(?:°C|%|[kcm]?m[²³]?|km\/h|m\/s|[kM]?[JWNV]|k?g|ml|l|min|s|h|bar|Hz)(?![\wäöü]))/g, "$1\u00a0");

// ---------- Vorgaben ----------
const GRAU = { ink: "1A1D21", gray: "5B6470", faint: "7D8792", line: "C7CCD1", page: "F5F6F7" };
// Ein Design pro Fach (Entscheid Alex 29.12.2026). Die Farben stammen aus der Tabelle der Vorgaben, dort nach Themen getrennt.
const FARBEN = {
  nut: { name: "NuT", accent: "2E6F5E", dark: "1F4A3E", tint: "EAF3F0", tintLine: "CFE4DD" },
  mui: { name: "MuI", accent: "5B4B9A", dark: "3A2F6B", tint: "EFEDF8", tintLine: "D6D1EC" },
  tz: { name: "TZ", accent: "9A6A0B", dark: "5E4107", tint: "FBF3DE", tintLine: "EBDAA8" },
  informatik: { name: "Informatik", accent: "1F5F7A", dark: "123C4F", tint: "E8F2F6", tintLine: "C5DDE7" },
  sport: { name: "Sport", accent: "9E2B3A", dark: "641B25", tint: "FBECEE", tintLine: "EBC6CB" },
  sonstiges: { name: "Sonstiges", accent: "8A3E77", dark: "5A2650", tint: "F8ECF5", tintLine: "E6C9DF" }
};
// Einträge von früher, z. B. aus einer alten Sicherung
const ALT = { physik: "nut", biologie: "nut", chemie: "nut", technik: "tz", medien: "mui", andere: "sonstiges" };
const gewaehlt = (q) => FARBEN[q?.design] ? q.design : ALT[q?.design] || "";
// pdf: jsPDF kennt nur Times, Helvetica und Courier
const SCHRIFTEN = {
  A: { titel: "Georgia", text: "Calibri", mono: "Courier New", pdf: "times" },
  B: { titel: "Palatino Linotype", text: "Calibri", mono: "Consolas", pdf: "times" },
  C: { titel: "Trebuchet MS", text: "Calibri", mono: "Consolas", pdf: "helvetica" },
  D: { titel: "Cambria", text: "Calibri", mono: "Courier New", pdf: "times" }
};
function farbeAuto(fach) {
  const f = String(fach || "").trim().toLowerCase();
  if (/sport|turnen|volleyball/.test(f)) return "sport";
  if (/mui|medien/.test(f)) return "mui";
  if (/informatik|programmier/.test(f)) return "informatik";
  if (/^tz|^ttg|^tg|technisch|werken|gestalten/.test(f)) return "tz";
  if (/nut|^nt\b|natur|physik|chemie|biolog/.test(f)) return "nut";
  return "sonstiges";
}
// Nur für die Wahl von Stil und Titelschrift innerhalb von NuT
function bereich(fach, titel) {
  const f = String(fach || "").toLowerCase(), t = String(titel || "").toLowerCase();
  if (/physik/.test(f) || /kraft|kräfte|arbeit|leistung|energie|strom|elektr|optik|licht|magnet|bewegung|geschwindigkeit|druck|hebel|wärme|akustik|schall/.test(t)) return "physik";
  if (/chemie/.test(f) || /chemi|stoff|aggregat|säure|base|atom|molek|periodensystem|reaktion|gemisch|trennverfahren|teilchen|verbrennung/.test(t)) return "chemie";
  return /technik|3d|drohne/.test(t) ? "technik" : "biologie";
}
// Einstellung gilt pro Thema, damit alle Unterlagen eines Blocks gleich aussehen
function design(m) {
  const l = S.lektionen[m.lektionId] || {}, k = S.klassen[m.klasseId || l.klasseId] || {}, t = themaVon(l), q = t || l;
  const farbe = gewaehlt(q) || farbeAuto(k.fach);
  let schrift = q.schrift;
  if (!SCHRIFTEN[schrift]) {
    const s = String(l.themaId || m.lektionId || ""); let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    schrift = farbe === "nut" && bereich(k.fach, t?.titel || l.titel) === "physik" ? "A" : "ABCD"[h % 4];
  }
  const f = FARBEN[farbe], F = SCHRIFTEN[schrift];
  const basis = { farbe, schrift, auto: !gewaehlt(q), ...f, F, stil: "", paper: "FFFFFF", ink: GRAU.ink, grau: GRAU.gray, line: GRAU.line, merkInk: f.dark, thBg: f.dark, thInk: "FFFFFF", titelInk: GRAU.ink, tBg: f.dark, tInk: "FFFFFF", tSub: f.tintLine, tLogo: "weiss", logo: "grau", gr: 11 };
  // Unterlagen nur für die Lehrperson bleiben schlicht
  const wahl = q.stil || "", stil = wahl === "klassisch" || NUR_LP.has(m.art) || !ST ? "" : ST.STILE[wahl] ? wahl : ST.auto(l.themaId, k.fach, t?.titel || l.titel, gewaehlt(q));
  basis.stilAuto = !wahl;
  if (!stil) return basis;
  const x = ST.STILE[stil], folie = m.art === "praesentation" && x.dunkel;
  // Prüfungen und lange Dossiers: Stil nur bei Dekor und Titeln, Fliesstext in einer gut lesbaren Schrift
  const lesbar = m.art === "dossier" || !!punkteschema(m);
  return { ...basis, ...x, ...(folie || {}), stil, lesbar, fremd: lesbar && !x.klar, name: f.name, F: { ...x.F, ...(lesbar && !x.klar ? { text: "Calibri" } : {}) } };
}
// Der automatische Stil wird beim ersten Herunterladen festgehalten, damit er sich nicht mehr ändert
async function festhalten(m) {
  const l = S.lektionen[m.lektionId], t = l?.themaId && S.themen[l.themaId]; if (!t || t.stil || NUR_LP.has(m.art)) return;
  const stil = design(m).stil; if (stil) await speichern("themen", l.themaId, { ...t, stil });
}
function karte(lid) {
  const l = S.lektionen[lid]; if (!l) return "";
  const d = design({ lektionId: lid }), t = themaVon(l), x = ST && ST.STILE[d.stil];
  return `<div class="karte flach" style="margin-bottom:18px"><div class="reihe" style="align-items:end">
    ${ST ? `<div style="flex:1;min-width:200px"><label for="ds-stil">Stil der Unterlagen${t ? ` zum Thema «${esc(t.titel)}»` : ""}</label><select id="ds-stil" data-ds="stil"><option value="">Automatisch${d.stilAuto && x ? ` (${esc(x.name)})` : ""}</option>${Object.entries(ST.STILE).map(([v, y]) => `<option value="${v}" ${!d.stilAuto && v === d.stil ? "selected" : ""}>${esc(y.name)}</option>`).join("")}<option value="klassisch" ${!d.stilAuto && !d.stil ? "selected" : ""}>Klassisch Halingen</option></select></div>` : ""}</div>
    ${x ? `<p class="klein-t" style="margin:8px 0">${esc(x.name)} passt zu: ${esc(x.passt)}.</p>` : ""}
    <div class="reihe" style="align-items:end"><span aria-hidden="true" style="width:44px;height:44px;border-radius:6px;background:linear-gradient(#${FARBEN[d.farbe].accent} 60%,#${FARBEN[d.farbe].dark} 60%)"></span>
    <div style="flex:1;min-width:200px"><label for="ds-farbe">Design für das Fach</label><select id="ds-farbe" data-ds="design">
      <option value="">Automatisch${d.auto ? ` (${esc(d.name)})` : ""}</option>${Object.entries(FARBEN).map(([v, f]) => `<option value="${v}" ${!d.auto && v === d.farbe ? "selected" : ""}>${esc(f.name)}</option>`).join("")}</select></div>
    <div style="min-width:180px"><label for="ds-schrift">Schrift der Titel</label><select id="ds-schrift" data-ds="schrift">${Object.entries(SCHRIFTEN).map(([v, f]) => `<option value="${v}" ${v === d.schrift ? "selected" : ""}>${v}: ${f.titel}</option>`).join("")}</select></div></div>
    <p class="mut klein-t" style="margin:8px 0 0">Das Fach bestimmt die Farbe im klassischen Stil und bei Unterlagen nur für dich, und welche Stile «Automatisch» vorschlägt. Die Titelschrift wirkt ebenfalls nur dort. Der Stil gilt für alle Unterlagen dieses Themas, auch für bereits erstellte, sobald du sie neu herunterlädst.</p></div>`;
}
document.addEventListener("change", async (e) => {
  const feld = e.target?.dataset?.ds; if (!feld || !location.hash.startsWith("#l-")) return;
  const lid = location.hash.slice(3), l = S.lektionen[lid]; if (!l) return;
  const t = l.themaId && S.themen[l.themaId];
  await speichern(t ? "themen" : "lektionen", t ? l.themaId : lid, { ...(t || l), [feld]: e.target.value });
  render(); toast("Design gespeichert.");
});

// ---------- Gemeinsames ----------
const logo = () => window.__LOGO || null;
const qrFuer = (m) => m.ohneQr || !window.__UN ? "" : window.__UN.qrPng(m.lektionId, 8);
const logoUrl = (art) => logo() ? "data:image/png;base64," + logo()[art] : "";
function angaben(m) {
  const l = S.lektionen[m.lektionId] || {}, k = S.klassen[m.klasseId] || {};
  return { fach: k.fach || "", thema: themaVon(l)?.titel || "", klasse: S.klassen[m.klasseId] ? klassenName(k) : "", datum: l.datum ? fmt(l.datum, false) + l.datum.slice(0, 4) : "" };
}
const kopfText = (m) => { const a = angaben(m); return [a.klasse, a.thema, a.datum].filter(Boolean).join(" · "); };
const label = (m) => { const a = angaben(m); return [a.fach, a.thema].filter(Boolean).join(" · "); };
const punkteText = (n) => `(${n} ${+n === 1 ? "Punkt" : "Punkte"})`;
const pkt = (m) => P.mitPunkten(m.titel, m.inhalt?.titel);
// Prüfung: Punkteschema unter dem Kopf, Mindestschrift 12 pt
function punkteschema(m) {
  const a = (m.inhalt?.abschnitte || []).filter(x => x.typ === "aufgabe");
  return m.art !== "loesung" && !NUR_LP.has(m.art) && pkt(m) && a.some(x => +x.punkte) ? a.map(x => +x.punkte || 0) : null;
}
const spalten = (zeilen, text) => { const n = Math.max(...zeilen.map(z => z.length)); const g = Array.from({ length: n }, (_, c) => Math.min(60, Math.max(13, ...zeilen.map(z => text(z[c] || "").length)))); const s = g.reduce((a, b) => a + b, 0); return g.map(x => x / s); };
const layoutVon = (f) => f.bild || f.video ? "bild" : f.layout === "zahl" && f.zahl ? "zahl" : f.layout === "ablauf" && (f.punkte || []).length >= 2 && f.punkte.length <= 5 ? "ablauf" : "liste";

const linkOk = (u) => window.__MED.urlOk(u) ? String(u).trim() : "", VIDEO_HIER = " (zeigt deine Lehrperson am Beamer)";

// Zellen: «⏎» = neue Zeile, «**…**» = ganze Zelle fett
const zelle = (c) => { const b = /^\*\*([\s\S]*)\*\*$/.exec(String(c ?? "").trim()); return { fett: !!b, z: String(b ? b[1] : c ?? "").split(/\s*⏎\s*/) }; };
const breitenVon = (a, z) => Array.isArray(a.breiten) && a.breiten.length === Math.max(...z.map(r => r.length)) ? a.breiten : null;

// ---------- Word ----------
async function alsDocx(m) {
  const d = await lade("lib/docx.js", "docx");
  const { Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle, Header, Footer, PageNumber, ShadingType, TabStopType } = d;
  const D = design(m), F = D.F, i = m.inhalt || {}, kinder = [], schema = punkteschema(m);
  const lp = NUR_LP.has(m.art), quer = m.art === "praeparation", gr = schema ? 24 : 22, st = D.stil;
  const rand = quer ? 850 : 1134, breite = (quer ? 16838 : 11906) - 2 * rand;
  const eins = (color, size = 4) => ({ style: BorderStyle.SINGLE, size, color });
  const T = (text, o = {}) => new TextRun({ text, ...o });
  const tabelle = (zeilen, mitKopf, w = spalten(zeilen, sauber), gesamt = breite) => new Table({
    width: { size: gesamt, type: WidthType.DXA }, columnWidths: w.map(x => Math.round(x * gesamt)),
    borders: ["top", "bottom", "left", "right", "insideHorizontal", "insideVertical"].reduce((o, s) => (o[s] = eins(D.line), o), {}),
    rows: zeilen.map((z, zi) => new TableRow({ tableHeader: mitKopf && zi === 0, cantSplit: true, children: w.map((x, c) => new TableCell({
      width: { size: Math.round(x * gesamt), type: WidthType.DXA }, margins: { top: 70, bottom: 70, left: 110, right: 110 },
      shading: mitKopf && zi === 0 ? { type: ShadingType.CLEAR, color: "auto", fill: D.thBg } : undefined,
      children: zelle(z[c]).z.map(q => new Paragraph({ children: [T(sauber(q), mitKopf && zi === 0 ? { bold: true, color: D.thInk } : zelle(z[c]).fett ? { bold: true } : {})] })) })) })) });
  kinder.push(new Paragraph({ heading: HeadingLevel.TITLE, ...(D.oben ? { border: { bottom: { ...eins(D.tBg, 12), space: 8 } } } : {}), children: [T(sauber(i.titel || m.titel), D.titelBg ? { shading: { type: ShadingType.CLEAR, color: "auto", fill: D.titelBg } } : {})], spacing: { before: 60, after: i.untertitel ? 40 : 180 } }));
  if (i.untertitel) kinder.push(new Paragraph({ children: [T(sauber(i.untertitel), { color: D.grau, size: 24 })], spacing: { after: 200 } }));
  if (!lp) {
    const x = [0.5, 0.73, 1].map(p => Math.round(p * breite));
    kinder.push(new Paragraph({ tabStops: [{ type: TabStopType.LEFT, position: x[0], leader: "underscore" }, { type: TabStopType.LEFT, position: x[1], leader: "underscore" }, { type: TabStopType.RIGHT, position: x[2], leader: "underscore" }], children: [T("Name: ", { color: D.grau }), T("\t", { color: D.grau }), T("  Klasse: ", { color: D.grau }), T("\t", { color: D.grau }), T("  Datum: ", { color: D.grau }), T("\t", { color: D.grau })], spacing: { before: 60, after: 280 } }));
  }
  if (schema) { kinder.push(tabelle([["Aufgabe", "Punkte", "Erreicht"], ...schema.map((p, n) => ["Aufgabe " + (n + 1), String(p), ""]), ["Total", String(schema.reduce((a, b) => a + b, 0)), ""]], true, [0.4, 0.3, 0.3], Math.round(breite * 0.5))); kinder.push(new Paragraph({ text: "" })); }
  let n = 0;
  for (const a of i.abschnitte || []) {
    if (a.ueberschrift && a.typ !== "aufgabe") kinder.push(new Paragraph({ children: [T(sauber(a.ueberschrift))], heading: HeadingLevel.HEADING_2, keepNext: true, pageBreakBefore: !!a.neueSeite, spacing: { before: 280, after: 100 } }));
    if (a.typ === "merke") {
      const r = ["top", "bottom", "left", "right"].reduce((o, s) => (o[s] = st === "blaupause" ? { style: BorderStyle.DASHED, size: 8, color: D.tintLine } : eins(D.tintLine, { retro: 18, kritzel: 18, comic: 24, pixel: 30 }[st] || 8), o), {});
      if (st === "retro" || st === "comic") for (const s of ["bottom", "right"]) r[s] = eins(D.tintLine, 48);
      if (st === "akte" || st === "halle") for (const s in r) r[s] = s === "left" ? eins(D.tintLine, 48) : eins(D.tint, 4);
      kinder.push(new Paragraph({ text: "", spacing: { after: 60 } }), new Table({ width: { size: breite, type: WidthType.DXA }, columnWidths: [breite], rows: [new TableRow({ cantSplit: true, children: [new TableCell({ borders: r, shading: { type: ShadingType.CLEAR, color: "auto", fill: D.tint }, margins: { top: 140, bottom: 140, left: 200, right: 200 }, children: [new Paragraph({ children: [T("★ Merksatz", { bold: true, color: D.merkInk, ...(st && !D.oben ? { font: F.titel } : {}) })], spacing: { after: 40 } }), new Paragraph({ children: [T(sauber(a.text), { color: st ? D.merkInk : D.ink })] })] })] })] }), new Paragraph({ text: "", spacing: { after: 60 } }));
    } else if (a.typ === "bild") { const b = m._b?.[a.bild?.id]; if (b) { let bw = Math.min(breite / 15, breite / 15 * ({ klein: .35, gross: 1 }[a.breite] || .65)), bh = bw * a.bild.h / a.bild.w; if (bh > 700) { bw *= 700 / bh; bh = 700; } kinder.push(new Paragraph({ keepNext: !!a.text, children: [new ImageRun({ type: b.startsWith("data:image/png") ? "png" : "jpg", data: Uint8Array.from(atob(b.split(",")[1]), c => c.charCodeAt(0)), transformation: { width: Math.round(bw), height: Math.round(bh) }, altText: { name: "Bild", title: a.text || "Bild", description: a.text || "Bild" } })], spacing: { before: 120, after: a.text ? 40 : 160 } })); if (a.text) kinder.push(new Paragraph({ children: [T(sauber(a.text), { color: D.grau })], spacing: { after: 160 } })); } }
    else if (a.typ === "link" || a.typ === "video") { const u = linkOk(a.url); kinder.push(new Paragraph({ spacing: { before: 60, after: 120 }, children: [T(a.typ === "video" ? "Video: " : "Link: ", { bold: true, color: D.dark }), ...(u ? [new d.ExternalHyperlink({ link: u, children: [T(sauber(a.text || u), { color: D.accent, underline: {} })] }), ...(a.text ? [T(" (" + u + ")", { color: D.grau })] : [])] : [T(sauber(a.text || "") + VIDEO_HIER)])] })); }
    else if (a.typ === "liste") for (const p of a.punkte || []) kinder.push(new Paragraph({ text: sauber(p), bullet: { level: 0 }, spacing: { after: 40 } }));
    else if (a.typ === "tabelle") { const z = [a.kopf || [], ...(a.zeilen || [])].filter(z => z.length); if (z.length) kinder.push(tabelle(z, !!(a.kopf || []).length, breitenVon(a, z) || undefined), new Paragraph({ text: "" })); }
    else if (a.typ === "formel") kinder.push(new Paragraph({ children: [T(sauber(a.text), { font: F.mono, size: gr + 2, ...(st ? { color: D.merkInk } : {}) })], shading: { type: ShadingType.CLEAR, color: "auto", fill: st ? D.tint : GRAU.page }, spacing: { before: 120, after: 160 }, indent: { left: 200, right: 200 } }));
    else if (a.typ === "aufgabe") {
      n++;
      kinder.push(new Paragraph({ keepNext: true, children: [T(st === "comic" ? ` Aufgabe ${n} ` : `Aufgabe ${n}`, st === "comic" ? { font: F.titel, color: "FFFFFF", size: gr + 6, shading: { type: ShadingType.CLEAR, color: "auto", fill: D.dark } } : { bold: true, color: D.dark, size: gr + 2, ...(st && !D.oben ? { font: F.titel } : {}) }), ...(pkt(m) && a.punkte ? [T("  " + punkteText(a.punkte), { color: D.grau })] : [])], spacing: { before: 300, after: 60 } }));
      kinder.push(new Paragraph({ children: [T(sauber(a.text))], spacing: { after: 80 } }));
      for (const o of a.optionen || []) kinder.push(new Paragraph({ text: "☐  " + sauber(o), indent: { left: 360 }, spacing: { after: 40 } }));
      if (a.loesung) kinder.push(new Paragraph({ children: [T("Lösung: ", { bold: true, color: D.accent }), T(sauber(a.loesung), { color: D.accent })], indent: { left: 360 } }));
      for (let j = 0; j < Math.min(+a.linien || 0, 12); j++) kinder.push(new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: breite, leader: "underscore" }], children: [T("\t", { color: D.line })], spacing: { before: 200 } }));
    } else if (a.text) kinder.push(new Paragraph({ children: [T(sauber(a.text))], spacing: { after: 120 } }));
  }
  const L = m.art === "praepph" ? null : logo(), bild = L ? [new ImageRun({ type: "png", data: Uint8Array.from(atob(L.grau), c => c.charCodeAt(0)), transformation: { width: D.oben ? 150 : 100, height: Math.round((D.oben ? 150 : 100) * L.h / L.w) }, altText: { name: "Logo", title: "Logo", description: "Logo Sekundarschule Halingen" } })] : [];
  const [bp, hp] = quer ? [297, 210] : [210, 297];
  const grund = st ? [new ImageRun({ type: "png", data: Uint8Array.from(atob(ST.deko(st, "dok", bp, hp).split(",")[1]), c => c.charCodeAt(0)), transformation: { width: Math.round(bp * 96 / 25.4), height: Math.round(hp * 96 / 25.4) }, floating: { horizontalPosition: { relative: d.HorizontalPositionRelativeFrom.PAGE, offset: 0 }, verticalPosition: { relative: d.VerticalPositionRelativeFrom.PAGE, offset: 0 }, behindDocument: true, allowOverlap: true }, altText: { name: "Hintergrund", title: "", description: "Dekorativer Hintergrund" } })] : [];
  const doc = new Document({
    styles: { default: { document: { run: { font: F.text, size: gr, color: D.ink } },
      title: { run: { font: F.titel, size: st === "comic" ? 56 : Math.round(st && !["retro", "kritzel", "blaupause"].includes(st) ? 46 * (D.wf || 1) : 40), bold: !D.duenn, color: D.titelInk } }, heading2: { run: { font: F.titel, size: 28, bold: !D.duenn, color: D.dark } } } },
    sections: [{ properties: { page: { size: quer ? { orientation: d.PageOrientation.LANDSCAPE, width: 11906, height: 16838 } : { width: 11906, height: 16838 }, margin: { top: 1500, bottom: 1000, left: rand, right: rand, header: 600, footer: 500 } } },
      headers: { default: new Header({ children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: breite }], ...(D.oben || st === "halle" ? {} : { border: { bottom: { ...eins(st ? D.line : D.accent, { retro: 36, comic: 36, pixel: 36 }[st] || 18), ...(st === "akte" ? { style: BorderStyle.DASHED } : st === "feldbuch" ? { style: BorderStyle.DOUBLE, size: 6 } : {}), space: 6 } } }), children: [T(label(m) || kopfText(m), { bold: true, color: D.accent, size: 22 }), T("\t"), ...bild, ...grund] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: breite }], children: [T([angaben(m).klasse, angaben(m).datum].filter(Boolean).join(" · "), { color: D.grau, size: 22 }), new TextRun({ children: ["\t", "Seite ", PageNumber.CURRENT], color: D.grau, size: 22 })] })] }) },
      children: kinder }]
  });
  return Packer.toBlob(doc);
}

// ---------- PowerPoint ----------
async function alsPptx(m) {
  const PG = await lade("lib/pptxgen.js", "PptxGenJS");
  const p = new PG(); p.layout = "LAYOUT_WIDE"; const i = m.inhalt || {}, D = design(m), F = D.F, L = logo();
  p.theme = { headFontFace: F.titel, bodyFontFace: F.text };
  const bild = (s, art, titel) => { const w = !D.oben ? 1 : titel ? 2 : 1.35; if (L) s.addImage({ data: logoUrl(art), x: !D.oben ? 11.73 : titel ? 0.9 : 12.6 - w, y: !D.oben ? 6.85 : titel ? 0.75 : 0.42, w, h: w * L.h / L.w, altText: "Logo Sekundarschule Halingen" }); };
  const st = D.stil, breit = [338.67, 190.5], fett = !D.duenn, wf = D.wf || 1;
  const grund = (s, art, farbe) => { s.background = st ? { data: ST.deko(st, art, ...breit) } : { color: farbe }; };
  const t = p.addSlide(); grund(t, "titel", D.tBg);
  const qr = qrFuer(m), tw = qr ? 8.4 : 11.5;
  t.addText(label(m), { x: 0.9, y: 1.7, w: tw, h: 0.5, margin: 0, fontFace: F.text, fontSize: 18, color: D.tSub });
  t.addText(sauber(i.titel || m.titel), { x: 0.9, y: 2.2, w: st === "retro" ? Math.min(tw, 8.6) : tw, h: 1.9, margin: 0, fontFace: F.titel, fontSize: st === "comic" ? 60 : Math.round(48 * wf), bold: fett, color: D.tInk, ...(D.titelBg && D.titelBg !== D.tBg ? { highlight: D.titelBg } : {}), valign: "middle", fit: "shrink" });
  if (i.untertitel) t.addText(sauber(i.untertitel), { x: 0.9, y: 4.2, w: tw, h: 0.9, margin: 0, fontFace: F.text, fontSize: 24, color: D.tInk, valign: "top" });
  t.addText([angaben(m).klasse, angaben(m).datum].filter(Boolean).join(" · "), { x: 0.9, y: 6.7, w: 9, h: 0.4, margin: 0, fontFace: F.text, fontSize: 14, color: D.tSub });
  if (qr) {
    t.addShape(p.ShapeType.rect, { x: 9.75, y: 1.9, w: 2.85, h: 3.3, fill: { color: "FFFFFF" }, line: { color: D.tintLine, width: 1 } });
    t.addImage({ data: qr, x: 9.85, y: 1.95, w: 2.65, h: 2.65, altText: "QR-Code zur Lektion" });
    t.addText("Scanne den Code", { x: 9.75, y: 4.6, w: 2.85, h: 0.5, margin: 0, fontFace: F.text, fontSize: 16, color: "111111", align: "center", valign: "middle" });
  }
  bild(t, D.tLogo, true);
  for (const f of i.folien || []) {
    const s = p.addSlide(), pk = (f.punkte || []).map(sauber), lay = layoutVon(f); grund(s, "folie", D.paper);
    s.addText(label(m), { x: 0.7, y: 0.4, w: 11.9, h: 0.35, margin: 0, fontFace: F.text, fontSize: 14, color: D.accent, bold: true });
    s.addText(sauber(f.titel), { x: 0.7, y: 0.75, w: 11.9, h: 0.9, margin: 0, fontFace: F.titel, fontSize: Math.round(34 * wf), bold: fett, color: D.folInk || D.titelInk, valign: "middle", fit: "shrink" });
    if (lay === "bild") {
      const b = m._b?.[f.bild?.id], bx = pk.length ? 6.85 : 0.7, bw = 12.6 - bx, bh = 4.6;
      if (pk.length) s.addText(pk.map(x => ({ text: x, options: { bullet: { indent: 20 }, breakLine: true } })), { x: 0.7, y: 1.95, w: 5.8, h: bh, margin: 0, fontFace: F.text, fontSize: 24, color: D.ink, valign: "top", paraSpaceAfter: 12, fit: "shrink" });
      if (b) { const k = Math.min(bw / f.bild.w, bh / f.bild.h), w = f.bild.w * k, h = f.bild.h * k; s.addImage({ data: b, x: bx + (bw - w) / 2, y: 1.95 + (bh - h) / 2, w, h, altText: sauber(f.titel) || "Bild" }); }
      else if (f.video) s.addText("Video" + VIDEO_HIER, { x: bx, y: 1.95, w: bw, h: bh, fontFace: F.text, fontSize: 20, color: D.boxInk || D.ink, fill: { color: D.tint }, align: "center", valign: "middle" });
    } else if (lay === "zahl") {
      s.addText(sauber(f.zahl), { x: 0.7, y: 2, w: 5.4, h: 3.8, margin: 0, fontFace: F.titel, fontSize: String(f.zahl).length > 6 ? 60 : 96, bold: fett, color: D.accent, valign: "middle", align: "center", fit: "shrink" });
      if (pk.length) s.addText(pk.map(x => ({ text: x, options: { breakLine: true } })), { x: 6.5, y: 2, w: 6.1, h: 3.8, margin: 0, fontFace: F.text, fontSize: 26, color: D.ink, valign: "middle", paraSpaceAfter: 12 });
    } else if (lay === "ablauf") {
      const n = pk.length, luecke = 0.55, w = (11.9 - luecke * (n - 1)) / n;
      pk.forEach((x, j) => {
        const lx = 0.7 + j * (w + luecke);
        s.addText(x, { shape: p.ShapeType.roundRect, rectRadius: 0.03, x: lx, y: 2.6, w, h: 2.4, fill: { color: D.tint }, line: { color: D.tintLine, width: st ? 3 : 1, ...(st === "blaupause" ? { dashType: "dash" } : {}) }, fontFace: F.text, fontSize: n > 4 ? 18 : 22, color: D.boxInk || D.ink, align: "center", valign: "middle", margin: 8, fit: "shrink" });
        if (j) s.addShape(p.ShapeType.line, { x: lx - luecke + 0.06, y: 3.8, w: luecke - 0.12, h: 0, line: { color: D.accent, width: 2.5, endArrowType: "triangle" } });
      });
    } else if (pk.length) s.addText(pk.map(x => ({ text: x, options: { bullet: { indent: 20 }, breakLine: true } })), { x: 0.7, y: 1.95, w: 11.9, h: 4.6, margin: 0, fontFace: F.text, fontSize: 26, color: D.ink, valign: "top", paraSpaceAfter: 12, fit: "shrink" });
    if (linkOk(f.url)) s.addText([{ text: f.url, options: { hyperlink: { url: linkOk(f.url) } } }], { x: 0.7, y: 6.72, w: 10.7, h: 0.4, margin: 0, fontFace: F.text, fontSize: 14, color: D.accent });
    bild(s, D.logo);
    if (f.notiz) s.addNotes(sauber(f.notiz));
  }
  return p.write({ outputType: "blob" });
}

// ---------- PDF ----------
const TIEF = "₀₁₂₃₄₅₆₇₈₉";
const STANDARD = new Set("–—•€…"); let erlaubt = STANDARD;
const ERSATZ = { "⁻": "^-", "⁺": "+", "−": "-", "‑": "-", "‒": "-", "′": "'", "″": '"', "≈": "~", "≤": "<=", "≥": ">=", "≠": "!=", "Δ": "Delta ", "Ω": "Ohm", "μ": "µ", "→": "->", "⇒": "->", "←": "<-", "⇌": "<->", "↔": "<->", "✓": "v", "✔": "v", "☐": "[ ]", "□": "[ ]", "“": '"', "”": '"', "„": '"', "‘": "'", "’": "'", "‚": "'" };
const pdfText = (s) => sauber(s).replace(/[^\x00-\xFF]/g, c => erlaubt.has(c) ? c : TIEF.includes(c) ? TIEF.indexOf(c) : "⁰¹²³⁴⁵⁶⁷⁸⁹".includes(c) ? "^" + "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c) : ERSATZ[c] ?? "");
async function alsPdf(m) {
  const J = await lade("lib/jspdf.js", "jspdf");
  const praes = m.art === "praesentation", i = m.inhalt || {}, D = design(m), st = D.stil, L = m.art === "praepph" ? null : logo();
  const doc = new J.jsPDF({ orientation: praes || m.art === "praeparation" ? "landscape" : "portrait", unit: "mm", format: praes ? [338.67, 190.5] : "a4" });
  const eig = st ? ST.pdfSchriften(doc, st) : null, TF = eig ? eig.titel : D.F.pdf || "helvetica", TX = eig && !D.fremd ? eig.text : "helvetica";
  erlaubt = !eig ? STANDARD : D.fremd ? new Set([...eig.zeichen].filter(c => STANDARD.has(c))) : eig.textZeichen;
  const B = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  const farbe = (h) => doc.setTextColor("#" + h), flaeche = (h) => doc.setFillColor("#" + h), strich = (h, w = 0.2) => { doc.setDrawColor("#" + h); doc.setLineWidth(w); };
  // Patrick Hand läuft klein, darum auf Folien grösser
  const mal = praes && st === "kritzel" ? 1.22 : 1; doc.setLineJoin("round");
  const tf = D.tf || 1, schrift = (f, stil, gr) => { doc.setFont(f, stil); doc.setFontSize(gr * mal); };
  const hinten = (art) => { if (st) doc.addImage(ST.deko(st, art, Math.round(B * 100) / 100, Math.round(H * 100) / 100), "PNG", 0, 0, B, H, "grund-" + art, "FAST"); };
  const umbruch = (t, w) => doc.splitTextToSize(pdfText(t), w);
  if (praes) {
    const zoll = 25.4, X = 0.7 * zoll, W = B - 2 * X;
    const block = (t, x, y, w, gr, f, stil, col, o = {}) => { schrift(f, stil, gr); farbe(col); const z = umbruch(t, w), lh = gr * mal * 0.42; doc.text(z, o.align === "center" ? x + w / 2 : x, y, { align: o.align || "left", lineHeightFactor: 1.19 }); return z.length * lh; };
    const bild = (art, titel) => { const w = zoll * (!D.oben ? 1 : titel ? 2 : 1.35); if (L) doc.addImage(logoUrl(art), "PNG", !D.oben ? 11.63 * zoll : titel ? X : B - X - w, !D.oben ? 6.85 * zoll : titel ? 19 : 11, w, w * L.h / L.w, art, "FAST"); };
    flaeche(D.tBg); doc.rect(0, 0, B, H, "F"); hinten("titel");
    block(label(m), X, 48, W, 18, TX, "normal", D.tSub);
    const qr = qrFuer(m), voll = qr ? W * 0.7 : W, tw = st === "retro" ? Math.min(voll, W * 0.72) : voll, tg = st === "comic" ? 60 : 48 * tf; if (st === "retro") block(i.titel || m.titel, X + 1.4, 77, tw, tg, TF, "bold", D.tint);
    if (st === "kritzel" || st === "halle") { schrift(TF, "bold", tg); flaeche(D.titelBg); umbruch(i.titel || m.titel, tw).forEach((q, j) => doc.roundedRect(X - 2, 76 - tg * mal * 0.29 + j * tg * mal * 0.42, doc.getTextWidth(q) + 5, tg * mal * 0.38, st === "halle" ? 0 : 3, st === "halle" ? 0 : 2, "F")); }
    const h = block(i.titel || m.titel, X, 76, tw, tg, TF, "bold", D.tInk);
    if (i.untertitel) block(i.untertitel, X, 76 + h, voll, 24, TX, "normal", D.tInk);
    block([angaben(m).klasse, angaben(m).datum].filter(Boolean).join(" · "), X, H - 13, W, 14, TX, "normal", D.tSub); bild(D.tLogo, true);
    if (qr) { const g = 72, qx = B - X - g; doc.setFillColor(255, 255, 255); doc.rect(qx, 48, g, g + 11, "F"); doc.addImage(qr, "PNG", qx + 2, 49, g - 4, g - 4, "qr", "FAST"); block("Scanne den Code", qx, 48 + g + 5, g, 16, TX, "normal", "111111", { align: "center" }); }
    for (const f of i.folien || []) {
      doc.addPage(); hinten("folie"); const lay = layoutVon(f), pk = f.punkte || [];
      block(label(m), X, 16, W, 14, TX, "bold", D.accent);
      let y = 34 + block(f.titel, X, 34, W, 32 * tf, TF, "bold", D.folInk || D.titelInk) + 6;
      if (lay === "bild") {
        const b = m._b?.[f.bild?.id], bx = pk.length ? X + W * 0.53 : X, bw = B - X - bx, bh = H - 24 - y; let yy = y;
        for (const q of pk) { flaeche(D.accent); doc.circle(X + 1.5, yy - 2.4, 1.1, "F"); yy += block(q, X + 8, yy, W * 0.5 - 8, 22, TX, "normal", D.ink) + 5; }
        if (b) { const k = Math.min(bw / f.bild.w, bh / f.bild.h), w = f.bild.w * k, h = f.bild.h * k; doc.addImage(b, b.startsWith("data:image/png") ? "PNG" : "JPEG", bx + (bw - w) / 2, y - 6 + (bh - h) / 2, w, h, f.bild.id, "FAST"); }
        else if (f.video) { flaeche(D.tint); doc.rect(bx, y - 6, bw, bh, "F"); block("Video" + VIDEO_HIER, bx + 6, y - 6 + bh / 2, bw - 12, 18, TX, "normal", D.boxInk || D.ink, { align: "center" }); }
      } else if (lay === "zahl") {
        block(f.zahl, X, 108, W * 0.45, (String(f.zahl).length > 6 ? 56 : 92) * Math.min(1, tf), TF, "bold", D.accent, { align: "center" });
        let yy = 85; for (const q of pk) yy += block(q, X + W * 0.5, yy, W * 0.5, 24, TX, "normal", D.ink) + 5;
      } else if (lay === "ablauf") {
        const n = pk.length, lu = 14, w = (W - lu * (n - 1)) / n;
        pk.forEach((q, j) => { const x = X + j * (w + lu); flaeche(D.tint); strich(D.tintLine, st ? 1 : 0.4); doc.roundedRect(x, 66, w, 61, 0.8, 0.8, "FD"); const gr = n > 4 ? 16 : 20; schrift(TX, "normal", gr); const z = umbruch(q, w - 8); block(q, x + 4, 97 - (z.length - 1) * gr * 0.21, w - 8, gr, TX, "normal", D.boxInk || D.ink, { align: "center" });
          if (j) { strich(D.accent, 0.9); doc.line(x - lu + 1.5, 96.5, x - 4, 96.5); flaeche(D.accent); doc.triangle(x - 4.5, 94, x - 4.5, 99, x - 1, 96.5, "F"); } });
      } else for (const q of pk) { const gr = pk.length > 6 ? 20 : 24; flaeche(D.accent); doc.circle(X + 1.5, y - gr * 0.11, 1.1, "F"); y += block(q, X + 8, y, W - 8, gr, TX, "normal", D.ink) + 5; }
      if (linkOk(f.url)) { const z = block(f.url, X, H - 9, W - 40, 14, TX, "normal", D.accent); doc.link(X, H - 14, Math.min(W - 40, doc.getTextWidth(f.url)), z, { url: linkOk(f.url) }); }
      bild(D.logo);
    }
    return doc.output("blob");
  }
  const R = 20, OBEN = 32, UNTEN = 20, schema = punkteschema(m), GR = D.lesbar ? (schema ? 12 : 11) : D.gr;
  // Kleine Titel: im grünen Stil in der Textschrift wie in der Vorlage
  const kf = st && !D.oben ? TF : TX, ktf = D.oben ? 1 : tf;
  hinten("dok");
  let y = OBEN;
  const seite = () => { doc.addPage(); hinten("dok"); y = OBEN; };
  const platz = (h) => { if (y + h > H - UNTEN) seite(); };
  const absatz = (text, { size = GR, bold = false, einzug = 0, abstand = 2, font = TX, col = D.ink } = {}) => {
    schrift(font, bold ? "bold" : "normal", size); const z = umbruch(text, B - 2 * R - einzug);
    for (const q of z) { if (y + size * 0.45 > H - UNTEN) seite(); schrift(font, bold ? "bold" : "normal", size); farbe(col); doc.text(q, R + einzug, y); y += size * 0.45; }
    y += abstand;
  };
  const tabelle = (zeilen, mitKopf, w = spalten(zeilen, pdfText).map(x => x * (B - 2 * R))) => {
    const lh = GR * 0.42; y += 1;
    zeilen.forEach((z, zi) => {
      const kz = mitKopf && zi === 0; schrift(TX, kz ? "bold" : "normal", GR);
      const ze = w.map((_, c) => zelle(z[c])), teile = w.map((cw, c) => { schrift(TX, kz || ze[c].fett ? "bold" : "normal", GR); return ze[c].z.flatMap(q => umbruch(q, cw - 4)); }), h = Math.max(...teile.map(t => t.length)) * lh + 3.5;
      platz(h); schrift(TX, kz ? "bold" : "normal", GR); let x = R;
      teile.forEach((t, c) => { strich(D.line); if (kz) flaeche(D.thBg); doc.rect(x, y, w[c], h, kz ? "FD" : "S"); farbe(kz ? D.thInk : D.ink); schrift(TX, kz || ze[c].fett ? "bold" : "normal", GR); doc.text(t, x + 2, y + lh + 0.8); x += w[c]; });
      y += h;
    });
    y += 8;
  };
  if (!st) absatz(i.titel || m.titel, { size: 20, bold: true, font: TF, abstand: 1 });
  else {
    const gt = { retro: 27, kritzel: 34, comic: 38, blaupause: 22 }[st] || 27 * tf, lh = gt * 0.4; y += gt * 0.2; schrift(TF, "bold", gt);
    for (const q of umbruch(i.titel || m.titel, B - 2 * R - (st === "retro" ? 24 : 4))) {
      if (st === "retro") { farbe("FFA08A"); doc.text(q, R + 0.9, y + 0.7); }
      if (st === "pixel") { farbe("BDF2D5"); doc.text(q, R + 0.8, y + 0.8); }
      if (st === "halle") { flaeche(D.titelBg); doc.rect(R - 2, y - gt * 0.33, doc.getTextWidth(q) + 5, gt * 0.41, "F"); }
      if (st === "kritzel") { flaeche(D.titelBg); doc.roundedRect(R - 1, y - gt * 0.27, doc.getTextWidth(q) + 4, gt * 0.36, 2, 1.2, "F"); }
      if (st === "comic") { farbe("111111"); strich("111111", 1.3); doc.text(q, R + 1.1, y + 1.1, { renderingMode: "fillThenStroke" }); doc.text(q, R, y, { renderingMode: "fillThenStroke" }); farbe("FFD21F"); doc.text(q, R, y, { renderingMode: "fill" }); }
      else { farbe(D.titelInk); doc.text(q, R + (st === "kritzel" ? 1 : 0), y); }
      y += lh * (st === "pixel" || st === "halle" ? 1.15 : 1);
    }
    if (D.oben) { strich(D.tBg, 0.6); doc.line(R, y - 5, B - R, y - 5); y += 3; }
  }
  if (i.untertitel) absatz(i.untertitel, { size: 12, abstand: 3, col: D.grau });
  if (!NUR_LP.has(m.art)) {
    y += 3; schrift(TX, "normal", GR); farbe(D.grau); strich(D.grau);
    const W = B - 2 * R; [["Name:", 0, 0.48], ["Klasse:", 0.51, 0.72], ["Datum:", 0.75, 1]].forEach(([t, a, b]) => { doc.text(t, R + a * W, y); doc.line(R + a * W + doc.getTextWidth(t) + 2, y + 0.6, R + b * W, y + 0.6); });
    y += 11;
  }
  if (schema) tabelle([["Aufgabe", "Punkte", "Erreicht"], ...schema.map((p, n) => ["Aufgabe " + (n + 1), String(p), ""]), ["Total", String(schema.reduce((a, b) => a + b, 0)), ""]], true, [36, 24, 26]);
  let n = 0;
  for (const a of i.abschnitte || []) {
    if (a.ueberschrift && a.typ !== "aufgabe") { if (a.neueSeite) seite(); y += 3; platz(18); absatz(a.ueberschrift, { size: 14 * tf, bold: true, font: TF, col: D.dark }); }
    if (a.typ === "merke") {
      schrift(TX, "normal", GR); const z = umbruch(a.text, B - 2 * R - 12), lh = GR * 0.45, h = z.length * lh + 13; platz(h + 3);
      const rund = !st || st === "kritzel" ? 1.5 : D.oben ? 2 : st === "feldbuch" ? 3 : 0; if (st === "retro" || st === "comic") { flaeche(D.tintLine); doc.rect(R + 1.8, y - 0.2, B - 2 * R, h, "F"); }
      flaeche(D.tint); strich(st === "akte" || st === "halle" ? D.tint : D.tintLine, { kritzel: 0.8, comic: 1, pixel: 1.3 }[st] || 0.4); if (st === "blaupause") doc.setLineDashPattern([1.5, 1], 0); doc.roundedRect(R, y - 2, B - 2 * R, h, rund, rund, "FD"); doc.setLineDashPattern([], 0); if (st === "akte" || st === "halle") { flaeche(D.tintLine); doc.rect(R, y - 2, 2.4, h, "F"); }
      schrift(kf, "bold", st ? (GR + 2) * ktf : GR); farbe(D.merkInk); doc.text("Merksatz", R + 6, y + 4.5);
      schrift(TX, "normal", GR); farbe(st ? D.merkInk : D.ink); z.forEach((q, j) => doc.text(q, R + 6, y + 10 + j * lh)); y += h + 5;
    } else if (a.typ === "bild") {
      const b = m._b?.[a.bild?.id]; if (b) { const W = B - 2 * R; let w = W * ({ klein: .35, gross: 1 }[a.breite] || .65), h = w * a.bild.h / a.bild.w; const max = H - OBEN - UNTEN - 14; if (h > max) { w *= max / h; h = max; } platz(h + (a.text ? 10 : 4)); doc.addImage(b, b.startsWith("data:image/png") ? "PNG" : "JPEG", R, y - 3, w, h, a.bild.id, "FAST"); y += h + 4; if (a.text) absatz(a.text, { col: D.grau, abstand: 3 }); else y += 2; }
    } else if (a.typ === "link" || a.typ === "video") {
      const u = linkOk(a.url), t = (a.typ === "video" ? "Video: " : "Link: ") + (a.text || "") + (u ? (a.text ? " – " : "") + u : VIDEO_HIER); y += 1; platz(8); const y0 = y, s0 = doc.getNumberOfPages(); absatz(t, { col: u ? D.accent : D.ink }); if (u && doc.getNumberOfPages() === s0) doc.link(R, y0 - 5, B - 2 * R, y - y0 + 2, { url: u });
    } else if (a.typ === "liste") { for (const q of a.punkte || []) absatz("•  " + q, { einzug: 3, abstand: 1 }); y += 2; }
    else if (a.typ === "tabelle") { const z = [a.kopf || [], ...(a.zeilen || [])].filter(z => z.length); if (z.length) tabelle(z, !!(a.kopf || []).length, breitenVon(a, z)?.map(x => x * (B - 2 * R))); }
    else if (a.typ === "formel") { y += 2; const vor = erlaubt; if (eig?.formel) erlaubt = eig.formel; absatz(a.text, { font: eig?.formel ? "formel" : "courier", size: GR + 1, einzug: 4, abstand: 4 }); erlaubt = vor; }
    else if (a.typ === "aufgabe") {
      n++; y += 3; platz(18); schrift(kf, "bold", st === "comic" ? GR + 4 : (GR + (st ? 2 : 1)) * ktf); const t = `Aufgabe ${n}`; let w = doc.getTextWidth(t);
      if (st === "comic") { flaeche(D.dark); strich("111111", 0.7); doc.rect(R, y - 5, w + 5, 7, "FD"); farbe("FFFFFF"); doc.text(t, R + 2.5, y); w += 5; } else { farbe(D.dark); doc.text(t, R, y); }
      if (pkt(m) && a.punkte) { schrift(TX, "normal", GR); farbe(D.grau); doc.text(punkteText(a.punkte), R + w + 3, y); }
      y += 6; absatz(a.text);
      for (const o of a.optionen || []) { platz(7); strich(D.grau, 0.3); if (["feldbuch", "halle", "gruen"].includes(st)) doc.circle(R + 5.6, y - 1.4, 1.6); else doc.rect(R + 4, y - 3, 3.2, 3.2); absatz(o, { einzug: 10, abstand: 1.5 }); }
      if (a.loesung) absatz("Lösung: " + a.loesung, { einzug: 4, col: D.accent });
      for (let j = 0; j < Math.min(+a.linien || 0, 12); j++) { platz(9); y += 8; strich(D.line, 0.3); doc.line(R, y, B - R, y); }
      y += a.linien ? 8 : 4;
    } else if (a.text) absatz(a.text);
  }
  const N = doc.getNumberOfPages(), fuss = [angaben(m).klasse, angaben(m).datum].filter(Boolean).join(" · ");
  for (let s = 1; s <= N; s++) {
    doc.setPage(s); schrift(TX, "bold", 11); farbe(st === "kritzel" || st === "comic" ? D.ink : D.accent); doc.text(umbruch(label(m) || kopfText(m), B - 2 * R - 32)[0] || "", R, 17);
    if (L) { const w = D.oben ? 40 : 26.5; doc.addImage(logoUrl("grau"), "PNG", B - R - w, 17.5 - w * L.h / L.w, w, w * L.h / L.w, "grau", "FAST"); }
    if (st === "retro") { strich(D.tint, 1.3); doc.line(R + 1.8, 22, B - R + 1.8, 22); }
    if (st === "akte") doc.setLineDashPattern([2, 1.4], 0);
    if (st === "feldbuch") { strich(D.line, 0.3); doc.line(R, 21.6, B - R, 21.6); }
    if (!(D.oben && s === 1) && st !== "halle") { strich(st ? D.line : D.accent, { retro: 1.3, comic: 1.3, pixel: 1.5, akte: 0.5, feldbuch: 0.5, gruen: 0.3 }[st] || 0.79); doc.line(R, 20.5, B - R, 20.5); } doc.setLineDashPattern([], 0);
    schrift(TX, "normal", 11); farbe(D.grau); doc.text(pdfText(fuss), R, H - 10); doc.text(`Seite ${s} von ${N}`, B - R, H - 10, { align: "right" });
  }
  return doc.output("blob");
}

// ---------- HTML-Präsentation: eine Datei, läuft offline in jedem Browser, ohne Notizen der Lehrperson ----------
const maskiert = (v) => sauber(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function alsHtml(m) {
  if (m.art !== "praesentation") return dokHtml(m);
  const i = m.inhalt || {}, D = design(m), F = D.F, a = angaben(m), st = D.stil, web = st ? ST.STILE[st].web : null;
  const e = (v) => sauber(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bild = (art) => logo() ? `<img class="logo" src="${logoUrl(art)}" alt="Logo Sekundarschule Halingen">` : "";
  const inhalt = (f) => {
    const pk = (f.punkte || []).map(e), lay = layoutVon(f);
    const vl = linkOk(f.url) ? `<p class="flink"><a href="${esc(linkOk(f.url))}" target="_blank" rel="noopener noreferrer">${esc(f.url)}</a></p>` : "";
    if (lay === "bild") { const b = m._b?.[f.bild?.id]; return `<div class="bt${pk.length ? "" : " nur"}">${pk.length ? `<ul>${pk.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}${b ? `<img src="${b}" alt="${e(f.titel)}">` : `<div class="vid"><p>Video${VIDEO_HIER}</p></div>`}</div>${vl}`; }
    if (vl) return inhalt({ ...f, url: "" }) + vl;
    if (lay === "zahl") return `<div class="zahl"><strong>${e(f.zahl)}</strong><div>${pk.map(x => `<p>${x}</p>`).join("")}</div></div>`;
    if (lay === "ablauf") return `<ol class="ablauf">${pk.map(x => `<li>${x}</li>`).join("")}</ol>`;
    return pk.length ? `<ul>${pk.map(x => `<li>${x}</li>`).join("")}</ul>` : "";
  };
  const qr = qrFuer(m);
  const folien = [`<section class="titel${qr ? " mitqr" : ""}"><p class="tag">${e(label(m))}</p><h1><span>${e(i.titel || m.titel)}</span></h1>${i.untertitel ? `<p class="unter">${e(i.untertitel)}</p>` : ""}<p class="kopf">${e([a.klasse, a.datum].filter(Boolean).join(" · "))}</p>${qr ? `<figure class="qr"><img src="${qr}" alt="QR-Code zur Lektion"><figcaption>Scanne den Code</figcaption></figure>` : ""}${bild(D.tLogo)}</section>`,
    ...(i.folien || []).map(f => `<section><p class="tag">${e(label(m))}</p><h2><span>${e(f.titel)}</span></h2>${inhalt(f)}${bild(D.logo)}</section>`)];
  const html = `<!DOCTYPE html>
<html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(i.titel || m.titel)}</title>
<style>${st ? ST.fontCss(st) : ""}
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#${D.ink};font-family:${web ? `"${web.text}"` : F.text},Carlito,"Helvetica Neue",Arial,sans-serif;color:#${D.ink}}
main{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}
section{position:relative;display:none;background:#${D.paper}${st ? ` url(${ST.deko(st, "folie", 338.67, 190.5)}) center/100% 100%` : ""};width:min(100vw,177.78vh);height:min(56.25vw,100vh);padding:4.5% 5.5%;flex-direction:column;justify-content:flex-start;overflow:auto;font-size:min(2.7vw,4.8vh)}
section.an{display:flex}
section.titel{justify-content:center;background:#${D.tBg}${st ? ` url(${ST.deko(st, "titel", 338.67, 190.5)}) center/100% 100%` : ""};color:#${D.tInk}}
h2{color:#${D.titelInk}}h1,h2,.zahl strong{font-family:"${web ? web.titel : F.titel}",Georgia,serif;font-weight:700}
h1{font-size:2.4em;margin:0 0 .35em;line-height:1.1}h2{font-size:1.6em;margin:0 0 .5em;line-height:1.15}
.tag{font-size:.68em;font-weight:700;color:#${D.accent};margin:0 0 .3em}.titel .tag{font-size:.8em;font-weight:400;color:#${D.tSub}}
.unter{font-size:1.15em;margin:0}.kopf{position:absolute;left:5.5%;bottom:5%;font-size:.68em;color:#${D.tSub};margin:0}
.qr{position:absolute;right:5%;top:22%;width:23%;margin:0;background:#fff;color:#111;text-align:center;padding:0 0 .5em;font-size:.8em}.qr img{display:block;width:100%}.mitqr h1,.mitqr .unter{max-width:68%!important;overflow-wrap:anywhere}
.logo{position:absolute;right:4.5%;bottom:4.5%;width:7.5%}
.bt{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4%;margin-bottom:2.5%}.bt.nur{grid-template-columns:minmax(0,1fr)}.bt img{width:100%;height:100%;min-height:0;object-fit:contain}.vid{display:flex;align-items:center;justify-content:center;text-align:center;background:#${D.tint};color:#${D.boxInk || D.ink};padding:1em}.flink{position:absolute;left:5.5%;bottom:3.5%;max-width:80%;margin:0;font-size:.62em;overflow-wrap:anywhere}.flink a{color:#${D.accent}}
ul{margin:.2em 0 0;padding-left:1.1em}li{margin:.45em 0;line-height:1.3}li::marker{color:#${D.accent}}
.zahl{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:5%;align-items:center}.zahl strong{font-size:3.6em;line-height:1;color:#${D.accent};text-align:center;overflow-wrap:anywhere}.zahl p{margin:.4em 0;line-height:1.3}
.ablauf{flex:1;display:flex;gap:4.5%;align-items:center;list-style:none;margin:0 0 6%;padding:0}.ablauf li{position:relative;flex:1;min-width:0;min-height:42%;display:flex;align-items:center;justify-content:center;text-align:center;background:#${D.tint};border:1px solid #${D.tintLine};border-radius:4px;padding:.6em;font-size:.86em;hyphens:auto;color:#${D.boxInk || D.ink}}
.ablauf li+li::before{content:"→";position:absolute;right:100%;width:1.5em;text-align:center;color:#${D.accent};font-weight:700}
nav{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:rgba(0,0,0,.6);padding:6px 10px;border-radius:999px;color:#fff;font-size:15px;opacity:.85}
nav button{font:inherit;background:#fff;color:#111;border:0;border-radius:999px;min-width:44px;min-height:44px;padding:0 14px;cursor:pointer}
nav button:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#fff}main{position:static;display:block}nav{display:none}section{display:flex;width:100%;height:auto;min-height:95vh;page-break-after:always;font-size:20pt}}
${st ? ST.CSS_FOLIE[st] : ""}
</style></head><body>
<main id="f" aria-live="polite">${folien.join("\n")}</main>
<nav aria-label="Folien"><button id="z" aria-label="Vorherige Folie">←</button><span id="n"></span><button id="w" aria-label="Nächste Folie">→</button><button id="v" aria-label="Vollbild">⛶</button></nav>
<script>
(function(){var s=document.querySelectorAll("section"),i=0,m=location.hash.match(/^#(\\d+)$/);if(m)i=Math.min(s.length-1,Math.max(0,m[1]-1));
function zeige(n){i=Math.max(0,Math.min(s.length-1,n));s.forEach(function(x,k){x.classList.toggle("an",k===i)});document.getElementById("n").textContent=(i+1)+" / "+s.length;try{history.replaceState(null,"","#"+(i+1))}catch(e){}}
document.getElementById("z").onclick=function(){zeige(i-1)};document.getElementById("w").onclick=function(){zeige(i+1)};
document.getElementById("v").onclick=function(){var d=document;if(d.fullscreenElement)d.exitFullscreen();else if(d.documentElement.requestFullscreen)d.documentElement.requestFullscreen()};
document.addEventListener("keydown",function(e){if(["ArrowRight","PageDown"," ","Enter"].indexOf(e.key)>=0&&e.target.tagName!=="BUTTON"){e.preventDefault();zeige(i+1)}else if(["ArrowLeft","PageUp","Backspace"].indexOf(e.key)>=0){e.preventDefault();zeige(i-1)}else if(e.key==="Home")zeige(0);else if(e.key==="End")zeige(s.length-1)});
var x0=null;document.addEventListener("touchstart",function(e){x0=e.touches[0].clientX},{passive:true});document.addEventListener("touchend",function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)zeige(i+(d<0?1:-1));x0=null});
zeige(i)})();
</script>
</body></html>`;
  return new Blob([html], { type: "text/html" });
}
// Dokumente als HTML: passt sich dem Bildschirm an, druckt auf A4
// ---------- Ausfüllbares Blatt für die Seite der Klasse ----------
// Das Blatt läuft dort in einem abgeschotteten Rahmen und meldet Eingaben per postMessage; gespeichert und gesendet wird ausserhalb.
function eingabeHtml(p, j, e) {
  const wahl = (art) => `<div class="wahlen">${p.optionen.map((o, k) => `<label class="wz"><input type="${art}" name="a${j}" data-k="${k}"><span>${e(o)}</span></label>`).join("")}</div>`;
  const h = p.typ === "auswahl" ? wahl("radio") : p.typ === "mehrfach" ? `<p class="tipp">Mehrere Antworten möglich.</p>${wahl("checkbox")}`
    : p.typ === "zuordnen" ? p.links.map((l, k) => `<label class="zu"><span>${e(l)}</span><select data-k="${k}"><option value="">– wählen –</option>${p.rechts.map((r, x) => `<option value="${x}">${e(r)}</option>`).join("")}</select></label>`).join("")
    : p.typ === "luecke" ? `<p class="lt">${p.teile.map((t, k) => e(t) + (k < p.teile.length - 1 ? `<input type="text" data-k="${k}" aria-label="Lücke ${k + 1}" autocomplete="off" autocapitalize="off" maxlength="80">` : "")).join("")}</p>`
    : p.typ === "zahl" ? `<p><input type="text" inputmode="decimal" data-k="0" aria-label="Antwort" autocomplete="off" maxlength="30"> ${e(p.einheit || "")}</p>`
    : (p.optionen?.length ? p.nummern ? p.optionen.map((o, k) => `<label class="wz"><input type="text" inputmode="numeric" class="nr" data-n="${k}" maxlength="2" autocomplete="off"><span>${e(o)}</span></label>`).join("") : wahl("checkbox") : "")
      + (!p.optionen?.length || p.linien ? `<textarea rows="${Math.max(2, Math.min(10, (p.linien || 3) + 1))}" aria-label="Antwort" maxlength="1500"></textarea>` : "");
  return `<div class="ein" data-i="${j}" data-t="${p.typ}">${h}</div>`;
}
const eingabeCss = (D) => `.ein{margin:.5em 0 0}.ein input,.ein select,.ein textarea,#abgeben{font:inherit;color:#111;background:#fff;border:1.5px solid #${GRAU.gray || "5B6470"};border-radius:4px;padding:8px 10px;min-height:44px;max-width:100%}
.ein textarea{display:block;width:100%;line-height:1.4;resize:vertical}.ein input[type=radio],.ein input[type=checkbox]{flex:none;width:24px;height:24px;min-height:0;margin:0;padding:0;accent-color:#${D.accent}}
.ein .wz{display:flex;gap:12px;align-items:center;min-height:44px;padding:5px 0;cursor:pointer}.ein .nr{width:56px;flex:none;text-align:center}
.ein .zu{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:center;margin:8px 0}.ein select{width:100%}
.ein .lt{line-height:2}.ein .lt input{width:9em;line-height:1.3;padding:4px 8px;margin:.25em .2em;vertical-align:middle}.tipp,.papier,.anonym{font-size:.92em}
.ein :focus-visible,#abgeben:focus-visible{outline:3px solid #${D.accent};outline-offset:2px}.ein :disabled{opacity:1;background:#f1f2f4;-webkit-text-fill-color:#111}
.rueck{margin:.6em 0 0;padding:8px 12px;background:#fff;color:#111;border-left:5px solid #5B6470;white-space:pre-line}.rueck.ok{border-color:#1d6b3a}.rueck.nok{border-color:#b3261e}
.abgabe{margin:32px 0 0}#abgeben{background:#${D.dark};color:#fff;border-color:#${D.dark};min-height:52px;padding:10px 28px;font-weight:700;cursor:pointer}#abgeben:disabled{background:#5B6470;border-color:#5B6470}
@media(max-width:480px){.ein .zu{grid-template-columns:1fr;gap:4px;margin:14px 0}}`;
// Läuft im Rahmen bei den Lernenden (wird als Text eingesetzt, darf nichts von hier benutzen)
const eingabeSkript = `function(){
var felder=[].slice.call(document.querySelectorAll(".ein")),knopf=document.getElementById("abgeben");
function alle(b,s){return [].slice.call(b.querySelectorAll(s))}
function an(b){return alle(b,"[data-k]:checked").map(function(x){return +x.dataset.k})}
function lies(b){var t=b.dataset.t,r,w;
if(t==="auswahl"){r=an(b);return r.length?{i:r[0]}:null}
if(t==="mehrfach"){r=an(b);return r.length?{is:r}:null}
if(t==="zuordnen"){r=alle(b,"select").map(function(s){return s.value===""?null:+s.value});return r.some(function(x){return x!==null})?{z:r}:null}
if(t==="luecke"){r=alle(b,"input").map(function(s){return s.value});return r.some(function(x){return x.trim()})?{t:r}:null}
if(t==="zahl"){w=b.querySelector("input").value.trim();return w?{w:w}:null}
r={};w=an(b);if(w.length)r.is=w;w=alle(b,"[data-n]").map(function(s){return s.value.trim()});if(w.some(Boolean))r.n=w;w=b.querySelector("textarea");if(w&&w.value.trim())r.text=w.value.slice(0,1500);
return Object.keys(r).length?r:null}
function setz(b,x){x=x||{};var is=x.is||(x.i==null?[]:[x.i]);
alle(b,"[type=radio],[type=checkbox]").forEach(function(s){s.checked=is.indexOf(+s.dataset.k)>=0});
alle(b,"select").forEach(function(s,k){var v=(x.z||[])[k];s.value=v==null?"":v});
alle(b,"[data-n]").forEach(function(s,k){s.value=(x.n||[])[k]||""});
if(b.dataset.t==="luecke")alle(b,"input").forEach(function(s,k){s.value=(x.t||[])[k]||""});
if(b.dataset.t==="zahl")b.querySelector("input").value=x.w||"";
var a=b.querySelector("textarea");if(a)a.value=x.text||""}
function melde(o){o.blatt=1;parent.postMessage(o,"*")}
document.addEventListener("input",function(ev){var b=ev.target.closest(".ein");if(b)melde({was:"antwort",i:+b.dataset.i,x:lies(b)})});
knopf.addEventListener("click",function(){melde({was:"abgeben"})});
addEventListener("message",function(ev){if(ev.source!==parent||!ev.data||!ev.data.blatt)return;var d=ev.data;
if(d.a)felder.forEach(function(b){setz(b,d.a[+b.dataset.i])});
felder.forEach(function(b){alle(b,"input,select,textarea").forEach(function(s){s.disabled=!!d.zu})});
knopf.disabled=!!d.zu;knopf.textContent=d.text||"Abgeben";
alle(document,".rueck").forEach(function(r){var x=d.rueck&&d.rueck[+r.dataset.r];r.hidden=!x;r.className="rueck"+(x&&x.art?" "+x.art:"");r.textContent=x?x.text:""});
if(d.oben)scrollTo(0,0)});
melde({was:"bereit"})}`;
// Kästchen (☐) in Tabellen zum Antippen. Bei Ampel, Ja/Nein, Skalen usw. gilt ein Kreuz pro Zeile.
const KASTEN = /[☐□▢❏]|\[ ?\]/g, EINES = /^(grün|gelb|orange|rot|ja|nein|jein|teils|teilweise|richtig|falsch|wahr|stimmt|stimmt nicht|weiss nicht|weiss ich nicht|nie|selten|manchmal|oft|häufig|immer|sicher|unsicher|gut|mittel|[1-6]|\+{1,3}|[-–−]{1,3}|\+\/[-–−]|[😀🙂😐🙁☹😊😕👍👎🟢🟡🔴]\uFE0F?)$/iu;
const FARBE = { grün: "#1F9D55", gelb: "#F2C200", orange: "#E8791A", rot: "#C62828" };
const hatKaesten = (m) => (m.inhalt?.abschnitte || []).some(a => a.typ === "tabelle" && (a.zeilen || []).some(r => r.some(c => String(c).search(KASTEN) >= 0)));
function kreuzZeile(r, kopf, t, j, e) {
  const mit = r.map((c, k) => (String(c).match(KASTEN) || []).length ? k : -1).filter(k => k >= 0), titel = (k) => String(kopf?.[k] ?? "").trim();
  const eins = mit.length > 1 && mit.every(k => EINES.test(titel(k))), name = String(r[0]).search(KASTEN) < 0 && String(r[0]).trim() || "Zeile " + (j + 1);
  return r.map((c, k) => { let x = 0; if (!mit.includes(k)) return e(c); const f = FARBE[titel(k).toLowerCase()];
    return String(c).split(KASTEN).map(e).join("\u0000").replace(/\u0000/g, () => `<label class="kz"><input type="checkbox" data-kz="${esc([t, name, k, x++].join("|"))}"${eins ? ` data-eins="${t}-${j}"` : ""} aria-label="${esc([name, titel(k)].filter(Boolean).join(": "))}"${f ? ` style="accent-color:${f}"` : ""}></label>`); });
}
// Dieselben Kästchen als Liste für die Gesamtauswertung: Tabelle → Zeile → Spalten mit Schlüssel
function kreuzListe(m) {
  let t = 0; const r = [];
  for (const a of fuerKlasse(m).inhalt?.abschnitte || []) {
    if (a.typ !== "tabelle") continue; const z = [a.kopf || [], ...(a.zeilen || [])].filter(x => x.length); if (!z.length) { t++; continue; }
    const kopf = (a.kopf || []).length ? z[0] : null, zeilen = z.slice(kopf ? 1 : 0).map((c, j) => {
      const name = String(c[0]).search(KASTEN) < 0 && String(c[0]).trim() || "Zeile " + (j + 1);
      return { name, felder: c.flatMap((s, k) => { const teile = String(s).split(KASTEN), h = String(kopf?.[k] ?? "").trim(); return teile.slice(1).map((n, x) => ({ key: [t, name, k, x].join("|"), titel: [h, n.trim()].filter(Boolean).join(": ") || "Kreuz", farbe: FARBE[h.toLowerCase()] || "" })); }) };
    }).filter(x => x.felder.length);
    if (zeilen.length) r.push({ titel: a.ueberschrift || String(kopf?.[0] || "Tabelle"), zeilen }); t++;
  }
  return r;
}
const KREUZ_CSS = `.kz{display:inline-block;padding:7px 12px;margin:-6px -4px -6px -10px;cursor:pointer;vertical-align:middle}.kz input{display:block;width:1.35em;height:1.35em;margin:0;cursor:pointer;font-size:inherit}.kz input:focus-visible{outline:3px solid currentColor;outline-offset:2px}.kzt{font-size:.92em}@media print{.kzt{display:none}}`;
// Meldet Kreuze dem Fenster darum herum (Beamer, Lern-App) und bekommt gespeicherte zurück
const kreuzSkript = `function(){var k=[].slice.call(document.querySelectorAll("[data-kz]"));
document.addEventListener("change",function(ev){var t=ev.target,x={};if(!t.dataset||!t.dataset.kz)return;
if(t.checked&&t.dataset.eins)k.forEach(function(o){if(o!==t&&o.dataset.eins===t.dataset.eins)o.checked=false});
k.forEach(function(o){if(o.checked)x[o.dataset.kz]=1});parent.postMessage({blatt:1,was:"kreuze",x:x},"*")});
addEventListener("message",function(ev){if(ev.source!==parent||!ev.data||!ev.data.kreuze)return;k.forEach(function(o){o.checked=ev.data.kreuze[o.dataset.kz]===1})});
parent.postMessage({blatt:1,was:"kreuze"},"*")}`;
function dokHtml(m) {
  const e = maskiert, i = m.inhalt || {}, D = design(m), F = D.F, a0 = angaben(m), schema = punkteschema(m), quer = m.art === "praeparation", st = D.stil, web = st ? ST.STILE[st].web : null;
  const zahl = (v) => esc(String(v));
  const tab = (z, kopf, kl = "", br = null) => `<div class="breit"><table class="${kl}">${br ? `<colgroup>${br.map(x => `<col style="width:${Math.round(x * 1000) / 10}%">`).join("")}</colgroup>` : ""}${kopf ? `<thead><tr>${z[0].map(c => `<th scope="col">${e(c)}</th>`).join("")}</tr></thead>` : ""}<tbody>${z.slice(kopf ? 1 : 0).map((r, j) => `<tr>${kreuzZeile(r.map(c => zelle(c).z.join("\n")), kopf ? z[0] : null, tnr, j, e).map((c, q) => `<td>${zelle(r[q]).fett ? `<strong>${c}</strong>` : c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  let n = 0, tnr = 0; const kreuze = hatKaesten(m);
  const dig = m.digital, feld = dig && window.__BLATT.teilen(dig).pub; let nr = 0;
  const teile = (i.abschnitte || []).map(a => {
    const h = a.ueberschrift && a.typ !== "aufgabe" ? `<h2${a.neueSeite ? ' style="break-before:page"' : ""}>${e(a.ueberschrift)}</h2>` : "";
    if (a.typ === "merke") return `${h}<aside class="merke"><strong><span class="stern">★ </span>Merksatz</strong><p>${e(a.text)}</p></aside>`;
    if (a.typ === "bild") { const b = m._b?.[a.bild?.id]; return b ? `<figure class="bild"><img src="${b}" alt="${e(a.text || "")}" style="width:${{ klein: 35, gross: 100 }[a.breite] || 65}%">${a.text ? `<figcaption>${e(a.text)}</figcaption>` : ""}</figure>` : ""; }
    if (a.typ === "link" || a.typ === "video") { const u = linkOk(a.url), t = a.typ === "video" ? "Video" : "Link"; return `<p class="lk"><strong>${t}:</strong> ${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${e(a.text || u)}</a>${a.text ? `<span class="adr"> (${esc(u)})</span>` : ""}` : e(a.text || "") + VIDEO_HIER}</p>`; }
    if (a.typ === "liste") return `${h}<ul>${(a.punkte || []).map(p => `<li>${e(p)}</li>`).join("")}</ul>`;
    if (a.typ === "tabelle") { const z = [a.kopf || [], ...(a.zeilen || [])].filter(z => z.length); const tb = h + (z.length ? tab(z, !!(a.kopf || []).length, "", breitenVon(a, z)) + (dig && hatKaesten({ inhalt: { abschnitte: [a] } }) ? `<p class="kzt">Deine Kreuze werden ohne Namen gesendet. Deine Lehrperson sieht nur das Ergebnis der ganzen Klasse.</p>` : "") : ""); tnr++; return tb; }
    if (a.typ === "formel") return `${h}<p class="formel">${e(a.text)}</p>`;
    if (a.typ === "aufgabe" && dig && dig[n]?.typ !== "papier") { n++; const p = feld[nr]; return `<section class="aufgabe"><h3><b>Aufgabe ${n}</b>${pkt(m) ? ` <span>${zahl(punkteText(p.punkte))}</span>` : ""}</h3>${p.frage ? `<p>${e(p.frage)}</p>` : ""}${eingabeHtml(p, nr++, e)}<div class="rueck" data-r="${nr - 1}" hidden></div></section>`; }
    if (a.typ === "aufgabe") { n++; if (dig) a = { ...a, linien: 0 }; return `<section class="aufgabe"><h3><b>Aufgabe ${n}</b>${pkt(m) && a.punkte ? ` <span>${zahl(punkteText(a.punkte))}</span>` : ""}</h3><p>${e(a.text)}</p>${(a.optionen || []).length ? `<ul class="wahl">${a.optionen.map(o => `<li>${e(o)}</li>`).join("")}</ul>` : ""}${a.loesung ? `<p class="loesung"><strong>Lösung:</strong> ${e(a.loesung)}</p>` : ""}${dig ? `<p class="papier">Löse diese Aufgabe auf Papier.</p>` : ""}${'<div class="linie"></div>'.repeat(Math.min(+a.linien || 0, 12))}</section>`; }
    return h + (a.text ? `<p>${e(a.text)}</p>` : "");
  }).join("\n");
  const html = `<!DOCTYPE html>
<html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(i.titel || m.titel)}</title>
<style>${st ? ST.fontCss(st) : ""}
*{box-sizing:border-box}body{margin:0;background:#${GRAU.page};color:#${D.ink};font:${st === "kritzel" && !D.lesbar ? 20 : schema ? 18 : 17}px/${st ? 1.4 : 1.5} ${web && !D.fremd ? `"${web.text}"` : F.text},Carlito,"Helvetica Neue",Arial,sans-serif}
main{background-color:#${D.paper};max-width:${quer ? 1120 : 820}px;margin:24px auto;padding:clamp(18px,5vw,56px);overflow-wrap:break-word}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:2.25pt solid #${D.accent};padding-bottom:8px;margin-bottom:22px;font-weight:700;color:#${D.accent}}header img{width:100px;flex:none}
h1,h2${st ? ",h3,.merke strong" : ""}{font-family:"${web ? web.titel : F.titel}",Georgia,serif;line-height:1.2}h1{font-size:1.75em;margin:0 0 .15em}h2{font-size:1.25em;color:#${D.dark};margin:1.4em 0 .35em}
.unter{color:#${D.grau};margin:0 0 1em}p,ul{white-space:pre-line;margin:.3em 0 .7em}ul{white-space:normal;padding-left:1.3em}li{margin:.2em 0;white-space:pre-line}li::marker{color:#${D.accent}}
.felder{display:flex;flex-wrap:wrap;gap:10px 22px;margin:18px 0 26px;color:#${D.grau}}.felder span{flex:1 1 120px;display:flex;gap:6px}.felder span:first-child{flex:2 1 240px}.felder span::after{content:"";flex:1;border-bottom:1px solid #${D.grau}}
.merke{background:#${D.tint};border:1px solid #${D.tintLine};border-radius:6px;padding:12px 18px;margin:18px 0}.merke{color:#${st ? D.merkInk : D.ink}}.merke strong{color:#${D.merkInk}}.merke p{margin:.2em 0 0}
.formel{font-family:${web && /Mono/.test(web.text) ? `"${web.text}",` : ""}"${F.mono}",Menlo,monospace;background:#${GRAU.page};padding:10px 14px;border-radius:4px;overflow-x:auto}
.breit{overflow-x:auto;margin:14px 0 20px}table{border-collapse:collapse;width:100%}table.schema{width:auto;min-width:300px}th,td{border:1px solid #${D.line};padding:6px 10px;text-align:left;vertical-align:top;overflow-wrap:normal}th{background:#${D.thBg};color:#${D.thInk}}td{white-space:pre-line}
.aufgabe{margin:24px 0}h3 b{font-weight:inherit}h3{font-size:1.08em;color:#${D.dark};margin:0 0 .2em;break-after:avoid}h3 span{font-weight:400;color:#${D.grau};margin-left:.3em}
.wahl{list-style:none;padding-left:.6em}.wahl li{position:relative;padding-left:1.7em}.wahl li::before{content:"";position:absolute;left:0;top:.28em;width:.9em;height:.9em;border:1.5px solid #${D.grau};border-radius:2px}
.loesung{color:#${D.accent}}.linie{height:2em;border-bottom:1px solid #${D.line}}
footer{margin-top:36px;color:#${D.grau}}
.bild{margin:18px 0}.bild img{display:block;max-width:100%;height:auto}.bild figcaption{color:#${D.grau};font-size:.92em;margin-top:.3em}.lk a{color:#${D.accent};overflow-wrap:anywhere}.lk .adr{display:none}@media(max-width:560px){.bild img{width:100%!important}}@media print{.bild{break-inside:avoid}.lk .adr{display:inline}}
@page{size:A4 ${quer ? "landscape" : "portrait"};margin:${st ? 0 : "16mm"}}
@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#fff;font-size:${schema ? 12 : st === "kritzel" && !D.lesbar ? 14 : 11}pt}main{max-width:none;margin:0;padding:${st ? "12mm 14mm 12mm 18mm;min-height:296mm" : "0"}}.merke,tr,.wahl{break-inside:avoid}h2{break-after:avoid}.breit{overflow:visible}}
${st ? ST.CSS_DOK[st] : ""}
${dig ? eingabeCss(D) : ""}${kreuze ? KREUZ_CSS : ""}
</style></head><body><main>
<header>${D.oben ? `<div><span class="fach">${e(label(m) || kopfText(m))}</span><h1>${e(i.titel || m.titel)}</h1></div>` : `<span>${e(label(m) || kopfText(m))}</span>`}${logo() && m.art !== "praepph" ? `<img src="${logoUrl("grau")}" alt="Logo Sekundarschule Halingen">` : ""}</header>
${D.oben ? "" : `<h1><span>${e(i.titel || m.titel)}</span></h1>`}${i.untertitel ? `<p class="unter">${e(i.untertitel)}</p>` : ""}
${dig ? `<p class="anonym">Deine Antworten sind anonym. Deine Lehrperson sieht schon während dem Ausfüllen, wie die Klasse bei jeder Aufgabe steht. Schreibe keine Namen hinein. Zum Schluss auf «Abgeben» tippen.</p>` : ""}${dig || NUR_LP.has(m.art) ? "" : `<div class="felder"><span>Name:</span><span>Klasse:</span><span>Datum:</span></div>`}
${schema ? tab([["Aufgabe", "Punkte", "Erreicht"], ...schema.map((p, j) => ["Aufgabe " + (j + 1), String(p), ""]), ["Total", String(schema.reduce((a, b) => a + b, 0)), ""]], true, "schema") : ""}
${teile}
${dig ? `<p class="abgabe"><button type="button" id="abgeben">Abgeben</button></p>` : ""}
<footer>${e([a0.klasse, a0.datum].filter(Boolean).join(" · "))}</footer>
</main>${dig ? `<script>(${eingabeSkript})()</script>` : ""}${kreuze ? `<script>(${kreuzSkript})()</script>` : ""}</body></html>`;
  return new Blob([html], { type: "text/html" });
}
// Unterlagen für die Klasse: ohne Lösungen in den Aufgaben und ohne Abschnitte für die Lehrperson
const FUER_LP = /(hinweise?|notizen?|informationen?|infos?)\s+(für|an)\s+(die\s+)?lehrperson|nicht für die klasse|nur für (die )?lehrperson/i;
function fuerKlasse(m) {
  if (m.art === "loesung" || NUR_LP.has(m.art) || !m.inhalt?.abschnitte) return m;
  let weg = false;
  return { ...m, inhalt: { ...m.inhalt, abschnitte: m.inhalt.abschnitte.filter(a => { if (a.typ === "aufgabe") weg = false; else if (a.ueberschrift) weg = FUER_LP.test(a.ueberschrift); return !weg; }).map(({ loesung, ...a }) => a) } };
}
Object.assign(K, { maskiert, pdfNormal: (s) => { erlaubt = STANDARD; return pdfText(s); }, exporte: Object.fromEntries(Object.entries({ docx: alsDocx, pptx: alsPptx, pdf: alsPdf, html: alsHtml }).map(([f, tu]) => [f, async (m) => { await festhalten(m); return tu(await window.__MED.mitBildern(fuerKlasse(m))); }])) });

// Fassung für den Unterrichtsbereich der Lern-App: Schriften und Hintergründe kommen von dort (Ordner stil/), Bilder nur einmal,
// Lösungsfelder in Aufgaben fallen weg (ausser im Lösungsblatt). Kein QR-Code, die Klasse ist schon drin.
async function logoKlein(art) {
  const b = new Image(); b.src = logoUrl(art); await b.decode();
  const c = document.createElement("canvas"); c.width = Math.min(280, b.width); c.height = Math.round(b.height * c.width / b.width);
  c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); return c.toDataURL("image/png");
}
async function fuerNetz(m0, digital) {
  if (m0.datei) return window.__MED.dateiNetz(m0);
  const m = { ...m0, ohneQr: true, inhalt: structuredClone(m0.inhalt) };
  if (digital) m.digital = digital;
  for (const f of m.inhalt.folien || []) delete f.notiz;
  let html = await (await K.exporte.html(m)).text(); const bilder = {}, st = design(m).stil;
  const ersetze = (was, durch) => { if (was && html.includes(was)) { html = html.split(was).join(durch); return true; } };
  for (const [k, v] of Object.entries(window.__SCHRIFTEN || {})) ersetze("data:font/ttf;base64," + v.d, `stil/${k}.ttf`);
  if (st) for (const art of ["folie", "titel"]) if (m.art === "praesentation") ersetze(ST.deko(st, art, 338.67, 190.5), `stil/${st}-${art}.png`);
  if (logo()) for (const art of ["grau", "weiss"]) if (ersetze(logoUrl(art), `@@logo-${art}@@`)) bilder["logo-" + art] = await logoKlein(art);
  for (const x of window.__MED.bilderVon(m.inhalt)) if (!bilder["bild-" + x.id] && ersetze(await window.__MED.bildDaten(x.id), `@@bild-${x.id}@@`)) bilder["bild-" + x.id] = await window.__MED.fuerGeraet(x.id);
  return { html, bilder };
}
window.__D = { hatKaesten, kreuzListe, fuerNetz, design, fuerKlasse, karte, FARBEN, SCHRIFTEN, farbeAuto, bereich, gewaehlt };
}

/* Design der Unterlagen (Word, PowerPoint, PDF, HTML) nach den Skills «halingen-unterricht-design» und
   «halingen-design-variation». Ändert Alex die Vorgaben, wird nur diese Datei angepasst. */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, aktionen, speichern, render, esc, toast, klassenName, themaVon, fmt, NUR_LP } = P;
const { lade } = K;
// Zahl und Einheit nicht am Zeilenende trennen
const sauber = (s) => K.sauber(s).replace(/(\d) (?=(?:°C|%|[kcm]?m[²³]?|km\/h|m\/s|[kM]?[JWNV]|k?g|ml|l|min|s|h|bar|Hz)(?![\wäöü]))/g, "$1\u00a0");

// ---------- Vorgaben ----------
const GRAU = { ink: "1A1D21", gray: "5B6470", faint: "7D8792", line: "C7CCD1", page: "F5F6F7" };
const FARBEN = {
  physik: { name: "Kraft, Arbeit, Leistung (Physik)", accent: "B84E1B", dark: "7E3411", tint: "FCEFE6", tintLine: "F1D3BD" },
  biologie: { name: "Biologie, Ökologie", accent: "2E6F5E", dark: "1F4A3E", tint: "EAF3F0", tintLine: "CFE4DD" },
  chemie: { name: "Chemie, Stoffe", accent: "1F5F7A", dark: "123C4F", tint: "E8F2F6", tintLine: "C5DDE7" },
  technik: { name: "Technik, TZ, 3D-Druck", accent: "9A6A0B", dark: "5E4107", tint: "FBF3DE", tintLine: "EBDAA8" },
  medien: { name: "Medien und Informatik", accent: "5B4B9A", dark: "3A2F6B", tint: "EFEDF8", tintLine: "D6D1EC" },
  sport: { name: "Sport", accent: "9E2B3A", dark: "641B25", tint: "FBECEE", tintLine: "EBC6CB" },
  // nicht in den Vorgaben, ergänzt für alle übrigen Fächer
  andere: { name: "Anderes Fach", accent: "8A3E77", dark: "5A2650", tint: "F8ECF5", tintLine: "E6C9DF" }
};
// pdf: jsPDF kennt nur Times, Helvetica und Courier
const SCHRIFTEN = {
  A: { titel: "Georgia", text: "Calibri", mono: "Courier New", pdf: "times" },
  B: { titel: "Palatino Linotype", text: "Calibri", mono: "Consolas", pdf: "times" },
  C: { titel: "Trebuchet MS", text: "Calibri", mono: "Consolas", pdf: "helvetica" },
  D: { titel: "Cambria", text: "Calibri", mono: "Courier New", pdf: "times" }
};
function farbeAuto(fach, titel) {
  const f = String(fach || "").toLowerCase(), t = String(titel || "").toLowerCase();
  if (/sport|turnen|volleyball/.test(f)) return "sport";
  if (/mui|medien|informatik/.test(f)) return "medien";
  if (/^tz|^ttg|^tg|technisch|werken|gestalten/.test(f)) return "technik";
  if (/nut|natur|physik|chemie|biolog/.test(f)) {
    if (/physik/.test(f) || /kraft|kräfte|arbeit|leistung|energie|strom|elektr|optik|licht|magnet|bewegung|geschwindigkeit|druck|hebel|wärme|akustik|schall/.test(t)) return "physik";
    if (/chemie/.test(f) || /chemi|stoff|aggregat|säure|base|atom|molek|periodensystem|reaktion|gemisch|trennverfahren|teilchen|verbrennung/.test(t)) return "chemie";
    if (/technik|3d|drohne/.test(t)) return "technik";
    return "biologie";
  }
  return "andere";
}
// Einstellung gilt pro Thema, damit alle Unterlagen eines Blocks gleich aussehen
function design(m) {
  const l = S.lektionen[m.lektionId] || {}, k = S.klassen[m.klasseId || l.klasseId] || {}, t = themaVon(l), q = t || l;
  const farbe = FARBEN[q.design] ? q.design : farbeAuto(k.fach, t?.titel || l.titel);
  let schrift = q.schrift;
  if (!SCHRIFTEN[schrift]) {
    const s = String(l.themaId || m.lektionId || ""); let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    schrift = farbe === "physik" ? "A" : "ABCD"[h % 4];
  }
  return { farbe, schrift, auto: !FARBEN[q.design], ...FARBEN[farbe], F: SCHRIFTEN[schrift] };
}
function karte(lid) {
  const l = S.lektionen[lid]; if (!l) return "";
  const d = design({ lektionId: lid }), t = themaVon(l);
  return `<div class="karte flach" style="margin-bottom:18px"><div class="reihe" style="align-items:end">
    <span aria-hidden="true" style="width:44px;height:44px;border-radius:6px;background:linear-gradient(#${d.accent} 60%,#${d.dark} 60%)"></span>
    <div style="flex:1;min-width:200px"><label for="ds-farbe">Design der Unterlagen${t ? ` zum Thema «${esc(t.titel)}»` : ""}</label><select id="ds-farbe" data-ds="design">
      <option value="">Automatisch${d.auto ? ` (${esc(d.name)})` : ""}</option>${Object.entries(FARBEN).map(([v, f]) => `<option value="${v}" ${!d.auto && v === d.farbe ? "selected" : ""}>${esc(f.name)}</option>`).join("")}</select></div>
    <div style="min-width:180px"><label for="ds-schrift">Schrift der Titel</label><select id="ds-schrift" data-ds="schrift">${Object.entries(SCHRIFTEN).map(([v, f]) => `<option value="${v}" ${v === d.schrift ? "selected" : ""}>${v}: ${f.titel}</option>`).join("")}</select></div></div>
    <p class="mut klein-t" style="margin:8px 0 0">Halingen-Design mit Logo. Gilt für alle Unterlagen dieses Themas, auch für bereits erstellte, sobald du sie neu herunterlädst.</p></div>`;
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
const logoUrl = (art) => logo() ? "data:image/png;base64," + logo()[art] : "";
function angaben(m) {
  const l = S.lektionen[m.lektionId] || {}, k = S.klassen[m.klasseId] || {};
  return { fach: k.fach || "", thema: themaVon(l)?.titel || "", klasse: klassenName(k), datum: l.datum ? fmt(l.datum, false) + l.datum.slice(0, 4) : "" };
}
const kopfText = (m) => { const a = angaben(m); return [a.klasse, a.thema, a.datum].filter(Boolean).join(" · "); };
const label = (m) => { const a = angaben(m); return [a.fach, a.thema].filter(Boolean).join(" · "); };
const punkteText = (n) => `(${n} ${+n === 1 ? "Punkt" : "Punkte"})`;
// Prüfung: Punkteschema unter dem Kopf, Mindestschrift 12 pt
function punkteschema(m) {
  const a = (m.inhalt?.abschnitte || []).filter(x => x.typ === "aufgabe");
  return m.art !== "loesung" && !NUR_LP.has(m.art) && /prüfung|\btest\b|lernkontrolle/i.test(`${m.titel} ${m.inhalt?.titel || ""}`) && a.some(x => +x.punkte) ? a.map(x => +x.punkte || 0) : null;
}
const spalten = (zeilen, text) => { const n = Math.max(...zeilen.map(z => z.length)); const g = Array.from({ length: n }, (_, c) => Math.min(60, Math.max(13, ...zeilen.map(z => text(z[c] || "").length)))); const s = g.reduce((a, b) => a + b, 0); return g.map(x => x / s); };
const layoutVon = (f) => f.layout === "zahl" && f.zahl ? "zahl" : f.layout === "ablauf" && (f.punkte || []).length >= 2 && f.punkte.length <= 5 ? "ablauf" : "liste";

// ---------- Word ----------
async function alsDocx(m) {
  const d = await lade("lib/docx.js", "docx");
  const { Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle, Header, Footer, PageNumber, ShadingType, TabStopType } = d;
  const D = design(m), F = D.F, i = m.inhalt || {}, kinder = [], schema = punkteschema(m);
  const lp = NUR_LP.has(m.art), quer = m.art === "praeparation", gr = schema ? 24 : 22;
  const rand = quer ? 850 : 1134, breite = (quer ? 16838 : 11906) - 2 * rand;
  const eins = (color, size = 4) => ({ style: BorderStyle.SINGLE, size, color });
  const T = (text, o = {}) => new TextRun({ text, ...o });
  const tabelle = (zeilen, mitKopf, w = spalten(zeilen, sauber), gesamt = breite) => new Table({
    width: { size: gesamt, type: WidthType.DXA }, columnWidths: w.map(x => Math.round(x * gesamt)),
    borders: ["top", "bottom", "left", "right", "insideHorizontal", "insideVertical"].reduce((o, s) => (o[s] = eins(GRAU.line), o), {}),
    rows: zeilen.map((z, zi) => new TableRow({ tableHeader: mitKopf && zi === 0, cantSplit: true, children: w.map((x, c) => new TableCell({
      width: { size: Math.round(x * gesamt), type: WidthType.DXA }, margins: { top: 70, bottom: 70, left: 110, right: 110 },
      shading: mitKopf && zi === 0 ? { type: ShadingType.CLEAR, color: "auto", fill: D.dark } : undefined,
      children: [new Paragraph({ children: [T(sauber(z[c] || ""), mitKopf && zi === 0 ? { bold: true, color: "FFFFFF" } : {})] })] })) })) });
  kinder.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [T(sauber(i.titel || m.titel))], spacing: { before: 60, after: i.untertitel ? 40 : 180 } }));
  if (i.untertitel) kinder.push(new Paragraph({ children: [T(sauber(i.untertitel), { color: GRAU.gray, size: 24 })], spacing: { after: 200 } }));
  if (!lp) {
    const x = [0.5, 0.73, 1].map(p => Math.round(p * breite));
    kinder.push(new Paragraph({ tabStops: [{ type: TabStopType.LEFT, position: x[0], leader: "underscore" }, { type: TabStopType.LEFT, position: x[1], leader: "underscore" }, { type: TabStopType.RIGHT, position: x[2], leader: "underscore" }], children: [T("Name: ", { color: GRAU.gray }), T("\t", { color: GRAU.faint }), T("  Klasse: ", { color: GRAU.gray }), T("\t", { color: GRAU.faint }), T("  Datum: ", { color: GRAU.gray }), T("\t", { color: GRAU.faint })], spacing: { before: 60, after: 280 } }));
  }
  if (schema) { kinder.push(tabelle([["Aufgabe", "Punkte", "Erreicht"], ...schema.map((p, n) => ["Aufgabe " + (n + 1), String(p), ""]), ["Total", String(schema.reduce((a, b) => a + b, 0)), ""]], true, [0.4, 0.3, 0.3], Math.round(breite * 0.5))); kinder.push(new Paragraph({ text: "" })); }
  let n = 0;
  for (const a of i.abschnitte || []) {
    if (a.ueberschrift && a.typ !== "aufgabe") kinder.push(new Paragraph({ children: [T(sauber(a.ueberschrift))], heading: HeadingLevel.HEADING_2, keepNext: true, spacing: { before: 280, after: 100 } }));
    if (a.typ === "merke") {
      const r = ["top", "bottom", "left", "right"].reduce((o, s) => (o[s] = eins(D.tintLine, 8), o), {});
      kinder.push(new Paragraph({ text: "", spacing: { after: 60 } }), new Table({ width: { size: breite, type: WidthType.DXA }, columnWidths: [breite], rows: [new TableRow({ cantSplit: true, children: [new TableCell({ borders: r, shading: { type: ShadingType.CLEAR, color: "auto", fill: D.tint }, margins: { top: 140, bottom: 140, left: 200, right: 200 }, children: [new Paragraph({ children: [T("★ Merksatz", { bold: true, color: D.dark })], spacing: { after: 40 } }), new Paragraph({ children: [T(sauber(a.text))] })] })] })] }), new Paragraph({ text: "", spacing: { after: 60 } }));
    } else if (a.typ === "liste") for (const p of a.punkte || []) kinder.push(new Paragraph({ text: sauber(p), bullet: { level: 0 }, spacing: { after: 40 } }));
    else if (a.typ === "tabelle") { const z = [a.kopf || [], ...(a.zeilen || [])].filter(z => z.length); if (z.length) kinder.push(tabelle(z, !!(a.kopf || []).length), new Paragraph({ text: "" })); }
    else if (a.typ === "formel") kinder.push(new Paragraph({ children: [T(sauber(a.text), { font: F.mono, size: gr + 2 })], shading: { type: ShadingType.CLEAR, color: "auto", fill: GRAU.page }, spacing: { before: 120, after: 160 }, indent: { left: 200, right: 200 } }));
    else if (a.typ === "aufgabe") {
      n++;
      kinder.push(new Paragraph({ keepNext: true, children: [T(`Aufgabe ${n}`, { bold: true, color: D.dark, size: gr + 2 }), ...(a.punkte ? [T("  " + punkteText(a.punkte), { color: GRAU.gray })] : [])], spacing: { before: 300, after: 60 } }));
      kinder.push(new Paragraph({ children: [T(sauber(a.text))], spacing: { after: 80 } }));
      for (const o of a.optionen || []) kinder.push(new Paragraph({ text: "☐  " + sauber(o), indent: { left: 360 }, spacing: { after: 40 } }));
      if (a.loesung) kinder.push(new Paragraph({ children: [T("Lösung: ", { bold: true, color: D.accent }), T(sauber(a.loesung), { color: D.accent })], indent: { left: 360 } }));
      for (let j = 0; j < Math.min(+a.linien || 0, 12); j++) kinder.push(new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: breite, leader: "underscore" }], children: [T("\t", { color: GRAU.line })], spacing: { before: 200 } }));
    } else if (a.text) kinder.push(new Paragraph({ children: [T(sauber(a.text))], spacing: { after: 120 } }));
  }
  const L = logo(), bild = L ? [new ImageRun({ type: "png", data: Uint8Array.from(atob(L.grau), c => c.charCodeAt(0)), transformation: { width: 100, height: Math.round(100 * L.h / L.w) }, altText: { name: "Logo", title: "Logo", description: "Logo Sekundarschule Halingen" } })] : [];
  const doc = new Document({
    styles: { default: { document: { run: { font: F.text, size: gr, color: GRAU.ink } },
      title: { run: { font: F.titel, size: 40, bold: true, color: GRAU.ink } }, heading2: { run: { font: F.titel, size: 28, bold: true, color: D.dark } } } },
    sections: [{ properties: { page: { size: quer ? { orientation: d.PageOrientation.LANDSCAPE, width: 11906, height: 16838 } : { width: 11906, height: 16838 }, margin: { top: 1500, bottom: 1000, left: rand, right: rand, header: 600, footer: 500 } } },
      headers: { default: new Header({ children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: breite }], border: { bottom: { ...eins(D.accent, 18), space: 6 } }, children: [T(label(m) || kopfText(m), { bold: true, color: D.accent, size: 22 }), T("\t"), ...bild] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: breite }], children: [T([angaben(m).klasse, angaben(m).datum].filter(Boolean).join(" · "), { color: GRAU.gray, size: 22 }), new TextRun({ children: ["\t", "Seite ", PageNumber.CURRENT], color: GRAU.gray, size: 22 })] })] }) },
      children: kinder }]
  });
  return Packer.toBlob(doc);
}

// ---------- PowerPoint ----------
async function alsPptx(m) {
  const PG = await lade("lib/pptxgen.js", "PptxGenJS");
  const p = new PG(); p.layout = "LAYOUT_WIDE"; const i = m.inhalt || {}, D = design(m), F = D.F, L = logo();
  p.theme = { headFontFace: F.titel, bodyFontFace: F.text };
  const bild = (s, art) => { if (L) s.addImage({ data: logoUrl(art), x: 11.73, y: 6.85, w: 1, h: L.h / L.w, altText: "Logo Sekundarschule Halingen" }); };
  const t = p.addSlide(); t.background = { color: D.dark };
  t.addText(label(m), { x: 0.9, y: 1.7, w: 11.5, h: 0.5, margin: 0, fontFace: F.text, fontSize: 18, color: D.tintLine });
  t.addText(sauber(i.titel || m.titel), { x: 0.9, y: 2.2, w: 11.5, h: 1.9, margin: 0, fontFace: F.titel, fontSize: 48, bold: true, color: "FFFFFF", valign: "middle", fit: "shrink" });
  if (i.untertitel) t.addText(sauber(i.untertitel), { x: 0.9, y: 4.2, w: 11.5, h: 0.9, margin: 0, fontFace: F.text, fontSize: 24, color: "FFFFFF", valign: "top" });
  t.addText([angaben(m).klasse, angaben(m).datum].filter(Boolean).join(" · "), { x: 0.9, y: 6.7, w: 9, h: 0.4, margin: 0, fontFace: F.text, fontSize: 14, color: D.tintLine });
  bild(t, "weiss");
  for (const f of i.folien || []) {
    const s = p.addSlide(), pk = (f.punkte || []).map(sauber), lay = layoutVon(f); s.background = { color: "FFFFFF" };
    s.addText(label(m), { x: 0.7, y: 0.4, w: 11.9, h: 0.35, margin: 0, fontFace: F.text, fontSize: 14, color: D.accent, bold: true });
    s.addText(sauber(f.titel), { x: 0.7, y: 0.75, w: 11.9, h: 0.9, margin: 0, fontFace: F.titel, fontSize: 34, bold: true, color: GRAU.ink, valign: "middle", fit: "shrink" });
    if (lay === "zahl") {
      s.addText(sauber(f.zahl), { x: 0.7, y: 2, w: 5.4, h: 3.8, margin: 0, fontFace: F.titel, fontSize: String(f.zahl).length > 6 ? 60 : 96, bold: true, color: D.accent, valign: "middle", align: "center", fit: "shrink" });
      if (pk.length) s.addText(pk.map(x => ({ text: x, options: { breakLine: true } })), { x: 6.5, y: 2, w: 6.1, h: 3.8, margin: 0, fontFace: F.text, fontSize: 26, color: GRAU.ink, valign: "middle", paraSpaceAfter: 12 });
    } else if (lay === "ablauf") {
      const n = pk.length, luecke = 0.55, w = (11.9 - luecke * (n - 1)) / n;
      pk.forEach((x, j) => {
        const lx = 0.7 + j * (w + luecke);
        s.addText(x, { shape: p.ShapeType.roundRect, rectRadius: 0.03, x: lx, y: 2.6, w, h: 2.4, fill: { color: D.tint }, line: { color: D.tintLine, width: 1 }, fontFace: F.text, fontSize: n > 4 ? 18 : 22, color: GRAU.ink, align: "center", valign: "middle", margin: 8, fit: "shrink" });
        if (j) s.addShape(p.ShapeType.line, { x: lx - luecke + 0.06, y: 3.8, w: luecke - 0.12, h: 0, line: { color: D.accent, width: 2.5, endArrowType: "triangle" } });
      });
    } else if (pk.length) s.addText(pk.map(x => ({ text: x, options: { bullet: { indent: 20 }, breakLine: true } })), { x: 0.7, y: 1.95, w: 11.9, h: 4.6, margin: 0, fontFace: F.text, fontSize: 26, color: GRAU.ink, valign: "top", paraSpaceAfter: 12, fit: "shrink" });
    bild(s, "grau");
    if (f.notiz) s.addNotes(sauber(f.notiz));
  }
  return p.write({ outputType: "blob" });
}

// ---------- PDF ----------
const TIEF = "₀₁₂₃₄₅₆₇₈₉";
const pdfText = (s) => sauber(s).replace(/[₀-₉]/g, c => TIEF.indexOf(c)).replace(/[⁰⁴-⁹]/g, c => "^" + "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).replace(/⁻/g, "^-").replace(/⁺/g, "+").replace(/[−‑‒]/g, "-").replace(/[′]/g, "'").replace(/[″]/g, '"').replace(/≈/g, "~").replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/≠/g, "!=").replace(/Δ/g, "Delta ").replace(/Ω/g, "Ohm").replace(/μ/g, "µ")
  .replace(/[→⇒]/g, "->").replace(/[←]/g, "<-").replace(/⇌|↔/g, "<->").replace(/[✓✔]/g, "v").replace(/[☐□]/g, "[ ]").replace(/[“”„]/g, '"').replace(/[‘’‚]/g, "'").replace(/[^\x00-\xFF–—•€…]/g, "");
async function alsPdf(m) {
  const J = await lade("lib/jspdf.js", "jspdf");
  const praes = m.art === "praesentation", i = m.inhalt || {}, D = design(m), TF = D.F.pdf, L = logo();
  const doc = new J.jsPDF({ orientation: praes || m.art === "praeparation" ? "landscape" : "portrait", unit: "mm", format: praes ? [338.67, 190.5] : "a4" });
  const B = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  const farbe = (h) => doc.setTextColor("#" + h), flaeche = (h) => doc.setFillColor("#" + h), strich = (h, w = 0.2) => { doc.setDrawColor("#" + h); doc.setLineWidth(w); };
  const schrift = (f, stil, gr) => { doc.setFont(f, stil); doc.setFontSize(gr); };
  const umbruch = (t, w) => doc.splitTextToSize(pdfText(t), w);
  if (praes) {
    const zoll = 25.4, X = 0.7 * zoll, W = B - 2 * X;
    const block = (t, x, y, w, gr, f, stil, col, o = {}) => { schrift(f, stil, gr); farbe(col); const z = umbruch(t, w), lh = gr * 0.42; doc.text(z, o.align === "center" ? x + w / 2 : x, y, { align: o.align || "left", lineHeightFactor: 1.19 }); return z.length * lh; };
    const bild = (art) => { if (L) doc.addImage(logoUrl(art), "PNG", 11.63 * zoll, 6.85 * zoll, zoll, zoll * L.h / L.w, art, "FAST"); };
    flaeche(D.dark); doc.rect(0, 0, B, H, "F");
    block(label(m), X, 48, W, 18, "helvetica", "normal", D.tintLine);
    const h = block(i.titel || m.titel, X, 76, W, 48, TF, "bold", "FFFFFF");
    if (i.untertitel) block(i.untertitel, X, 76 + h, W, 24, "helvetica", "normal", "FFFFFF");
    block([angaben(m).klasse, angaben(m).datum].filter(Boolean).join(" · "), X, H - 13, W, 14, "helvetica", "normal", D.tintLine); bild("weiss");
    for (const f of i.folien || []) {
      doc.addPage(); const lay = layoutVon(f), pk = f.punkte || [];
      block(label(m), X, 16, W, 14, "helvetica", "bold", D.accent);
      let y = 34 + block(f.titel, X, 34, W, 32, TF, "bold", GRAU.ink) + 6;
      if (lay === "zahl") {
        block(f.zahl, X, 108, W * 0.45, String(f.zahl).length > 6 ? 56 : 92, TF, "bold", D.accent, { align: "center" });
        let yy = 85; for (const q of pk) yy += block(q, X + W * 0.5, yy, W * 0.5, 24, "helvetica", "normal", GRAU.ink) + 5;
      } else if (lay === "ablauf") {
        const n = pk.length, lu = 14, w = (W - lu * (n - 1)) / n;
        pk.forEach((q, j) => { const x = X + j * (w + lu); flaeche(D.tint); strich(D.tintLine, 0.4); doc.roundedRect(x, 66, w, 61, 0.8, 0.8, "FD"); const gr = n > 4 ? 16 : 20; schrift("helvetica", "normal", gr); const z = umbruch(q, w - 8); block(q, x + 4, 97 - (z.length - 1) * gr * 0.21, w - 8, gr, "helvetica", "normal", GRAU.ink, { align: "center" });
          if (j) { strich(D.accent, 0.9); doc.line(x - lu + 1.5, 96.5, x - 4, 96.5); flaeche(D.accent); doc.triangle(x - 4.5, 94, x - 4.5, 99, x - 1, 96.5, "F"); } });
      } else for (const q of pk) { const gr = pk.length > 6 ? 20 : 24; flaeche(D.accent); doc.circle(X + 1.5, y - gr * 0.11, 1.1, "F"); y += block(q, X + 8, y, W - 8, gr, "helvetica", "normal", GRAU.ink) + 5; }
      bild("grau");
    }
    return doc.output("blob");
  }
  const R = 20, OBEN = 32, UNTEN = 20, schema = punkteschema(m), GR = schema ? 12 : 11;
  let y = OBEN;
  const seite = () => { doc.addPage(); y = OBEN; };
  const platz = (h) => { if (y + h > H - UNTEN) seite(); };
  const absatz = (text, { size = GR, bold = false, einzug = 0, abstand = 2, font = "helvetica", col = GRAU.ink } = {}) => {
    schrift(font, bold ? "bold" : "normal", size); const z = umbruch(text, B - 2 * R - einzug);
    for (const q of z) { if (y + size * 0.45 > H - UNTEN) seite(); schrift(font, bold ? "bold" : "normal", size); farbe(col); doc.text(q, R + einzug, y); y += size * 0.45; }
    y += abstand;
  };
  const tabelle = (zeilen, mitKopf, w = spalten(zeilen, pdfText).map(x => x * (B - 2 * R))) => {
    const lh = GR * 0.42; y += 1;
    zeilen.forEach((z, zi) => {
      const kz = mitKopf && zi === 0; schrift("helvetica", kz ? "bold" : "normal", GR);
      const teile = w.map((cw, c) => umbruch(z[c] || "", cw - 4)), h = Math.max(...teile.map(t => t.length)) * lh + 3.5;
      platz(h); schrift("helvetica", kz ? "bold" : "normal", GR); let x = R;
      teile.forEach((t, c) => { strich(GRAU.line); if (kz) flaeche(D.dark); doc.rect(x, y, w[c], h, kz ? "FD" : "S"); farbe(kz ? "FFFFFF" : GRAU.ink); doc.text(t, x + 2, y + lh + 0.8); x += w[c]; });
      y += h;
    });
    y += 8;
  };
  absatz(i.titel || m.titel, { size: 20, bold: true, font: TF, abstand: 1 });
  if (i.untertitel) absatz(i.untertitel, { size: 12, abstand: 3, col: GRAU.gray });
  if (!NUR_LP.has(m.art)) {
    y += 3; schrift("helvetica", "normal", GR); farbe(GRAU.gray); strich(GRAU.faint);
    const W = B - 2 * R; [["Name:", 0, 0.48], ["Klasse:", 0.51, 0.72], ["Datum:", 0.75, 1]].forEach(([t, a, b]) => { doc.text(t, R + a * W, y); doc.line(R + a * W + doc.getTextWidth(t) + 2, y + 0.6, R + b * W, y + 0.6); });
    y += 11;
  }
  if (schema) tabelle([["Aufgabe", "Punkte", "Erreicht"], ...schema.map((p, n) => ["Aufgabe " + (n + 1), String(p), ""]), ["Total", String(schema.reduce((a, b) => a + b, 0)), ""]], true, [36, 24, 26]);
  let n = 0;
  for (const a of i.abschnitte || []) {
    if (a.ueberschrift && a.typ !== "aufgabe") { y += 3; platz(18); absatz(a.ueberschrift, { size: 14, bold: true, font: TF, col: D.dark }); }
    if (a.typ === "merke") {
      schrift("helvetica", "normal", GR); const z = umbruch(a.text, B - 2 * R - 12), lh = GR * 0.45, h = z.length * lh + 13; platz(h + 3);
      flaeche(D.tint); strich(D.tintLine, 0.4); doc.roundedRect(R, y - 2, B - 2 * R, h, 1.5, 1.5, "FD");
      schrift("helvetica", "bold", GR); farbe(D.dark); doc.text("Merksatz", R + 6, y + 4.5);
      schrift("helvetica", "normal", GR); farbe(GRAU.ink); z.forEach((q, j) => doc.text(q, R + 6, y + 10 + j * lh)); y += h + 5;
    } else if (a.typ === "liste") { for (const q of a.punkte || []) absatz("•  " + q, { einzug: 3, abstand: 1 }); y += 2; }
    else if (a.typ === "tabelle") { const z = [a.kopf || [], ...(a.zeilen || [])].filter(z => z.length); if (z.length) tabelle(z, !!(a.kopf || []).length); }
    else if (a.typ === "formel") { y += 2; absatz(a.text, { font: "courier", size: GR + 1, einzug: 4, abstand: 4 }); }
    else if (a.typ === "aufgabe") {
      n++; y += 3; platz(18); schrift("helvetica", "bold", GR + 1); farbe(D.dark); const t = `Aufgabe ${n}`; doc.text(t, R, y); const w = doc.getTextWidth(t);
      if (a.punkte) { schrift("helvetica", "normal", GR); farbe(GRAU.gray); doc.text(punkteText(a.punkte), R + w + 3, y); }
      y += 6; absatz(a.text);
      for (const o of a.optionen || []) { platz(7); strich(GRAU.gray, 0.3); doc.rect(R + 4, y - 3, 3.2, 3.2); absatz(o, { einzug: 10, abstand: 1.5 }); }
      if (a.loesung) absatz("Lösung: " + a.loesung, { einzug: 4, col: D.accent });
      for (let j = 0; j < Math.min(+a.linien || 0, 12); j++) { platz(9); y += 8; strich(GRAU.line, 0.3); doc.line(R, y, B - R, y); }
      y += a.linien ? 8 : 4;
    } else if (a.text) absatz(a.text);
  }
  const N = doc.getNumberOfPages(), fuss = [angaben(m).klasse, angaben(m).datum].filter(Boolean).join(" · ");
  for (let s = 1; s <= N; s++) {
    doc.setPage(s); schrift("helvetica", "bold", 11); farbe(D.accent); doc.text(umbruch(label(m) || kopfText(m), B - 2 * R - 32)[0] || "", R, 17);
    if (L) { const w = 26.5; doc.addImage(logoUrl("grau"), "PNG", B - R - w, 17.5 - w * L.h / L.w, w, w * L.h / L.w, "grau", "FAST"); }
    strich(D.accent, 0.79); doc.line(R, 20.5, B - R, 20.5);
    schrift("helvetica", "normal", 11); farbe(GRAU.gray); doc.text(pdfText(fuss), R, H - 10); doc.text(`Seite ${s} von ${N}`, B - R, H - 10, { align: "right" });
  }
  return doc.output("blob");
}

// ---------- HTML-Präsentation: eine Datei, läuft offline in jedem Browser, ohne Notizen der Lehrperson ----------
const maskiert = (v) => sauber(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function alsHtml(m) {
  if (m.art !== "praesentation") return dokHtml(m);
  const i = m.inhalt || {}, D = design(m), F = D.F, a = angaben(m);
  const e = (v) => sauber(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bild = (art) => logo() ? `<img class="logo" src="${logoUrl(art)}" alt="Logo Sekundarschule Halingen">` : "";
  const inhalt = (f) => {
    const pk = (f.punkte || []).map(e), lay = layoutVon(f);
    if (lay === "zahl") return `<div class="zahl"><strong>${e(f.zahl)}</strong><div>${pk.map(x => `<p>${x}</p>`).join("")}</div></div>`;
    if (lay === "ablauf") return `<ol class="ablauf">${pk.map(x => `<li>${x}</li>`).join("")}</ol>`;
    return pk.length ? `<ul>${pk.map(x => `<li>${x}</li>`).join("")}</ul>` : "";
  };
  const folien = [`<section class="titel"><p class="tag">${e(label(m))}</p><h1>${e(i.titel || m.titel)}</h1>${i.untertitel ? `<p class="unter">${e(i.untertitel)}</p>` : ""}<p class="kopf">${e([a.klasse, a.datum].filter(Boolean).join(" · "))}</p>${bild("weiss")}</section>`,
    ...(i.folien || []).map(f => `<section><p class="tag">${e(label(m))}</p><h2>${e(f.titel)}</h2>${inhalt(f)}${bild("grau")}</section>`)];
  const html = `<!DOCTYPE html>
<html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(i.titel || m.titel)}</title>
<style>
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#${GRAU.ink};font-family:${F.text},Carlito,"Helvetica Neue",Arial,sans-serif;color:#${GRAU.ink}}
main{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}
section{position:relative;display:none;background:#fff;width:min(100vw,177.78vh);height:min(56.25vw,100vh);padding:4.5% 5.5%;flex-direction:column;justify-content:flex-start;overflow:auto;font-size:min(2.7vw,4.8vh)}
section.an{display:flex}
section.titel{justify-content:center;background:#${D.dark};color:#fff}
h1,h2,.zahl strong{font-family:"${F.titel}",Georgia,serif;font-weight:700}
h1{font-size:2.4em;margin:0 0 .35em;line-height:1.1}h2{font-size:1.6em;margin:0 0 .5em;line-height:1.15}
.tag{font-size:.68em;font-weight:700;color:#${D.accent};margin:0 0 .3em}.titel .tag{font-size:.8em;font-weight:400;color:#${D.tintLine}}
.unter{font-size:1.15em;margin:0}.kopf{position:absolute;left:5.5%;bottom:5%;font-size:.68em;color:#${D.tintLine};margin:0}
.logo{position:absolute;right:4.5%;bottom:4.5%;width:7.5%}
ul{margin:.2em 0 0;padding-left:1.1em}li{margin:.45em 0;line-height:1.3}li::marker{color:#${D.accent}}
.zahl{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:5%;align-items:center}.zahl strong{font-size:3.6em;line-height:1;color:#${D.accent};text-align:center;overflow-wrap:anywhere}.zahl p{margin:.4em 0;line-height:1.3}
.ablauf{flex:1;display:flex;gap:4.5%;align-items:center;list-style:none;margin:0 0 6%;padding:0}.ablauf li{position:relative;flex:1;min-width:0;min-height:42%;display:flex;align-items:center;justify-content:center;text-align:center;background:#${D.tint};border:1px solid #${D.tintLine};border-radius:4px;padding:.6em;font-size:.86em;hyphens:auto}
.ablauf li+li::before{content:"→";position:absolute;right:100%;width:1.5em;text-align:center;color:#${D.accent};font-weight:700}
nav{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:rgba(0,0,0,.6);padding:6px 10px;border-radius:999px;color:#fff;font-size:15px;opacity:.85}
nav button{font:inherit;background:#fff;color:#${D.dark};border:0;border-radius:999px;min-width:44px;min-height:44px;padding:0 14px;cursor:pointer}
nav button:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#fff}main{position:static;display:block}nav{display:none}section{display:flex;width:100%;height:auto;min-height:95vh;page-break-after:always;font-size:20pt}}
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
</script>
</body></html>`;
  return new Blob([html], { type: "text/html" });
}
// Dokumente als HTML: passt sich dem Bildschirm an, druckt auf A4
function dokHtml(m) {
  const e = maskiert, i = m.inhalt || {}, D = design(m), F = D.F, a0 = angaben(m), schema = punkteschema(m), quer = m.art === "praeparation";
  const zahl = (v) => esc(String(v));
  const tab = (z, kopf, kl = "") => `<div class="breit"><table class="${kl}">${kopf ? `<thead><tr>${z[0].map(c => `<th scope="col">${e(c)}</th>`).join("")}</tr></thead>` : ""}<tbody>${z.slice(kopf ? 1 : 0).map(r => `<tr>${r.map(c => `<td>${e(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  let n = 0;
  const teile = (i.abschnitte || []).map(a => {
    const h = a.ueberschrift && a.typ !== "aufgabe" ? `<h2>${e(a.ueberschrift)}</h2>` : "";
    if (a.typ === "merke") return `${h}<aside class="merke"><strong>★ Merksatz</strong><p>${e(a.text)}</p></aside>`;
    if (a.typ === "liste") return `${h}<ul>${(a.punkte || []).map(p => `<li>${e(p)}</li>`).join("")}</ul>`;
    if (a.typ === "tabelle") { const z = [a.kopf || [], ...(a.zeilen || [])].filter(z => z.length); return h + (z.length ? tab(z, !!(a.kopf || []).length) : ""); }
    if (a.typ === "formel") return `${h}<p class="formel">${e(a.text)}</p>`;
    if (a.typ === "aufgabe") { n++; return `<section class="aufgabe"><h3>Aufgabe ${n}${a.punkte ? ` <span>${zahl(punkteText(a.punkte))}</span>` : ""}</h3><p>${e(a.text)}</p>${(a.optionen || []).length ? `<ul class="wahl">${a.optionen.map(o => `<li>${e(o)}</li>`).join("")}</ul>` : ""}${a.loesung ? `<p class="loesung"><strong>Lösung:</strong> ${e(a.loesung)}</p>` : ""}${'<div class="linie"></div>'.repeat(Math.min(+a.linien || 0, 12))}</section>`; }
    return h + (a.text ? `<p>${e(a.text)}</p>` : "");
  }).join("\n");
  const html = `<!DOCTYPE html>
<html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(i.titel || m.titel)}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#${GRAU.page};color:#${GRAU.ink};font:${schema ? 18 : 17}px/1.5 ${F.text},Carlito,"Helvetica Neue",Arial,sans-serif}
main{background:#fff;max-width:${quer ? 1120 : 820}px;margin:24px auto;padding:clamp(18px,5vw,56px);overflow-wrap:break-word}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:2.25pt solid #${D.accent};padding-bottom:8px;margin-bottom:22px;font-weight:700;color:#${D.accent}}header img{width:100px;flex:none}
h1,h2{font-family:"${F.titel}",Georgia,serif;line-height:1.2}h1{font-size:1.75em;margin:0 0 .15em}h2{font-size:1.25em;color:#${D.dark};margin:1.4em 0 .35em}
.unter{color:#${GRAU.gray};margin:0 0 1em}p,ul{white-space:pre-line;margin:.3em 0 .7em}ul{white-space:normal;padding-left:1.3em}li{margin:.2em 0;white-space:pre-line}li::marker{color:#${D.accent}}
.felder{display:flex;flex-wrap:wrap;gap:10px 22px;margin:18px 0 26px;color:#${GRAU.gray}}.felder span{flex:1 1 120px;display:flex;gap:6px}.felder span:first-child{flex:2 1 240px}.felder span::after{content:"";flex:1;border-bottom:1px solid #${GRAU.faint}}
.merke{background:#${D.tint};border:1px solid #${D.tintLine};border-radius:6px;padding:12px 18px;margin:18px 0}.merke strong{color:#${D.dark}}.merke p{margin:.2em 0 0}
.formel{font-family:"${F.mono}",Menlo,monospace;background:#${GRAU.page};padding:10px 14px;border-radius:4px;overflow-x:auto}
.breit{overflow-x:auto;margin:14px 0 20px}table{border-collapse:collapse;width:100%}table.schema{width:auto;min-width:300px}th,td{border:1px solid #${GRAU.line};padding:6px 10px;text-align:left;vertical-align:top;overflow-wrap:normal}th{background:#${D.dark};color:#fff}td{white-space:pre-line}
.aufgabe{margin:24px 0}h3{font-size:1.08em;color:#${D.dark};margin:0 0 .2em;break-after:avoid}h3 span{font-weight:400;color:#${GRAU.gray};margin-left:.3em}
.wahl{list-style:none;padding-left:.6em}.wahl li{position:relative;padding-left:1.7em}.wahl li::before{content:"";position:absolute;left:0;top:.28em;width:.9em;height:.9em;border:1.5px solid #${GRAU.gray};border-radius:2px}
.loesung{color:#${D.accent}}.linie{height:2em;border-bottom:1px solid #${GRAU.line}}
footer{margin-top:36px;color:#${GRAU.gray}}
@page{size:A4 ${quer ? "landscape" : "portrait"};margin:16mm}
@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#fff;font-size:${schema ? 12 : 11}pt}main{max-width:none;margin:0;padding:0}.merke,tr,.wahl{break-inside:avoid}h2{break-after:avoid}.breit{overflow:visible}}
</style></head><body><main>
<header><span>${e(label(m) || kopfText(m))}</span>${logo() ? `<img src="${logoUrl("grau")}" alt="Logo Sekundarschule Halingen">` : ""}</header>
<h1>${e(i.titel || m.titel)}</h1>${i.untertitel ? `<p class="unter">${e(i.untertitel)}</p>` : ""}
${NUR_LP.has(m.art) ? "" : `<div class="felder"><span>Name:</span><span>Klasse:</span><span>Datum:</span></div>`}
${schema ? tab([["Aufgabe", "Punkte", "Erreicht"], ...schema.map((p, j) => ["Aufgabe " + (j + 1), String(p), ""]), ["Total", String(schema.reduce((a, b) => a + b, 0)), ""]], true, "schema") : ""}
${teile}
<footer>${e([a0.klasse, a0.datum].filter(Boolean).join(" · "))}</footer>
</main></body></html>`;
  return new Blob([html], { type: "text/html" });
}
Object.assign(K, { exporte: { docx: alsDocx, pptx: alsPptx, pdf: alsPdf, html: alsHtml } });
window.__D = { design, karte, FARBEN, SCHRIFTEN, farbeAuto };
}

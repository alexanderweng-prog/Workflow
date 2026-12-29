/* Teil 9: Eigene Dateien und Medien. Hochladen von PDF, Bildern, Videos, Word und PowerPoint; Bilder, Links und Videos
   in Unterlagen einfügen. Dateien liegen im privaten Speicher des Artifacts (assets), in der Datenbank steht nur die Kennung.
   material.datei = { typ: "pdf"|"bild"|"video", seiten: [{id,w,h}], video, text }, material.original = { id, name, typ, huelle } */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, ui, aktionen, speichern, liste, render, esc, $, toast, neueId, dialog } = P;
const url = (id) => "/_blob/" + id;
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const urlOk = (u) => /^https:\/\/[^\s"<>]+$/i.test(String(u || "").trim());
const MAX = 32 * 1024 * 1024;

// ---------- Speicher ----------
function speicherDa() { if (!P.assets) throw new Error("Dateien speichern geht nur in Claude (claude.ai oder Claude-App), nicht in dieser Ansicht."); return P.assets; }
async function ablegen(blob, typ) {
  if (blob.size > MAX) throw new Error("Die Datei ist grösser als 32 MB.");
  try { return await speicherDa().upload(blob, typ ? { type: typ } : undefined); }
  catch (e) { throw new Error(e?.code === "quota_or_state" ? "Der Speicher ist voll. Unter «Einstellungen» kannst du nicht mehr verwendete Dateien löschen." : e?.code === "too_large" ? "Die Datei ist zu gross." : e?.message || "Hochladen hat nicht geklappt."); }
}
const alsDaten = (blob) => new Promise((ok, nein) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => nein(r.error); r.readAsDataURL(blob); });
const leinwand = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const zuBlob = (c, typ, q) => new Promise((ok, nein) => c.toBlob(b => b ? ok(b) : nein(new Error("Bild konnte nicht umgewandelt werden.")), typ, q));
async function bildLaden(quelle) {
  const i = new Image(); i.src = quelle;
  try { await i.decode(); } catch { throw new Error("Das Bild lässt sich nicht lesen. Speichere es als JPG oder PNG."); }
  return i;
}
// Verkleinern auf höchstens 1920 Pixel; durchsichtige Bilder bleiben PNG
async function bildVerkleinern(blob, max = 1920) {
  const u = URL.createObjectURL(blob);
  try {
    const i = await bildLaden(u), W = i.naturalWidth || 1200, H = i.naturalHeight || 800, f = Math.min(1, max / Math.max(W, H)), w = Math.max(1, Math.round(W * f)), h = Math.max(1, Math.round(H * f));
    const c = leinwand(w, h), g = c.getContext("2d"); g.drawImage(i, 0, 0, w, h);
    let klar = false; if (!/jpe?g/.test(blob.type)) { const p = leinwand(64, 64), pg = p.getContext("2d"); pg.drawImage(c, 0, 0, 64, 64); const d = pg.getImageData(0, 0, 64, 64).data; for (let n = 3; n < d.length; n += 4) if (d[n] < 250) { klar = true; break; } }
    if (klar) return { blob: await zuBlob(c, "image/png"), w, h };
    g.globalCompositeOperation = "destination-over"; g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
    return { blob: await zuBlob(c, "image/jpeg", .85), w, h };
  } finally { URL.revokeObjectURL(u); }
}
async function bildAblegen(blob) { const b = await bildVerkleinern(blob), r = await ablegen(b.blob, b.blob.type); return { id: r.id, w: b.w, h: b.h }; }
async function holen(id) { const r = await fetch(url(id)); if (!r.ok) throw new Error("Die Datei ist nicht mehr im Speicher."); return r.blob(); }
const zwischen = new Map();
function bildDaten(id) {
  if (!zwischen.has(id)) zwischen.set(id, holen(id).then(alsDaten).catch(e => { zwischen.delete(id); throw e; }));
  return zwischen.get(id);
}
// Kleinere Fassung für die Geräte der Klasse
async function fuerGeraet(id, max = 1200, q = .72) {
  const i = await bildLaden(await bildDaten(id)), f = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = leinwand(Math.round(i.naturalWidth * f), Math.round(i.naturalHeight * f)), g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", q);
}

// ---------- Medien in Unterlagen ----------
const teileVon = (i) => [...(i?.abschnitte || []), ...(i?.folien || [])];
const bilderVon = (i) => teileVon(i).map(x => x.bild).filter(b => b && ID_RE.test(b.id || ""));
// Alle Kennungen, die ein Dokument braucht (auch die Fassung für «rückgängig»)
function kennungen(m) {
  const r = [];
  for (const i of [m.inhalt, m.vorher]) for (const x of teileVon(i)) { if (x.bild?.id) r.push(x.bild.id); if (x.video) r.push(x.video); }
  for (const s of m.datei?.seiten || []) r.push(s.id); if (m.datei?.video) r.push(m.datei.video); if (m.original?.id) r.push(m.original.id);
  return r.filter(x => ID_RE.test(x));
}
async function mitBildern(m) {
  const b = {}; for (const x of bilderVon(m.inhalt)) b[x.id] = await bildDaten(x.id);
  return { ...m, _b: b };
}
// Claude darf beim Überarbeiten keine Medien verlieren oder erfinden
function retten(alt, neu) {
  const feld = neu?.folien ? "folien" : "abschnitte", A = alt?.[feld] || [], N = neu?.[feld]; if (!Array.isArray(N)) return neu;
  const kenn = (x) => x.bild?.id || x.video || (x.typ === "video" || x.typ === "link" ? x.url : ""), da = new Set(A.map(kenn).filter(Boolean));
  if (feld === "folien") {
    N.forEach((f, n) => { const g = A.find(x => x.titel === f.titel) || (A.length === N.length ? A[n] : null); for (const k of ["bild", "breite", "video", "link", "url"]) delete f[k]; if (g) for (const k of ["bild", "video", "link", "url"]) if (g[k]) f[k] = g[k]; });
    A.forEach((g, n) => { if ((g.bild || g.video || g.url) && !N.some(f => (g.bild && f.bild?.id === g.bild.id) || (g.video && f.video === g.video) || (g.url && f.url === g.url))) N.splice(Math.min(n, N.length), 0, structuredClone(g)); });
    return neu;
  }
  neu[feld] = N.filter(x => !["bild", "video", "link"].includes(x.typ) || da.has(kenn(x))).map(x => { const g = ["bild", "video", "link"].includes(x.typ) && A.find(y => kenn(y) === kenn(x)); return g ? { ...structuredClone(g), text: x.text ?? g.text } : x; });
  A.forEach((g, n) => { if (["bild", "video", "link"].includes(g.typ) && kenn(g) && !neu[feld].some(x => kenn(x) === kenn(g))) neu[feld].splice(Math.min(n, neu[feld].length), 0, structuredClone(g)); });
  return neu;
}

// ---------- PDF ----------
async function pdfOeffnen(datei) {
  const lib = await import(new URL("lib/pdfjs.js", document.baseURI).href);
  lib.GlobalWorkerOptions.workerSrc = new URL("lib/pdfjs-worker.js", document.baseURI).href;
  return lib.getDocument({ data: new Uint8Array(await datei.arrayBuffer()) }).promise;
}
async function pdfEinlesen(datei, melde) {
  let doc; try { doc = await pdfOeffnen(datei); } catch { throw new Error("Das PDF lässt sich nicht öffnen (beschädigt oder mit Passwort)."); }
  if (doc.numPages > 60) throw new Error(`Das PDF hat ${doc.numPages} Seiten, höchstens 60 sind möglich. Teile es auf.`);
  const seiten = []; let text = "";
  for (let s = 1; s <= doc.numPages; s++) {
    melde(`Seite ${s} von ${doc.numPages} …`);
    const seite = await doc.getPage(s), v1 = seite.getViewport({ scale: 1 }), vp = seite.getViewport({ scale: 1800 / Math.max(v1.width, v1.height) });
    const c = leinwand(Math.round(vp.width), Math.round(vp.height)), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    await seite.render({ canvasContext: g, viewport: vp }).promise;
    const r = await ablegen(await zuBlob(c, "image/jpeg", .86), "image/jpeg"); seiten.push({ id: r.id, w: c.width, h: c.height });
    let y = null, zeile = ""; for (const it of (await seite.getTextContent()).items) { const yy = Math.round(it.transform?.[5] ?? 0); if (y !== null && Math.abs(yy - y) > 3) { text += zeile.trim() + "\n"; zeile = ""; } y = yy; zeile += it.str + " "; }
    text += zeile.trim() + "\n\n";
  }
  return { typ: "pdf", seiten, text: text.trim().slice(0, 60000) };
}

// ---------- Word und PowerPoint einlesen ----------
const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", A = "http://schemas.openxmlformats.org/drawingml/2006/main", R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", PN = "http://schemas.openxmlformats.org/presentationml/2006/main";
async function zipOeffnen(datei) {
  await K.lade("lib/pptxgen.js", "PptxGenJS"); // bringt JSZip mit
  try { return await window.JSZip.loadAsync(await datei.arrayBuffer()); } catch { throw new Error("Die Datei ist beschädigt oder mit einem Passwort geschützt."); }
}
const xml = async (zip, pfad) => { const f = zip.file(pfad); if (!f) return null; const d = new DOMParser().parseFromString(await f.async("string"), "application/xml"); return d.getElementsByTagName("parsererror").length ? null : d; };
const pfadVon = (basis, ziel) => { if (ziel.startsWith("/")) return ziel.slice(1); const t = basis.split("/").slice(0, -1); for (const x of ziel.split("/")) if (x === "..") t.pop(); else if (x !== ".") t.push(x); return t.join("/"); };
async function bezuege(zip, pfad) {
  const n = pfad.split("/"), d = await xml(zip, [...n.slice(0, -1), "_rels", n.at(-1) + ".rels"].join("/")), r = {};
  if (d) for (const x of d.getElementsByTagName("Relationship")) r[x.getAttribute("Id")] = { ziel: x.getAttribute("TargetMode") === "External" ? x.getAttribute("Target") : pfadVon(pfad, x.getAttribute("Target") || ""), typ: (x.getAttribute("Type") || "").split("/").pop(), extern: x.getAttribute("TargetMode") === "External" };
  return r;
}
const BILDTYP = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", bmp: "image/bmp", svg: "image/svg+xml" };
async function zipBild(zip, pfad, nicht) {
  const f = zip.file(pfad), t = BILDTYP[pfad.split(".").pop().toLowerCase()]; if (!f) return null;
  if (!t) { nicht.push("ein Bild im Format " + pfad.split(".").pop().toUpperCase()); return null; }
  try { return await bildAblegen(new Blob([await f.async("arraybuffer")], { type: t })); } catch { nicht.push("ein Bild"); return null; }
}
const AUFGABE_RE = /^\s*(aufgabe|auftrag|übung)\s*\d+\s*[a-z]?\b\s*[:.)–-]?\s*/i, PUNKTE_RE = /\(?\s*(\d+)\s*(?:P\.?|Pkt\.?|Punkte?)\s*\)?\s*$/i;
async function wordEinlesen(datei, melde) {
  const zip = await zipOeffnen(datei), PF = "word/document.xml", doc = await xml(zip, PF); if (!doc) throw new Error("Das ist keine lesbare Word-Datei (.docx).");
  const rel = await bezuege(zip, PF), stile = await xml(zip, "word/styles.xml"), stufe = {}, nicht = [];
  if (stile) for (const s of stile.getElementsByTagNameNS(W, "style")) { const id = s.getAttributeNS(W, "styleId"), n = (s.getElementsByTagNameNS(W, "name")[0]?.getAttributeNS(W, "val") || "").toLowerCase(); stufe[id] = /^title$|^titel$/.test(n) ? "titel" : /^subtitle$|^untertitel$/.test(n) ? "unter" : /^(heading|überschrift) \d/.test(n) ? "h" : /^(list (bullet|number)|aufzählungszeichen|listennummer)/.test(n) ? "liste" : ""; }
  const out = [], kopf = { titel: "", untertitel: "" }; let auf = null;
  const text = (p) => { let t = ""; const geh = (n) => { for (const c of n.childNodes) { if (c.nodeType !== 1) continue; const l = c.localName; if (l === "Fallback" || l === "del" || l === "pPr" || l === "instrText") continue; if (l === "t") t += c.textContent; else if (l === "tab") t += "\t"; else if (l === "br" || l === "cr") t += "\n"; else if (l === "sym") t += "☐"; else if (l !== "txbxContent") geh(c); } }; geh(p); return t; };
  const neu = (x) => { out.push(x); return x; };
  const absatz = async (p) => {
    const roh = text(p).replace(/\u00a0/g, " "), t = roh.replace(/[ \t]+/g, " ").trim(), pr = p.getElementsByTagNameNS(W, "pPr")[0], st = stufe[pr?.getElementsByTagNameNS(W, "pStyle")[0]?.getAttributeNS(W, "val")] || "";
    const linie = /^[_\s.…]*$/.test(t) && /[_….]{8,}/.test(t) || (!t && !!pr?.getElementsByTagNameNS(W, "tab").length && /\t/.test(roh)) || (!t && !!pr?.getElementsByTagNameNS(W, "pBdr").length);
    if (linie) { if (auf) auf.linien = Math.min(20, (auf.linien || 0) + 1); }
    else if (t && !/^Name:.*(Klasse|Datum):/.test(t)) {
      if (st === "titel" && !kopf.titel) kopf.titel = t; else if (st === "unter" && !kopf.untertitel) kopf.untertitel = t;
      else if (AUFGABE_RE.test(t)) { const pk = t.match(PUNKTE_RE); auf = neu({ typ: "aufgabe", text: t.replace(PUNKTE_RE, "").replace(AUFGABE_RE, "").trim(), linien: 0, ...(pk ? { punkte: +pk[1] } : {}) }); }
      else if (st === "h") { auf = null; neu({ typ: "text", ueberschrift: t, text: "" }); }
      else if (auf && /^[☐□▢❏]|^\[ ?\]/.test(t)) (auf.optionen ||= []).push(t.replace(/^([☐□▢❏]|\[ ?\])\s*/, ""));
      else if (st === "liste" || pr?.getElementsByTagNameNS(W, "numPr").length || /^[•▪‣·–-]\s/.test(t)) {
        const p1 = t.replace(/^[•▪‣·–-]\s+/, ""), l = out.at(-1);
        if (auf) auf.text += (auf.text ? "\n" : "") + "• " + p1;
        else if (l?.typ === "liste") l.punkte.push(p1); else if (l?.typ === "text" && l.ueberschrift && !l.text) { l.typ = "liste"; l.punkte = [p1]; delete l.text; } else neu({ typ: "liste", punkte: [p1] });
      }
      else if (/^(★\s*)?merk(e|satz)\b\s*[:!]?\s*\S/i.test(t)) { auf = null; neu({ typ: "merke", text: t.replace(/^(★\s*)?merk(e|satz)\b\s*[:!]?\s*/i, "") }); }
      else if (auf) auf.text += (auf.text ? "\n" : "") + t;
      else { const l = out.at(-1); if (l?.typ === "text" && (!l.text || !l.ueberschrift || l.text.length < 1500)) l.text += (l.text ? "\n" : "") + t; else neu({ typ: "text", text: t }); }
    }
    for (const h of p.getElementsByTagNameNS(W, "hyperlink")) { const x = rel[h.getAttributeNS(R, "id")]; if (x?.extern && urlOk(x.ziel)) neu({ typ: /youtu\.?be|vimeo|srf\.ch\/play/.test(x.ziel) ? "video" : "link", text: text(h).trim(), url: x.ziel }); }
    for (const b of p.getElementsByTagNameNS(A, "blip")) { if (b.closest("Fallback")) continue; const x = rel[b.getAttributeNS(R, "embed")]; if (!x) continue; melde("Bilder …"); const y = await zipBild(zip, x.ziel, nicht); if (y) neu({ typ: "bild", bild: y, breite: y.w > 900 ? "gross" : "mittel", text: "" }); }
  };
  const block = async (eltern) => {
    for (const n of eltern.children) {
      if (n.localName === "p") await absatz(n);
      else if (n.localName === "sdt") { const c = [...n.children].find(x => x.localName === "sdtContent"); if (c) await block(c); }
      else if (n.localName === "tbl") {
        const zeilen = [...n.children].filter(x => x.localName === "tr").map(z => [...z.children].filter(x => x.localName === "tc")), einzeln = zeilen.length === 1 && zeilen[0].length === 1;
        if (einzeln) { const t = [...zeilen[0][0].getElementsByTagNameNS(W, "p")].map(p => text(p).trim()).filter(Boolean); if (/^(★\s*)?merk/i.test(t[0] || "")) { auf = null; neu({ typ: "merke", text: (t.length > 1 ? t.slice(1) : [t[0].replace(/^(★\s*)?merk\w*\s*[:!]?\s*/i, "")]).join("\n") }); } else await block(zeilen[0][0]); continue; }
        const z = zeilen.map(r => r.map(c => [...c.getElementsByTagNameNS(W, "p")].map(p => text(p).replace(/\s+/g, " ").trim()).filter(Boolean).join("\n"))).filter(r => r.length);
        if (z.some(r => r.some(Boolean)) && !(z[0][0] === "Aufgabe" && z[0][1] === "Punkte")) { auf = null; neu({ typ: "tabelle", kopf: z[0], zeilen: z.slice(1) }); }
        for (const b of n.getElementsByTagNameNS(A, "blip")) { const x = rel[b.getAttributeNS(R, "embed")], y = x && await zipBild(zip, x.ziel, nicht); if (y) neu({ typ: "bild", bild: y, breite: "mittel", text: "" }); }
      }
    }
  };
  const body = doc.getElementsByTagNameNS(W, "body")[0]; if (body) await block(body);
  if (doc.getElementsByTagNameNS(W, "txbxContent").length) nicht.push("Text in Textfeldern");
  if (!kopf.titel && out[0]?.typ === "text" && out[0].ueberschrift && !out[0].text) kopf.titel = out.shift().ueberschrift;
  const ab = out.filter(x => x.typ !== "text" || x.text || x.ueberschrift); if (!ab.length) throw new Error("In der Word-Datei steht kein lesbarer Text.");
  return { inhalt: { ...kopf, abschnitte: ab }, nicht };
}
async function pptxEinlesen(datei, melde) {
  const zip = await zipOeffnen(datei), PF = "ppt/presentation.xml", doc = await xml(zip, PF); if (!doc) throw new Error("Das ist keine lesbare PowerPoint-Datei (.pptx).");
  const rel = await bezuege(zip, PF), nicht = [], folien = [], kopf = { titel: "", untertitel: "" }, ids = [...doc.getElementsByTagNameNS(PN, "sldId")].map(x => rel[x.getAttributeNS(R, "id")]?.ziel).filter(Boolean);
  const absaetze = (sp) => [...sp.getElementsByTagNameNS(A, "p")].map(p => [...p.getElementsByTagName("*")].filter(x => x.namespaceURI === A && (x.localName === "t" || x.localName === "br")).map(x => x.localName === "br" ? " " : x.textContent).join("").replace(/\s+/g, " ").trim()).filter(Boolean);
  for (const [n, pf] of ids.entries()) {
    melde(`Folie ${n + 1} von ${ids.length} …`);
    const d = await xml(zip, pf); if (!d) continue; if (d.documentElement.getAttribute("show") === "0") continue; const r = await bezuege(zip, pf);
    const f = { titel: "", punkte: [], notiz: "" }; let art = "", unter = [];
    for (const sp of d.getElementsByTagNameNS(PN, "sp")) {
      const ph = sp.getElementsByTagNameNS(PN, "ph")[0], t = ph?.getAttribute("type") || ""; if (["sldNum", "ftr", "dt"].includes(t)) continue;
      const z = absaetze(sp); if (!z.length) continue;
      if ((t === "title" || t === "ctrTitle") && !f.titel) { f.titel = z.join(" "); if (t === "ctrTitle") art = "titel"; } else if (t === "subTitle") unter.push(...z); else f.punkte.push(...z);
    }
    for (const tb of d.getElementsByTagNameNS(A, "tbl")) for (const z of tb.getElementsByTagNameNS(A, "tr")) f.punkte.push([...z.getElementsByTagNameNS(A, "tc")].map(c => absaetze(c).join(" ")).join(" | "));
    if (d.getElementsByTagNameNS("http://schemas.openxmlformats.org/drawingml/2006/chart", "chart").length) nicht.push(`Diagramm auf Folie ${n + 1}`);
    const bl = []; for (const p of d.getElementsByTagNameNS(PN, "pic")) { const x = r[p.getElementsByTagNameNS(A, "blip")[0]?.getAttributeNS(R, "embed")], e = p.getElementsByTagNameNS(A, "ext")[0]; if (x) bl.push({ ziel: x.ziel, g: (+e?.getAttribute("cx") || 0) * (+e?.getAttribute("cy") || 0) }); }
    bl.sort((a, b) => b.g - a.g); if (bl[0]) { const b = await zipBild(zip, bl[0].ziel, nicht); if (b) f.bild = b; }
    for (const x of Object.values(r)) if (x.extern && urlOk(x.ziel) && (x.typ === "hyperlink" || x.typ === "video") && !f.url) f.url = x.ziel; else if (["video", "media"].includes(x.typ) && !x.extern && !nicht.includes(`Video auf Folie ${n + 1}`)) nicht.push(`Video auf Folie ${n + 1}`);
    const nz = Object.values(r).find(x => x.typ === "notesSlide"), nd = nz && await xml(zip, nz.ziel);
    if (nd) for (const sp of nd.getElementsByTagNameNS(PN, "sp")) if (sp.getElementsByTagNameNS(PN, "ph")[0]?.getAttribute("type") === "body") f.notiz = absaetze(sp).join("\n");
    if (!f.titel && f.punkte.length) f.titel = f.punkte.shift();
    const weitere = bl.slice(1, 4);
    if (n === 0 && !kopf.titel && (art === "titel" || unter.length) && f.titel && !f.punkte.length && !f.bild) { kopf.titel = f.titel; kopf.untertitel = unter.join(" · "); continue; }
    f.punkte.unshift(...unter); if (f.titel || f.punkte.length || f.bild) folien.push(f);
    for (const w of weitere) { if (w.g < (bl[0].g || 1) / 6) continue; const b = await zipBild(zip, w.ziel, nicht); if (b) folien.push({ titel: f.titel, punkte: [], bild: b }); }
  }
  if (!folien.length && !kopf.titel) throw new Error("In der PowerPoint-Datei steht kein lesbarer Text.");
  return { inhalt: { ...kopf, folien }, nicht };
}

// ---------- Hochladen ----------
const endung = (n) => String(n).split(".").pop().toLowerCase();
const ohneEndung = (n) => String(n).replace(/\.[^.]+$/, "").slice(0, 120);
// Word und PowerPoint nimmt der Speicher nicht direkt: als JSON verpackt, damit das Original erhalten bleibt
async function originalAblegen(datei) {
  if (["pdf", "mp4", "webm", "png", "jpg", "jpeg", "gif", "webp"].includes(endung(datei.name)) && datei.type) { const r = await ablegen(datei, datei.type); return { id: r.id, name: datei.name, typ: datei.type }; }
  if (datei.size > 20 * 1024 * 1024) return null;
  const d = await alsDaten(datei), r = await ablegen(new Blob([JSON.stringify({ name: datei.name, daten: String(d).split(",")[1] })], { type: "application/json" }), "application/json");
  return { id: r.id, name: datei.name, typ: datei.type || "application/octet-stream", huelle: true };
}
async function originalHolen(m) {
  const o = m.original; if (!o) throw new Error("Das Original ist nicht gespeichert."); const b = await holen(o.id); if (!o.huelle) return b;
  const j = JSON.parse(await b.text()); return new Blob([Uint8Array.from(atob(j.daten), c => c.charCodeAt(0))], { type: o.typ });
}
async function eineDatei(lid, datei, art, melde) {
  const e = endung(datei.name), l = S.lektionen[lid], basis = { lektionId: lid, klasseId: l.klasseId, titel: ohneEndung(datei.name), erstellt: Date.now() };
  if (datei.size > MAX) throw new Error("grösser als 32 MB");
  let m, nicht = [];
  if (e === "pdf") m = { ...basis, art: "datei", datei: await pdfEinlesen(datei, melde) };
  else if (e === "docx") { const r = await wordEinlesen(datei, melde); nicht = r.nicht; r.inhalt.titel ||= basis.titel; m = { ...basis, titel: r.inhalt.titel, art, inhalt: r.inhalt, eigenes: true }; }
  else if (e === "pptx") { const r = await pptxEinlesen(datei, melde); nicht = r.nicht; r.inhalt.titel ||= basis.titel; m = { ...basis, titel: r.inhalt.titel, art: "praesentation", inhalt: r.inhalt, eigenes: true }; }
  else if (["mp4", "webm"].includes(e)) { const r = await ablegen(datei, "video/" + e); m = { ...basis, art: "datei", datei: { typ: "video", video: r.id }, original: { id: r.id, name: datei.name, typ: "video/" + e } }; }
  else if (e === "mov") throw new Error("MOV geht nicht. Speichere das Video als MP4.");
  else if (/^image\//.test(datei.type) || BILDTYP[e]) m = { ...basis, art: "datei", datei: { typ: "bild", seiten: [await bildAblegen(datei)] } };
  else throw new Error("Dieses Format geht nicht. Möglich sind PDF, Word (.docx), PowerPoint (.pptx), Bilder und Videos (.mp4). Andere Dateien zuerst als PDF speichern.");
  if (!m.original && m.datei?.typ !== "bild") { melde("Original sichern …"); const o = await originalAblegen(datei); if (o) m.original = o; else nicht.push("das Original (grösser als 20 MB)"); }
  if (JSON.stringify(m).length > 700000) throw new Error("zu viel Text für ein Dokument. Teile die Datei auf.");
  const id = neueId(); await speichern("material", id, m); return { id, nicht };
}
async function hochladen(lid, dateien) {
  if (!dateien.length) return; speicherDa();
  const los = (art) => K.beschaeftigt("datei", async () => {
    const fehler = [], fehlt = []; let letzte = null, ok = 0;
    for (const d of dateien) {
      const melde = (t) => { ui.dateiStatus = `${d.name}: ${t}`; const x = $("#datei-status"); if (x) x.textContent = ui.dateiStatus; }; melde("wird gelesen …");
      try { const r = await eineDatei(lid, d, art, melde); letzte = r.id; ok++; if (r.nicht.length) fehlt.push(`${d.name}: ${[...new Set(r.nicht)].join(", ")}`); } catch (e) { console.warn(e); fehler.push(`${d.name}: ${e?.message || e}`); }
    }
    ui.dateiStatus = ""; if (ok === 1) ui.offen = letzte;
    if (fehler.length || fehlt.length) setTimeout(() => dialog(`<h2>${ok ? `${ok} hochgeladen` : "Nicht hochgeladen"}</h2>${fehler.length ? `<p><strong>Nicht geklappt:</strong></p><ul>${fehler.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${fehlt.length ? `<p><strong>Nicht übernommen, bitte prüfen:</strong></p><ul>${fehlt.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}`, null), 60);
    else toast(ok === 1 ? "Hochgeladen." : `${ok} Dateien hochgeladen.`);
  });
  if (!dateien.some(d => endung(d.name) === "docx")) return los("arbeitsblatt");
  dialog(`<h2>Word-Datei übernehmen</h2><div class="feld"><label for="ha-art">Was ist es?</label><select id="ha-art">${["arbeitsblatt", "merkblatt", "dossier", "postenblatt", "loesung"].map(a => `<option value="${a}">${esc(P.MATERIALARTEN[a])}</option>`).join("")}</select></div>
    <p class="klein-t">Text, Listen, Tabellen und Bilder werden bearbeitbar übernommen, im Design deiner Unterlagen. Das genaue Aussehen der Word-Datei geht dabei verloren. Soll es gleich bleiben, speichere sie als PDF und lade das PDF hoch.</p>`, (d) => { const a = $("#ha-art", d).value; setTimeout(() => los(a), 0); }, "Übernehmen");
}
document.addEventListener("change", (ev) => {
  const el = ev.target; if (el.type !== "file") return; const fs = [...el.files];
  const lauf = (f) => Promise.resolve().then(f).catch(e => { console.warn(e); toast(e?.message || "Das hat nicht geklappt.", 6000); ui.busy.edbild = false; render(); });
  if (el.dataset.a === "datei-hoch") { const lid = P.route().id; el.value = ""; lauf(() => hochladen(lid, fs)); }
  if (el.dataset.a === "ed-datei" && fs[0] && ui.entwurf) lauf(() => insEntwurf(el.dataset.ed0, fs[0]));
});
document.addEventListener("dragover", (ev) => { if (ev.target.closest?.(".datei-zone")) ev.preventDefault(); });
document.addEventListener("drop", (ev) => { if (!ev.target.closest?.(".datei-zone")) return; ev.preventDefault(); const fs = [...ev.dataTransfer.files]; hochladen(P.route().id, fs).catch?.(e => toast(e.message, 6000)); });

// ---------- Editor: Bild, Link, Video ----------
async function insEntwurf(pfad, datei) {
  const [feld, n] = pfad.split("."), ziel = ui.entwurf[feld]?.[+n]; if (!ziel) return;
  ui.busy.edbild = true; toast("Wird hochgeladen …", 60000); render();
  try {
    if (/^video\/(mp4|webm)$/.test(datei.type)) { const r = await ablegen(datei, datei.type); ziel.video = r.id; delete ziel.url; if (feld === "folien") delete ziel.bild; }
    else if (/^video/.test(datei.type)) throw new Error("Dieses Videoformat geht nicht. Speichere das Video als MP4.");
    else { ziel.bild = await bildAblegen(datei); if (feld === "folien") delete ziel.video; }
    toast("Eingefügt. Mit «Speichern» übernehmen.");
  } finally { ui.busy.edbild = false; render(); }
}
// Bild aus der Zwischenablage in den Editor
document.addEventListener("paste", (ev) => {
  const d = ui.entwurf, f = [...(ev.clipboardData?.files || [])].find(x => /^image\//.test(x.type)); if (!d || !ui.bearbeiten || !f) return; ev.preventDefault();
  const n = +(document.activeElement?.closest?.("[data-teil]")?.dataset.teil ?? -1), feld = d.folien ? "folien" : "abschnitte";
  let i = n; if (feld === "abschnitte") { i = n < 0 ? d.abschnitte.length : n + 1; d.abschnitte.splice(i, 0, { typ: "bild", breite: "mittel", text: "" }); } else if (n < 0) i = d.folien.push({ titel: "Neue Folie", punkte: [] }) - 1;
  insEntwurf(`${feld}.${i}`, f).catch(e => toast(e.message, 6000));
});
const vorschauBild = (b) => b?.id && ID_RE.test(b.id) ? `<img class="med-klein" src="${url(b.id)}" alt="">` : "";
const vorschauVideo = (v) => v && ID_RE.test(v) ? `<video class="med-klein" src="${url(v)}" controls preload="metadata"></video>` : "";
const dateiKnopf = (pfad, text, akz) => `<label class="btn klein" style="margin:0;color:inherit">${text}<input type="file" accept="${akz}" data-a="ed-datei" data-ed0="${pfad}" hidden></label>`;
function editorFelder(x, i, f, feld) {
  const pf = `${feld}.${i}`, V = "video/mp4,video/webm", B = "image/*";
  if (feld === "folien") return `<details ${x.bild || x.video || x.url ? "open" : ""}><summary>Bild, Video, Link</summary><div class="reihe" style="margin:8px 0">${vorschauBild(x.bild)}${vorschauVideo(x.video)}
    ${dateiKnopf(pf, x.bild || x.video ? "Ersetzen" : "Bild oder Video wählen", B + "," + V)}${x.bild || x.video ? `<button class="klein ghost" data-a="ed-med-weg" data-v="${pf}">Entfernen</button>` : ""}</div>${f(`${pf}.url`, x.url, "einzeilig", "Link oder YouTube-Adresse (mit https://)")}</details>`;
  if (x.typ === "bild") return `<div class="reihe" style="margin:8px 0">${vorschauBild(x.bild)}${dateiKnopf(pf, x.bild ? "Ersetzen" : "Bild wählen", B)}<select data-ed="${pf}.breite" style="width:auto" aria-label="Grösse">${[["klein", "klein"], ["mittel", "mittel"], ["gross", "volle Breite"]].map(([v, n]) => `<option value="${v}" ${(x.breite || "mittel") === v ? "selected" : ""}>${n}</option>`).join("")}</select></div>${f(`${pf}.text`, x.text, "einzeilig", "Bildlegende (optional)")}`;
  if (x.typ === "link") return f(`${pf}.text`, x.text, "einzeilig", "Text") + f(`${pf}.url`, x.url, "einzeilig", "Adresse (mit https://)");
  if (x.typ === "video") return f(`${pf}.text`, x.text, "einzeilig", "Titel") + f(`${pf}.url`, x.url, "einzeilig", "Adresse, z. B. YouTube oder SRF (mit https://)") + `<div class="reihe" style="margin:8px 0"><span class="mut klein-t">oder</span> ${vorschauVideo(x.video)}${dateiKnopf(pf, x.video ? "Ersetzen" : "Eigenes Video (MP4)", V)}${x.video ? `<button class="klein ghost" data-a="ed-med-weg" data-v="${pf}">Entfernen</button>` : ""}</div>`;
  return "";
}
aktionen["ed-med-weg"] = (el) => { const [a, n] = el.dataset.v.split("."); const x = ui.entwurf[a][+n]; delete x.bild; delete x.video; render(); };
// Vor dem Speichern: Adressen prüfen
function pruefen(d) {
  for (const [n, x] of teileVon(d).entries()) {
    const wo = d.folien ? `Folie ${n + 1}` : `«${x.text || x.typ}»`;
    if (x.url) { x.url = String(x.url).trim(); if (/^www\./i.test(x.url)) x.url = "https://" + x.url; if (!urlOk(x.url)) return `${wo}: Der Link muss mit https:// beginnen.`; }
    if (x.typ === "bild" && !x.bild) return "Bei einem Abschnitt «Bild» fehlt das Bild."; if (x.typ === "link" && !x.url) return "Bei einem Abschnitt «Link» fehlt die Adresse."; if (x.typ === "video" && !x.url && !x.video) return "Bei einem Abschnitt «Video» fehlt die Adresse oder die Datei.";
  }
  return "";
}
// Ansicht in der App
function ansehen(x) {
  if (x.bild) return `<figure class="med"><img src="${ID_RE.test(x.bild.id) ? url(x.bild.id) : ""}" alt="${esc(x.text || "")}" style="width:${{ klein: 35, gross: 100 }[x.breite] || 65}%">${x.typ === "bild" && x.text ? `<figcaption class="klein-t">${esc(x.text)}</figcaption>` : ""}</figure>`;
  if (x.video) return `<figure class="med"><video src="${ID_RE.test(x.video) ? url(x.video) : ""}" controls preload="metadata" style="width:100%"></video></figure>`;
  if (x.url && urlOk(x.url)) return `<p>${x.typ === "video" ? "▶ " : ""}<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc((x.typ && x.text) || x.url)}</a></p>`;
  return "";
}

// ---------- Karten im Tab «2 Material» ----------
function karteHoch(lid) {
  const b = ui.busy.datei;
  return `<section class="karte datei-zone" style="margin-bottom:18px"><h2>Eigene Dateien hochladen</h2>
    <div class="reihe"><label class="btn pri" style="margin:0;color:var(--bg);background:var(--ink)${b ? ";opacity:.45;pointer-events:none" : ""}">${b ? '<span class="lade"></span> ' : ""}Dateien wählen<input type="file" data-a="datei-hoch" multiple hidden accept=".pdf,.docx,.pptx,.mp4,.webm,image/*"></label><span class="mut klein-t" id="datei-status" role="status">${esc(ui.dateiStatus || "oder hierher ziehen")}</span></div>
    <ul class="klein-t" style="margin:10px 0 0;padding-left:1.2em"><li><strong>Word und PowerPoint:</strong> werden bearbeitbar übernommen, im Design deiner Unterlagen.</li><li><strong>PDF:</strong> bleibt genau, wie es ist. Mit Claude kannst du daraus ein bearbeitbares Dokument machen.</li><li><strong>Bilder und Videos (MP4):</strong> für Beamer und Unterlagen.</li></ul>
    <p class="mut klein-t" style="margin:8px 0 0">Höchstens 32 MB pro Datei. Die Dateien liegen privat in dieser App. Keine Fotos von Schülerinnen und Schülern und keine Namen hochladen.</p></section>`;
}
function karteDatei(m) {
  const d = m.datei, n = d.seiten?.length || 0, offen = ui.offen === m.id, bs = ui.busy["pdfki" + m.id];
  return `<article class="karte" style="margin-bottom:14px"><div class="reihe zwischen"><div><span class="chip">${d.typ === "pdf" ? `PDF, ${n} ${n === 1 ? "Seite" : "Seiten"}` : d.typ === "video" ? "Video" : "Bild"}</span> <strong>${esc(m.titel)}</strong>${/^https:\/\//.test(m.onedriveUrl || "") ? ` · <a href="${esc(m.onedriveUrl)}" class="klein-t">in OneDrive</a>` : ""}</div>
    <div class="reihe">${d.typ === "pdf" ? `<button class="klein" data-a="pdf-ki" data-id="${esc(m.id)}" ${bs ? "disabled" : ""}>${bs ? '<span class="lade"></span> Claude liest …' : "Bearbeitbar machen (Claude)"}</button>` : ""}
      <button class="klein" data-a="mat-original" data-id="${esc(m.id)}">Herunterladen</button><button class="klein" data-a="mat-name" data-id="${esc(m.id)}">Umbenennen</button><button class="klein" data-a="mat-zeigen" data-id="${esc(m.id)}">${offen ? "Zuklappen" : "Ansehen"}</button>
      <button class="klein ghost" data-a="mat-weg" data-id="${esc(m.id)}" aria-label="Datei löschen">✕</button></div></div>
    ${offen ? `<div class="med-seiten">${d.typ === "video" ? vorschauVideo(d.video).replace("med-klein", "med-gross") : (d.seiten || []).map((s, i) => ID_RE.test(s.id) ? `<img src="${url(s.id)}" loading="lazy" width="${+s.w || 100}" height="${+s.h || 100}" alt="Seite ${i + 1}">` : "").join("")}</div>` : ""}</article>`;
}
async function original(m) { return m.original ? originalHolen(m) : m.datei?.seiten?.[0] ? holen(m.datei.seiten[0].id) : Promise.reject(new Error("Keine Datei gespeichert.")); }
const originalName = (m) => m.original?.name || `${String(m.titel).replace(/[\\/:*?"<>|]+/g, "-")}.jpg`;
aktionen["mat-original"] = async (el) => {
  const m = S.material[el.dataset.id]; if (!P.downloads) return toast("Herunterladen ist in dieser Ansicht nicht möglich.");
  try { const b = await original(m); await P.downloads.save({ filename: m.original ? m.original.name : originalName(m).replace(/jpg$/, b.type === "image/png" ? "png" : "jpg"), data: b }); } catch (e) { if (e?.code !== "declined") toast(P.fehlerText(e), 6000); }
};
aktionen["mat-name"] = (el) => { const id = el.dataset.id; dialog(`<h2>Umbenennen</h2><div class="feld"><label for="mn-t">Titel</label><input id="mn-t" maxlength="120" value="${esc(S.material[id].titel)}"></div>`, async (d) => { const t = $("#mn-t", d).value.trim(); if (!t) return false; await speichern("material", id, { ...S.material[id], titel: t }); }); };
aktionen["pdf-ki"] = (el) => { const id = el.dataset.id; return K.beschaeftigt("pdfki" + id, async () => {
  const m = S.material[id], text = m.datei.text || "", duenn = text.replace(/\s/g, "").length < 40 * m.datei.seiten.length; let bilder = [];
  if (duenn) { let da = false; try { da = !!(await P.sample?.limits?.())?.images; } catch { /* unbekannt */ } if (!da) throw new Error("Das PDF enthält keinen Text (gescannt), und Claude kann hier keine Bilder lesen."); for (const s of m.datei.seiten.slice(0, 6)) bilder.push(await holen(s.id)); }
  const { r, pruefen } = await window.__PR.frage(`Übertrage dieses Dokument einer Lehrperson in ein bearbeitbares Format. ${window.__PR.REGELN_KLASSE}
Übernimm Inhalt, Reihenfolge und Aufgaben wörtlich, erfinde nichts dazu und lass nichts weg. Kopf- und Fusszeilen, Seitenzahlen und Namensfelder weglassen. Wo eine Abbildung nötig ist, die du nicht übertragen kannst, füge einen Abschnitt typ "text" mit «[Bild einfügen: kurze Beschreibung]» ein.
${duenn ? `Das Dokument liegt als Bilder der Seiten bei${m.datei.seiten.length > 6 ? " (nur die ersten 6 Seiten)" : ""}.` : "Text des Dokuments:\n" + text}
Antworte nur mit JSON nach diesem Muster (Abschnitt-Typen nach Bedarf):
${K.SCHEMA_DOK}`, { tier: "complex", bilder, treu: true });
  if (!Array.isArray(r.abschnitte) || !r.abschnitte.length) throw new Error("Claude hat keinen Inhalt geliefert.");
  r.titel ||= m.titel; const neu = neueId();
  await speichern("material", neu, { lektionId: m.lektionId, klasseId: m.klasseId, art: "arbeitsblatt", titel: r.titel, inhalt: r, ...(pruefen.length ? { pruefen } : {}), eigenes: true, aus: id, erstellt: Date.now() });
  ui.offen = neu; toast(`Erstellt. Bitte mit dem Original vergleichen, Bilder fehlen${duenn && m.datei.seiten.length > 6 ? ", nur die ersten 6 Seiten" : ""}.`, 8000);
}); };

// ---------- Fassung für die Geräte der Klasse ----------
async function dateiNetz(m) {
  const seiten = m.datei.seiten || []; if (!seiten.length) throw new Error("Ein Video lässt sich nicht an die Geräte geben. Zeige es am Beamer oder gib einen Link frei.");
  const e = esc, bilder = {}; let summe = 0;
  for (const [n, s] of seiten.entries()) { const d = await fuerGeraet(s.id, seiten.length > 12 ? 1000 : 1300, seiten.length > 12 ? .6 : .72); summe += d.length; if (summe > 5e6) throw new Error(`Zu gross für die Geräte der Klasse (${seiten.length} Seiten). Teile das PDF auf.`); bilder["bild-" + n] = d; }
  return { html: `<!DOCTYPE html><html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(m.titel)}</title><style>body{margin:0;background:#e4e6e9}img{display:block;width:100%;max-width:1100px;height:auto;margin:0 auto 10px;background:#fff}</style></head><body>${seiten.map((s, n) => `<img src="@@bild-${n}@@" width="${+s.w || 100}" height="${+s.h || 100}" alt="${e(m.titel)}, Seite ${n + 1}">`).join("")}</body></html>`, bilder };
}

// ---------- Aufräumen ----------
const benutzt = (ohne) => { const r = new Set(); for (const [id, m] of Object.entries(S.material)) if (id !== ohne) for (const k of kennungen(m)) r.add(k); for (const k of ui.entwurf ? kennungen({ inhalt: ui.entwurf }) : []) r.add(k); return r; };
async function nachLoeschen(m) { if (!P.assets) return; const b = benutzt(); for (const k of new Set(kennungen(m))) if (!b.has(k)) try { await P.assets.delete(k); } catch (e) { console.warn(e); } }
const MB = (n) => `${(n / 1048576).toLocaleString("de-CH", { maximumFractionDigits: 1 })} MB`;
const speicherKarte = () => `<h3 style="margin-top:14px">Dateien</h3><p class="klein-t" id="sp-stand">Wie viel Platz deine hochgeladenen Dateien, Bilder und Videos brauchen.</p><button class="klein" data-a="sp-pruefen">Speicher anzeigen</button>`;
aktionen["sp-pruefen"] = async () => {
  if (!P.bereit) return toast("Die Daten sind noch nicht vollständig geladen. Bitte kurz warten.");
  const { assets, usage } = await speicherDa().list(), b = benutzt(), alt = assets.filter(a => !b.has(a.id) && Date.now() - Date.parse(a.createdAt) > 36e5), g = alt.reduce((s, a) => s + a.sizeBytes, 0);
  dialog(`<h2>Speicher</h2><p>${MB(usage.bytes)} von ${MB(usage.maxBytes)} belegt, ${usage.files} Dateien.</p>${alt.length ? `<p>${alt.length} Dateien (${MB(g)}) werden in keiner Unterlage mehr verwendet. Beim Löschen sind sie endgültig weg.</p>` : "<p>Es gibt keine ungenutzten Dateien.</p>"}`, alt.length ? async () => { let n = 0; for (const a of alt) { await P.assets.delete(a.id); n++; } toast(`${n} Dateien gelöscht.`); } : null, "Ungenutzte löschen");
};

window.__MED = { bildVerkleinern, kennungen, holen, originalHolen, ablegen, alsDaten, url, ID_RE, urlOk, bilderVon, mitBildern, bildDaten, fuerGeraet, retten, editorFelder, pruefen, ansehen, karteHoch, karteDatei, dateiNetz, original, originalName, nachLoeschen, speicherKarte, hochladen, wordEinlesen, pptxEinlesen };
}

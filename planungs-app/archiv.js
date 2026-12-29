/* Teil 15: Archiv. Klassen archivieren und zurückholen, Lektionen wiederfinden und als Kopie in eine neue Lektion übernehmen.
   Es gibt keine zweite Ablage: Das Archiv zeigt die gespeicherten Lektionen aller Klassen, auch der archivierten.
   klassen.archiviert = Zeitpunkt. klassen.nurArchiv = Klasse gelöscht, ihre gehaltenen Lektionen bleiben im Archiv.
   lektionen.archiv = true (von Hand aufgenommen) | false (von Hand herausgenommen). lektionen.aus = Herkunft einer Kopie. */
{
"use strict";
const P = window.__P, K = window.__K, TH = window.__TH;
const { S, ui, aktionen, speichern, loeschen, liste, render, esc, $, toast, dialog, klassenName, themaVon, heute, fmt, fmtLang, neueId, route } = P;
const wort = (n, e, m) => `${n} ${n === 1 ? e : m}`, norm = (s) => String(s || "").toLowerCase().trim();
const materialVon = (lid) => liste("material", m => m.lektionId === lid).sort((a, b) => (a.erstellt || 0) - (b.erstellt || 0));
const blattVon = (lid) => liste("blaetter", b => b.lektionId === lid && !b.materialId && !b.stufe);
const lernVon = (lid) => liste("lerninhalte", x => x.lektionId === lid)[0];
const hatInhalt = (l) => !!((l.phasen || []).length || materialVon(l.id).length || blattVon(l.id).length || lernVon(l.id));
// Automatisch: alles, was vorbei ist und Inhalt hat. Von Hand: auch Geplantes
function imArchiv(l) {
  if (l.archiv === false) return false;
  return (l.archiv === true || l.status === "gehalten" || l.status === "besprochen" || (l.status !== "ausfall" && !!l.datum && l.datum < heute())) && hatInhalt(l);
}
const stufeVon = (k) => (String(k?.klasse || "").match(/\d{1,2}/) || [""])[0];

// ---------- Was beim nächsten Mal anders sein soll ----------
function hinweise(l) {
  const fb = l.feedback || {}, r = [];
  (l.phasen || []).forEach((p, i) => {
    const f = (fb.phasen || [])[i] || {}, t = []; if (f.naechstes) t.push(f.naechstes); else if (f.bewertung === "−" && f.beobachtung) t.push(f.beobachtung);
    if (+f.zeitReal && Math.abs(+f.zeitReal - +p.minuten) >= 3) t.push(`dauerte ${f.zeitReal}′ statt ${p.minuten}′`);
    if (t.length) r.push(`${p.phase || "Phase " + (i + 1)}: ${t.join("; ")}`);
  });
  if (fb.offen) r.push(`Offen geblieben: ${fb.offen}`);
  return r;
}

// ---------- Ansicht ----------
const FILTER = () => (ui.archiv ||= { text: "", fach: "", stufe: "", jahr: "", mehr: 0, ziel: "" });
function treffer() {
  const f = FILTER(), ws = norm(f.text).split(/\s+/).filter(Boolean);
  const mat = new Map(); for (const m of Object.values(S.material)) mat.set(m.lektionId, (mat.get(m.lektionId) || "") + " " + (m.titel || ""));
  return liste("lektionen", l => {
    if (l.id === f.ziel || !imArchiv(l)) return false; const k = S.klassen[l.klasseId] || {};
    if (f.fach && k.fach !== f.fach || f.stufe && stufeVon(k) !== f.stufe || f.jahr && (k.schuljahr || "") !== f.jahr) return false;
    const t = norm([l.titel, l.ziel, l.ziele, themaVon(l)?.titel, klassenName(k), k.schuljahr, mat.get(l.id), (l.phasen || []).map(p => p.methode).join(" ")].join(" "));
    return ws.every(w => t.includes(w));
  });
}
function gruppen(ls) {
  const g = new Map();
  for (const l of ls) { const key = l.klasseId + "|" + (S.themen[l.themaId] ? l.themaId : ""); if (!g.has(key)) g.set(key, { k: S.klassen[l.klasseId], t: S.themen[l.themaId] ? { id: l.themaId, ...S.themen[l.themaId] } : null, ls: [] }); g.get(key).ls.push(l); }
  for (const x of g.values()) x.ls.sort((a, b) => (a.datum || "").localeCompare(b.datum || ""));
  return [...g.values()].sort((a, b) => (b.ls.at(-1).datum || "").localeCompare(a.ls.at(-1).datum || ""));
}
const artName = (m) => P.MATERIALARTEN[m.art] || (m.datei ? { pdf: "PDF", bild: "Bild", video: "Video" }[m.datei.typ] || "Datei" : "Datei");
function zeile(l) {
  const auf = ui.archivAuf === l.id, ms = materialVon(l.id), bl = blattVon(l.id), li = lernVon(l.id), h = auf ? hinweise(l) : [], n = ms.length + bl.length + (li ? 1 : 0);
  return `<div class="ar-l"><div class="reihe zwischen"><div style="flex:1 1 240px"><strong>${esc(l.titel || l.ziel || themaVon(l)?.titel || "Lektion")}</strong><br><span class="mut klein-t">${esc(fmt(l.datum))}${l.datum ? esc(l.datum.slice(0, 4)) : ""} · ${esc(l.dauer || 45)}′ · ${wort(n, "Unterlage", "Unterlagen")}${l.status === "besprochen" ? " · besprochen" : ""}</span></div>
    <div class="reihe"><button class="klein" data-a="ar-auf" data-id="${esc(l.id)}" aria-expanded="${auf}">${auf ? "Zuklappen" : "Ansehen"}</button><button class="klein pri" data-a="ar-nehmen" data-id="${esc(l.id)}">Übernehmen …</button></div></div>
    ${auf ? `<div class="ar-mehr">
      ${h.length ? `<div class="hinweis"><strong>Beim nächsten Mal ändern</strong><ul>${h.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
      ${l.ziele ? `<p class="klein-t" style="white-space:pre-line">${esc(l.ziele)}</p>` : ""}
      ${(l.phasen || []).length ? `<ol class="klein-t">${l.phasen.map(p => `<li>${esc(p.phase)} (${esc(p.minuten)}′${p.methode ? ", " + esc(p.methode) : ""}): ${esc(String(p.inhalt || "").slice(0, 160))}</li>`).join("")}</ol>` : `<p class="mut klein-t">Kein Ablauf gespeichert.</p>`}
      ${n ? `<ul class="klein-t">${ms.map(m => `<li>${esc(artName(m))}: ${esc(m.titel)}</li>`).join("")}${bl.map(b => `<li>Digitales Arbeitsblatt: ${esc(b.titel)}</li>`).join("")}${li ? "<li>Lern-App-Inhalte</li>" : ""}</ul>` : ""}
      <div class="reihe"><a class="btn klein" href="#l-${esc(l.id)}">Lektion öffnen</a><button class="klein ghost" data-a="ar-raus" data-id="${esc(l.id)}">Aus dem Archiv nehmen</button></div></div>` : ""}</div>`;
}
function ergebnis() {
  const f = FILTER(), g = gruppen(treffer()), max = 15 + f.mehr * 15, n = g.reduce((s, x) => s + x.ls.length, 0);
  if (!n) return `<div class="leer">${f.text || f.fach || f.stufe || f.jahr ? "<p><strong>Nichts gefunden.</strong></p>" : "<p><strong>Noch nichts im Archiv.</strong></p><p class=\"mut\">Sobald eine Lektion mit Ablauf oder Unterlagen vorbei ist, steht sie von selbst hier.</p>"}</div>`;
  return `<p class="mut klein-t" role="status">${wort(n, "Lektion", "Lektionen")}</p>${g.slice(0, max).map(x => `<section class="karte" style="margin-bottom:14px;border-inline-start:6px solid ${esc(x.k?.farbe || "#d8d8d4")}">
    <div class="reihe zwischen"><div><h2 style="margin:0">${esc(x.t?.titel || "Ohne Thema")}</h2><span class="mut klein-t">${esc(klassenName(x.k) || "Ohne Klasse")}${x.k?.schuljahr ? " · " + esc(x.k.schuljahr) : ""}${x.k?.archiviert ? " · archiviert" : ""}</span></div>
    ${x.t && x.ls.length > 1 && !f.ziel ? `<button class="klein" data-a="ar-thema" data-id="${esc(x.t.id)}">Ganzes Thema übernehmen …</button>` : ""}</div>
    ${x.ls.map(zeile).join("")}</section>`).join("")}${g.length > max ? `<button data-a="ar-mehr">Mehr anzeigen</button>` : ""}`;
}
const wahl = (id, name, werte, wert) => `<div class="feld" style="margin:0;flex:1 1 130px"><label for="${id}">${name}</label><select id="${id}" data-ar="${id.slice(3)}"><option value="">alle</option>${werte.map(w => `<option ${w === wert ? "selected" : ""}>${esc(w)}</option>`).join("")}</select></div>`;
function ansicht() {
  const f = FILTER(), ks = [...new Set(liste("lektionen", imArchiv).map(l => l.klasseId))].map(id => S.klassen[id]).filter(Boolean), eind = (g) => [...new Set(ks.map(g).filter(Boolean))].sort();
  if (f.ziel && !S.lektionen[f.ziel]) f.ziel = "";
  const z = S.lektionen[f.ziel], alt = liste("klassen", k => k.archiviert && !k.nurArchiv).sort((a, b) => b.archiviert - a.archiviert);
  return `<div class="reihe zwischen"><h1>Archiv</h1>${window.__HILFE_LINK ? window.__HILFE_LINK("archiv") : ""}</div>
  ${z ? `<div class="hinweis reihe zwischen"><span>Gesucht für: <strong>${esc(klassenName(S.klassen[z.klasseId]))}, ${esc(fmtLang(z.datum))}</strong></span><span class="reihe"><a class="btn klein" href="#l-${esc(f.ziel)}">Zurück zur Lektion</a><button class="klein ghost" data-a="ar-ohne-ziel">Auswahl aufheben</button></span></div>` : `<p class="mut">Alle vergangenen Lektionen mit ihren Unterlagen. Beim Übernehmen entsteht eine Kopie, die alte Lektion bleibt unverändert.</p>${window.__UE ? `<p>${window.__UE.knopf()}</p>` : ""}`}
  <div class="reihe" style="align-items:flex-end;margin-bottom:16px"><div class="feld" style="margin:0;flex:3 1 240px"><label for="ar-text">Suchen</label><input id="ar-text" type="search" value="${esc(f.text)}" placeholder="Thema, Titel, Ziel, Methode, Unterlage"></div>${wahl("ar-fach", "Fach", eind(k => k.fach), f.fach)}${wahl("ar-stufe", "Stufe", eind(stufeVon), f.stufe)}${wahl("ar-jahr", "Schuljahr", eind(k => k.schuljahr).reverse(), f.jahr)}</div>
  <div id="ar-liste">${ergebnis()}</div>
  ${alt.length ? `<section style="margin-top:28px" id="ar-klassen"><h2>Archivierte Klassen</h2>${alt.map(k => `<div class="karte reihe zwischen" style="margin-bottom:10px;border-inline-start:6px solid ${esc(k.farbe || "#d8d8d4")}"><div><strong>${esc(klassenName(k))}</strong><br><span class="mut klein-t">${esc(k.schuljahr || "")} · archiviert am ${esc(new Date(k.archiviert).toLocaleDateString("de-CH"))}${k.lernCode ? " · Lern-App noch offen" : ""}</span></div><div class="reihe"><a class="btn klein" href="#k-${esc(k.id)}">Öffnen</a><button class="klein" data-a="ar-k-zurueck" data-id="${esc(k.id)}">Zurückholen</button>${window.__UE ? window.__UE.knopf(`data-von="${esc(k.id)}"`, "In neue Klasse übernehmen …") : ""}</div></div>`).join("")}</section>` : ""}`;
}
const neuZeichnen = () => { const e = $("#ar-liste"); if (e) e.innerHTML = ergebnis(); };
let warte; document.addEventListener("input", (ev) => { if (ev.target.id !== "ar-text") return; const f = FILTER(); f.text = ev.target.value; f.mehr = 0; clearTimeout(warte); warte = setTimeout(neuZeichnen, 150); });
document.addEventListener("change", (ev) => { const x = ev.target.dataset?.ar; if (!x) return; const f = FILTER(); f[x] = ev.target.value; f.mehr = 0; neuZeichnen(); });
aktionen["ar-auf"] = (el) => { ui.archivAuf = ui.archivAuf === el.dataset.id ? "" : el.dataset.id; neuZeichnen(); document.querySelector(`[data-a=ar-auf][data-id="${CSS.escape(el.dataset.id)}"]`)?.focus({ preventScroll: true }); };
aktionen["ar-mehr"] = () => { FILTER().mehr++; neuZeichnen(); };
aktionen["ar-ohne-ziel"] = () => { FILTER().ziel = ""; render(); };
aktionen["ar-raus"] = async (el) => { const id = el.dataset.id; await speichern("lektionen", id, { ...S.lektionen[id], archiv: false }); render(); toast("Aus dem Archiv genommen. Die Lektion selbst bleibt gespeichert."); };
aktionen["ar-rein"] = async () => { const id = route().id; await speichern("lektionen", id, { ...S.lektionen[id], archiv: true }); render(); toast("Im Archiv."); };
aktionen["ar-suchen"] = () => { const id = route().id, k = S.klassen[S.lektionen[id].klasseId]; ui.archiv = { text: "", fach: liste("lektionen", imArchiv).some(l => l.id !== id && S.klassen[l.klasseId]?.fach === k?.fach) ? k.fach : "", stufe: "", jahr: "", mehr: 0, ziel: id }; location.hash = "archiv"; };
// Im Kopf der Lektion
const knopf = (id) => { const l = { id, ...S.lektionen[id] }; return imArchiv(l) ? `<a class="btn klein ghost" href="#archiv">✓ im Archiv</a>` : hatInhalt(l) ? `<button class="klein ghost" data-a="ar-rein">Ins Archiv</button>` : ""; };

// ---------- Kopieren ----------
// Nur Inhalte. Nie: Verbindung zu Supabase, Abgaben, Freigaben, QR-Code, Druckzeichen, Ablage in OneDrive
const kopie = (x) => structuredClone(x);
const kopierbar = (m) => !!(m.inhalt || m.datei);
function auswahl(lid) {
  const l = S.lektionen[lid], r = [];
  for (const m of materialVon(lid)) r.push({ ref: "m:" + m.id, name: `${artName(m)}: ${m.titel}`, geht: kopierbar(m) });
  for (const b of blattVon(lid)) r.push({ ref: "b:" + b.id, name: `Digitales Arbeitsblatt: ${b.titel}`, geht: true });
  if (lernVon(lid)) r.push({ ref: "l:", name: "Lern-App-Inhalte (Karten, Übungen)", geht: true });
  if ((S.unterricht[lid]?.teile || []).length) r.push({ ref: "t:", name: "Aufträge, Infos und Hausaufgaben für die Seite der Klasse", geht: true });
  return { l, teile: r };
}
const istKopie = (lid) => [materialVon(lid), blattVon(lid), [lernVon(lid)].filter(Boolean)].some(x => x.some(y => y.kopieVon));
// Lern-App-Inhalte zweier Lektionen des gleichen Themas zusammenlegen, ohne Doppel
function dazuLern(a, b) {
  const ohne = (x, y, f) => { const da = new Set((x || []).map(z => norm(z[f]))); return [...(x || []), ...(y || []).filter(z => !da.has(norm(z[f])))]; };
  return { ...a, kapitel: { ...(a.kapitel || {}), karten: ohne(a.kapitel?.karten, b.kapitel?.karten, "titel") }, uebungen: ohne(a.uebungen, b.uebungen, "frage"), sortieren: ohne(a.sortieren, b.sortieren, "titel") };
}
// Gleiches Thema in der neuen Klasse suchen, sonst anlegen
async function themaFuer(alt, kid) {
  if (!alt) return ""; const da = liste("themen", t => t.klasseId === kid && (t.kapitelId === alt.kapitelId || norm(t.titel) === norm(alt.titel)))[0]; if (da) return da.id;
  const id = neueId(); await speichern("themen", id, { klasseId: kid, titel: alt.titel, kapitelId: alt.kapitelId || P.slug(alt.titel), lp21: alt.lp21 || "", reihe: liste("themen", t => t.klasseId === kid).length + 1, ...Object.fromEntries(["stil", "design", "schrift", "komp", "buch"].filter(f => alt[f]).map(f => [f, kopie(alt[f])])) }); return id;
}
// kopieVon merkt die Herkunft. opt.fort: nach einem Abbruch nichts doppelt anlegen. opt.dazu: eine weitere alte Lektion an die neue anhängen (45′ + 45′ in eine Doppellektion)
async function uebernehmen(von, nach, wahl, opt = {}) {
  const schon = (koll, id) => opt.fort ? liste(koll, x => x.lektionId === nach && x.kopieVon === id)[0]?.id : "", versatz = opt.dazu ? (S.lektionen[nach].phasen || []).length : 0;
  const q = S.lektionen[von], k = S.klassen[q.klasseId] || {}, neu = [], um = new Map(), neuAnlegen = async (koll, id, d) => { neu.push([koll, id]); await speichern(koll, id, d); }, aus = [];
  try {
    if (!S.themen[S.lektionen[nach].themaId]) { const tid = await themaFuer(S.themen[q.themaId], S.lektionen[nach].klasseId); if (tid) await speichern("lektionen", nach, { ...S.lektionen[nach], themaId: tid }); }
    const ziel = S.lektionen[nach], kid = ziel.klasseId, zt = S.themen[ziel.themaId];
    const ms = materialVon(von).filter(m => wahl.has("m:" + m.id) && kopierbar(m)); ms.forEach(m => um.set(m.id, schon("material", m.id) || neueId())); let zeit = Date.now();
    for (const m of ms) {
      const { id, onedriveUrl, onedriveFormat, hochgeladen, druck, vorher, geaendert, ...rest } = kopie(m), nid = um.get(id);
      for (const f of ["zu", "aus"]) if (rest[f]) { if (um.has(rest[f])) rest[f] = um.get(rest[f]); else delete rest[f]; }
      if (!S.material[nid]) await neuAnlegen("material", nid, { ...rest, kopieVon: id, lektionId: nach, klasseId: kid, erstellt: zeit++ });
      const b = S.blaetter[window.__BLATT.bidVon(id)]; if (b && !S.blaetter[window.__BLATT.bidVon(nid)]) { await neuAnlegen("blaetter", window.__BLATT.bidVon(nid), { modus: b.modus || "anonym", feedback: !!b.feedback, titel: b.titel, aufgaben: kopie(b.aufgaben || []), materialId: nid, lektionId: nach, klasseId: kid, erstellt: zeit }); await window.__FO.kopieren(b, window.__BLATT.bidVon(nid), neuAnlegen, { lektionId: nach, klasseId: kid, erstellt: zeit }); }
    }
    for (const b of blattVon(von)) if (wahl.has("b:" + b.id)) { const da = schon("blaetter", b.id), id = da || neueId(); um.set(b.id, id); if (da) continue; await neuAnlegen("blaetter", id, { kopieVon: b.id, modus: b.modus || "anonym", feedback: !!b.feedback, titel: b.titel, aufgaben: kopie(b.aufgaben || []), lektionId: nach, klasseId: kid, erstellt: zeit++ }); await window.__FO.kopieren(b, id, neuAnlegen, { lektionId: nach, klasseId: kid, erstellt: zeit }); }
    const li = lernVon(von);
    if (li && wahl.has("l:")) { const da = lernVon(nach); if (da && opt.fort && String(da.kopieVon || "").split(" ").includes(li.id)) { /* schon da */ } else if (da && opt.dazu && da.kopieVon) { const { id, ...d } = da; await speichern("lerninhalte", id, { ...d, kopieVon: d.kopieVon + " " + li.id, inhalt: dazuLern(d.inhalt || {}, kopie(li.inhalt || {})) }); } else if (da) aus.push("Lern-App-Inhalte (die neue Lektion hat schon eigene)"); else { const i = kopie(li.inhalt || {}); if (zt) i.kapitel = { ...(i.kapitel || {}), id: zt.kapitelId, titel: zt.titel }; await neuAnlegen("lerninhalte", neueId(), { kopieVon: li.id, lektionId: nach, klasseId: kid, inhalt: i, erstellt: zeit }); } }
    const u = S.unterricht[von], phase = {}; for (const [r, p] of Object.entries(u?.phase || {})) { const [a, id] = [r.slice(0, 2), r.slice(2)]; if (um.has(id)) phase[a + um.get(id)] = typeof p === "number" ? p + versatz : p; }
    const teile = wahl.has("t:") ? (u?.teile || []).map(t => { const id = neueId(); const p = u.phase?.["e:" + t.id]; if (p != null) phase["e:" + id] = typeof p === "number" ? p + versatz : p; return { ...kopie(t), id }; }) : [];
    if (teile.length || wahl.has("ablauf") && Object.keys(phase).length) { const x = kopie(S.unterricht[nach] || {}); if (!S.unterricht[nach]) neu.push(["unterricht", nach]); await speichern("unterricht", nach, { ...x, teile: [...(x.teile || []), ...teile], phase: { ...(x.phase || {}), ...(wahl.has("ablauf") ? phase : {}) } }); }
    const l = kopie(S.lektionen[nach]);
    if (wahl.has("ablauf") && opt.dazu) { // anhängen statt ersetzen
      l.phasen = [...(l.phasen || []), ...kopie(q.phasen || [])]; if (q.titel && q.titel !== l.titel) l.titel = [l.titel, q.titel].filter(Boolean).join(" / ");
      for (const f of ["ziel", "ziele", "differenzierung", "hausaufgabe"]) if (typeof q[f] === "string" && q[f] && q[f] !== l[f]) l[f] = [l[f], q[f]].filter(Boolean).join("\n");
      l.aus = { ...l.aus, dauer: (l.aus?.dauer || 0) + (+q.dauer || 45), hinweise: [...(l.aus?.hinweise || []), ...hinweise(q)] };
    } else if (wahl.has("ablauf")) { for (const f of ["titel", "ziel", "ziele", "phasen", "differenzierung", "hausaufgabe", "materialVorschlaege", "komp"]) if (q[f] && (!Array.isArray(q[f]) || q[f].length)) l[f] = kopie(q[f]); if (q.ohneMaterial) l.ohneMaterial = true; }
    if (!opt.dazu && (wahl.has("ablauf") || !l.aus)) l.aus = { lektionId: von, datum: q.datum || "", klasse: klassenName(k), titel: q.titel || "", dauer: +q.dauer || 45, hinweise: hinweise(q), ablauf: wahl.has("ablauf") };
    await speichern("lektionen", nach, l);
  } catch (e) { for (const [koll, id] of neu.reverse()) try { if (S[koll][id]) await loeschen(koll, id); } catch { /* bleibt liegen */ } throw e; }
  return aus;
}

// ---------- Eine Lektion übernehmen ----------
const offene = (kid) => P.lektionenVon(kid).filter(l => l.datum >= heute() && (l.status || "geplant") === "geplant");
const zielText = (l) => `${fmt(l.datum)}${l.datum.slice(0, 4)}, ${l.dauer || 45}′ · ${l.titel || l.ziel || themaVon(l)?.titel || "leer"}${(l.phasen || []).length ? " (schon geplant)" : ""}`;
function aktiveKlassen(fach) { return P.klassenAktiv().sort((a, b) => (b.fach === fach) - (a.fach === fach) || klassenName(a).localeCompare(klassenName(b))); }
aktionen["ar-nehmen"] = (el) => {
  const von = el.dataset.id, { l, teile } = auswahl(von), k = S.klassen[l.klasseId] || {}, h = hinweise(l), fest = S.lektionen[FILTER().ziel] ? FILTER().ziel : "", ks = aktiveKlassen(k.fach).filter(x => offene(x.id).some(y => y.id !== von)).sort((a, b) => (a.id === l.klasseId) - (b.id === l.klasseId));
  if (!fest && !ks.length) return dialog("<h2>Keine passende Lektion</h2><p>Es gibt noch keine geplante Lektion ab heute. Lege zuerst die neue Klasse und ihre Termine an.</p>", null);
  const hak = (v, n, an, zu) => `<label class="si-wahl" style="margin:6px 0"><input type="checkbox" data-ar-ref="${esc(v)}" ${an ? "checked" : ""} ${zu ? "disabled" : ""}><span>${n}</span></label>`;
  dialog(`<h2>«${esc(l.titel || themaVon(l)?.titel || "Lektion")}» übernehmen</h2>
    ${h.length ? `<div class="hinweis"><strong>Das wolltest du beim nächsten Mal ändern</strong><ul>${h.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
    ${fest ? `<p>In: <strong>${esc(klassenName(S.klassen[S.lektionen[fest].klasseId]))}, ${esc(zielText(S.lektionen[fest]))}</strong></p>` : `<div class="zwei"><div class="feld"><label for="ar-k">Klasse</label><select id="ar-k">${ks.map(x => `<option value="${esc(x.id)}">${esc(klassenName(x))}</option>`).join("")}</select></div><div class="feld"><label for="ar-l">Lektion</label><select id="ar-l"></select></div></div>`}
    <p id="ar-dauer" class="klein-t" role="status"></p>
    ${hak("ablauf", `Planung: Titel, Lernziele, Ablauf und Methoden<br><span class="klein-t" id="ar-ueber"></span>`, true)}
    ${teile.map(t => hak(t.ref, esc(t.name) + (t.geht ? "" : `<br><span class="klein-t mut">Liegt nur in OneDrive und wird nicht kopiert.</span>`), t.geht, !t.geht)).join("")}
    <p class="mut klein-t">Es entstehen Kopien. Die Klasse sieht davon nichts, bis du es freigibst.</p>`, async (d) => {
    const ziel = fest || $("#ar-l", d).value, w = new Set([...d.querySelectorAll("[data-ar-ref]:checked")].map(x => x.dataset.arRef)); if (!ziel || !w.size) { toast("Nichts ausgewählt."); return false; }
    d.querySelectorAll("button").forEach(b => b.disabled = true);
    try { const aus = await uebernehmen(von, ziel, w); FILTER().ziel = ""; ui.lektionTab = "planung"; location.hash = "l-" + ziel; toast(aus.length ? `Übernommen, ausser: ${aus.join(", ")}.` : "Übernommen. Die alte Lektion bleibt im Archiv.", 6000); } finally { d.querySelectorAll("button").forEach(b => b.disabled = false); }
  }, "Übernehmen");
  const d = $("#dlg"), sl = $("#ar-l", d), sk = $("#ar-k", d);
  const stand = () => { const z = S.lektionen[fest || sl.value]; if (!z) return; const a = +l.dauer || 45, b = +z.dauer || 45, voll = (z.phasen || []).length > 0, c = d.querySelector("[data-ar-ref=ablauf]");
    $("#ar-dauer", d).innerHTML = a === b ? "" : `<strong>Achtung:</strong> Die alte Lektion dauerte ${a}′, die neue dauert ${b}′. Der Ablauf muss danach ${a > b ? "gekürzt" : "ergänzt"} werden.`;
    $("#ar-ueber", d).textContent = voll ? "Die neue Lektion hat schon eine Planung. Mit Häkchen wird sie ersetzt." : ""; c.checked = !voll; };
  const fuellen = () => { const ls = offene(sk.value).filter(x => x.id !== von), t = themaVon(l), p = ls.find(x => t && themaVon(x) && (themaVon(x).kapitelId === t.kapitelId || norm(themaVon(x).titel) === norm(t.titel)) && !(x.phasen || []).length) || ls.find(x => !(x.phasen || []).length); sl.innerHTML = ls.map(x => `<option value="${esc(x.id)}" ${x === p ? "selected" : ""}>${esc(zielText(x))}</option>`).join(""); stand(); };
  if (fest) stand(); else { sk.onchange = fuellen; sl.onchange = stand; fuellen(); }
};

// ---------- Ein ganzes Thema übernehmen ----------
// Zuerst Lektionen, die schon zum Thema gehören, dann solche ohne Thema und Puffer, dann freie Termine
function plaetze(kid, thema, ab, n) {
  const frei = P.lektionenVon(kid).filter(l => (l.datum || "") >= ab && (l.status || "geplant") === "geplant" && !hatInhalt(l) && !["pruefung", "besprechung"].includes(l.jpTyp));
  const passt = (l) => { const t = themaVon(l); return t && (t.kapitelId === thema.kapitelId || norm(t.titel) === norm(thema.titel)); };
  const eigen = frei.filter(l => passt(l) && !TH.istPuffer(l)), leer = frei.filter(l => !eigen.includes(l) && (!themaVon(l) || TH.istPuffer(l))), belegt = new Set(P.lektionenVon(kid).map(l => l.datum));
  const neu = P.termine(S.klassen[kid]).filter(t => !t.ausfall && t.datum >= ab && !belegt.has(t.datum)).map(t => ({ datum: t.datum, dauer: t.dauer, neu: true }));
  return [...eigen, ...leer, ...neu].slice(0, n).sort((a, b) => a.datum.localeCompare(b.datum));
}
aktionen["ar-thema"] = (el) => {
  const tid = el.dataset.id, t = S.themen[tid], k = S.klassen[t.klasseId] || {}, ls = liste("lektionen", l => l.themaId === tid && imArchiv(l)).sort((a, b) => (a.datum || "").localeCompare(b.datum || "")), ks = aktiveKlassen(k.fach).filter(x => x.id !== t.klasseId);
  if (!ks.length) return dialog("<h2>Keine andere Klasse</h2><p>Lege zuerst die neue Klasse und ihre Termine an.</p>", null);
  let ps = [];
  dialog(`<h2>Thema «${esc(t.titel)}» übernehmen</h2><p>${wort(ls.length, "Lektion", "Lektionen")} aus ${esc(klassenName(k))} mit allen Unterlagen, der Reihe nach.</p>
    <div class="zwei"><div class="feld"><label for="ar-k">Neue Klasse</label><select id="ar-k">${ks.map(x => `<option value="${esc(x.id)}">${esc(klassenName(x))}</option>`).join("")}</select></div><div class="feld"><label for="ar-ab">Ab Datum</label><input id="ar-ab" type="date" value="${esc(heute())}"></div></div>
    <div id="ar-plan" role="status"></div><p class="mut klein-t">Lektionen, die schon einen Ablauf oder Unterlagen haben, bleiben unberührt. Die Klasse sieht nichts, bis du es freigibst.</p>`, async (d) => {
    if (!ps.length) { toast("Es gibt keinen freien Platz."); return false; } const kid = $("#ar-k", d).value; d.querySelectorAll("button").forEach(b => b.disabled = true);
    let n = 0; const aus = new Set();
    try {
      const zt = await themaFuer(t, kid);
      for (const [i, p] of ps.entries()) {
        const id = p.neu ? neueId() : p.id; $("#ar-plan", d).firstChild.textContent = `Lektion ${i + 1} von ${ps.length} …`;
        await speichern("lektionen", id, p.neu ? { klasseId: kid, datum: p.datum, dauer: p.dauer, themaId: zt, status: "geplant", erstellt: Date.now() } : { ...S.lektionen[id], themaId: zt, ...(TH.istPuffer(S.lektionen[id]) ? { jpTyp: "thema" } : {}) });
        for (const x of await uebernehmen(ls[i].id, id, new Set(["ablauf", ...auswahl(ls[i].id).teile.filter(x => x.geht).map(x => x.ref)]))) aus.add(x); n++;
      }
      ui.klasseTab = "plan"; location.hash = "k-" + kid; toast(`${wort(n, "Lektion", "Lektionen")} übernommen.`, 6000);
    } catch (e) { toast(`${n} von ${ps.length} übernommen, dann abgebrochen: ${P.fehlerText(e)}`, 9000); return false; } finally { d.querySelectorAll("button").forEach(b => b.disabled = false); }
  }, "Übernehmen");
  const d = $("#dlg"), zeig = () => { const kid = $("#ar-k", d).value; ps = plaetze(kid, t, $("#ar-ab", d).value || heute(), ls.length); const fehlt = ls.length - ps.length, anders = ps.some((p, i) => (+p.dauer || 45) !== (+ls[i].dauer || 45));
    $("#ar-plan", d).innerHTML = `<p>${fehlt > 0 ? `<strong>Für ${wort(fehlt, "Lektion", "Lektionen")} fehlt der Platz.</strong> Sie bleiben weg.` : "Alle Lektionen haben Platz."}${anders ? " <strong>Achtung:</strong> Nicht alle dauern gleich lang." : ""}</p><ol class="klein-t">${ls.map((l, i) => { const p = ps[i], a = +l.dauer || 45, b = +p?.dauer || 45; return `<li>${esc(l.titel || l.ziel || "Lektion")} → ${p ? `<strong>${esc(fmt(p.datum))}${esc(p.datum.slice(0, 4))}</strong>${a !== b ? ` (${a}′ → ${b}′)` : ""}` : "kein Platz"}</li>`; }).join("")}</ol>`; };
  $("#ar-k", d).onchange = zeig; $("#ar-ab", d).onchange = zeig; zeig();
};

// ---------- Hinweis in der neuen Lektion ----------
function herkunft(id) {
  const x = S.lektionen[id].aus; if (!x) return "";
  return `<section class="hinweis" style="margin:0 0 18px"><div class="reihe zwischen"><strong>Aus dem Archiv: ${esc(x.titel || "Lektion")} (${esc(x.klasse)}, ${esc(fmt(x.datum, false))}${esc(String(x.datum).slice(0, 4))})</strong><span class="reihe">${S.lektionen[x.lektionId] ? `<a class="klein-t" href="#l-${esc(x.lektionId)}">Alte Lektion ansehen</a>` : ""}<button class="klein ghost" data-a="ar-hinweis-weg" aria-label="Hinweis entfernen">✕</button></span></div>
    ${x.hinweise?.length ? `<p class="klein-t" style="margin:6px 0 0">Beim nächsten Mal ändern:</p><ul class="klein-t" style="margin:2px 0 0">${x.hinweise.map(h => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}${x.ablauf && x.dauer !== (+S.lektionen[id].dauer || 45) ? `<p class="klein-t" style="margin:6px 0 0"><strong>Dauer:</strong> Der Ablauf stammt aus einer Lektion mit ${esc(x.dauer)}′, diese dauert ${esc(S.lektionen[id].dauer || 45)}′.</p>` : ""}
    ${x.ablauf ? `<p class="klein-t" style="margin:6px 0 0">${window.__K ? "«Mit Claude anpassen» nimmt den bisherigen Ablauf als Grundlage und ändert nur, was nötig ist. Unterlagen passt du im Tab «2 Material» an." : ""}</p>` : ""}</section>`;
}
aktionen["ar-hinweis-weg"] = async () => { const id = route().id, { aus, ...l } = S.lektionen[id]; await speichern("lektionen", id, l); render(); };
// Für «plan-ki»: bewährter Ablauf als Grundlage
const grundlage = (l) => l.aus?.ablauf && (l.phasen || []).length ? `Diese Lektion wurde schon einmal gehalten (${l.aus.dauer}′). Bewährter Ablauf:\n${K.phasenText(l)}\nLernziele: ${l.ziele || l.ziel || "?"}\nRückmeldung der Lehrperson: ${(l.aus.hinweise || []).join(" | ") || "(keine)"}\nNimm diesen Ablauf als Grundlage. Ändere nur, was die Rückmeldung, die Wünsche oder die neue Dauer verlangen, und lass den Rest wörtlich stehen.\n` : "";

// ---------- Klassen archivieren, zurückholen, löschen ----------
const zugangFrage = (k, an) => k.lernCode ? `<label class="si-wahl"><input type="checkbox" id="ar-zu" ${an ? "checked" : ""}><span><strong>Zugang der Klasse schliessen</strong><br>Lern-App und Unterrichtsseiten zeigen dieser Klasse danach nichts mehr. Ohne Häkchen kann sie weiter üben.</span></label>` : "";
aktionen["ar-k-weg"] = () => {
  const id = route().id, k = S.klassen[id], n = P.lektionenVon(id).length;
  dialog(`<h2>${esc(klassenName(k))} archivieren</h2><p>Die Klasse verschwindet aus Übersicht, Woche und Gespräch mit Claude. ${wort(n, "Lektion bleibt", "Lektionen bleiben")} mit allen Unterlagen gespeichert und ${n === 1 ? "steht" : "stehen"} im Archiv bereit. Du kannst die Klasse jederzeit zurückholen.</p>${zugangFrage(k, false)}`, async (d) => {
    if ($("#ar-zu", d)?.checked) await window.__AUSW.codeAus(id);
    await speichern("klassen", id, { ...S.klassen[id], archiviert: Date.now() }); location.hash = "archiv"; toast("Archiviert.");
  }, "Archivieren");
};
aktionen["ar-k-zurueck"] = async (el) => { const id = el.dataset.id || route().id, { archiviert, ...k } = S.klassen[id]; await speichern("klassen", id, k); toast(`${klassenName(k)} ist wieder in der Übersicht.${k.lernCode || !(k.lernCodeAlt || []).length ? "" : " Für die Lern-App brauchst du einen neuen Klassencode."}`, 6000); ui.klasseTab = "plan"; location.hash = "k-" + id; render(); };
aktionen["klasse-weg"] = () => {
  const id = route().id, k = S.klassen[id], ar = liste("lektionen", l => l.klasseId === id && imArchiv(l));
  dialog(`<h2>${esc(klassenName(k))} endgültig löschen?</h2><p><strong>Das lässt sich nicht rückgängig machen.</strong> Weg sind Jahresplanung, Themen, Prüfungen und kommende Lektionen samt Unterlagen.${k.archiviert ? "" : " Willst du die Klasse nur nicht mehr sehen, nimm «Klasse archivieren»."}</p>
    ${ar.length ? `<label class="si-wahl"><input type="checkbox" id="ar-behalten" checked><span><strong>${wort(ar.length, "vergangene Lektion", "vergangene Lektionen")} im Archiv behalten</strong><br>Mit Ablauf, Unterlagen und Nachbesprechung. Ohne Häkchen ${ar.length === 1 ? "wird sie" : "werden sie"} auch gelöscht.</span></label>` : ""}${zugangFrage(k, true)}`, async (d) => {
    const bleibt = new Set($("#ar-behalten", d)?.checked ? ar.map(l => l.id) : []); d.querySelectorAll("button").forEach(b => b.disabled = true);
    try {
      if ($("#ar-zu", d)?.checked) await window.__AUSW.codeAus(id);
      const themen = new Set([...bleibt].map(l => S.lektionen[l].themaId));
      for (const l of [...bleibt]) { // Inhalte bleiben, Verbindungen zur Klasse nicht
        const u = S.unterricht[l]; if (u) { await window.__UN.vorLoeschen("lektionen", l, S.lektionen[l]); if ((u.teile || []).length || u.phase) await speichern("unterricht", l, { teile: u.teile || [], phase: u.phase || {} }); }
        if (S.beamer[l]) await loeschen("beamer", l);
        for (const koll of ["blaetter", "lerninhalte"]) for (const { id: x, ...b } of liste(koll, b => b.lektionId === l)) await speichern(koll, x, window.__SI.ohneVerbindung(koll, b));
        await speichern("lektionen", l, { ...S.lektionen[l], archiv: true });
      }
      for (const l of liste("lektionen", l => l.klasseId === id && !bleibt.has(l.id))) await TH.lektionLoeschen(l.id);
      for (const koll of ["pruefungen", "material", "blaetter", "lerninhalte", "themen"]) for (const x of liste(koll, x => x.klasseId === id && !bleibt.has(x.lektionId) && !(koll === "themen" && themen.has(x.id)))) await loeschen(koll, x.id);
      if (S.einstellungen["jpsich-" + id]) await loeschen("einstellungen", "jpsich-" + id);
      if (S.einstellungen["gr-" + id]) await loeschen("einstellungen", "gr-" + id); // Spitznamen
      if (bleibt.size) { const k = S.klassen[id]; await speichern("klassen", id, { fach: k.fach, klasse: k.klasse, schuljahr: k.schuljahr || "", farbe: k.farbe || "", archiviert: k.archiviert || Date.now(), nurArchiv: true }); } else await loeschen("klassen", id);
      location.hash = "start"; toast("Gelöscht.");
    } finally { d.querySelectorAll("button").forEach(b => b.disabled = false); }
  }, "Endgültig löschen");
};
// Auf der Seite einer archivierten Klasse
const banner = (id) => S.klassen[id].archiviert ? `<div class="hinweis reihe zwischen"><span><strong>Diese Klasse ist archiviert.</strong> Sie erscheint nicht in Übersicht und Woche.</span><button class="klein" data-a="ar-k-zurueck" data-id="${esc(id)}">Zurückholen</button></div>` : "";

window.__AR = { ansicht, imArchiv, hinweise, knopf, herkunft, grundlage, banner, uebernehmen, auswahl, hatInhalt, istKopie };
}

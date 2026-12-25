/* Teil 11: Vollständige Sicherung als ZIP und Wiederherstellen.
   Inhalt: daten.json (alle Sammlungen), dateien/ (hochgeladene Dateien), inhalt.json (Verzeichnis der Dateien),
   Unterlagen/ (jedes Dokument als HTML, ohne Claude lesbar), LIESMICH.txt.
   Wiederherstellen löscht nie etwas. Was die Klasse sieht, liegt in Supabase und wird nur abgeglichen, nie geändert. */
{
"use strict";
const P = window.__P, K = window.__K, M = window.__MED;
const { S, ui, aktionen, speichern, liste, render, esc, $, toast, dialog, klassenName } = P;
const FORMAT = "workflow-sicherung", VERSION = 1, UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, DOK_RE = /^[A-Za-z0-9_.-]{1,120}$/;
const ENDUNG = { "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp", "image/svg+xml": "svg", "video/mp4": "mp4", "video/webm": "webm", "application/pdf": "pdf", "application/json": "json" };
const MB = (n) => `${(n / 1048576).toLocaleString("de-CH", { maximumFractionDigits: 1 })} MB`;
const name = (s, n = 60) => String(s || "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-").replace(/\s+/g, " ").trim().replace(/^\.+|\.+$/g, "").slice(0, n) || "Ohne Titel";
const melde = (t) => { ui.siStatus = t; const e = $("#si-status"); if (e) e.textContent = t; };
async function zip() { await K.lade("lib/pptxgen.js", "PptxGenJS"); if (!window.JSZip) throw new Error("Die ZIP-Bibliothek konnte nicht geladen werden."); return window.JSZip; }

// ---------- Erstellen ----------
// Welche Datei gehört zu welchem Dokument? Für lesbare Namen im ZIP
function dateienListe() {
  const r = new Map();
  for (const m of liste("material")) for (const id of M.kennungen(m)) if (!r.has(id)) r.set(id, { titel: m.titel, original: m.original?.id === id ? m.original : null, seite: (m.datei?.seiten || []).findIndex(s => s.id === id) + 1 });
  return r;
}
async function erstellen(mitHtml) {
  if (!P.bereit) throw new Error("Die Daten sind noch nicht vollständig geladen. Bitte kurz warten.");
  const JSZip = await zip(), z = new JSZip(), verz = [], fehlt = [], alle = dateienListe(); let n = 0, groesse = 0;
  for (const [id, x] of alle) {
    melde(`Datei ${++n} von ${alle.size} …`);
    try {
      const roh = await M.holen(id); let inhalt = roh, datei;
      // Word und PowerPoint liegen verpackt im Speicher: im ZIP als normale Datei ablegen
      if (x.original?.huelle) { inhalt = await M.originalHolen({ original: x.original }); datei = name(x.original.name, 80); } else datei = x.original ? name(x.original.name, 80) : `${name(x.titel)}${x.seite ? ` Seite ${x.seite}` : ""}.${ENDUNG[roh.type] || "bin"}`;
      const pfad = `dateien/${id.slice(0, 40)} ${datei}`; z.file(pfad, inhalt, { compression: "STORE" }); groesse += inhalt.size;
      verz.push({ id, pfad, typ: x.original?.huelle ? "application/json" : roh.type, bytes: inhalt.size, ...(x.original?.huelle ? { huelle: true, name: x.original.name } : {}) });
    } catch (e) { console.warn(e); fehlt.push(`${x.titel || "Datei"}: ${e?.message || e}`); }
  }
  if (mitHtml) {
    const ms = liste("material", m => m.inhalt), weg = new Set(); n = 0;
    for (const m of ms) {
      melde(`Unterlage ${++n} von ${ms.length} …`); const l = S.lektionen[m.lektionId], k = S.klassen[m.klasseId || l?.klasseId];
      let pfad = `Unterlagen/${k ? name(klassenName(k)) : "Ohne Klasse"}/${name(`${l?.datum || ""} ${l?.titel || "Ohne Lektion"}`)}/${name(m.titel, 70)}`; const basis = pfad; for (let i = 2; weg.has(pfad.toLowerCase()); i++) pfad = `${basis} ${i}`; weg.add(pfad.toLowerCase());
      try { z.file(pfad + ".html", await K.exporte.html(m)); } catch (e) { console.warn(e); fehlt.push(`${m.titel} (HTML): ${e?.message || e}`); }
    }
  }
  // Erst jetzt: Beim HTML wird der automatische Stil eines Themas festgehalten
  const daten = JSON.parse(JSON.stringify(Object.fromEntries(P.KOLL.map(k => [k, S[k]]))));
  const anzahl = Object.fromEntries(P.KOLL.map(k => [k, Object.keys(daten[k]).length]));
  z.file("daten.json", JSON.stringify(daten, null, 1)); z.file("inhalt.json", JSON.stringify({ format: FORMAT, version: VERSION, erstellt: new Date().toISOString(), anzahl, dateien: verz, fehlt }, null, 1));
  z.file("LIESMICH.txt", `Sicherung der Unterrichtsplanung vom ${P.fmtLang(P.heute())}\r\n\r\nUnterlagen/   Deine Dokumente als HTML. Doppelklick öffnet sie im Browser, auch ohne Claude und ohne Internet.\r\ndateien/      Hochgeladene PDF, Bilder, Videos, Word- und PowerPoint-Originale.\r\ndaten.json    Alle Daten der App.\r\ninhalt.json   Verzeichnis der Dateien.\r\n\r\nWiederherstellen: Planungs-App, Einstellungen, Sicherung, «Sicherung einlesen». Das ZIP dafür nicht entpacken und nicht ändern.\r\n\r\nDie Sicherung enthält Lösungen. Nicht öffentlich ablegen.\r\nNicht enthalten: Abgaben der Klasse und Antworten in der Lern-App. Diese liegen in Supabase.\r\n`);
  const blob = await z.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } }, (x) => melde(`ZIP wird erstellt … ${Math.round(x.percent)} %`));
  return { blob, dateien: verz.length, fehlt, groesse };
}
aktionen["si-erstellen"] = () => {
  if (!P.downloads) return toast("Herunterladen ist in dieser Ansicht nicht möglich."); const mitHtml = $("#si-html")?.checked !== false;
  return K.beschaeftigt("sicher", async () => {
    let r; try { r = await erstellen(mitHtml); } catch (e) { return toast(P.fehlerText(e), 6000); } finally { ui.siStatus = ""; }
    const sichern = async () => {
      try { await P.downloads.save({ filename: `Unterrichtsplanung Sicherung ${P.heute()}.zip`, data: r.blob }); } catch (e) { if (e?.code !== "declined") toast(P.fehlerText(e), 6000); else toast("Nicht gespeichert."); return; }
      if (!r.fehlt.length) await speichern("einstellungen", "allgemein", { ...(S.einstellungen.allgemein || {}), sicherungZuletzt: P.heute() });
      render(); toast(`Sicherung erstellt: ${MB(r.blob.size)}, ${r.dateien} ${r.dateien === 1 ? "Datei" : "Dateien"}.`, 6000);
    };
    if (!r.fehlt.length) return sichern();
    setTimeout(() => dialog(`<h2>Sicherung unvollständig</h2><p>Das fehlt darin:</p><ul>${r.fehlt.slice(0, 20).map(x => `<li>${esc(x)}</li>`).join("")}</ul>${r.fehlt.length > 20 ? `<p>und ${r.fehlt.length - 20} weitere</p>` : ""}`, () => { sichern(); }, "Trotzdem speichern"), 60);
  });
};

// ---------- Einlesen ----------
const objekt = (x) => x && typeof x === "object" && !Array.isArray(x);
const kanon = (x) => Array.isArray(x) ? "[" + x.map(kanon).join(",") + "]" : objekt(x) ? "{" + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + kanon(x[k])).join(",") + "}" : JSON.stringify(x);
const gleich = (a, b) => { const o = ({ geaendert, sicherungZuletzt, ...x }) => x; return kanon(o(a)) === kanon(o(b)); };
const WEGE = "dateiwege";
async function lesen(datei) {
  let daten, info = { dateien: [] }, z = null; const kaputt = () => new Error("Das ist keine Sicherung der Planungs-App, oder die Datei ist beschädigt.");
  const kopf = new Uint8Array(await datei.slice(0, 2).arrayBuffer());
  if (kopf[0] === 0x50 && kopf[1] === 0x4b) {
    const JSZip = await zip(); try { z = await JSZip.loadAsync(datei); daten = JSON.parse(await z.file("daten.json").async("string")); info = JSON.parse(await z.file("inhalt.json").async("string")); } catch { throw kaputt(); }
    if (info.format !== FORMAT || !Array.isArray(info.dateien)) throw kaputt(); if (+info.version > VERSION) throw new Error("Die Sicherung stammt aus einer neueren Version der App. Lade die App neu.");
  } else { try { daten = JSON.parse(await datei.text()); } catch { throw kaputt(); } info.erstellt = daten?.exportiert; }
  if (!objekt(daten) || !objekt(daten.klassen) || !objekt(daten.lektionen)) throw kaputt();
  // Früher schon eingelesene Dateien haben hier eine neue Kennung: zuerst übersetzen, sonst kämen sie doppelt
  if (objekt(daten.einstellungen)) delete daten.einstellungen[WEGE];
  const da = P.assets && info.dateien.length ? new Set((await P.assets.list()).assets.map(a => a.id)) : null, wege = new Map(Object.entries(S.einstellungen[WEGE]?.neu || {}).filter(([alt]) => da && !da.has(alt)));
  if (wege.size) { daten = ersetzen(daten, wege); info.dateien = info.dateien.map(d => ({ ...d, id: wege.get(d?.id) || d?.id })); }
  const neu = [], anders = [], heute = JSON.stringify(P.KOLL.map(k => S[k])); let ident = 0;
  for (const k of P.KOLL) for (const [id, d] of Object.entries(objekt(daten[k]) ? daten[k] : {})) { if (!DOK_RE.test(id) || !objekt(d)) throw kaputt(); const x = { k, id, d }; if (!S[k][id]) neu.push(x); else if (gleich(S[k][id], d)) ident++; else anders.push(x); }
  const weg = da ? info.dateien.filter(d => objekt(d) && M.ID_RE.test(d.id || "") && !da.has(d.id) && heute.includes(d.id)).length : 0; // Datei fehlt, obwohl ein heutiges Dokument sie braucht
  return { z, neu, anders, ident, weg, dateien: info.dateien.filter(d => objekt(d) && M.ID_RE.test(d.id || "") && typeof d.pfad === "string"), erstellt: info.erstellt, fehlt: Array.isArray(info.fehlt) ? info.fehlt.length : 0 };
}
// Verbindung zu Supabase bleibt beim Überschreiben die heutige
const VERBINDUNG = { klassen: ["lernCode", "lernCodeAlt"], unterricht: ["code", "sid", "aktiv", "kopf", "frei", "mit"], blaetter: ["supabaseId", "code", "aktiv", "version", "versionen", "freigabeStand", "freigegeben"], lerninhalte: ["supabaseId", "code", "aktiv", "version", "freigabeStand", "freigegeben"] };
const SCHLUESSEL = { klassen: "lernCode", unterricht: "code", blaetter: "supabaseId", lerninhalte: "supabaseId" };
function mitVerbindung(k, alt, d) {
  if (!alt || !VERBINDUNG[k] || !alt[SCHLUESSEL[k]]) return d; const r = { ...d };
  for (const f of VERBINDUNG[k]) if (alt[f] === undefined) delete r[f]; else r[f] = structuredClone(alt[f]); return r;
}
const ohneVerbindung = (k, d) => { const r = { ...d }; for (const f of VERBINDUNG[k]) delete r[f]; return r; };
// Nachsehen, was in Supabase wirklich vorhanden und offen ist, und den Stand hier angleichen
async function abgleichen(xs) {
  const von = (k) => xs.filter(x => x.k === k && x.d[SCHLUESSEL[k]]), sql = window.__AUSW.sql, q = (a) => a.map(s => `'${s}'`).join(", ");
  const kl = von("klassen").filter(x => /^[a-z0-9-]{4,60}$/i.test(x.d.lernCode)), un = von("unterricht").filter(x => UUID_RE.test(x.d.sid || "")), tab = [["blaetter", "lernapp_blaetter"], ["lerninhalte", "lernapp_inhalte"]];
  if (kl.length) { const da = new Set((await sql(`select code from public.lernapp_klassen where code in (${q(kl.map(x => x.d.lernCode))})`)).map(r => r.code)); for (const x of von("klassen")) if (!da.has(x.d.lernCode)) x.d = ohneVerbindung("klassen", x.d); }
  for (const [k, t] of tab) { const ys = von(k).filter(x => UUID_RE.test(x.d.supabaseId)); if (!ys.length) continue; const da = new Map((await sql(`select id, aktiv from public.${t} where id in (${q(ys.map(x => x.d.supabaseId))})`)).map(r => [r.id, r.aktiv])); for (const x of ys) x.d = da.has(x.d.supabaseId) ? { ...x.d, aktiv: !!da.get(x.d.supabaseId) } : ohneVerbindung(k, x.d); }
  if (un.length) {
    const ids = q(un.map(x => x.d.sid)), da = new Map((await sql(`select id, aktiv from public.lernapp_unterricht where id in (${ids})`)).map(r => [r.id, r.aktiv])), te = await sql(`select unterricht, ref, frei from public.lernapp_unterricht_teile where unterricht in (${ids})`);
    for (const x of un) { if (!da.has(x.d.sid)) { x.d = ohneVerbindung("unterricht", x.d); continue; } const f = {}; for (const r of te) if (r.unterricht === x.d.sid) f[r.ref] = { ...(x.d.frei?.[r.ref] || {}), an: !!r.frei }; x.d = { ...x.d, aktiv: !!da.get(x.d.sid), frei: f }; }
  }
}
const ersetzen = (x, um) => typeof x === "string" ? um.get(x) || (x.startsWith("v:") && um.has(x.slice(2)) ? "v:" + um.get(x.slice(2)) : x) : Array.isArray(x) ? x.map(y => ersetzen(y, um)) : objekt(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ersetzen(v, um)])) : x;
async function einlesen(r, ueberschreiben) {
  const zuletzt = S.einstellungen.allgemein?.sicherungZuletzt, xs = [...r.neu, ...(ueberschreiben ? r.anders : [])].map(x => ({ ...x, d: { ...mitVerbindung(x.k, S[x.k][x.id], x.d), ...(x.k === "einstellungen" && zuletzt ? { sicherungZuletzt: zuletzt } : {}) } })), um = new Map(), hoch = [], fehlt = [];
  // Nur Dateien, die ein Dokument auch braucht
  const text = JSON.stringify([xs.map(x => x.d), P.KOLL.map(k => S[k])]), noetig = r.dateien.filter(d => text.includes(d.id)); let n = 0, abgeglichen = true;
  if (noetig.length && !P.assets) throw new Error("Dateien speichern geht nur in Claude (claude.ai oder Claude-App), nicht in dieser Ansicht.");
  const da = noetig.length ? new Set((await P.assets.list()).assets.map(a => a.id)) : new Set();
  try {
    for (const d of noetig) {
      melde(`Datei ${++n} von ${noetig.length} …`); if (da.has(d.id)) continue;
      const f = r.z?.file(d.pfad); if (!f) { fehlt.push(d.pfad.split("/").pop()); continue; }
      let b = new Blob([await f.async("arraybuffer")], { type: d.typ }); if (d.huelle) b = new Blob([JSON.stringify({ name: d.name, daten: String(await M.alsDaten(b)).split(",")[1] })], { type: "application/json" });
      const a = await M.ablegen(b, d.typ); um.set(d.id, a.id); hoch.push(a.id);
    }
  } catch (e) { for (const id of hoch) try { await P.assets.delete(id); } catch { /* bleibt als ungenutzt */ } throw new Error(`Abgebrochen, es wurde nichts geändert. ${e?.message || e}`); }
  for (const x of xs) x.d = ersetzen(x.d, um);
  // Heutige Einträge, die auf eine zurückgeholte Datei zeigen (z. B. Video auf dem Beamer), zeigen danach auf die neue Kennung
  const nach = []; if (um.size) { const drin = new Set(xs.map(x => x.k + "/" + x.id)), alt = [...um.keys()]; for (const k of P.KOLL) for (const [id, d] of Object.entries(S[k])) if (!drin.has(k + "/" + id) && id !== WEGE) { const t = JSON.stringify(d); if (alt.some(a => t.includes(a))) nach.push({ k, id }); } }
  melde("Freigaben werden abgeglichen …"); try { await abgleichen(xs); } catch (e) { console.warn(e); abgeglichen = false; }
  n = 0; for (let i = 0; i < xs.length; i += 6) { melde(`Eintrag ${Math.min(i + 6, xs.length)} von ${xs.length} …`); await Promise.all(xs.slice(i, i + 6).map(x => speichern(x.k, x.id, x.d))); }
  for (const { k, id } of nach) if (S[k][id]) await speichern(k, id, ersetzen(S[k][id], um));
  if (um.size) await speichern("einstellungen", WEGE, { neu: { ...Object.fromEntries(Object.entries(S.einstellungen[WEGE]?.neu || {}).map(([a, n]) => [a, um.get(n) || n])), ...Object.fromEntries(um) } });
  return { eintraege: xs.length, dateien: hoch.length, fehlt, abgeglichen };
}
const wort = (n, e, m) => `${n} ${n === 1 ? e : m}`;
document.addEventListener("change", async (ev) => {
  const el = ev.target; if (el.dataset?.a !== "si-datei" || !el.files[0]) return; const datei = el.files[0]; el.value = "";
  if (!P.bereit) return toast("Die Daten sind noch nicht vollständig geladen. Bitte kurz warten.");
  let r; try { await K.beschaeftigt("sicher", async () => { melde("Sicherung wird gelesen …"); r = await lesen(datei); }); } catch (e) { return toast(P.fehlerText(e), 7000); } finally { ui.siStatus = ""; render(); }
  if (!r) return; const t = r.erstellt && !isNaN(Date.parse(r.erstellt)) ? new Date(r.erstellt).toLocaleString("de-CH", { dateStyle: "medium", timeStyle: "short" }) : "unbekannt";
  const kopf = `<h2>Sicherung einlesen</h2><p>Erstellt: ${esc(t)}. ${r.z ? wort(r.dateien.length, "Datei", "Dateien") : "Alte JSON-Sicherung ohne Dateien"}.${r.fehlt ? ` Beim Erstellen fehlten ${r.fehlt} Dateien.` : ""}</p>`;
  if (!r.neu.length && !r.anders.length && !r.weg) return dialog(`${kopf}<p>Alles aus der Sicherung ist unverändert in der App. Es gibt nichts zu tun.</p>`, null);
  dialog(`${kopf}<ul><li>${wort(r.neu.length, "Eintrag fehlt", "Einträge fehlen")} heute in der App</li><li>${wort(r.anders.length, "Eintrag ist", "Einträge sind")} heute anders als in der Sicherung</li><li>${r.ident} unverändert</li>${r.weg ? `<li>${wort(r.weg, "Datei fehlt", "Dateien fehlen")} in der App und ${r.weg === 1 ? "wird" : "werden"} zurückgeholt</li>` : ""}</ul>
    <label class="si-wahl"><input type="radio" name="si-m" value="neu" ${r.neu.length || r.weg ? "checked" : "disabled"}><span><strong>Nur Fehlendes ergänzen</strong><br>Holt Gelöschtes zurück. Was heute da ist, bleibt, wie es ist.</span></label>
    <label class="si-wahl"><input type="radio" name="si-m" value="alles" ${r.neu.length || r.weg ? "" : "checked"} ${r.anders.length ? "" : "disabled"}><span><strong>Auch Geändertes zurücksetzen</strong><br>${wort(r.anders.length, "Eintrag wird", "Einträge werden")} durch die Fassung der Sicherung ersetzt. Deine Änderungen seither gehen dort verloren. Erstelle vorher eine neue Sicherung.</span></label>
    <p class="mut klein-t">Es wird nichts gelöscht. Für die Klasse wird nichts freigegeben oder gesperrt.</p>`, (d) => {
    const alles = d.querySelector("[name=si-m]:checked")?.value === "alles";
    setTimeout(() => K.beschaeftigt("sicher", async () => {
      try { const e = await einlesen(r, alles); ui.siStatus = "";
        setTimeout(() => dialog(`<h2>Wiederhergestellt</h2><p>${wort(e.eintraege, "Eintrag", "Einträge")} und ${wort(e.dateien, "Datei", "Dateien")} eingelesen.</p>${e.fehlt.length ? `<p><strong>Diese Dateien fehlen in der Sicherung:</strong></p><ul>${e.fehlt.slice(0, 20).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${e.abgeglichen ? "" : "<p><strong>Keine Verbindung zu Supabase.</strong> Ob die Schalter im Tab «3 Unterricht» stimmen, konnte nicht geprüft werden. Lies die Sicherung später nochmals ein oder prüfe die Freigaben von Hand.</p>"}`, null), 60);
      } catch (e) { console.warn(e); ui.siStatus = ""; toast(P.fehlerText(e), 9000); }
    }), 0);
  }, "Einlesen");
});

// ---------- Karte in den Einstellungen ----------
function karte() {
  const b = ui.busy.sicher, z = S.einstellungen?.allgemein?.sicherungZuletzt;
  return `<p>Eine ZIP-Datei mit allen Daten und allen hochgeladenen Dateien. Du kannst sie hier wieder einlesen.</p>
    <p class="klein-t">Letzte Sicherung: <strong>${z && /^\d{4}-\d\d-\d\d$/.test(z) ? esc(P.fmtLang(z)) : "noch keine"}</strong></p>
    <label class="si-wahl"><input type="checkbox" id="si-html" checked ${b ? "disabled" : ""}><span>Unterlagen zusätzlich als HTML, damit du sie ohne Claude öffnen kannst</span></label>
    <div class="reihe"><button class="pri" data-a="si-erstellen" ${b ? "disabled" : ""}>${b ? '<span class="lade"></span> Läuft …' : "Vollständige Sicherung herunterladen"}</button>
    <label class="btn" style="margin:0;color:inherit${b ? ";opacity:.45;pointer-events:none" : ""}">Sicherung einlesen<input type="file" data-a="si-datei" accept=".zip,.json" hidden></label><button class="ghost" data-a="export" ${b ? "disabled" : ""}>Nur Daten (JSON)</button></div>
    <p class="klein-t" id="si-status" role="status" style="min-height:1.4em">${esc(ui.siStatus || "")}</p>
    <p class="mut klein-t">Die Sicherung enthält Lösungen: nicht öffentlich ablegen, auch nicht im Repo «Workflow». Abgaben der Klasse sind nicht dabei, sie liegen in Supabase.</p>`;
}
window.__SI = { ohneVerbindung, karte, erstellen, lesen, einlesen };
}

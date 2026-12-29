/* Planungs-App, Teil 14: Live-Statistik im Tab «3 Unterricht».
   Die Geräte senden beim Ausfüllen Zwischenstände (lernapp_zwischen, zufällige Kennung pro Blatt, nach 20 Stunden gelöscht).
   Hier wird alle 5 Sekunden nachgeschaut und pro Aufgabe gezählt. Es wird nur das eigene Feld neu gezeichnet. */
{
const P = window.__P, { S, ui, esc, speichern, aktionen, toast } = P, B = window.__BLATT;
const q = (s) => `'${String(s).replace(/'/g, "''")}'`, UUID_RE = /^[0-9a-f-]{36}$/;
const TAKT = 5000, MIND = 4, STUFEN = [50, 60, 70];
const schwelle = () => STUFEN.includes(+S.einstellungen.live?.schwelle) ? +S.einstellungen.live.schwelle : 60;
let lid = "", daten = null, zeit = 0, fehler = "", pech = 0, timer = 0, laeuft = false, pause = false, geputzt = false;
const aufgaben = new Map(), auf = new Set(), gemeldet = new Set(), besprochen = new Set();

function blaetter(id) {
  const da = new Map();
  for (const e of window.__UN.eintraege(id)) {
    const bid = e.art === "blatt" ? e.ref.slice(2) : e.dig ? e.dig.bid : "", b = S.blaetter[bid];
    if (b && UUID_RE.test(String(b.supabaseId))) da.set(bid, { bid, b, titel: e.titel, frei: !!e.frei && !!b.aktiv });
    if (b) for (const f of window.__FO.von(b)) if (UUID_RE.test(String(f.b.supabaseId))) da.set(f.id, { bid: f.id, b: f.b, stufe: f.s, titel: `Folgeblatt «${window.__FO.NAME[f.s]}»`, frei: !!e.frei && !!b.aktiv && !!f.b.aktiv });
  }
  return [...da.values()];
}
const offenDa = (id) => !!S.unterricht[id]?.aktiv && blaetter(id).some(x => x.frei);

// ---------- Auszählen ----------
// Halbfertiges zählt erst, wenn das Gerät schon bei einer späteren Aufgabe ist oder abgegeben hat
function fertig(p, l, x, z, i) {
  if (!x) return false;
  if (z.abgegeben || z.antworten.slice(i + 1).some(Boolean)) return true;
  if (p.typ === "luecke") return l.antworten.every((_, j) => String((x.t || [])[j] || "").trim());
  if (p.typ === "zuordnen") return p.links.every((_, j) => (x.z || [])[j] != null);
  if (p.typ === "mehrfach") return (x.is || []).length >= l.richtig.length;
  return true;
}
function zaehlen(b, zeilen) {
  const { pub, loes } = B.teilen((b.versionen && b.versionen[b.version || 1]) || b.aufgaben || []);
  return pub.map((p, i) => {
    const r = { p, l: loes[i], nr: p.nr || i + 1, richtig: 0, teils: 0, falsch: 0, offen: 0, ausgefuellt: 0, leer: 0, wahl: {}, fehler: {} };
    for (const z of zeilen) {
      const x = z.antworten[i];
      if (!fertig(p, loes[i], x, z, i)) { r.offen++; if (z.abgegeben) r.leer++; continue; }
      if (p.typ === "offen") { r.ausgefuellt++; continue; }
      const w = B.bewerte(p, loes[i], x), t = B.antwortText(p, x);
      if (w.p >= w.max) r.richtig++; else { w.p >= w.max / 2 ? r.teils++ : r.falsch++; r.fehler[t] = (r.fehler[t] || 0) + 1; }
      for (const j of p.typ === "auswahl" ? [x.i] : p.typ === "mehrfach" ? x.is || [] : []) r.wahl[j] = (r.wahl[j] || 0) + 1;
    }
    r.n = r.richtig + r.teils + r.falsch; r.quote = r.n ? Math.round(100 * r.falsch / r.n) : 0;
    r.achtung = r.n >= MIND && r.quote >= schwelle();
    return r;
  });
}

// Wie viele Abgaben welchen Vorschlag bekommen haben
function verteilung(x) {
  const v = x.z.filter(z => z.abgegeben).map(z => window.__FO.vorschlag(x.b, z.antworten)), N = window.__FO.NAME;
  const o = window.__FO.zaehlendOffen(x.b).length; if (o && !window.__FO.zaehlend(x.b).length) return "Der Vorschlag richtet sich nach den Freitexten.";
  return `Vorgeschlagen${o ? " (ohne Freitexte)" : ""}: ${v.filter(s => s === "leicht").length}× ${N.leicht}, ${v.filter(s => s === "schwer").length}× ${N.schwer}`;
}

// ---------- Anzeige ----------
const teil = (n, art) => n ? `<i class="lv-${art}" style="flex:${n} 1 0"></i>` : "";
function detail(r) {
  const p = r.p, zeile = (t, n, gut) => `<li>${gut ? "✓ " : ""}${esc(t)} <strong>${n}×</strong></li>`;
  const f = Object.entries(r.fehler).sort((a, b) => b[1] - a[1]).slice(0, 4);
  return `<div class="lv-detail"><p>${esc(p.frage || (p.teile || []).join(" ___ "))}</p>
    ${p.typ === "auswahl" || p.typ === "mehrfach" ? `<p class="klein-t mut">So wurde gewählt:</p><ul>${p.optionen.map((o, j) => zeile(o, r.wahl[j] || 0, p.typ === "auswahl" ? j === r.l.richtig : r.l.richtig.includes(j))).join("")}</ul>`
      : p.typ === "offen" ? `<p class="klein-t mut">Offene Antworten zählen nur als ausgefüllt. Den Text siehst du nach der Abgabe in der Auswertung.</p>`
      : f.length ? `<p class="klein-t mut">Häufigste falsche Antworten:</p><ul>${f.map(([t, n]) => zeile(t, n)).join("")}</ul>` : `<p class="klein-t mut">Noch keine falsche Antwort.</p>`}
    ${p.typ === "offen" ? "" : `<p class="klein-t">Lösung: ${esc(B.loesungText(p, r.l))}</p>`}${r.leer ? `<p class="klein-t">${r.leer}× leer abgegeben.</p>` : ""}</div>`;
}
function aufgabe(x, r, n) {
  const id = x.bid + ":" + (x.b.version || 1) + ":" + r.nr, an = auf.has(id), gesamt = r.p.typ === "offen" ? `${r.ausgefuellt} von ${n} ausgefüllt` : `${r.richtig} richtig · ${r.teils ? r.teils + " teilweise · " : ""}${r.falsch} falsch · ${r.offen} offen`;
  return `<li class="${r.achtung ? "lv-warn" : ""}"><button class="lv-zeile" data-a="lv-auf" data-v="${esc(id)}" aria-expanded="${an}"><b><span class="lv-w">Aufgabe </span>${r.nr}</b><span class="lv-balken" aria-hidden="true">${r.p.typ === "offen" ? teil(r.ausgefuellt, "text") : teil(r.richtig, "gut") + teil(r.teils, "teils") + teil(r.falsch, "falsch")}${teil(r.offen, "offen")}</span><span class="lv-zahl">${r.achtung ? `<strong>! ${r.quote} % falsch</strong> · ` : ""}${gesamt}</span></button>${an ? detail(r) : ""}</li>`;
}
function inhalt(id) {
  const bs = blaetter(id), an = offenDa(id), da = lid === id && daten;
  const teile = bs.map(x => ({ ...x, z: da ? daten.filter(z => z.blatt === x.b.supabaseId && z.version === (x.b.version || 1)) : [] })).filter(x => x.frei || x.z.length).map(x => ({ ...x, r: zaehlen(x.b, x.z) }));
  const warn = teile.flatMap(x => x.r.filter(r => r.achtung).map(r => ({ id: x.bid + ":" + (x.b.version || 1) + ":" + r.nr, x, r }))).filter(w => !besprochen.has(w.id));
  aufgaben.clear(); for (const w of warn) aufgaben.set(w.id, w.r);
  const stand = pause ? "Angehalten" : fehler ? "" : !an ? "Kein Arbeitsblatt freigegeben" : zeit ? "Live" : "Wird geladen …";
  return { warn, html: `<div class="reihe zwischen"><h2>Live-Statistik</h2><div class="reihe"><span class="chip ${stand === "Live" ? "gehalten" : ""}">${stand || "Unterbrochen"}</span>${window.__HILFE_LINK ? window.__HILFE_LINK("live") : ""}</div></div>
    ${fehler ? `<p class="hinweis">${esc(fehler)} Nächster Versuch von selbst.${zeit ? ` Stand ${new Date(zeit).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" })}.` : ""}</p>` : ""}
    ${window.__BE?.gestoppt(id) ? `<div class="lv-alarm"><div><strong>Stopp ist auf dem Beamer.</strong> Der Timer steht.</div><button class="klein pri" data-a="lv-weiter">Weiter arbeiten</button></div>` : ""}
    ${warn.map(w => `<div class="lv-alarm"><div><strong>Achtung, Aufgabe ${w.r.nr}${teile.length > 1 ? ` (${esc(w.x.titel)})` : ""}:</strong> ${w.r.falsch} von ${w.r.n} falsch</div><div class="reihe">${auf.has(w.id) ? "" : `<button class="klein" data-a="lv-auf" data-v="${esc(w.id)}">Ansehen</button>`}${window.__BE ? `<button class="klein" data-a="lv-stopp" data-v="${esc(w.id)}">Stopp</button>` : ""}<button class="klein" data-a="lv-ok" data-v="${esc(w.id)}">Besprochen</button></div></div>`).join("")}
    ${teile.length && teile.some(x => !x.z.length) ? `<p class="klein-t mut">${((o) => o.length === teile.length ? "Noch kein Gerät hat ein Arbeitsblatt geöffnet." : `Noch nicht geöffnet: ${o.map(x => esc(x.titel)).join(", ")}`)(teile.filter(x => !x.z.length))}</p>` : ""}
    ${teile.filter(x => x.z.length || (da && kreuze[x.b.supabaseId]?.n)).map(x => { const n = x.z.length, ab = x.z.filter(z => z.abgegeben).length;
      return `<h3>${esc(x.titel)}</h3><p class="klein-t">${n ? `${n} ${n === 1 ? "Gerät" : "Geräte"}, ${ab} abgegeben` : ""}${ab && window.__FO.bereit(x.b) ? `<br>${verteilung(x)}` : ""}</p>${n ? `<ol class="lv">${x.r.map(r => aufgabe(x, r, n)).join("")}</ol>` : ""}${da ? kreuzHtml(x.b, kreuze[x.b.supabaseId]) : ""}`; }).join("")}
    ${teile.some(x => x.z.length) ? `<p class="klein-t mut lv-legende"><i class="lv-gut"></i> richtig <i class="lv-teils"></i> teilweise <i class="lv-falsch"></i> falsch <i class="lv-offen"></i> noch offen</p>` : ""}
    <div class="reihe klein-t"><label class="reihe" for="lv-s" style="color:inherit">Achtung ab <select id="lv-s" data-a="lv-schwelle" style="width:auto">${STUFEN.map(s => `<option value="${s}" ${s === schwelle() ? "selected" : ""}>${s} % falsch</option>`).join("")}</select></label>${an ? `<button class="klein ghost" data-a="lv-pause">${pause ? "Weiter" : "Anhalten"}</button>` : ""}</div>` };
}
// Platz im Tab; nur wenn die Lektion ein ausfüllbares Arbeitsblatt hat, das schon freigegeben war
const karte = (id) => blaetter(id).length ? `<section class="karte" id="un-live" data-lid="${esc(id)}"></section>` : "";
let gezeigt = "", rolle = 0;
function zeichnen() {
  const el = document.getElementById("un-live"); if (!el) return;
  const id = el.dataset.lid, { html, warn } = inhalt(id);
  if (html !== gezeigt || !el.firstChild) {
    const akt = document.activeElement, spur = el.contains(akt) ? [akt.dataset.a, akt.dataset.v] : null;
    if (spur && akt.tagName === "SELECT") return; // offene Auswahl nicht zuklappen
    const frisch = !el.firstChild; el.innerHTML = gezeigt = html;
    if (frisch) { el.scrollTop = rolle; el.addEventListener("scroll", () => { rolle = el.scrollTop; }, { passive: true }); } // Neuzeichnen der App behält die Stelle

    if (spur) [...el.querySelectorAll("[data-a]")].find(k => k.dataset.a === spur[0] && k.dataset.v === spur[1])?.focus({ preventScroll: true });
  }
  if (lid === id && zeit) for (const w of warn) if (!gemeldet.has(w.id)) { gemeldet.add(w.id); toast(`Achtung: Bei Aufgabe ${w.r.nr} sind ${w.r.falsch} von ${w.r.n} Antworten falsch.`, 9000); }
}

// ---------- Kreuze in Tabellen (Ampel): nur Summen ----------
// Supabase zählt zusammen. Einzelne Geräte kommen nie hierher, und unter KMIN Geräten auch keine Summen.
const KMIN = 5; let kreuze = {};
const kreuzMat = (b) => { const m = b?.materialId && S.material[b.materialId]; return m && window.__D.hatKaesten(m) ? m : null; };
async function kreuzeHolen(bs) {
  const ids = bs.filter(b => kreuzMat(b) && UUID_RE.test(String(b.supabaseId))).map(b => b.supabaseId); if (!ids.length) return {};
  const r = await window.__AUSW.sql(`select x.blatt, count(*)::int as n, case when count(*) >= ${KMIN} then (select jsonb_object_agg(s.k, s.c) from (select v as k, count(*)::int as c from public.lernapp_kreuze y, jsonb_array_elements_text(y.kreuze) v where y.blatt = x.blatt group by v) s) end as summen from public.lernapp_kreuze x where x.blatt in (${ids.map(q).join(", ")}) group by x.blatt`);
  return Object.fromEntries(r.map(z => { let s = z.summen; if (typeof s === "string") try { s = JSON.parse(s); } catch { s = null; } return [z.blatt, { n: Number(z.n) || 0, s }]; }));
}
function kreuzHtml(b, d) {
  const m = kreuzMat(b); if (!m) return ""; const n = d?.n || 0;
  return `<div class="lv-kreuze"><h4>Kreuze der Klasse</h4>${n < KMIN || !d.s ? `<p class="klein-t">${n ? `${n} ${n === 1 ? "Gerät hat" : "Geräte haben"} angekreuzt.` : "Noch keine Kreuze."} Das Ergebnis erscheint ab ${KMIN} Geräten, damit niemand erkennbar ist.</p>`
    : `<p class="klein-t">${n} Geräte haben angekreuzt.</p>${window.__D.kreuzListe(m).map(t => `<ul class="lv">${t.zeilen.map(z => { const f = z.felder.map(x => ({ ...x, c: Number(d.s[x.key]) || 0 }));
      return `<li><div class="lv-zeile lv-kz"><b>${esc(z.name)}</b><span class="lv-balken" aria-hidden="true">${f.map(x => x.c ? `<i style="flex:${x.c} 1 0;background:${x.farbe || "var(--mut,#777)"}"></i>` : "").join("")}</span><span class="lv-zahl">${f.map(x => `${x.c} ${esc(x.titel)}`).join(" · ")}</span></div></li>`; }).join("")}</ul>`).join("")}`}</div>`;
}

// ---------- Nachschauen ----------
const sichtbar = () => { const el = document.getElementById("un-live"); return el && !document.hidden ? el.dataset.lid : ""; };
function planen(ms) { clearTimeout(timer); timer = setTimeout(holen, ms); }
async function holen() {
  clearTimeout(timer); const id = sichtbar(); if (!id || laeuft || pause) return;
  const ids = blaetter(id).map(x => x.b.supabaseId); if (!ids.length) return;
  laeuft = true;
  try {
    if (!geputzt) { await window.__AUSW.sql(`delete from public.lernapp_zwischen where geaendert < now() - interval '20 hours' returning version`); geputzt = true; }
    const r = await window.__AUSW.sql(`select blatt, version, antworten, abgegeben from public.lernapp_zwischen where blatt in (${ids.map(q).join(", ")}) and geaendert > now() - interval '20 hours' order by blatt, geraet limit 600`);
    const kr = await kreuzeHolen(blaetter(id).map(x => x.b));
    if (id === sichtbar()) {
      kreuze = kr;
      daten = r.map(z => { let a = z.antworten; if (typeof a === "string") try { a = JSON.parse(a); } catch { a = []; } return { blatt: z.blatt, version: Number(z.version), antworten: Array.isArray(a) ? a : [], abgegeben: z.abgegeben === true || z.abgegeben === "true" }; });
      lid = id; zeit = Date.now(); fehler = ""; pech = 0;
    }
  } catch (e) { pech++; fehler = P.fehlerText(e) || "Die Live-Statistik lässt sich nicht laden."; }
  laeuft = false; zeichnen();
  const jetzt = sichtbar(); if (jetzt && (offenDa(jetzt) || pech)) planen(jetzt !== lid && !pech ? 0 : Math.min(60000, TAKT * 2 ** pech));
}
// Nach jedem Neuzeichnen der App
function nachRender() {
  const id = document.getElementById("un-live")?.dataset.lid; if (!id) { clearTimeout(timer); return; }
  if (id !== lid) { daten = null; zeit = 0; fehler = ""; pech = 0; lid = id; rolle = 0; }
  zeichnen(); if (!laeuft) planen(zeit ? Math.max(0, TAKT - (Date.now() - zeit)) : 0);
}
document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(timer); else if (sichtbar()) holen(); });

aktionen["lv-auf"] = (el) => { const v = el.dataset.v; auf.has(v) ? auf.delete(v) : auf.add(v); zeichnen(); };
aktionen["lv-ok"] = (el) => { besprochen.add(el.dataset.v); zeichnen(); };
// «Stopp»: Ampel rot und Aufgabe ohne Lösung auf dem Beamer. Nur auf Klick
aktionen["lv-stopp"] = (el) => { const r = aufgaben.get(el.dataset.v); if (!r || !lid) return; const p = r.p, o = (p.optionen || []).map(x => "–  " + (x?.text ?? x)), l = (p.teile || []).join(" ____ ");
  if (window.__BE.stopp(lid, [`Aufgabe ${r.nr}`, p.frage, l, ...o].filter(Boolean).join("\n").slice(0, 700))) { zeichnen(); toast("Der Beamer zeigt Stopp und die Aufgabe. Auf den Geräten ändert sich nichts.", 6000); } };
aktionen["lv-weiter"] = () => { window.__BE.stopp(lid, ""); zeichnen(); };
aktionen["lv-pause"] = () => { pause = !pause; zeichnen(); if (!pause) holen(); };
document.addEventListener("change", (ev) => { if (ev.target.dataset?.a !== "lv-schwelle") return; const v = +ev.target.value; ev.target.blur(); Promise.resolve(speichern("einstellungen", "live", { ...(S.einstellungen.live || {}), schwelle: v })).then(zeichnen).catch(e => toast(P.fehlerText(e))); });
window.__LV = { kreuzeHolen, kreuzHtml, karte, nachRender, holen };
}

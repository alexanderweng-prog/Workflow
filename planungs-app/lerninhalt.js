/* Teil 7: Lern-App-Inhalte pro Lektion (Lernkarten, Übungen, Sortieraufgabe) und Bereich pro Kapitel (aktuell / Repetition).
   Einziger Weg in die Lern-App: Supabase, nur mit Klassenlink. Vor der Lektion im Tab «2 Material» erstellen und freigeben,
   nach der Lektion im Tab «5 Veröffentlichen» Ergänzungen aus der Nachbesprechung. */
{
"use strict";
const P = window.__P;
const { S, ui, aktionen, speichern, liste, render, esc, toast, heute, neueId, dialog } = P;
const lektionId = () => location.hash.startsWith("#l-") ? location.hash.slice(3) : "";
const loeschen = (koll, id) => P.loeschen(koll, id);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const q = (s) => "'" + String(s ?? "").replace(/\u0000/g, "").replace(/'/g, "''") + "'";
const sql = (x) => window.__AUSW.sql(x);
const K = () => window.__K;

const vonLektion = (lid) => liste("lerninhalte", x => x.lektionId === lid)[0];
const stand = (x) => JSON.stringify(x.inhalt);
const geaendert = (x) => x.supabaseId && x.freigabeStand !== stand(x);
const status = (x) => !x ? "" : x.supabaseId && x.aktiv ? (geaendert(x) ? "freigegeben, mit Änderungen" : `in der Lern-App (Version ${x.version || 1})`) : x.supabaseId ? "zurückgezogen" : "Entwurf";
const sortierOk = (s) => s && s.titel && Array.isArray(s.kategorien) && s.kategorien.length >= 2 && s.kategorien.length <= 4 && s.kategorien.every(c => c.name && (c.begriffe || []).length);
const kartenOk = (c) => c && c.titel && c.text;

function richtigText(u) {
  if (u.typ === "auswahl") return (u.optionen || [])[u.richtig] || "";
  if (u.typ === "mehrfach") return (u.richtig || []).map(i => (u.optionen || [])[i]).join(", ");
  if (u.typ === "zuordnen") return (u.paare || []).map(p => `${p.links} → ${p.rechts}`).join("; ");
  return u.musterloesung || "";
}
function vorschau(x, lid, bearbeitbar) {
  const i = x.inhalt || {}, ks = i.kapitel?.karten || [], us = i.uebungen || [], ss = i.sortieren || [];
  const weg = (art, n) => bearbeitbar ? ` <button class="klein ghost" data-a="li-weg" data-v="${art}" data-i="${n}" aria-label="Entfernen">✕</button>` : "";
  return `<p class="klein-t mut">${i.kapitel?.icon || "📘"} Kapitel «${esc(i.kapitel?.titel || "")}» (<code>${esc(i.kapitel?.id || "")}</code>) · ${ks.length} Karten · ${us.length} Übungen · ${ss.length} Sortieraufgaben</p>
  ${ks.length ? `<h3>Lernkarten</h3>${ks.map((c, n) => `<p class="klein-t"><strong>${esc(c.titel)}:</strong> ${esc(c.text)}${c.merksatz ? ` <em>(${esc(c.merksatz)})</em>` : ""}${weg("karte", n)}</p>`).join("")}` : ""}
  ${us.length ? `<h3>Übungen</h3><ol class="klein-t">${us.map((u, n) => `<li>${esc(u.frage)}${weg("uebung", n)}<br><span class="mut">✓ ${esc(richtigText(u))}${u.erklaerung ? `<br>Erklärung: ${esc(u.erklaerung)}` : ""}</span></li>`).join("")}</ol>` : ""}
  ${ss.length ? `<h3>Sortieren</h3>${ss.map((s, n) => `<p class="klein-t"><strong>${esc(s.titel)}:</strong> ${s.kategorien.map(c => `${esc(c.name)} (${(c.begriffe || []).map(esc).join(", ")})`).join(" · ")}${weg("sortieren", n)}</p>`).join("")}` : ""}`;
}

// ---------- Tab «2 Material»: vor der Lektion ----------
function vorher(lid) {
  const l = S.lektionen[lid], k = S.klassen[l.klasseId] || {}, t = P.themaVon(l), x = vonLektion(lid);
  if (!P.lernapp(k)) return "";
  const kopf = `<div class="reihe zwischen"><h2>Lern-App für diese Lektion</h2>${window.__HILFE_LINK ? window.__HILFE_LINK("lerninhalt") : ""}</div>`;
  if (!t) return `<section class="karte" style="margin-bottom:18px">${kopf}<p class="mut">Zuerst ein Thema wählen (Tab «1 Planung»): Es bestimmt das Kapitel der Lern-App.</p></section>`;
  const busy = ui.busy["li" + lid], auf = !x || !!ui.liAuf?.[lid];
  if (!auf) { const i = x.inhalt || {}, z = (n, e, m) => n ? `${n} ${n === 1 ? e : m}` : "", kontr = window.__PR.kurz("l:" + x.id); // zugeklappt: nur Stand und Freigabe
    return `<section class="karte" id="li-karte" style="margin-bottom:18px">${kopf}
    <div class="reihe zwischen"><p style="margin:0"><span class="chip">${esc(status(x))}</span> <span class="klein-t mut">${[z(i.kapitel?.karten?.length, "Karte", "Karten"), z(i.uebungen?.length, "Übung", "Übungen"), z(i.sortieren?.length, "Sortieraufgabe", "Sortieraufgaben")].filter(Boolean).join(" · ") || "leer"}</span></p><button class="klein" data-a="li-auf" aria-expanded="false">Ansehen</button></div>
    ${kontr ? `<p class="klein-t" style="margin:8px 0 0">${esc(kontr.replace(" (im Tab «2 Material» oder beim Blatt)", ""))}</p>` : ""}${busy ? `<p role="status"><span class="lade"></span> Claude arbeitet …</p>` : ""}
    <div class="reihe" style="margin-top:10px">${freigabeKnoepfe(x, k)}</div></section>`; }
  return `<section class="karte" id="li-karte" style="margin-bottom:18px">${kopf}
    <p class="klein-t">Lernkarten, Übungen und Sortieraufgabe für das Kapitel «${esc(t.titel)}», damit die Klasse schon in der Lektion damit arbeiten kann.</p>
    ${x ? `<div class="reihe zwischen"><p style="margin:0"><span class="chip">${esc(status(x))}</span></p><button class="klein" data-a="li-auf" aria-expanded="true">Zuklappen</button></div>${window.__PR.kasten("lerninhalte", x.id, x.inhalt)}${vorschau(x, lid, true)}` : ""}
    <div class="feld" style="margin-top:8px"><label for="li-wunsch">${x ? "Überarbeiten: was soll Claude ändern?" : "Wünsche an Claude (optional)"}</label><input id="li-wunsch" placeholder="${x ? "z. B. zwei Fragen einfacher, eine Zuordnung mehr" : "z. B. 8 Übungen, einfache Sprache"}"></div>
    <div class="reihe">
      <button class="${x ? "" : "pri"}" data-a="li-ki" ${busy ? "disabled" : ""}>${busy ? '<span class="lade"></span> Claude arbeitet …' : x ? "Mit Claude überarbeiten" : "Lern-App-Inhalte mit Claude erstellen"}</button>
      ${x ? freigabeKnoepfe(x, k) : ""}
    </div>
    ${x && !k.lernCode ? `<p class="hinweis">Die Klasse hat noch keinen Klassencode. Zuerst in der Klasse → Tab «Lern-App-Auswertung» einen Code erstellen und den Link der Klasse geben.</p>` : ""}
    ${x ? `<p class="mut klein-t">Freigegebene Inhalte erscheinen sofort in der Lern-App, aber nur auf Geräten, die den Link mit Klassencode geöffnet haben (beim nächsten Öffnen der Lern-App).</p>` : ""}
  </section>`;
}
function freigabeKnoepfe(x, k) {
  const leer = !(x.inhalt?.kapitel?.karten?.length || x.inhalt?.uebungen?.length || x.inhalt?.sortieren?.length);
  const fertig = x.supabaseId && x.aktiv && !geaendert(x);
  return `<button class="pri" data-a="li-frei" ${!k.lernCode || leer || fertig || ui.busy["lif" + x.id] ? "disabled" : ""}>${ui.busy["lif" + x.id] ? "Wird freigegeben …" : fertig ? "In der Lern-App ✓" : x.supabaseId && x.aktiv ? `Änderungen freigeben` : x.supabaseId ? "Wieder freigeben" : "Für die Lern-App freigeben"}</button>
    ${x.supabaseId && x.aktiv ? `<button data-a="li-zurueck">Zurückziehen</button>` : ""}
    <button class="ghost" data-a="li-loeschen">Löschen</button>`;
}

// ---------- Tab «5 Veröffentlichen»: nach der Lektion ----------
function nachher(lid) {
  const l = S.lektionen[lid], k = S.klassen[l.klasseId] || {}, x = vonLektion(lid), v = ui.liVorschlag?.[lid];
  if (!P.lernapp(k)) return `<p class="mut">Für ${esc(P.klassenName(k))} ist keine Lern-App eingetragen (Klasse → Einstellungen).</p>`;
  if (!x) return `<p class="mut">Für diese Lektion gibt es noch keine Lern-App-Inhalte. Erstellen: Tab «2 Material» → «Lern-App für diese Lektion».</p> <button class="klein" data-a="ltab" data-v="material">Zum Material</button>`;
  const fb = l.feedback || {};
  const busy = ui.busy["lin" + lid];
  return `<p><span class="chip">${esc(status(x))}</span></p>${window.__PR.kasten("lerninhalte", x.id, x.inhalt)}
    <p class="klein-t">Nach der Lektion: Claude prüft anhand der Nachbesprechung, was fehlt oder geändert werden sollte (z. B. Stoff, der offen blieb).</p>
    ${!fb.erreicht && !fb.offen ? `<p class="mut klein-t">Noch keine Nachbesprechung. Ergänzungen sind auch ohne möglich, werden aber ungenauer.</p>` : ""}
    <button data-a="li-ergaenzen" ${busy ? "disabled" : ""}>${busy ? '<span class="lade"></span> Claude prüft …' : "Ergänzungen vorschlagen"}</button>
    ${v ? `<div class="hinweis" style="margin-top:12px"><p><strong>Vorschlag von Claude</strong></p><p>${esc(v.begruendung)}</p>
      ${v.karten.length ? `<p class="klein-t"><strong>Neue Karten:</strong> ${v.karten.map(c => esc(c.titel)).join(", ")}</p>` : ""}
      ${v.uebungen.length ? `<p class="klein-t"><strong>Neue Übungen:</strong></p><ol class="klein-t">${v.uebungen.map(u => `<li>${esc(u.frage)} <span class="mut">✓ ${esc(richtigText(u))}</span></li>`).join("")}</ol>` : ""}
      ${v.sortieren.length ? `<p class="klein-t"><strong>Neue Sortieraufgabe:</strong> ${v.sortieren.map(s => esc(s.titel)).join(", ")}</p>` : ""}
      ${v.entfernen.length ? `<p class="klein-t"><strong>Entfernen:</strong> ${v.entfernen.map(i => esc(x.inhalt.uebungen[i]?.frage || "")).join("; ")}</p>` : ""}
      ${!v.karten.length && !v.uebungen.length && !v.sortieren.length && !v.entfernen.length ? `<p class="klein-t">Keine Änderungen nötig.</p>` : `<div class="reihe"><button class="pri" data-a="li-erg-ueb">Übernehmen</button><button class="ghost" data-a="li-erg-weg">Verwerfen</button></div>`}</div>` : ""}
    <div class="reihe" style="margin-top:12px">${freigabeKnoepfe(x, k)}</div>
`;
}

// ---------- Claude ----------
function grundlage(l, k, t) {
  const ms = liste("material", m => m.lektionId === l.id && m.inhalt && !P.NUR_LP.has(m.art)).map(m => `${P.MATERIALARTEN[m.art]} «${m.titel}»: ${JSON.stringify(m.inhalt, (k, v) => k === "bild" || k === "video" ? undefined : v).slice(0, 5000)}`);
  return `${K().klasseText(k)}
Thema (= Kapitel der App): ${t.titel}
Lektion ${l.datum}: ${l.titel || ""}
Lernziele:
${l.ziele || l.ziel || "(keine)"}
Ablauf:
${K().phasenText(l)}
Material:
${ms.join("\n") || "(keins)"}`;
}
const FORMAT = `Typen der Übungen: "auswahl" (optionen, richtig = Index ab 0), "mehrfach" (optionen, richtig = Liste von Indizes), "zuordnen" (paare mit links/rechts, rechte Seiten verschieden), höchstens 1 "offen" (musterloesung). Jede Übung mit kurzer "erklaerung".
Sortieraufgabe: titel, 2 bis 4 kategorien mit name und begriffe (mind. 4 Begriffe insgesamt), nur wenn das Thema sich eignet.`;
function bereinigen(r, alt) {
  const uebungen = (r.uebungen || []).filter(K().pruefeFrage).slice(0, 30);
  return {
    kapitel: { ...(alt?.kapitel || {}), icon: r.icon || alt?.kapitel?.icon || "📘", karten: (r.karten || []).filter(kartenOk).slice(0, 12).map(c => ({ titel: String(c.titel), text: String(c.text), ...(c.merksatz ? { merksatz: String(c.merksatz) } : {}) })) },
    uebungen, sortieren: (r.sortieren || []).filter(sortierOk).slice(0, 3), verworfen: (r.uebungen || []).length - uebungen.length
  };
}

aktionen["li-auf"] = () => { const lid = lektionId(); (ui.liAuf ||= {})[lid] = !ui.liAuf[lid]; render(); document.querySelector("[data-a=li-auf]")?.focus({ preventScroll: true }); };
aktionen["li-ki"] = () => {
  const lid = lektionId(), wunsch = document.getElementById("li-wunsch")?.value.trim() || "";
  const l = { id: lid, ...S.lektionen[lid] }, k = S.klassen[l.klasseId], t = P.themaVon(l), x = vonLektion(lid);
  if (!t) return;
  return K().beschaeftigt("li" + lid, async () => {
    const { r, pruefen } = await window.__PR.frage(x
      ? `Überarbeite die Inhalte einer Lern-App für eine Lektion. ${window.__PR.REGELN_KLASSE}
${grundlage(l, k, t)}
Bisherige Inhalte (JSON): ${JSON.stringify({ icon: x.inhalt.kapitel.icon, karten: x.inhalt.kapitel.karten, uebungen: x.inhalt.uebungen, sortieren: x.inhalt.sortieren }).slice(0, 12000)}
Änderungswunsch der Lehrperson: ${wunsch || "Prüfe Qualität und Verständlichkeit, ändere nur, was nötig ist."}
${FORMAT}
Antworte nur mit JSON, mit allen Inhalten (auch den unveränderten): {"icon":"📘","karten":[...],"uebungen":[...],"sortieren":[...]}`
      : `Erstelle Inhalte für eine Lern-App (Lernkarten, Übungsfragen, Sortieraufgabe) für eine Lektion, die noch stattfindet. Die Lernenden nutzen die App schon in der Lektion und danach zum Üben. ${window.__PR.REGELN_KLASSE}
${grundlage(l, k, t)}
${wunsch ? "Wünsche der Lehrperson: " + wunsch : ""}
Regeln:
- 1 bis 4 Lernkarten (titel, text, merksatz) zum Stoff der Lektion, passend zum geplanten Ablauf.
- 6 bis 10 Übungen, gemischt, vom Einfachen zum Schwierigen, nur zu den Lernzielen.
${FORMAT}
- icon: ein passendes Emoji für das Kapitel.
Antworte nur mit JSON: {"icon":"📘","karten":[{"titel":"...","text":"...","merksatz":"..."}],"uebungen":[{"typ":"auswahl","frage":"...","optionen":["..."],"richtig":0,"erklaerung":"..."}],"sortieren":[]}`);
    const b = bereinigen(r, x?.inhalt); (ui.liAuf ||= {})[lid] = true; // neu erstellt: gleich zum Prüfen offen
    const inhalt = { kapitel: { id: P.kapId(t.kapitelId || t.titel), titel: t.titel, icon: b.kapitel.icon, karten: b.kapitel.karten }, uebungen: b.uebungen, sortieren: b.sortieren };
    const id = x?.id || neueId();
    await speichern("lerninhalte", id, { ...(x || { lektionId: lid, klasseId: l.klasseId, erstellt: Date.now() }), ...(x ? { vorher: x.inhalt } : {}), inhalt, pruefen: window.__PR.dazu(x?.pruefen, pruefen) });
    if (b.verworfen) toast(`${b.verworfen} fehlerhafte Frage${b.verworfen > 1 ? "n" : ""} aussortiert.`);
  });
};
aktionen["li-weg"] = async (el) => {
  const x = structuredClone(vonLektion(lektionId())); if (!x) return;
  const n = +el.dataset.i;
  if (el.dataset.v === "karte") x.inhalt.kapitel.karten.splice(n, 1);
  else if (el.dataset.v === "uebung") x.inhalt.uebungen.splice(n, 1);
  else x.inhalt.sortieren.splice(n, 1);
  await speichern("lerninhalte", x.id, x); render();
};

async function freigeben(lid) {
  const x = vonLektion(lid), l = S.lektionen[lid], k = S.klassen[l.klasseId];
  if (!x || !k?.lernCode) throw new Error("Zuerst einen Klassencode erstellen.");
  {
    const json = q(JSON.stringify({ ...x.inhalt, kapitel: { ...x.inhalt.kapitel, id: P.kapId(x.inhalt.kapitel?.id || x.inhalt.kapitel?.titel) } })) + "::jsonb";
    let id = x.supabaseId, version = x.version || 1;
    if (id && x.code === k.lernCode && UUID_RE.test(String(id))) {
      const neu = x.aktiv && geaendert(x) ? version + 1 : version;
      await sql(`update public.lernapp_inhalte set inhalt = ${json}, datum = ${q(l.datum)}::date, version = ${neu}, aktiv = true where id = ${q(id)} and klasse = ${q(k.lernCode)} returning id`);
      version = neu;
    } else {
      const z = await sql(`insert into public.lernapp_inhalte (klasse, datum, inhalt) values (${q(k.lernCode)}, ${q(l.datum)}::date, ${json}) returning id`);
      id = z[0]?.id; version = 1;
      if (!UUID_RE.test(String(id))) throw new Error("Supabase hat keine Kennung zurückgegeben.");
    }
    await speichern("lerninhalte", x.id, { ...vonLektion(lid), supabaseId: id, code: k.lernCode, aktiv: true, version, freigabeStand: stand(x), freigegeben: heute() });
    // Neue Inhalte zu einem Thema in der Repetition: Thema kommt wieder in den aktuellen Bereich
    const tid = l.themaId, t = tid && S.themen[tid], zurueck = !!t && t.bereich === "repetition";
    if (zurueck) await speichern("themen", tid, { ...t, bereich: "aktuell" });
    if (t) await bereichSetzen(l.klasseId, [{ ...S.themen[tid] }]);
    return zurueck;
  }
}
aktionen["li-frei"] = async () => {
  const lid = lektionId(), x = vonLektion(lid); if (!x) return;
  ui.busy["lif" + x.id] = true; render();
  try {
    toast(await freigeben(lid) ? "Freigegeben. Das Thema ist wieder «aktuell» statt in der Repetition." : "Freigegeben. Die Lern-App zeigt die Inhalte beim nächsten Öffnen.");
  } catch (e) { toast(e.message, 6000); }
  finally { ui.busy["lif" + x.id] = false; render(); }
};
async function zurueckziehen(lid) {
  const x = vonLektion(lid); if (!x || !UUID_RE.test(String(x.supabaseId))) return;
  await sql(`update public.lernapp_inhalte set aktiv = false where id = ${q(x.supabaseId)} returning id`); await speichern("lerninhalte", x.id, { ...x, aktiv: false });
}
aktionen["li-zurueck"] = async () => {
  try { await zurueckziehen(lektionId()); toast("Zurückgezogen."); render(); }
  catch (e) { toast(e.message, 6000); }
};
aktionen["li-loeschen"] = () => {
  const x = vonLektion(lektionId()); if (!x) return;
  dialog(`<h2>Lern-App-Inhalte löschen?</h2><p>${x.supabaseId ? "Sie verschwinden auch aus der Lern-App (beim nächsten Öffnen)." : "Der Entwurf wird gelöscht."}</p>`, async () => {
    if (x.supabaseId && UUID_RE.test(String(x.supabaseId))) await sql(`delete from public.lernapp_inhalte where id = ${q(x.supabaseId)} returning id`);
    await loeschen("lerninhalte", x.id); render();
  }, "Löschen");
};

aktionen["li-ergaenzen"] = () => {
  const lid = lektionId(), l = { id: lid, ...S.lektionen[lid] }, k = S.klassen[l.klasseId], t = P.themaVon(l), x = vonLektion(lid);
  if (!x || !t) return;
  return K().beschaeftigt("lin" + lid, async () => {
    const fb = l.feedback || {};
    const { r, pruefen } = await window.__PR.frage(`Die Lektion ist vorbei. Prüfe, ob die Inhalte der Lern-App zur Lektion ergänzt oder angepasst werden sollten. ${window.__PR.REGELN_KLASSE}
${grundlage(l, k, t)}
Nachbesprechung: erreicht: ${fb.erreicht || "?"}; offen geblieben: ${fb.offen || "?"}; Notizen: ${fb.notiz || fb.text || "-"}
Bisherige Übungen (Index: Frage): ${x.inhalt.uebungen.map((u, i) => `${i}: ${u.frage}`).join(" | ") || "(keine)"}
Bisherige Karten: ${x.inhalt.kapitel.karten.map(c => c.titel).join(", ") || "(keine)"}
Schlage nur vor, was nötig ist: neue Karten/Übungen zu Stoff, der offen blieb oder anders als geplant behandelt wurde; Übungen entfernen, deren Stoff nicht drankam. Keine Doppel zu bestehenden Fragen.
${FORMAT}
Antworte nur mit JSON: {"karten":[],"uebungen":[],"sortieren":[],"entfernen":[Indizes bisheriger Übungen],"begruendung":"1-3 Sätze"}`);
    const b = bereinigen(r, x.inhalt);
    (ui.liVorschlag ||= {})[lid] = { karten: b.kapitel.karten, uebungen: b.uebungen, sortieren: b.sortieren,
      entfernen: [...new Set((r.entfernen || []).map(Number))].filter(i => Number.isInteger(i) && i >= 0 && i < x.inhalt.uebungen.length), begruendung: String(r.begruendung || ""), pruefen };
  });
};
aktionen["li-erg-ueb"] = async () => {
  const lid = lektionId(), v = ui.liVorschlag?.[lid], x = structuredClone(vonLektion(lid)); if (!v || !x) return;
  const norm = (s) => String(s || "").trim().toLowerCase();
  const vorher = structuredClone(x.inhalt);
  x.inhalt.uebungen = x.inhalt.uebungen.filter((u, i) => !v.entfernen.includes(i));
  const fr = new Set(x.inhalt.uebungen.map(u => norm(u.frage)));
  x.inhalt.uebungen.push(...v.uebungen.filter(u => !fr.has(norm(u.frage))));
  const kt = new Set(x.inhalt.kapitel.karten.map(c => norm(c.titel)));
  x.inhalt.kapitel.karten.push(...v.karten.filter(c => !kt.has(norm(c.titel))));
  const st = new Set(x.inhalt.sortieren.map(s => norm(s.titel)));
  x.inhalt.sortieren.push(...v.sortieren.filter(s => !st.has(norm(s.titel))));
  delete ui.liVorschlag[lid];
  await speichern("lerninhalte", x.id, { ...x, vorher, pruefen: window.__PR.dazu(x.pruefen, v.pruefen) });
  toast(x.supabaseId && x.aktiv ? "Übernommen. Jetzt «Änderungen freigeben»." : "Übernommen."); render();
};
aktionen["li-erg-weg"] = () => { delete ui.liVorschlag[lektionId()]; render(); };

// ---------- Kapitel: aktuell / Repetition ----------
// Gilt pro Klasse; ohne Klassencode nur lokal gespeichert, beim Erstellen des Codes nachgetragen.
async function bereichSetzen(kid, themen) {
  const k = S.klassen[kid]; if (!k?.lernCode || !P.lernapp(k)) return false;
  const zeilen = themen.filter(t => t.kapitelId).map(t => `(${q(k.lernCode)}, ${q(P.kapId(t.kapitelId))}, ${q(t.bereich === "repetition" ? "repetition" : "aktuell")}, now())`);
  if (!zeilen.length) return true;
  await sql(`insert into public.lernapp_kapitel (klasse, kapitel, bereich, geaendert) values ${zeilen.join(", ")} on conflict (klasse, kapitel) do update set bereich = excluded.bereich, geaendert = now() returning kapitel`);
  return true;
}
const alleBereiche = (kid) => bereichSetzen(kid, liste("themen", t => t.klasseId === kid));

// ---------- Nächtliche Sicherung der Supabase-Daten (GitHub, privates Repo) ----------
// Die App erzeugt einen zufälligen Schlüssel und speichert in Supabase nur dessen SHA-256. Der Schlüssel selbst
// wird einmal angezeigt und kommt als Secret LERNAPP_SICHERUNG ins private Sicherungs-Repo. Er erlaubt nur das Lesen der Sicherung.
function sicherungKarte() {
  const e = S.einstellungen?.allgemein || {};
  return `<h3 style="margin-top:18px">Lern-App-Daten (Supabase)</h3>
    <p class="klein-t">Jede Nacht sichert GitHub Klassen, Lern-App-Inhalte, Arbeitsblätter, Abgaben und Auswertung in ein privates Repo. Dafür braucht GitHub einen Schlüssel.</p>
    ${e.sicherungSeit ? `<p class="klein-t">Schlüssel erstellt am ${esc(P.fmt(e.sicherungSeit, false))}${e.sicherungSeit.slice(0, 4)}. Ein neuer Schlüssel macht den alten ungültig.</p>` : ""}
    <button data-a="si-schluessel">${e.sicherungSeit ? "Neuen Schlüssel erstellen" : "Schlüssel für die Sicherung erstellen"}</button>`;
}
aktionen["si-schluessel"] = () => {
  const e = S.einstellungen?.allgemein || {};
  dialog(`<h2>Schlüssel für die Sicherung erstellen?</h2><p>Der Schlüssel wird nur einmal angezeigt. Du trägst ihn danach im privaten Sicherungs-Repo auf GitHub als Secret <code>LERNAPP_SICHERUNG</code> ein.</p>${e.sicherungSeit ? "<p><strong>Der bisherige Schlüssel wird ungültig.</strong> Die Sicherung läuft erst wieder, wenn der neue auf GitHub eingetragen ist.</p>" : ""}`, async () => {
    const zuf = crypto.getRandomValues(new Uint8Array(32));
    const schluessel = btoa(String.fromCharCode(...zuf)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(schluessel)))].map(b => b.toString(16).padStart(2, "0")).join("");
    if (!/^[0-9a-f]{64}$/.test(hash)) throw new Error("Schlüssel konnte nicht erstellt werden.");
    await sql(`insert into lernapp_privat.sicherung (id, hash, erstellt) values (1, '${hash}', now()) on conflict (id) do update set hash = excluded.hash, erstellt = now() returning id`);
    await speichern("einstellungen", "allgemein", { ...(S.einstellungen?.allgemein || {}), sicherungSeit: heute() });
    setTimeout(() => dialog(`<h2>Dein Schlüssel</h2>
      <p>Jetzt kopieren und auf GitHub eintragen: privates Sicherungs-Repo → Settings → Secrets and variables → Actions → New repository secret, Name <code>LERNAPP_SICHERUNG</code>.</p>
      <textarea id="si-wert" rows="2" readonly style="font-family:monospace">${esc(schluessel)}</textarea>
      <button class="klein" data-a="kopieren" data-v="si-wert">Kopieren</button>
      <p class="mut klein-t">Nicht in einen Chat oder eine E-Mail kopieren. Nach dem Schliessen ist er hier nicht mehr sichtbar.</p>`, () => {}, "Fertig"), 50);
  }, "Erstellen");
};

window.__LI = { status, richtigText, stand, geaendert, freigeben, zurueck: zurueckziehen, vorher, nachher, bereichSetzen, alleBereiche, sicherungKarte };
}

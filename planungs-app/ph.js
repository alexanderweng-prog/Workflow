/* Teil 17: PH-Präparation (Deckblatt und Verlauf nach den Beispielpräparationen der PHSG, Berufspraktische Studien Sek I).
   Angaben: einstellungen/ph {name, pl, ort, niveau}, lektionen.ph {nr, zeit, md, kn, haVor, ziel}. Namen gehen nie an Claude.
   Abschnitte mit einer Überschrift aus FEST setzt die App ein. Claude liefert Lernziele, Inhalt und Schritte, die App rechnet Uhrzeiten und baut die Tabellen.
   In Tabellenzellen: «⏎» = neue Zeile, «**…**» = ganze Zelle fett (design.js, app.js). */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, ui, aktionen, speichern, liste, render, esc, $, toast, dialog, themaVon, fmt, neueId } = P;
const LEER = "________", FEST = ["Angaben", "Kompetenz und Kompetenzstufe", "Zielsetzungen aus der vorhergehenden Lehrübung", "Beilagen"], SF = ["L", "LG", "K", "EA", "PA", "GA"];
const ist = (a) => FEST.includes(a?.ueberschrift), allg = () => S.einstellungen.ph || {}, dok = (id) => liste("material", m => m.lektionId === id && m.art === "praepph" && m.inhalt)[0];
const rein = (t, n = 900) => K.sauber(String(t || "")).replace(/\|/g, "/").replace(/\*\*/g, "").replace(/\s*\n+\s*/g, " ⏎ ").trim().slice(0, n);
const uhr = (start, min) => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(start || ""); if (!m) return String(min); const t = +m[1] * 60 + +m[2] + min; return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}.${String(t % 60).padStart(2, "0")}`; };
const dauerVon = (l) => +l.dauer || 45;

// ---------- Teile, die die App einsetzt ----------
function fest(id) {
  const l = S.lektionen[id], k = S.klassen[l.klasseId] || {}, a = allg(), p = l.ph || {}, w = (x) => String(x ?? "").trim() || LEER, zeit = p.zeit ? `${uhr(p.zeit, 0)}–${uhr(p.zeit, dauerVon(l))}` : LEER;
  const ks = window.__LP?.kompVon(l) || [], komp = []; let vor = "";
  for (const x of ks) { if (x.e.code !== vor) komp.push(["Kompetenz", x.e.code, x.e.kompetenz]); vor = x.e.code; if (x.s) komp.push(["Kompetenzstufe", x.s.b, "Die Schülerinnen und Schüler " + x.s.text.replace(/ » /g, " ⏎ ")]); }
  const bei = liste("material", m => m.lektionId === id && !P.NUR_LP.has(m.art) && (m.inhalt || m.datei)).sort((x, y) => (x.erstellt || 0) - (y.erstellt || 0)).map(m => { const n = P.MATERIALARTEN[m.art] || "Datei"; return m.titel.toLowerCase().startsWith(n.toLowerCase()) ? m.titel : `${n}: ${m.titel}`; });
  return [
    { typ: "tabelle", ueberschrift: FEST[0], kopf: [], ohneKopf: true, breiten: [.5, .5], zeilen: [[`Praktikumsleitung: ${w(a.pl)}`, `Praktikumsort: ${w(a.ort)}`], [`Studentin / Student: ${w(a.name)}`, `Lektions-Nr.: ${w(p.nr)} · Niveau: ${w(a.niveau)}`], [`Datum: ${l.datum ? fmt(l.datum) + l.datum.slice(0, 4) : LEER} · Zeit: ${zeit}`, `Fach: ${w(k.fach)} · Klasse: ${w(k.klasse)} · Anz. Md: ${w(p.md)} Kn: ${w(p.kn)}`]].map(z => z.map(c => c.replace(/\|/g, "/"))) },
    komp.length ? { typ: "tabelle", ueberschrift: FEST[1], kopf: [], ohneKopf: true, breiten: [.21, .15, .64], zeilen: komp.map(z => z.map(c => String(c).replace(/\|/g, "/"))) } : { typ: "text", ueberschrift: FEST[1], text: LEER },
    { typ: "liste", ueberschrift: FEST[2], punkte: String(p.ziel || "").split("\n").map(x => x.trim()).filter(Boolean).concat(p.ziel?.trim() ? [] : ["keine"]) },
    { typ: "liste", ueberschrift: FEST[3], punkte: bei.length ? bei : ["keine"] }];
}
// Feste Teile neu einsetzen, Rest bleibt
function auffrischen(id, inhalt) { const f = new Map(fest(id).map(a => [a.ueberschrift, a])); return { ...inhalt, abschnitte: (inhalt.abschnitte || []).map(a => { const n = f.get(a.ueberschrift); f.delete(a.ueberschrift); return n || a; }) }; }
// Claude überarbeitet nur seinen Teil. Feste Abschnitte kommen aus der alten Fassung zurück, dazu Spaltenbreiten und Seitenumbruch.
const ohneFest = (i) => ({ ...i, abschnitte: (i.abschnitte || []).filter(a => !ist(a)) });
function mischen(alt, neu) {
  if (!Array.isArray(neu?.abschnitte)) return; const a = neu.abschnitte.filter(x => !ist(x));
  for (const x of a) { const v = (alt.abschnitte || []).find(y => y.ueberschrift === x.ueberschrift && y.typ === x.typ); if (v) for (const f of ["breiten", "ohneKopf", "neueSeite"]) if (v[f] !== undefined) x[f] = v[f]; }
  (alt.abschnitte || []).forEach((x, i) => { if (ist(x)) a.splice(Math.min(i, a.length), 0, structuredClone(x)); }); neu.abschnitte = a;
}

// ---------- Mit Claude erstellen ----------
async function erstelle(id, wunsch = "") {
  const l = S.lektionen[id], ph = l.phasen || [], dauer = dauerVon(l), vorgabe = window.__LP?.kompVon(l).length ? window.__LP.textVon(l) : "", sport = /sport|bewegung/i.test(S.klassen[l.klasseId]?.fach || "");
  if (!ph.length) throw new Error("Zuerst im Tab «1 Planung» den Ablauf erstellen.");
  const mat = liste("material", m => m.lektionId === id && !P.NUR_LP.has(m.art)).map(m => `${P.MATERIALARTEN[m.art] || "Datei"} «${m.titel}»`).join(", ");
  const r = await K.frage(`Schreibe Lernziele und Verlauf einer Lektionspräparation für die Pädagogische Hochschule. Eine Praktikumsleitung muss die Lektion allein daraus nachvollziehen können. ${K.REGELN}
${K.materialKontext(l)}
Differenzierung: ${l.differenzierung || "(keine Angabe)"}
Hausaufgabe oder Hinweise: ${l.hausaufgabe || "(keine)"}
Vorhandene Unterlagen: ${mat || "(keine)"}
${vorgabe ? `Kompetenzen (die App setzt sie selbst ein, nenne keine Codes):\n${vorgabe}` : "Nenne keine LP21-Codes."}
Wünsche: ${wunsch || "(keine)"}
Vorgaben:
- "lernziele": 2 bis 4, jedes beginnt mit «können» und hat ein Verb, das man sehen oder hören kann. «verstehen», «kennen» und «wissen» genügen nicht.
- "phasen": genau die ${ph.length} Phasen des Ablaufs in derselben Reihenfolge, zusammen ${dauer} Minuten.
- "schritte": 1 bis 5 pro Phase, einer pro Wechsel der Sozialform oder des Auftrags.
  - "sf": genau eines von ${SF.join(", ")} (L = Lehrperson trägt vor oder zeigt, LG = Lehrgespräch, K = Klasse, EA/PA/GA = Einzel-, Partner-, Gruppenarbeit).
  - "lz": Nummern der Lernziele, an denen gearbeitet wird. Jedes Lernziel kommt mindestens einmal vor.
  - "lp": wörtlich, was die Lehrperson sagt, fragt oder als Auftrag gibt, in «». Bei Aufträgen: was, womit, mit wem, wie lange, was mit dem Ergebnis geschieht.
  - "s": erwartete Antworten der Lernenden, auch typische Fehlvorstellungen mit der Reaktion darauf. Sonst leer.
  - "org": Organisation: Einteilung, Material austeilen, Übergang${sport ? ", Aufbau, Sicherheit" : ", Sicherheit bei Versuchen"}. Sonst leer.
  - "ueb": kurze didaktisch-methodische Überlegung: warum so, was bei Schwierigkeiten oder für Schnelle. Sonst leer.
  - "medien": Medien und Material dieses Schritts mit Anzahl. Sonst leer.
- "hausaufgabe": Hausaufgabe auf die nächste Lektion oder «keine». Sicherheit und Organisation gehören nicht dazu.
- "reserve": 2 bis 3 Punkte: was bei Zeitnot wegfällt, was tun bei Zeitüberschuss oder wenn etwas nicht funktioniert.
Antworte nur mit JSON: {"lernziele":["können …"],"inhalt":"ein bis zwei Sätze zum Inhalt","phasen":[{"titel":"Einstieg: …","minuten":5,"schritte":[{"sf":"LG","lz":[1],"lp":"…","s":"…","org":"…","ueb":"…","medien":"…"}]}],"hausaufgabe":"…","reserve":["…"]}`, { tier: "complex" });
  const lz = (Array.isArray(r.lernziele) ? r.lernziele : []).map(x => rein(x, 400).replace(/^(LZ\s*\d+:?\s*)?(Die Schülerinnen und Schüler |Die SuS )?/i, "")).filter(Boolean).slice(0, 6), px = (Array.isArray(r.phasen) ? r.phasen : []).filter(x => x && Array.isArray(x.schritte) && x.schritte.length);
  if (!lz.length || !px.length) throw new Error("Claude hat keinen vollständigen Verlauf geliefert. Bitte nochmals.");
  const zeilen = [], uebersicht = []; let t = 0;
  px.forEach((x, n) => {
    const min = px.length === ph.length ? +ph[n].minuten || 0 : Math.max(0, Math.round(+x.minuten || 0)), titel = `${n + 1}. ${rein(x.titel, 120).replace(/^\d+\.\s*/, "") || ph[n]?.phase || "Phase"}`, med = [];
    zeilen.push([uhr(l.ph?.zeit, t), "", `**${titel} (${min}′)**`, ""]); t += min;
    for (const s of x.schritte.slice(0, 8)) {
      const sf = SF.includes(String(s.sf || "").trim().toUpperCase()) ? String(s.sf).trim().toUpperCase() : "", z = [...new Set([].concat(s.lz ?? []).map(Number))].filter(q => q >= 1 && q <= lz.length), m = rein(s.medien, 300); if (m && !/^(keine?|–|-)$/i.test(m)) med.push(m);
      const v = (kopf, txt) => { const q = rein(txt).replace(new RegExp(`^${kopf}:\\s*`), ""); return q ? `${kopf}: ${q}` : ""; };
      zeilen.push(["", [sf, ...z.map(q => "LZ " + q)].filter(Boolean).join(" ⏎ "), [v("L", s.lp), v("S", s.s), v("Organisation", s.org), v("Überlegung", s.ueb)].filter(Boolean).join(" ⏎ "), /^(keine?|–|-)$/i.test(m) ? "" : m]);
    }
    uebersicht.push([titel, [...new Set(med)].join("; ").replace(/ ⏎ /g, ", ") || "–"]);
  });
  const [angaben, komp, ziel, bei] = fest(id), inhalt = { titel: "Präparation: " + (l.titel || themaVon(l)?.titel || "Lektion"), untertitel: "Lektionspräparation: Deckblatt und Verlauf", abschnitte: [angaben, komp,
    { typ: "liste", ueberschrift: "Lernziele", punkte: lz.map((x, i) => `LZ ${i + 1}: Die Schülerinnen und Schüler ${x}`) },
    { typ: "text", ueberschrift: "Inhalt", text: rein(r.inhalt, 600) || themaVon(l)?.titel || LEER },
    { typ: "tabelle", ueberschrift: "Lektionsphasen", kopf: ["Lektionsphasen", "Medien / Lehrmittel"], breiten: [.45, .55], zeilen: uebersicht },
    { typ: "tabelle", ueberschrift: "Hausaufgaben", kopf: [], ohneKopf: true, breiten: [.4, .6], zeilen: [["aus vorhergehender Lektion", rein(l.ph?.haVor, 400) || "keine"], ["auf die nachfolgende Lektion", rein(r.hausaufgabe, 400) || "keine"]] }, ziel, bei,
    { typ: "tabelle", ueberschrift: "Verlauf", neueSeite: true, kopf: ["Zeit", "SF, LZ", "Lektionsgliederung, didaktisch-methodische Überlegungen", "Medien, Material"], breiten: [.095, .095, .57, .24], zeilen },
    { typ: "liste", ueberschrift: "Reserve und Plan B", punkte: (Array.isArray(r.reserve) ? r.reserve : []).map(x => rein(x, 400)).filter(Boolean) },
    { typ: "text", ueberschrift: "Abkürzungen", text: "L: Lehrperson, S: Schülerinnen und Schüler, LZ: Lernziel, SF: Sozialform, LG: Lehrgespräch, K: Klasse, EA: Einzelarbeit, PA: Partnerarbeit, GA: Gruppenarbeit" }].filter(a => a.typ !== "liste" || a.punkte.length) };
  const alt = dok(id); if (alt) { await speichern("material", alt.id, { ...S.material[alt.id], inhalt, vorher: S.material[alt.id].inhalt, geaendertInhalt: Date.now(), wunsch }); return alt.id; }
  const mid = neueId(); await speichern("material", mid, { lektionId: id, klasseId: l.klasseId, art: "praepph", titel: inhalt.titel, wunsch, inhalt, erstellt: Date.now() }); return mid;
}

// ---------- Prüfen (Checkliste der Beispiele), immer am aktuellen Stand des Dokuments ----------
function pruefe(id, i) {
  const l = S.lektionen[id], o = [], ab = (n) => (i.abschnitte || []).find(a => a.ueberschrift === n), txt = (a) => JSON.stringify(a || "");
  if (txt(ab("Angaben")).includes(LEER) || !ab("Angaben")) o.push("Im Deckblatt fehlen Angaben (Linien).");
  if (ab(FEST[1])?.typ !== "tabelle") o.push("Kompetenz und Kompetenzstufe fehlen: im Tab «1 Planung» unter «Lehrplanbezug» wählen, dann Deckblatt auffrischen.");
  const lz = (ab("Lernziele")?.punkte || []), v = ab("Verlauf")?.zeilen || []; if (!lz.length) o.push("Lernziele fehlen."); if (!v.length) return [...o, "Der Verlauf fehlt."];
  lz.forEach((x, n) => { const w = /\b(verstehen|kennen|wissen)\b/i.exec(x); if (w) o.push(`LZ ${n + 1}: «${w[0]}» kann man nicht beobachten.`); if (!v.some(z => new RegExp(`LZ ?${n + 1}(?!\\d)`).test(z[1] || ""))) o.push(`LZ ${n + 1} kommt im Verlauf nicht vor.`); });
  const phasen = []; for (const z of v) if (/^\*\*/.test(z[2] || "")) phasen.push({ n: z[2].replace(/\*\*/g, ""), z: [] }); else phasen.at(-1)?.z.push(z);
  let sum = 0; for (const p of phasen) { const m = /\((\d+)\s*[′'’]\)/.exec(p.n); sum += m ? +m[1] : 0; const kurz = p.n.replace(/\s*\(\d+.*$/, ""); if (!m) o.push(`${kurz}: Zeit fehlt.`); if (!p.z.some(z => new RegExp(`(^|[ ,⏎])(${SF.join("|")})($|[ ,⏎])`).test(z[1] || ""))) o.push(`${kurz}: Sozialform fehlt.`); if (!p.z.some(z => (z[3] || "").trim())) o.push(`${kurz}: kein Material eingetragen. Stimmt das?`); }
  if (sum !== dauerVon(l)) o.push(`Die Phasen dauern ${sum} Minuten, die Lektion ${dauerVon(l)}.`);
  if (!v.some(z => /(^|⏎ )S: /.test(z[2] || ""))) o.push("Erwartete Antworten der Klasse fehlen.");
  if (/"keine"/.test(txt(ab("Beilagen")))) o.push("Keine Beilagen. Erstelle zuerst die Unterlagen, dann Deckblatt auffrischen."); else if (!liste("material", m => m.lektionId === id && m.art === "loesung").length) o.push("Unter den Beilagen ist keine Lösung.");
  return o;
}

// ---------- Anzeige ----------
function box(id) {
  const l = S.lektionen[id]; if (!(l.phasen || []).length) return ""; const m = dok(id), off = m ? pruefe(id, m.inhalt) : [];
  return `<section class="karte" style="margin-bottom:18px" id="ph-box"><div class="reihe zwischen"><h2 style="margin:0">Präparation für die PH</h2>${window.__HILFE_LINK ? window.__HILFE_LINK("ph") : ""}</div>
  <p class="klein-t">Deckblatt und Verlauf nach dem Aufbau der PHSG-Beispiele. Namen setzt die App ein, sie gehen nicht an Claude.</p>
  ${m ? (off.length ? `<div class="hinweis"><strong>Noch offen:</strong><ul style="margin:6px 0 0">${off.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : `<div class="hinweis"><strong>Alle prüfbaren Punkte sind erfüllt.</strong> Ob der Inhalt stimmt, prüfst du selbst.</div>`) : ""}
  <div class="reihe" style="margin-top:10px"><button data-a="ph-angaben" data-id="${esc(id)}">Angaben fürs Deckblatt</button><button class="${m ? "" : "pri"}" data-a="ph-ki" data-id="${esc(id)}" ${ui.busy["ph" + id] ? "disabled" : ""}>${ui.busy["ph" + id] ? '<span class="lade"></span> Claude schreibt …' : m ? "Neu erstellen (ersetzt)" : "PH-Präparation erstellen"}</button>${m ? `<button data-a="ph-frisch" data-id="${esc(id)}">Deckblatt auffrischen</button>` : ""}</div></section>`;
}
aktionen["ph-ki"] = (el) => K.beschaeftigt("ph" + el.dataset.id, async () => { ui.offen = await erstelle(el.dataset.id); P.neuFertig(el.dataset.id); P.oeffne("dich-" + el.dataset.id); toast("PH-Präparation erstellt. Lies sie durch, bevor du sie abgibst.", 6000); });
aktionen["ph-frisch"] = async (el) => { const m = dok(el.dataset.id); await speichern("material", m.id, { ...S.material[m.id], inhalt: auffrischen(el.dataset.id, structuredClone(m.inhalt)), vorher: m.inhalt, geaendertInhalt: Date.now() }); render(); toast("Angaben, Kompetenzen, Zielsetzungen und Beilagen sind auf dem neusten Stand."); };
aktionen["ph-angaben"] = (el) => {
  const id = el.dataset.id, a = allg(), p = S.lektionen[id].ph || {}, f = (n, label, wert, x = "") => `<div class="feld"><label for="ph-${n}">${label}</label><input id="ph-${n}" value="${esc(wert ?? "")}" ${x}></div>`;
  dialog(`<h2>Angaben fürs Deckblatt</h2><p class="klein-t">Für alle Lektionen:</p><div class="zwei">${f("name", "Studentin / Student", a.name)}${f("pl", "Praktikumsleitung", a.pl)}${f("ort", "Praktikumsort", a.ort)}${f("niveau", "Niveau", a.niveau, 'placeholder="Sek E oder G"')}</div>
  <p class="klein-t">Nur für diese Lektion:</p><div class="zwei">${f("nr", "Lektions-Nr.", p.nr)}${f("zeit", "Beginn", p.zeit, 'type="time"')}${f("md", "Anzahl Mädchen", p.md, 'type="number" min="0" max="40"')}${f("kn", "Anzahl Knaben", p.kn, 'type="number" min="0" max="40"')}</div>
  ${f("haVor", "Hausaufgaben aus der vorhergehenden Lektion", p.haVor, 'placeholder="leer = keine"')}<div class="feld"><label for="ph-ziel">Zielsetzungen aus der vorhergehenden Lehrübung (eine pro Zeile)</label><textarea id="ph-ziel" rows="3" placeholder="deine persönlichen Ziele, leer = keine">${esc(p.ziel || "")}</textarea></div>`, async (d) => {
    const w = (n) => $("#ph-" + n, d).value.trim().slice(0, n === "ziel" ? 1500 : 200), alt = S.lektionen[id].ph?.zeit;
    await speichern("einstellungen", "ph", { ...allg(), name: w("name"), pl: w("pl"), ort: w("ort"), niveau: w("niveau") }); await speichern("lektionen", id, { ...S.lektionen[id], ph: { nr: w("nr"), zeit: w("zeit"), md: w("md"), kn: w("kn"), haVor: w("haVor"), ziel: w("ziel") } });
    const m = dok(id); if (!m) return; const i = auffrischen(id, structuredClone(m.inhalt)), v = i.abschnitte.find(x => x.ueberschrift === "Verlauf"), h = i.abschnitte.find(x => x.ueberschrift === "Hausaufgaben");
    if (h?.zeilen?.[0]) h.zeilen[0][1] = rein(w("haVor"), 400) || "keine";
    if (alt !== w("zeit") && v) { let t = 0; for (const z of v.zeilen) if (/^\*\*/.test(z[2] || "")) { z[0] = uhr(w("zeit"), t); t += +(/\((\d+)\s*[′'’]\)/.exec(z[2])?.[1] || 0); } }
    await speichern("material", m.id, { ...S.material[m.id], inhalt: i, vorher: m.inhalt, geaendertInhalt: Date.now() });
  }, "Speichern");
};
window.__PH = { box, erstelle, ohneFest, mischen, pruefe };
}

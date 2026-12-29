/* Teil 19: Alles für die Lektion erstellen, vollständig.
   lektionen.matAuftrag = { erstellt, wunsch, liste: [{ id, art, titel, zusatz, st: "offen"|"fertig"|"fehler", fehler, zu }], hinweis } hält fest, was noch fehlt.
   Bricht der Lauf ab (App zu, Handy gesperrt, Claude ausgelastet), geht es mit «Fehlende nachholen» weiter. Jeder Auftrag wird höchstens einmal automatisch wiederholt. */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, ui, aktionen, speichern, liste, render, esc, $, toast, neueId, route, fehlerText, MATERIALARTEN, NUR_LP } = P;
const norm = (s) => String(s || "").toLowerCase().replace(/[«»"„“]/g, "").replace(/\s+/g, " ").trim();
const wort = (n, e, m) => `${n} ${n === 1 ? e : m}`;
const warte = (ms) => new Promise(r => setTimeout(r, ms));
const matVon = (id) => liste("material", m => m.lektionId === id);

// ---------- Was fehlt? ----------
// Ein Vorschlag gilt auch dann als erstellt, wenn du den Titel danach geändert oder ergänzt hast
const passt = (m, v) => (m.vorschlag && norm(m.vorschlag) === norm(v.titel)) || norm(m.titel) === norm(v.titel) || (m.art === v.art && norm(v.titel).length > 5 && norm(m.titel).startsWith(norm(v.titel)));
const offene = (id) => { const ms = matVon(id); return (S.lektionen[id].materialVorschlaege || []).filter(v => v?.titel && !ms.some(m => passt(m, v))); };
const MITLOESUNG = new Set(["arbeitsblatt", "dossier"]);
const ohneLoesung = (id) => { const ms = matVon(id); return ms.filter(m => MITLOESUNG.has(m.art) && !/exit|ticket/i.test(m.titel) && (m.inhalt?.abschnitte || []).some(a => a.typ === "aufgabe") && !ms.some(x => x.art === "loesung" && (x.zu === m.id || norm(x.titel) === norm("Lösung " + m.titel)))); };
const willLoesung = (l) => /lösung/i.test(JSON.stringify([l.materialVorschlaege, (l.phasen || []).map(p => [p.material, p.inhalt])]));

// Claude vergleicht den Ablauf mit den Unterlagen: Kartensätze, Fragenlisten, Kurzfälle, die im Ablauf stehen, aber nirgends geplant sind
async function ergaenzen(id) {
  const l = S.lektionen[id], ms = matVon(id).filter(m => !NUR_LP.has(m.art) && m.art !== "loesung"), off = offene(id);
  const kurz = (m) => `- ${MATERIALARTEN[m.art] || m.art} «${m.titel}»: ${m.inhalt ? JSON.stringify(m.inhalt, (k, v) => ["loesung", "notiz", "bild", "linien", "punkte"].includes(k) && typeof v !== "object" ? undefined : v).slice(0, 2500) : "(Datei)"}`;
  const r = await K.frage(`Prüfe, ob für eine Lektion alle Unterlagen da sind. ${K.REGELN}
${K.materialKontext(l)}
Schon erstellt:
${ms.map(kurz).join("\n") || "(nichts)"}
Geplant, wird noch erstellt:
${off.map(v => `- ${MATERIALARTEN[v.art] || v.art} «${v.titel}»: ${v.zweck || ""}`).join("\n") || "(nichts)"}
Geh jede Phase durch. Nenne nur Unterlagen, die im Ablauf gebraucht werden und oben weder erstellt noch geplant sind: zum Beispiel ein Kartensatz, eine Fragenliste, Kurzfälle, ein Tandembogen, ein Exit-Ticket. Verweist ein erstelltes Dokument auf Karten oder ein Blatt, das es nicht gibt, fehlt dieses auch.
Nicht nennen: Dinge zum Bereitlegen (Stifte, Zettel, Box, Geräte, Plakate, Modelle), Tafelbilder, Bilder und Grafiken, Lösungsblätter, Material aus früheren Lektionen und alles, was in einem Dokument oben schon enthalten ist. Lieber nichts nennen als etwas doppelt. Höchstens 4.
Antworte nur mit JSON: {"fehlt":[{"art":"arbeitsblatt|merkblatt|postenblatt|praesentation","titel":"...","zweck":"Phase, genauer Inhalt und Umfang, z. B. 16 Karten mit Begriff und Erklärung"}]}`);
  const da = new Set([...ms, ...(l.materialVorschlaege || [])].map(x => norm(x.titel)));
  const neu = (Array.isArray(r.fehlt) ? r.fehlt : []).filter(v => v && String(v.titel || "").trim() && !da.has(norm(v.titel))).slice(0, 4).map(v => ({ art: ["arbeitsblatt", "merkblatt", "postenblatt", "praesentation", "dossier"].includes(v.art) ? v.art : "arbeitsblatt", titel: String(v.titel).trim().slice(0, 120), zweck: String(v.zweck || "").slice(0, 500) }));
  if (neu.length) await speichern("lektionen", id, { ...S.lektionen[id], materialVorschlaege: [...(S.lektionen[id].materialVorschlaege || []), ...neu] });
  return neu;
}

// ---------- Lösungsblatt ----------
// Stehen bei allen Aufgaben schon Lösungen, setzt die App das Blatt selbst zusammen. Sonst schreibt es Claude
async function loesung(mid) {
  const m = S.material[mid], auf = (m.inhalt?.abschnitte || []).filter(a => a.typ === "aufgabe");
  if (!auf.length || !auf.every(a => String(a.loesung || "").trim())) return K.erstelleLoesung(mid);
  const r = structuredClone(m.inhalt); r.titel = "Lösung: " + (r.titel || m.titel); r.abschnitte = r.abschnitte.map(a => a.typ === "aufgabe" ? { ...a, linien: 0 } : a);
  const id = neueId(); await speichern("material", id, { lektionId: m.lektionId, klasseId: m.klasseId, art: "loesung", titel: "Lösung " + m.titel, inhalt: r, zu: mid, erstellt: Date.now() }); return id;
}

// ---------- Lauf ----------
const STOPP = new Set(["not_granted", "declined", "approval_required"]);
const merken = (id, fn) => { const l = S.lektionen[id]; if (!l?.matAuftrag) return; const a = structuredClone(l.matAuftrag); fn(a); return speichern("lektionen", id, { ...l, matAuftrag: a }); };
const setze = (id, jid, x) => merken(id, a => { const j = a.liste.find(j => j.id === jid); if (j) Object.assign(j, x); });
// Vor einem Abbruch noch fertig gespeichert? Dann nicht doppelt erstellen
const schonDa = (id, a, j) => matVon(id).some(m => NUR_LP.has(j.art) ? m.art === j.art && Math.max(m.erstellt || 0, m.geaendertInhalt || 0) > a.erstellt : j.zu ? m.art === "loesung" && m.zu === j.zu : passt(m, j));
async function einer(id, a, j) {
  const wunsch = [a.wunsch, j.zusatz].filter(Boolean).join(". ");
  const los = (kurz) => j.zu ? loesung(j.zu) : K.erstelleMaterial(id, j.art, j.titel, wunsch, { vorschlag: j.titel, kurz });
  try { return await los(false); }
  catch (e) { if (STOPP.has(e?.code)) throw e; console.warn("Zweiter Versuch", e); if (e?.code === "rate_limited") { stand(id, "Claude ist ausgelastet, neuer Versuch in 20 Sekunden …"); await warte(P.wartezeit ?? 20000); } if (!S.lektionen[id]) throw e; return await los(e?.code === "zu_lang"); }
}
const stand = (id, t) => { (ui.allesStatus ||= {})[id] = t; render(); };
async function lauf(id) {
  let wach = null; try { wach = await navigator.wakeLock?.request("screen"); } catch { /* nicht überall erlaubt */ }
  try {
    for (const runde of [1, 2]) {
      let a = S.lektionen[id].matAuftrag;
      if (runde === 2) { // Lösungsblätter erst, wenn die Arbeitsblätter stehen
        if (!a.loesungen) break; const neu = ohneLoesung(id).filter(m => !a.liste.some(j => j.zu === m.id)).map(m => ({ id: neueId(), art: "loesung", titel: "Lösung " + m.titel, zu: m.id, st: "offen" }));
        if (neu.length) await merken(id, a => a.liste.push(...neu)); a = S.lektionen[id].matAuftrag;
      }
      const reihe = a.liste.filter(j => j.st !== "fertig" && !!j.zu === (runde === 2)); let stopp = null;
      const melde = () => { const l = S.lektionen[id].matAuftrag.liste; stand(id, `${l.filter(j => j.st === "fertig").length} von ${l.length} fertig …`); };
      const arbeiter = async () => {
        for (let j; !stopp && (j = reihe.shift());) {
          if (!S.lektionen[id]) return;
          if (schonDa(id, a, j)) { await setze(id, j.id, { st: "fertig", fehler: "" }); melde(); continue; }
          if (j.zu && !S.material[j.zu]) { await setze(id, j.id, { st: "fertig", fehler: "" }); continue; }
          try { await einer(id, a, j); await setze(id, j.id, { st: "fertig", fehler: "" }); }
          catch (e) { if (STOPP.has(e?.code)) stopp = e; await setze(id, j.id, { st: "fehler", fehler: fehlerText(e) }); }
          if (S.lektionen[id]) melde();
        }
      };
      melde(); await Promise.all([arbeiter(), arbeiter()]); // zwei gleichzeitig, damit die App weniger lang offen bleiben muss
      if (stopp || !S.lektionen[id]) break;
    }
  } finally { delete ui.allesStatus?.[id]; try { await wach?.release(); } catch { /* egal */ } }
  const l = S.lektionen[id]?.matAuftrag?.liste; if (!l) return; const gut = l.filter(j => j.st === "fertig").length;
  toast(gut === l.length ? `Alles da: ${wort(gut, "Dokument", "Dokumente")}.` : `${gut} von ${l.length} erstellt. Was fehlt, steht im Kasten «Alles für die Lektion erstellen».`, 8000);
}
aktionen["alles-ki"] = () => {
  const id = route().id, l = S.lektionen[id]; if (!(l.phasen || []).length) return toast("Zuerst im Tab «Planung» den Ablauf erstellen.");
  const an = (x) => !!$("#alles-" + x)?.checked, wunsch = $("#alles-wunsch")?.value.trim() || "", mat = an("mat"), prae = an("prae"), meth = an("meth"), loes = an("loes");
  if (!mat && !prae && !meth && !loes) return toast("Bitte mindestens etwas ankreuzen.");
  return K.beschaeftigt("alles" + id, async () => {
    let hinweis = "";
    if (mat) { stand(id, "Claude prüft, ob für jede Phase etwas geplant ist …"); try { const neu = await ergaenzen(id); if (neu.length) hinweis = `Im Ablauf gebraucht, aber nicht geplant. Darum ergänzt: ${neu.map(v => "«" + v.titel + "»").join(", ")}.`; } catch (e) { if (STOPP.has(e?.code)) throw e; console.warn(e); hinweis = "Ob im Ablauf noch etwas fehlt, liess sich nicht prüfen."; } }
    const j = (art, titel, zusatz = "") => ({ id: neueId(), art, titel, zusatz, st: "offen" }), titel = l.titel || "Lektion";
    const auf = [...(mat ? offene(id).map(v => j(MATERIALARTEN[v.art] ? v.art : "arbeitsblatt", v.titel, v.zweck || "")) : []), ...(prae ? [j("praeparation", "Präparation: " + titel)] : []), ...(meth ? [j("methoden", "Methoden: " + titel)] : [])];
    if (!auf.length && !(loes && ohneLoesung(id).length)) return toast("Es fehlt nichts.");
    await speichern("lektionen", id, { ...S.lektionen[id], matAuftrag: { erstellt: Date.now(), wunsch, loesungen: loes, liste: auf, hinweis } });
    await lauf(id);
  });
};
aktionen["alles-weiter"] = () => { const id = route().id; return K.beschaeftigt("alles" + id, () => lauf(id)); };
aktionen["alles-weg"] = async () => { const id = route().id; await speichern("lektionen", id, { ...S.lektionen[id], matAuftrag: null }); render(); };
aktionen["mat-fehlt"] = () => { const id = route().id; return K.beschaeftigt("fehlt" + id, async () => { const neu = await ergaenzen(id); toast(neu.length ? `Es fehlt noch: ${neu.map(v => "«" + v.titel + "»").join(", ")}. Steht jetzt bei den Vorschlägen.` : offene(id).length ? "Nichts weiter. Es fehlen nur die Vorschläge, die noch nicht erstellt sind." : "Für jede Phase ist etwas da.", 8000); }); };

// ---------- Anzeige ----------
const ZEICHEN = { fertig: ["✓", "fertig"], fehler: ["✗", "hat nicht geklappt"], offen: ["○", "fehlt noch"] };
function status(id) {
  const a = S.lektionen[id].matAuftrag, b = ui.busy["alles" + id]; if (!a?.liste?.length) return "";
  const fehlt = a.liste.filter(j => j.st !== "fertig").length;
  return `<div class="hinweis" id="alles-stand" role="status"><div class="reihe zwischen"><strong>${fehlt ? `${wort(a.liste.length - fehlt, "Dokument", "Dokumente")} von ${a.liste.length} erstellt${b ? "" : `, ${fehlt} ${fehlt === 1 ? "fehlt" : "fehlen"} noch`}` : `Alles da: ${wort(a.liste.length, "Dokument", "Dokumente")}`}</strong>${b ? "" : fehlt ? `<button class="klein pri" data-a="alles-weiter">Fehlende nachholen</button>` : `<button class="klein ghost" data-a="alles-weg">Ausblenden</button>`}</div>
    ${b ? `<p class="klein-t" style="margin:4px 0">Lass die App offen und das Gerät entsperrt, bis alles da ist.</p>` : ""}
    <ul class="klein-t" style="list-style:none;padding:0;margin:6px 0 0">${a.liste.map(j => { const [z, t] = ZEICHEN[b && j.st === "offen" ? "offen" : j.st]; return `<li><span aria-hidden="true">${z}</span> ${esc(MATERIALARTEN[j.art] || j.art)}: ${esc(j.titel)} <span class="mut">${j.st === "fertig" ? "" : "– " + (b && j.st === "offen" ? "in Arbeit" : t)}${j.fehler ? ": " + esc(j.fehler) : ""}</span></li>`; }).join("")}</ul>
    ${a.hinweis ? `<p class="klein-t" style="margin:6px 0 0">${esc(a.hinweis)}</p>` : ""}</div>`;
}
const loesFeld = (id) => { const n = ohneLoesung(id).length, w = willLoesung(S.lektionen[id]); return `<label class="reihe" style="color:inherit;margin:6px 0"><input type="checkbox" style="width:auto" id="alles-loes" ${w ? "checked" : ""}> Lösungsblätter zu den Arbeitsblättern${n ? ` (${n} ohne Lösung)` : ""}</label>`; };
const fehltKnopf = (id) => `<button data-a="mat-fehlt" ${ui.busy["fehlt" + id] || ui.busy["alles" + id] ? "disabled" : ""}>${ui.busy["fehlt" + id] ? '<span class="lade"></span> Claude prüft …' : "Fehlt noch etwas?"}</button>`;

// Verweist ein Dokument auf etwas, das es nicht enthält, steht das bei «Bitte kontrollieren»
function luecken(i) {
  const t = JSON.stringify([i?.abschnitte, i?.folien], (k, v) => ["notiz", "loesung"].includes(k) ? undefined : v) || "", r = [], bild = /"bild":\{/.test(t);
  if (!bild && /\b(Zyklusgrafik|Grafik|Abbildung(en)?|Bildserie|Schaubild(er)?|Skizze oben|Bild oben)\b/.test(t)) r.push("Der Text verweist auf eine Abbildung, die noch nicht im Dokument ist. Füge sie unter «Bearbeiten» ein oder passe den Text an.");
  if (/\bKarten(satz|sätze)\b/.test(t) && !/"typ":"tabelle"/.test(t) && i?.abschnitte) r.push("Der Text verweist auf einen Kartensatz. Prüfe, ob es ihn als eigenes Dokument gibt.");
  return r;
}
window.__KP = { offene, status, loesFeld, fehltKnopf, luecken, loesung, ergaenzen };
}

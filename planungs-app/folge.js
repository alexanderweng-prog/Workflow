/* Planungs-App, Teil 17: Folgeblätter (Differenzierung).
   Zu einem digitalen oder ausfüllbaren Arbeitsblatt gehören zwei weitere Blätter: «leicht» (Nochmals üben) und «schwer» (Weiterdenken).
   Nach der Abgabe schlägt der Server eines vor (lernapp_folge), die Lernenden dürfen das andere wählen.
   Folgeblätter liegen in der Sammlung «blaetter» mit stufe und haupt; das Hauptblatt hat folge = {an, grenze, leicht, schwer}.
   Sie gehen nur mit dem Hauptblatt online und nur, wenn beide als geprüft markiert sind. */
{
const P = window.__P, { S, ui, esc, speichern, aktionen, toast, render, neueId } = P, B = window.__BLATT;
const NAME = { leicht: "Nochmals üben", schwer: "Weiterdenken" }, STUFEN = ["leicht", "schwer"], GRENZEN = [40, 50, 60, 70, 80], AUTO = new Set(["auswahl", "mehrfach", "zuordnen", "luecke", "zahl"]);
const HL = () => window.__HILFE_LINK ? window.__HILFE_LINK("folge") : "";
const bidAkt = () => P.route().id;
const aendern = async (bid, f) => { const b = structuredClone(S.blaetter[bid]); f(b); await speichern("blaetter", bid, b); render(); };
const von = (b) => b?.folge ? STUFEN.map(s => ({ s, id: b.folge[s], b: S.blaetter[b.folge[s]] })).filter(x => x.b) : [];
const grenze = (b) => GRENZEN.includes(+b?.folge?.grenze) ? +b.folge.grenze : 60;

// Nummern der zählenden Aufgaben, wie sie auf den Geräten ankommen (ohne Papieraufgaben)
const zaehlend = (b) => (b.aufgaben || []).filter(a => a.typ !== "papier").map((a, i) => AUTO.has(a.typ) && !a.zaehltNicht ? i : -1).filter(i => i >= 0);
// Freitexte zählen nur mit Musterlösung und erst, wenn sie bewertet sind (korrektur.js schickt die Punkte)
const freitext = (a) => a.typ === "offen" || !a.typ, zaehlendOffen = (b) => (b.aufgaben || []).filter(a => a.typ !== "papier").map((a, i) => freitext(a) && !a.zaehltNicht && String(a.muster || "").trim() ? i : -1).filter(i => i >= 0);
const alle = (b) => zaehlend(b).length + zaehlendOffen(b).length;
const zuteilung = (b) => { const o = zaehlendOffen(b); return { an: zaehlend(b), grenze: grenze(b), ...(o.length ? { offen: o } : {}) }; };
const bereit = (b) => { const f = von(b); return !!b?.folge?.an && f.length === 2 && f.every(x => x.b.geprueft && B.bereit(x.b)) && alle(b) > 0; };
const kurz = (s) => { let a = 5381, c = 52711; for (let i = 0; i < s.length; i++) { const n = s.charCodeAt(i); a = (a * 33) ^ n; c = (c * 31) ^ n; } return (a >>> 0).toString(36) + (c >>> 0).toString(36); };
// Teil des Freigabestands: ändert sich, wenn Zuteilung oder Folgeblätter anders sind
const stand = (b, kanon) => bereit(b) ? kurz(kanon([grenze(b), zaehlend(b), von(b).map(x => [x.b.titel, x.b.einleitung || "", !!x.b.feedback, x.b.aufgaben]), ...(zaehlendOffen(b).length ? [zaehlendOffen(b)] : [])])) : "";
const warum = (b) => { const f = von(b); return !b?.folge ? "" : !b.folge.an ? "ausgeschaltet" : f.length < 2 ? "unvollständig" : f.some(x => !B.bereit(x.b)) ? "noch nicht fertig (Aufgaben prüfen)" : f.some(x => !x.b.geprueft) ? "noch nicht geprüft" : !alle(b) ? "keine Aufgabe zählt für den Vorschlag" : ""; };
const info = (b) => !b?.folge ? "" : bereit(b) ? `Folgeblätter: ${NAME.leicht} und ${NAME.schwer}, Grenze ${grenze(b)} %` : `Folgeblätter: ${warum(b)}, die Klasse bekommt sie nicht.`;

// Vorschlag aus Antworten berechnen (gleich wie der Server, aber ohne Freitexte), für die Live-Statistik
function vorschlag(b, antworten) {
  const auf = (b.versionen && b.versionen[b.version || 1]) || b.aufgaben || [], { pub, loes } = B.teilen(auf); let p = 0, m = 0;
  for (const i of zaehlend(b)) if (pub[i] && pub[i].typ !== "offen") { const r = B.bewerte(pub[i], loes[i], antworten[i]); p += r.p; m += r.max; }
  return m && 100 * p >= m * grenze(b) ? "schwer" : "leicht";
}

// ---------- Ansicht beim Hauptblatt ----------
function karte(bid, b) {
  const l = ui.busy["fo" + bid], f = von(b), n = alle(b), o = zaehlendOffen(b).length;
  const wunsch = `<div class="feld"><label for="fo-wunsch">Wünsche an Claude (optional)</label><input id="fo-wunsch" placeholder="z. B. «Nochmals üben» mit Wortliste, «Weiterdenken» mit Alltagsbeispielen"></div>`;
  const kopf = `<div class="reihe zwischen"><h2>Folgeblätter (Differenzierung)</h2>${HL()}</div>`;
  if (!b.folge) return `<div class="karte" id="fo-karte" style="margin-bottom:18px">${kopf}
    <p class="klein-t">Nach der Abgabe schlägt die App je nach Antworten «${NAME.leicht}» oder «${NAME.schwer}» vor. Die Lernenden dürfen auch das andere Blatt wählen.</p>${wunsch}
    ${n ? "" : `<p class="hinweis">Dafür braucht es Aufgaben, die sich selbst korrigieren (Auswahl, Zuordnen, Lücken, Zahl), oder Freitexte mit Musterlösung.</p>`}
    <div class="reihe"><button class="pri" data-a="fo-ki" ${l || !n ? "disabled" : ""}>${l ? '<span class="lade"></span> Claude erstellt …' : "Folgeblätter mit Claude erstellen"}</button><button data-a="fo-leer" ${l || !n ? "disabled" : ""}>Leer anlegen</button></div></div>`;
  return `<div class="karte" id="fo-karte" style="margin-bottom:18px">${kopf}
    <label class="reihe" style="color:inherit"><input type="checkbox" style="width:auto" data-fo="an" ${b.folge.an ? "checked" : ""}> Nach der Abgabe ein Folgeblatt vorschlagen</label>
    <div class="reihe" style="margin:8px 0"><label for="fo-grenze" style="margin:0">«${NAME.schwer}» ab</label><select id="fo-grenze" data-fo="grenze" style="width:auto">${GRENZEN.map(g => `<option value="${g}" ${g === grenze(b) ? "selected" : ""}>${g} %</option>`).join("")}</select><span class="klein-t">der Punkte, sonst «${NAME.leicht}»</span></div>
    <p class="klein-t">${n} ${n === 1 ? "Aufgabe zählt" : "Aufgaben zählen"} für den Vorschlag (Häkchen bei jeder Aufgabe unten).${n < 4 ? " Bei weniger als 4 Aufgaben entscheidet schnell der Zufall." : ""}${o ? ` Davon ${o} mit Freitext: ${o === 1 ? "Er zählt, sobald er" : "Sie zählen, sobald sie"} bewertet ${o === 1 ? "ist" : "sind"}. ${S.klassen[b.klasseId]?.autoKorr ? "Das macht Claude, solange diese App offen ist." : "Automatisch geht das mit «Freitexte automatisch von Claude korrigieren» (Klasse → Einstellungen)."}` : ""}</p>
    ${f.map(x => `<div class="reihe zwischen" style="padding:8px 0;border-top:1px solid var(--line)"><span><strong>${NAME[x.s]}</strong><br><span class="klein-t">${esc(x.b.titel || "")} · ${(x.b.aufgaben || []).length} Aufgaben</span> <span class="chip ${x.b.geprueft ? "gehalten" : ""}">${x.b.geprueft ? "geprüft" : "noch nicht geprüft"}</span></span>
      <span class="reihe"><a class="btn" href="#b-${esc(x.id)}" data-a="fo-auf">${x.b.geprueft ? "Öffnen" : "Prüfen"}</a>${x.b.supabaseId ? `<button class="klein" data-a="bl-ausw" data-id="${esc(x.id)}">Auswertung</button>` : ""}</span></div>`).join("")}
    ${warum(b) ? `<p class="hinweis">Die Klasse bekommt die Folgeblätter nicht: ${esc(warum(b))}.</p>` : b.supabaseId && b.aktiv && B.geaendert(b) ? `<p class="hinweis">Noch nicht online. ${b.materialId ? "Im Tab «3 Unterricht» auf «Änderung freigeben»." : "Unten freigeben."}</p>` : b.supabaseId && b.aktiv ? `<p class="klein-t">Online, solange dieses Arbeitsblatt freigegeben ist.</p>` : `<p class="klein-t">Bereit. Sie gehen zusammen mit diesem Arbeitsblatt online.</p>`}
    <details><summary>Neu erstellen oder löschen</summary>${wunsch}<div class="reihe"><button data-a="fo-ki" ${l ? "disabled" : ""}>${l ? '<span class="lade"></span> Claude erstellt …' : "Beide neu erstellen (Claude)"}</button><button class="ghost" data-a="fo-weg">Folgeblätter löschen</button></div></details></div>`;
}
const haken = (b, a, i) => b?.folge && !b.stufe && freitext(a) && !String(a.muster || "").trim() ? `<p class="klein-t mut">Zählt nicht für das Folgeblatt: Musterlösung fehlt.</p>` : b?.folge && !b.stufe && (AUTO.has(a.typ) || freitext(a)) ? `<label class="reihe klein-t" style="color:inherit"><input type="checkbox" style="width:auto" data-fo-zaehlt="${i}" ${a.zaehltNicht ? "" : "checked"}> Zählt für das Folgeblatt</label>` : "";

// ---------- Ansicht des Folgeblatts: Rahmen um den normalen Editor ----------
const zurueckLink = (b) => { const h = S.blaetter[b.haupt]; return `<p class="klein-t"><a href="#b-${esc(b.haupt)}" data-a="fo-auf">← Arbeitsblatt «${esc(h?.titel || "")}»</a></p>`; };
const oben = (bid, b) => `<div class="feld"><label for="fo-ein">Einleitung für die Klasse, z. B. gelöstes Beispiel oder Wortliste (optional)</label><textarea id="fo-ein" rows="6" maxlength="4000" data-b="blaetter|${esc(bid)}|einleitung">${esc(b.einleitung || "")}</textarea></div>`;
function unten(bid, b, fehler) {
  const h = S.blaetter[b.haupt], ok = B.bereit(b);
  return `<div class="karte flach"><h2>Prüfen</h2><p class="klein-t">Lies alle Aufgaben und Lösungen durch. Die Klasse bekommt die Folgeblätter erst, wenn beide geprüft sind und du das Arbeitsblatt freigibst.</p>
    ${!ok ? `<p class="hinweis fehler">Vorher ergänzen: ${(b.aufgaben || []).length ? fehler.map((f, i) => f ? `Aufgabe ${i + 1}: ${esc(f)}` : "").filter(Boolean).join("; ") : "mindestens eine Aufgabe"}.</p>` : ""}
    <div class="reihe"><button class="${b.geprueft ? "" : "pri"}" data-a="fo-geprueft" ${!ok && !b.geprueft ? "disabled" : ""}>${b.geprueft ? "Doch noch nicht geprüft" : "Geprüft, so verwenden"}</button></div>
    ${b.geprueft && h?.aktiv && B.geaendert(h) ? `<p class="hinweis">Das Arbeitsblatt ist schon online. Gib dort die Änderung frei, damit die Klasse diesen Stand bekommt.</p>` : ""}</div>`;
}

// ---------- Aktionen ----------
aktionen["fo-auf"] = (el) => { ui.blTab = "aufgaben"; location.hash = el.getAttribute("href"); };
async function anlegen(bid, d) {
  const b = S.blaetter[bid], ids = {};
  for (const s of STUFEN) {
    const alt = b.folge?.[s] && S.blaetter[b.folge[s]], id = alt ? b.folge[s] : neueId(); ids[s] = id;
    await speichern("blaetter", id, { ...(alt ? structuredClone(alt) : { modus: "anonym", feedback: true, erstellt: Date.now() }), stufe: s, haupt: bid, lektionId: b.lektionId, klasseId: b.klasseId, titel: d[s].titel, einleitung: d[s].einleitung, aufgaben: d[s].aufgaben, pruefen: d[s].pruefen || [], geprueft: false });
  }
  await aendern(bid, x => { x.folge = { an: true, grenze: grenze(x), ...ids }; });
}
aktionen["fo-leer"] = async () => { const bid = bidAkt(), t = S.blaetter[bid].titel || "Arbeitsblatt"; await anlegen(bid, Object.fromEntries(STUFEN.map(s => [s, { titel: `${t}: ${NAME[s]}`.slice(0, 120), einleitung: "", aufgaben: [] }]))); };
aktionen["fo-ki"] = () => {
  const bid = bidAkt(), wunsch = document.getElementById("fo-wunsch")?.value.trim() || "", K = window.__K;
  const los = () => K.beschaeftigt("fo" + bid, async () => {
    const b = S.blaetter[bid], l = S.lektionen[b.lektionId], k = S.klassen[b.klasseId] || {}, t = l && P.themaVon(l);
    const haupt = (b.aufgaben || []).filter(a => a.typ !== "papier").map((a, i) => ({ nr: i + 1, ...B.normal(a), zaehltFuerZuteilung: (AUTO.has(a.typ) || freitext(a) && !!String(a.muster || "").trim()) && !a.zaehltNicht }));
    const art = {
      leicht: `Blatt «${NAME.leicht}» für Lernende, die das Arbeitsblatt noch nicht sicher konnten.
- Gleiches Lernziel wie das Arbeitsblatt, aber kleinere Schritte und mehr Hilfe. Nicht kindlich, keine Hinweise auf «schwach» oder «einfach».
- einleitung: ein ganz durchgerechnetes oder durchgedachtes Beispiel in kurzen Schritten, dazu eine kleine Wortliste mit den nötigen Fachbegriffen (Wort: Erklärung). Höchstens 1200 Zeichen, reiner Text mit Zeilenumbrüchen.
- 5 bis 7 Aufgaben, zuerst sehr nahe am Beispiel, die letzte auf dem Niveau des Arbeitsblatts. Höchstens eine offene Aufgabe, mit Satzanfang.`,
      schwer: `Blatt «${NAME.schwer}» für Lernende, die das Arbeitsblatt sicher konnten.
- Gleiches Lernziel wie das Arbeitsblatt, aber Transfer: neue Situation, begründen, vergleichen, Fehler finden. Kein Stoff, der noch nicht behandelt wurde, und nicht einfach mehr vom Gleichen.
- einleitung: ein bis drei Sätze zur neuen Situation, höchstens 600 Zeichen, reiner Text.
- 4 bis 6 Aufgaben, davon 1 bis 2 offene mit Begründung und Musterlösung.` };
    const erstelle = async (s) => {
      const { r, pruefen } = await window.__PR.frage(`Erstelle ein digitales Folgeblatt zu einem Arbeitsblatt. Die Lernenden lösen es am Gerät, direkt nach dem Arbeitsblatt; geschlossene Aufgaben korrigiert die App.
${K.klasseText(k)}
${l ? `Lektion: Thema «${t?.titel || l.titel || ""}». Ziel: ${l.ziel || "(keins)"}` : ""}
Aufgaben des Arbeitsblatts (JSON, Inhalt):
${JSON.stringify(haupt).slice(0, 14000)}

${art[s]}
${wunsch ? `Wünsche der Lehrperson: ${wunsch}` : ""}
- Keine Aufgabe des Arbeitsblatts wörtlich wiederholen und keine Lösung davon verraten. Neue Zahlen, neue Beispiele.
- Lückentext-Antworten müssen eindeutig sein (Schreibvarianten mit | angeben). Rechne jede Lösung nach.
${B.FORMAT}
${window.__PR.REGELN_KLASSE}
Antworte nur mit JSON: {"titel":"sachlicher Titel ohne Hinweis auf das Niveau","einleitung":"...","aufgaben":[...]}`);
      const aufgaben = (r.aufgaben || []).slice(0, 20).map(B.gespeichert); if (!aufgaben.length) throw new Error(`Claude hat für «${NAME[s]}» keine Aufgaben geliefert. Es bleibt alles, wie es war.`);
      return [s, { titel: String(r.titel || NAME[s]).slice(0, 120), einleitung: String(r.einleitung || "").slice(0, 4000), aufgaben, pruefen }];
    };
    const d = Object.fromEntries(await Promise.all(STUFEN.map(erstelle)));
    await anlegen(bid, d); toast("Beide Folgeblätter erstellt. Bitte einzeln prüfen, vorher bekommt sie niemand.", 6000);
  });
  if (!von(S.blaetter[bid]).some(x => (x.b.aufgaben || []).length)) return los();
  P.dialog(`<h2>Folgeblätter neu erstellen?</h2><p>Die Aufgaben in beiden Folgeblättern werden ersetzt. Bis du die neuen freigibst, behält die Klasse, was schon online ist.</p>`, () => { los(); }, "Neu erstellen");
};
aktionen["fo-geprueft"] = () => aendern(bidAkt(), b => { b.geprueft = !b.geprueft; });
aktionen["fo-weg"] = () => { const bid = bidAkt(); P.dialog(`<h2>Folgeblätter löschen?</h2><p>Beide Blätter und ihre Abgaben werden gelöscht, auch für die Klasse. Das Arbeitsblatt bleibt.</p>`, async () => { await wegVon(bid); await aendern(bid, b => { delete b.folge; }); }, "Löschen"); };
// Beim Löschen des Hauptblatts oder auf Wunsch. In Supabase zuerst, damit nichts online bleibt
async function wegVon(bid) {
  const ids = von(S.blaetter[bid]).map(x => x.id), sid = S.blaetter[bid]?.supabaseId;
  if (/^[0-9a-f-]{36}$/.test(sid || "") && ids.some(i => S.blaetter[i].supabaseId)) { await window.__AUSW.sql(`update public.lernapp_blaetter set zuteilung = null where id = '${sid}' returning id`); await window.__AUSW.sql(`delete from public.lernapp_blaetter where haupt = '${sid}' returning id`); }
  for (const i of ids) await P.loeschen("blaetter", i);
}
document.addEventListener("change", (ev) => {
  const d = ev.target.dataset || {}; if (d.fo == null && d.foZaehlt == null) return; const v = ev.target; v.blur();
  aendern(bidAkt(), b => { if (d.fo === "an") b.folge.an = v.checked; else if (d.fo === "grenze") b.folge.grenze = +v.value; else { const a = b.aufgaben[+d.foZaehlt]; if (v.checked) delete a.zaehltNicht; else a.zaehltNicht = true; } });
});
// Kopie für eine andere Lektion (Archiv): ungeprüft bleibt ungeprüft, Verbindungen kommen nicht mit
async function kopieren(alt, neuBid, neuAnlegen, extra) {
  const f = von(alt); if (f.length < 2) return; const ids = {};
  for (const x of f) { ids[x.s] = neueId(); await neuAnlegen("blaetter", ids[x.s], { modus: "anonym", feedback: !!x.b.feedback, titel: x.b.titel, einleitung: x.b.einleitung || "", aufgaben: structuredClone(x.b.aufgaben || []), stufe: x.s, haupt: neuBid, geprueft: !!x.b.geprueft, ...extra }); }
  await speichern("blaetter", neuBid, { ...S.blaetter[neuBid], folge: { an: !!alt.folge.an, grenze: grenze(alt), ...ids } });
}
window.__FO = { NAME, von, grenze, zaehlend, zaehlendOffen, zuteilung, bereit, stand, info, vorschlag, karte, haken, zurueckLink, oben, unten, wegVon, kopieren };
}

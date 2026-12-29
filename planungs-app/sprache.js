/* Teil 3: Gespräch mit Claude (Sprache oder Text). Eingaben für Klassen, Themen, Planung und Nachbesprechung im Gespräch,
   gesprochen (Diktat) oder getippt. Claude fragt nach, wenn etwas fehlt, und schlägt Änderungen vor.
   Nichts wird gespeichert, bevor die Lehrperson «Übernehmen» klickt; jede Übernahme lässt sich rückgängig machen. */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, render, esc, $, toast, klassenName, lektionenVon, themaVon, fmt, fmtLang, heute, neueId, speichern, liste, methodenKatalog, fehlerText, MATERIALARTEN, BEREICHE } = P;

const sp = { offen: false, verlauf: [], vorschlag: null, rueckgaengig: null, busy: false, hoert: false, live: "",
  vorlesen: localStorage.getItem("sp-vorlesen") !== "0", autoSenden: localStorage.getItem("sp-auto") !== "0", freihaendig: localStorage.getItem("sp-frei") === "1" };
window.__SP = sp;

// ---------- Vorlesen: Claude-Stimme, sonst die Sprachausgabe des Geräts (iPhone, iPad) ----------
const geraet = typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";
const stimme = {
  da: () => !!P.tts || geraet,
  stop() { if (P.tts) P.tts.stop(); else if (geraet) speechSynthesis.cancel(); },
  // iOS spricht nur, wenn die Sprachausgabe einmal direkt bei einem Tippen gestartet wurde
  freischalten() { if (P.tts || !geraet || stimme.frei) return; try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); stimme.frei = true; } catch {} },
  sprich(text) {
    if (P.tts) return P.tts.speak(text, { language: "de" }).catch(() => {});
    if (!geraet) return Promise.resolve();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); const vs = speechSynthesis.getVoices();
    u.voice = vs.find(v => v.lang === "de-CH") || vs.find(v => v.lang?.startsWith("de")) || null; u.lang = u.voice?.lang || "de-CH";
    return new Promise(res => { u.onend = u.onerror = () => res(); speechSynthesis.speak(u); setTimeout(res, 60000); });
  }
};
// ---------- Hören: Diktat der Plattform, sonst Spracherkennung des Browsers (Versuch, z. B. iPhone) ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let browserHoeren = null;
function browserAdapter() {
  if (!SR || localStorage.getItem("sp-sr-gesperrt") === "1") return null;
  const h = { p: [], f: [], s: [] }; let r = null;
  const zustand = (state, reason) => h.s.forEach(cb => cb({ state, reason }));
  return { browser: true,
    onPartial: (cb) => h.p.push(cb), onFinal: (cb) => h.f.push(cb), onState: (cb) => h.s.push(cb),
    start() { return new Promise((res, rej) => {
      try {
        r = new SR(); r.lang = "de-CH"; r.interimResults = true; r.continuous = true;
        let gestartet = false;
        r.onstart = () => { gestartet = true; zustand("listening"); res(); };
        r.onresult = (e) => { let teil = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) h.f.forEach(cb => cb({ text: t.trim() })); else teil += t; } h.p.forEach(cb => cb({ text: teil.trim() })); };
        r.onerror = (e) => {
          if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture") { localStorage.setItem("sp-sr-gesperrt", "1"); browserHoeren = null; if (!gestartet) rej({ code: "not_granted" }); else toast("Das Mikrofon ist in dieser Ansicht gesperrt. Bitte das Mikrofon der Tastatur verwenden."); }
          else if (!gestartet) rej({ code: e.error || "fehler" });
        };
        r.onend = () => { zustand("idle", "stopped"); r = null; };
        r.start();
      } catch (e) { rej({ code: "fehler" }); }
    }); },
    stop() { if (r) r.stop(); return Promise.resolve(); } };
}
const D = () => P.diktat || (browserHoeren ||= browserAdapter());
const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// ---------- Oberfläche ----------
const css = document.createElement("style");
css.textContent = `
body{padding-bottom:84px}
#sp-knopf{position:fixed;right:clamp(12px,3vw,28px);bottom:clamp(12px,3vw,28px);z-index:20;background:var(--acc);color:var(--acc-ink);border:2px solid var(--acc-ink);font-weight:700;padding:12px 18px;box-shadow:0 4px 14px rgb(0 0 0/.18)}
#sp{position:fixed;right:0;top:0;bottom:0;width:min(440px,100vw);z-index:30;background:var(--bg);border-left:1px solid var(--line);box-shadow:-8px 0 24px rgb(0 0 0/.15);display:flex;flex-direction:column}
#sp[hidden]{display:none}
#sp .sp-kopf{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid var(--line)}
#sp .sp-kopf h2{margin:0;font-size:1.1rem;flex:1}
#sp .sp-ort{padding:6px 16px;font-size:.85rem;color:var(--mut);border-bottom:1px solid var(--line)}
#sp .sp-verlauf{flex:1;overflow:auto;padding:12px 16px;display:flex;flex-direction:column;gap:8px}
#sp .sp-m{padding:8px 12px;border-radius:10px;max-width:92%;white-space:pre-wrap}
#sp .sp-m.ich{align-self:flex-end;background:var(--plane2);border:1px solid var(--line)}
#sp .sp-m.ai{align-self:flex-start;background:light-dark(#fffbd1,#3a3620);border:1px solid var(--line)}
#sp .sp-m.info{align-self:center;font-size:.85rem;color:var(--mut);background:none;padding:2px}
#sp .sp-vorschlag{border:2px solid var(--ink);border-radius:10px;padding:10px 12px;background:var(--bg)}
#sp .sp-vorschlag ul{margin:6px 0 10px;padding-left:18px}
#sp .sp-vorschlag li{margin:3px 0}
#sp .sp-fuss{border-top:1px solid var(--line);padding:10px 16px;display:flex;flex-direction:column;gap:8px}
#sp .sp-fuss textarea{width:100%;min-height:64px}
#sp .sp-mic.an{background:#b3261e;color:#fff;border-color:#b3261e}
#sp .sp-opt{display:flex;gap:14px;flex-wrap:wrap;font-size:.85rem;color:var(--mut)}
#sp .sp-opt label{display:flex;gap:6px;align-items:center;margin:0;color:inherit}
#sp .sp-opt input{width:auto}
@media print{#sp,#sp-knopf{display:none}}`;
document.head.append(css);

const knopf = document.createElement("button");
knopf.id = "sp-knopf"; knopf.type = "button"; knopf.textContent = "🎙 Mit Claude sprechen"; knopf.setAttribute("aria-controls", "sp");
const panel = document.createElement("aside");
panel.id = "sp"; panel.hidden = true; panel.setAttribute("aria-label", "Gespräch mit Claude");
document.body.append(knopf, panel);

function ortText() {
  const { r, id } = P.route();
  if (r === "l" && S.lektionen[id]) { const l = S.lektionen[id]; return `${klassenName(S.klassen[l.klasseId])} › Lektion ${fmtLang(l.datum)}${l.titel ? " «" + l.titel + "»" : ""}`; }
  if (r === "k" && S.klassen[id]) return klassenName(S.klassen[id]);
  return { erfahrungen: "Erfahrungen", einstellungen: "Einstellungen" }[r] || "Übersicht";
}
function beispiele() {
  const { r } = P.route();
  if (r === "l") return ["Ich bin unsicher, ob der Einstieg die Klasse wirklich abholt. Was meinst du?", "Die Gruppenarbeit lief heute chaotisch. Lass uns überlegen, woran es lag.", "Plane mit mir die Erarbeitung: Ich habe 25 Minuten."];
  if (r === "k") return ["Wie würdest du das Thema Energie in dieser Klasse aufbauen?", "Die Klasse ist am Montagmorgen kaum zu motivieren. Hast du Ideen?", "Neues Thema Wasser, ab Februar."];
  return ["Lass uns über meine Woche sprechen: Was steht an?", "Wie kann ich Feedback von Schülerinnen und Schülern sinnvoll einholen?", "Lege eine neue Klasse an: Sport 8b, Schuljahr 2026/27."];
}
function zeichne() {
  knopf.hidden = sp.offen; panel.hidden = !sp.offen;
  knopf.setAttribute("aria-expanded", String(sp.offen));
  if (!sp.offen) return;
  const scrollUnten = (() => { const v = $(".sp-verlauf", panel); return !v || v.scrollTop + v.clientHeight >= v.scrollHeight - 30; })();
  const altText = $("#sp-in", panel)?.value ?? "";
  const v = sp.vorschlag;
  panel.innerHTML = `
  <div class="sp-kopf"><h2>Gespräch mit Claude</h2>
    <a class="klein-t" href="#hilfe-sprache">? Hilfe</a>
    <button class="klein ghost" data-sp="neu" ${sp.verlauf.length ? "" : "disabled"}>Neues Gespräch</button>
    <button class="klein ghost" data-sp="zu" aria-label="Schliessen">✕</button></div>
  <div class="sp-ort">Du bist bei: <strong>${esc(ortText())}</strong></div>
  <div class="sp-verlauf" aria-live="polite">
    ${sp.verlauf.length ? "" : `<p class="mut klein-t">Unterhalte dich mit Claude über deinen Unterricht: planen, nachdenken, Ideen entwickeln, Probleme besprechen. Claude kennt deine Klassen und Lektionen. Wenn etwas in die Planung gehört, schlägt Claude es vor; gespeichert wird erst, wenn du «Übernehmen» tippst oder «Ja» sagst. Keine Namen von Schülerinnen und Schülern nennen.</p>
      <p class="klein-t"><strong>Zum Beispiel:</strong></p><ul class="klein-t">${beispiele().map(b => `<li>${esc(b)}</li>`).join("")}</ul>`}
    ${sp.verlauf.map(m => `<div class="sp-m ${m.role === "user" ? "ich" : m.info ? "info" : "ai"}">${esc(m.zeige ?? m.content)}</div>`).join("")}
    ${sp.busy ? `<div class="sp-m ai" id="sp-live">${sp.liveAntwort ? esc(sp.liveAntwort) : '<span class="lade"></span> Claude denkt …'}</div>` : ""}
    ${v ? `<div class="sp-vorschlag"><strong>${v.liste.length === 1 ? "Diese Änderung" : `Diese ${v.liste.length} Änderungen`} übernehmen?</strong>
      <ul>${v.liste.map(x => `<li>${esc(x.text)}</li>`).join("")}</ul>
      ${v.fehler.length ? `<p class="klein-t" style="color:var(--schlecht)">Nicht möglich und weggelassen: ${esc(v.fehler.join(" · "))}</p>` : ""}
      <div class="reihe"><button class="pri" data-sp="ok">Übernehmen</button><button class="ghost" data-sp="nein">Verwerfen</button></div></div>` : ""}
    ${sp.rueckgaengig && !v ? `<div><button class="klein ghost" data-sp="undo">Letzte Übernahme rückgängig machen</button></div>` : ""}
  </div>
  <div class="sp-fuss">
    <label for="sp-in" class="klein-t" style="margin:0">${sp.hoert ? "Ich höre zu … Zum Senden nochmals auf das Mikrofon tippen." : "Deine Nachricht"}</label>
    <textarea id="sp-in" placeholder="${D() ? "Auf 🎙 tippen und sprechen, oder hier tippen" : iOS ? "Hier tippen oder mit dem Mikrofon der Tastatur sprechen" : "Hier tippen oder die Diktierfunktion deines Geräts nutzen"}"></textarea>
    ${!D() && iOS ? `<p class="klein-t mut" style="margin:0">Sprechen: ins Feld tippen, dann unten rechts auf der Tastatur das 🎙 Mikrofon. Danach «Senden».</p>` : ""}
    <div class="reihe">
      ${D() ? `<button class="sp-mic ${sp.hoert ? "an" : "akzent"}" data-sp="mic" aria-pressed="${sp.hoert}">${sp.hoert ? "⏹ Fertig" : "🎙 Sprechen"}</button>` : ""}
      <button class="pri" data-sp="senden" ${sp.busy ? "disabled" : ""}>Senden</button>
      ${stimme.da() ? `<button class="klein ghost" data-sp="still" aria-label="Vorlesen stoppen">🔇</button>` : ""}
    </div>
    <div class="sp-opt">
      ${stimme.da() ? `<label><input type="checkbox" data-sp-opt="vorlesen" ${sp.vorlesen ? "checked" : ""}> Antworten vorlesen</label>` : ""}
      ${D() ? `<label><input type="checkbox" data-sp-opt="freihaendig" ${sp.freihaendig ? "checked" : ""}> Gesprächsmodus: nach jeder Antwort wieder zuhören, «ja» übernimmt, «nein» verwirft</label>` : ""}
      ${D() ? `<label><input type="checkbox" data-sp-opt="autoSenden" ${sp.autoSenden ? "checked" : ""}> Nach dem Sprechen automatisch senden</label>` : ""}
    </div>
  </div>`;
  const inp = $("#sp-in", panel); inp.value = sp.hoert ? (altText + (sp.live ? (altText ? " " : "") + sp.live : "")).trim() : altText;
  const vl = $(".sp-verlauf", panel); if (scrollUnten) vl.scrollTop = vl.scrollHeight;
}
// Teilweises Neuzeichnen während des Diktats: nur das Eingabefeld
let festText = "";
function eingabeAktualisieren() { const i = $("#sp-in", panel); if (i) i.value = (festText + (sp.live ? (festText ? " " : "") + sp.live : "")).trim(); }

knopf.addEventListener("click", () => { gespraechLaden(); sp.offen = true; zeichne(); $("#sp-in", panel)?.focus(); });
window.addEventListener("hashchange", () => { if (sp.offen) setTimeout(zeichne, 0); });
panel.addEventListener("change", (ev) => { const o = ev.target.dataset.spOpt; if (!o) return; sp[o] = ev.target.checked; localStorage.setItem({ vorlesen: "sp-vorlesen", autoSenden: "sp-auto", freihaendig: "sp-frei" }[o], ev.target.checked ? "1" : "0"); });
panel.addEventListener("keydown", (ev) => { if (ev.target.id === "sp-in" && ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); stimme.freischalten(); senden(); } if (ev.key === "Escape") { sp.offen = false; zeichne(); knopf.focus(); } });
panel.addEventListener("click", (ev) => {
  if (ev.target.closest('a[href^="#hilfe"]')) { sp.offen = false; if (sp.hoert) D()?.stop(); setTimeout(zeichne, 0); return; }
  const b = ev.target.closest("[data-sp]"); if (!b) return;
  const a = b.dataset.sp;
  if (a === "zu") { sp.offen = false; if (sp.hoert) D()?.stop(); zeichne(); knopf.focus(); }
  else if (a === "mic") mikrofon();
  else if (a === "senden") { stimme.freischalten(); senden(); }
  else if (a === "still") stimme.stop();
  else if (a === "neu") { sp.verlauf = []; sp.vorschlag = null; sp.rueckgaengig = null; gespraechSpeichern(); stimme.stop(); zeichne(); }
  else if (a === "ok") uebernehmen();
  else if (a === "nein") { sp.verlauf.push({ role: "user", content: "[Die Lehrperson hat die vorgeschlagenen Änderungen verworfen.]", zeige: "Änderungen verworfen.", info: true }); sp.vorschlag = null; zeichne(); }
  else if (a === "undo") rueckgaengig();
});

// ---------- Diktat ----------
let diktatVerbunden = false;
function mikrofon(auto = false) {
  const d = D(); if (!d) return;
  if (diktatVerbunden !== d) {
    diktatVerbunden = d;
    d.onPartial(({ text }) => { if (P.diktatZiel !== "sp-in") return; sp.live = text; eingabeAktualisieren(); });
    d.onFinal(({ text }) => { if (P.diktatZiel !== "sp-in") return; sp.live = ""; festText = (festText ? festText.trimEnd() + " " : "") + text; eingabeAktualisieren(); });
    d.onState(({ state }) => {
      if (P.diktatZiel !== "sp-in") return;
      const vorher = sp.hoert; sp.hoert = state === "listening";
      if (vorher && !sp.hoert) { sp.live = ""; zeichne(); const i = $("#sp-in", panel); i.value = festText.trim(); if (sp.autoSenden && i.value) senden(); }
      else if (!vorher && sp.hoert) zeichne();
    });
  }
  if (sp.hoert) { d.stop(); return; }
  stimme.stop(); if (!auto) stimme.freischalten();
  P.diktatZiel = "sp-in";
  festText = $("#sp-in", panel)?.value.trim() || ""; sp.live = "";
  d.start().catch(e => {
    if (auto) { if (d.browser && e?.code === "not_granted") { browserHoeren = null; zeichne(); } return; }
    if (d.browser) { browserHoeren = null; zeichne(); toast(e?.code === "not_granted" ? "Das Mikrofon ist in dieser Ansicht gesperrt. Bitte das Mikrofon der Tastatur verwenden." : "Spracherkennung konnte nicht starten. Bitte das Mikrofon der Tastatur verwenden."); return; }
    if (e?.code === "not_granted") toast("Diktieren ist nicht erlaubt. Du kannst tippen."); else if (e?.code !== "dismissed") toast("Diktat konnte nicht starten.");
  });
}
function vorlesen(text) {
  if (!sp.vorlesen || !text) return Promise.resolve();
  return Promise.resolve(stimme.sprich(String(text).slice(0, 2000)));
}
// Satzweise vorlesen, während die Antwort entsteht
function satzVorleser() {
  let gesprochen = 0, letzte = Promise.resolve(), aktiv = sp.vorlesen && stimme.da();
  const sag = (t) => { t = t.trim(); if (!t) return; if (P.tts) { try { letzte = (P.tts.add ? P.tts.add([{ text: t, language: "de" }]) : P.tts.speak(t, { language: "de" })).catch(() => {}); } catch { } } else if (geraet) letzte = stimmeGeraet(t); };
  return {
    neu(text) { if (!aktiv) return; const rest = text.slice(gesprochen); const m = rest.match(/^[\s\S]*?[.!?…»](?=\s)/); if (!m) return; const satz = rest.slice(0, m[0].length); if (satz.trim().length < 2) return; gesprochen += satz.length; sag(satz); },
    ende(text) { if (!aktiv) return Promise.resolve(); sag(text.slice(gesprochen)); gesprochen = text.length; return letzte; }
  };
}
function stimmeGeraet(text) {
  const u = new SpeechSynthesisUtterance(text); const vs = speechSynthesis.getVoices();
  u.voice = vs.find(v => v.lang === "de-CH") || vs.find(v => v.lang?.startsWith("de")) || null; u.lang = u.voice?.lang || "de-CH";
  return new Promise(res => { u.onend = u.onerror = () => res(); speechSynthesis.speak(u); setTimeout(res, 60000); });
}
// Das Gespräch bleibt gespeichert (letzte 60 Beiträge), bis «Neues Gespräch»
function gespraechSpeichern() { speichern("einstellungen", "sprachchat", { verlauf: sp.verlauf.slice(-60) }).catch(() => {}); }
function gespraechLaden() { if (!sp.geladen && S.einstellungen?.sprachchat?.verlauf && !sp.verlauf.length) { sp.verlauf = structuredClone(S.einstellungen.sprachchat.verlauf); } sp.geladen = true; }

// Gesprächsmodus: nach dem Vorlesen wieder zuhören (ohne Tippen; ob das Gerät das erlaubt, zeigt sich erst beim Versuch)
function weiterZuhoeren(text) {
  vorlesen(text).then(() => { if (sp.freihaendig && sp.offen && !sp.busy && !sp.hoert && D()) mikrofon(true); });
}
const JA = /^(ja|jawohl|genau|ok|okay|passt|übernehmen|übernimm|speichern|einverstanden)\b[\s.!]*$/i, NEIN = /^(nein|verwerfen|abbrechen|nicht übernehmen)\b[\s.!]*$/i;

// ---------- Kontext für Claude ----------
const kurz = (s, n = 160) => { s = String(s ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n) + "…" : s; };
function lektionZeile(l) { return `${l.id} | ${l.datum || "?"} ${fmt(l.datum)} | ${l.dauer || 45}′ | ${klassenName(S.klassen[l.klasseId])} | ${l.titel ? "«" + kurz(l.titel, 60) + "»" : "(ohne Titel)"} | ${P.STATUS[l.status] || l.status || "geplant"}${themaVon(l) ? " | Thema: " + themaVon(l).titel : ""}`; }
function lektionDetail(l) {
  const fb = l.feedback || {};
  return `Lektion ${l.id} (${fmtLang(l.datum)}, ${l.dauer || 45} Minuten, ${klassenName(S.klassen[l.klasseId])}, Status ${l.status || "geplant"}, Thema ${themaVon(l)?.titel || "keins"} [${l.themaId || ""}])
Titel: ${l.titel || ""}
Grobziel: ${l.ziel || ""}
Lernziele: ${l.ziele || ""}
Phasen (Index: Phase | Minuten | Sozialform | Methode | Inhalt | Material):
${(l.phasen || []).map((p, i) => `${i}: ${p.phase} | ${p.minuten} | ${p.sozialform} | ${p.methode} | ${kurz(p.inhalt, 300)} | ${kurz(p.material, 100)}`).join("\n") || "(noch keine)"}
Differenzierung: ${l.differenzierung || ""}
Hausaufgabe: ${l.hausaufgabe || ""}
Nachbesprechung: erreicht: ${fb.erreicht || ""} | offen: ${fb.offen || ""}
${(fb.phasen || []).map((f, i) => f ? `Phase ${i}: Bewertung ${f.bewertung || "-"}, Zeit real ${f.zeitReal ?? "-"}, Beobachtung: ${kurz(f.beobachtung, 200)}, Nächstes Mal: ${kurz(f.naechstes, 200)}` : "").filter(Boolean).join("\n")}
Material: ${liste("material", m => m.lektionId === l.id).map(m => `${MATERIALARTEN[m.art] || m.art} «${m.titel}»`).join(", ") || "keins"}`;
}
function kontext() {
  const { r, id } = P.route();
  const teile = [`Heute: ${heute()} (${fmtLang(heute())}).`, `Die Lehrperson ist gerade bei: ${ortText()}.`];
  const ks = P.klassenAktiv();
  teile.push(`Klassen (id | Name | Schuljahr | Start–Ende | Unterrichtstage):\n${ks.map(k => `${k.id} | ${klassenName(k)} | ${k.schuljahr || ""} | ${k.start || "?"}–${k.ende || "?"} | ${(k.tage || []).map(t => ["", "Mo", "Di", "Mi", "Do", "Fr"][t.tag] + " " + t.dauer + "′").join(", ")}${k.notiz ? " | Notiz: " + kurz(k.notiz, 120) : ""}`).join("\n") || "(noch keine)"}`);
  let kid = r === "k" ? id : r === "l" ? S.lektionen[id]?.klasseId : "";
  if (kid && S.klassen[kid]) {
    teile.push(`Themen von ${klassenName(S.klassen[kid])} (id | Titel | LP21):\n${liste("themen", t => t.klasseId === kid).map(t => `${t.id} | ${t.titel} | ${t.lp21 || ""}`).join("\n") || "(keine)"}`);
    const fp = window.__TH?.freiePlaetze(kid, [heute(), S.klassen[kid].start || ""].sort().at(-1));
    if (fp) teile.push(`Freie Plätze für neue Themen ab heute (Lektionen à 45′): ohne Thema ${fp.n.ohne}, Puffer ${fp.n.puffer}, freie Termine ${fp.n.termin}.`);
    teile.push(`Prüfungen: ${liste("pruefungen", p => p.klasseId === kid).map(p => `${p.titel} am ${p.datum}`).join("; ") || "keine"}`);
    teile.push(`Lektionen von ${klassenName(S.klassen[kid])}:\n${lektionenVon(kid).map(lektionZeile).join("\n") || "(keine)"}`);
  }
  // Lektionen aller Klassen rund um heute, damit «die Lektion vom Montag in der 7a» auffindbar ist
  const von = new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 10), bis = new Date(Date.now() + 28 * 864e5).toISOString().slice(0, 10);
  const nah = liste("lektionen", l => l.klasseId !== kid && l.datum >= von && l.datum <= bis && P.lektionAktiv(l)).sort((a, b) => a.datum.localeCompare(b.datum));
  if (nah.length) teile.push(`Lektionen anderer Klassen (3 Wochen zurück bis 4 Wochen voraus):\n${nah.map(lektionZeile).join("\n")}`);
  if (r === "l" && S.lektionen[id]) teile.push("Aktuelle Lektion im Detail:\n" + lektionDetail({ id, ...S.lektionen[id] }));
  // Weitere Lektionen, die im Gespräch schon vorkamen, im Detail
  const erwaehnt = new Set(); for (const m of sp.verlauf) for (const x of (m.content || "").match(/\b[a-z0-9]{10,}\b/g) || []) if (S.lektionen[x] && x !== id) erwaehnt.add(x);
  for (const x of [...erwaehnt].slice(0, 3)) teile.push("Im Gespräch erwähnte Lektion:\n" + lektionDetail({ id: x, ...S.lektionen[x] }));
  teile.push(`Methodenkatalog: ${methodenKatalog().map(m => m.name).join(", ")}`);
  return teile.join("\n\n");
}

const MARKE = "@@ÄNDERUNGEN@@";
const ANLEITUNG = () => `Du bist Claude, Gesprächspartner einer Lehrperson (Sekundarstufe I, Thurgau; Fächer und Klassen siehe unten) in ihrer Planungs-App. Ihr unterhaltet euch per Sprache; gesprochener Text kann Erkennungsfehler enthalten, deute ihn sinnvoll.
${K.REGELN}

Deine Rolle:
- Du bist ein erfahrener, ehrlicher Sparringspartner für Unterricht: Didaktik, Methoden, Klassenführung, Fachinhalte, Planung, Reflexion nach einer Lektion, Ideen für Material, auch Persönliches rund um den Beruf. Unterhalte dich wirklich: geh auf das Gesagte ein, denk mit, bring eigene Ideen und Einschätzungen ein, widersprich begründet, wenn du etwas anders siehst, und stelle Rückfragen, die weiterbringen.
- Sei direkt, keine Floskeln, kein Lob ohne Grund. Kritik ist erwünscht. Wenn du etwas nicht weisst oder unsicher bist, sag das.
- Sprich natürlich, wie in einem Gespräch: meist 2 bis 6 Sätze, länger nur, wenn die Lehrperson eine Erklärung oder Ausarbeitung will. Keine Aufzählungszeichen, keine Überschriften, kein Markdown, keine ids: der Text wird vorgelesen. Stelle höchstens eine Frage auf einmal.
- Du kennst den Stand der App (unten). Beziehe dich konkret darauf, wenn es passt («In der Lektion vom Donnerstag hast du …»).

Daten in die App eintragen (Nebenaufgabe):
- Wenn aus dem Gespräch etwas in die App gehört (Planung, Nachbesprechung, Erfahrung, Thema, Lektion …), schlage es als Änderung vor. Die Lehrperson bestätigt vor dem Speichern, sie kann auch einfach «Ja» sagen. Erwähne den Vorschlag im Gesprächstext kurz («Soll ich das so bei der Lektion eintragen?»).
- Schlage nichts vor, wenn ihr nur diskutiert oder Ideen sammelt und noch nichts entschieden ist.

Regeln für Änderungen:
- Ordne jede Aussage dem richtigen Objekt zu (Klasse, Thema, Lektion). Nutze die ids aus dem Kontext. Erfinde nie ids.
- Fehlt eine nötige Angabe oder ist etwas mehrdeutig (welche Lektion? wie viele Minuten? welche Klasse?), stelle eine kurze Rückfrage. Höchstens zwei Fragen auf einmal. Was schon klar ist, darfst du bereits vorschlagen.
- Nötig sind: neue Klasse → Fach und Klasse; neue Lektion → Klasse und Datum; Phase → Bezeichnung, Minuten, Sozialform; Nachbesprechung einer Phase → Bewertung (+, ~ oder −) und was beobachtet wurde; Erfahrung → Bereich und Text. Optionale Felder nicht erfragen.
- Wählt die Lehrperson ein neues Thema, frage nach, wie viele Lektionen es braucht, und nenne einen begründeten Vorschlag (z. B. «Ich würde 6 Lektionen rechnen, weil …»). Frage auch, ab wann, wenn es nicht klar ist (sonst ab heute). Erst mit der Zahl schlägst du «thema_neu» mit «lektionen» vor. Verfügbar sind höchstens die freien Plätze aus dem Kontext.
- Bevor du «lektion_loeschen» vorschlägst, nenne Datum und Titel der Lektion, damit die Lehrperson die richtige erkennt. Statt löschen kann auch der Status «ausfall» passen; frage nach, wenn unklar.
- Bei einer Nachbesprechung gehe die Phasen der Lektion durch: Fehlen Angaben zu einer Phase, frage gezielt danach (z. B. «Wie lange dauerte die Sicherung?»). Frage am Schluss nach erreichten Zielen und Offenem.
- Wenn die Lehrperson etwas nur erzählt, ohne dass klar ist, ob es gespeichert werden soll, schlage es trotzdem vor: Sie bestätigt ohnehin vor dem Speichern.
- Bei «phasen_setzen» gib immer ALLE Phasen der Lektion in der gewünschten Reihenfolge an, auch unveränderte. Die Summe der Minuten soll zur Lektionsdauer passen; wenn nicht, weise darauf hin.
- Neue Objekte haben noch keine id. Was sich auf ein neues Objekt bezieht, schlägst du nach der Übernahme in der nächsten Antwort vor.
- Eine Jahresplanung änderst du mit «jahresplanung_aendern»: Du beschreibst den Wunsch, Claude erstellt daraus einen Entwurf, die App prüft ihn, und die Lehrperson übernimmt ihn in der Zeitleiste. Nichts wird dabei direkt verschoben.
- Das Erstellen eines ganzen Lektionsablaufs und das Zusammenfassen der Nachbesprechung laufen über die Knöpfe der App. Erkläre in einem Satz, wo der Knopf ist, statt es selbst zu tun. Material kannst du mit «material_erstellen» in Auftrag geben.

Mögliche Änderungen («aenderungen»), nur diese Felder:
{"op":"klasse_neu","fach":"","klasse":"","schuljahr":"","start":"JJJJ-MM-TT","ende":"JJJJ-MM-TT","ferien":"TT.MM.JJJJ-TT.MM.JJJJ Name, eine pro Zeile","tage":[{"tag":1,"dauer":45}],"notiz":""}   (tag: 1=Mo … 5=Fr; dauer 45 oder 90)
{"op":"klasse_setzen","klasseId":"","felder":{"fach":"","klasse":"","schuljahr":"","start":"","ende":"","ferien":"","notiz":"","tage":[{"tag":1,"dauer":45}]}}
{"op":"thema_neu","klasseId":"","titel":"","lp21":"","lektionen":6,"ab":"JJJJ-MM-TT"}   (lektionen à 45′, Doppellektion = 2; die App teilt dem Thema ab «ab» freie Lektionen, Puffer-Lektionen und freie Termine zu)
{"op":"thema_verteilen","themaId":"","lektionen":2,"ab":"JJJJ-MM-TT"}   (zusätzliche Lektionen für ein bestehendes Thema)
{"op":"lektion_loeschen","lektionId":""}   (löscht die Lektion samt Material; nur wenn die Lehrperson es ausdrücklich will)
{"op":"thema_setzen","themaId":"","felder":{"titel":"","lp21":""}}
{"op":"pruefung_neu","klasseId":"","titel":"","datum":"JJJJ-MM-TT"}
{"op":"jahresplanung_aendern","klasseId":"","wunsch":"was anders sein soll, in eigenen Worten"}   (erstellt nur einen Entwurf zum Prüfen; z. B. Thema verschieben, Prüfung später, mehr Puffer)
{"op":"lektion_neu","klasseId":"","datum":"JJJJ-MM-TT","dauer":45,"titel":"","themaId":""}
{"op":"lektion_setzen","lektionId":"","felder":{"titel":"","ziel":"","ziele":"ein Ziel pro Zeile","differenzierung":"","hausaufgabe":"","status":"geplant|gehalten|besprochen|ausfall","datum":"","dauer":45,"themaId":"","wunsch":"Wünsche für die Planung"}}
{"op":"phasen_setzen","lektionId":"","phasen":[{"phase":"Einstieg","minuten":5,"sozialform":"Plenum|Einzelarbeit|Partnerarbeit|Gruppenarbeit|Halbklasse|Stationen|Mannschaften","methode":"","inhalt":"","material":""}]}
{"op":"feedback_setzen","lektionId":"","erreicht":"","offen":"","phasen":[{"index":0,"bewertung":"+|~|−","zeitReal":7,"beobachtung":"","naechstes":""}]}
{"op":"erfahrung_neu","klasseId":"oder leer für alle Klassen","bereich":"${BEREICHE.join("|")}","text":""}
{"op":"material_erstellen","lektionId":"","art":"${Object.keys(MATERIALARTEN).filter(a => a !== "praeparation").join("|")}","titel":"","wunsch":""}
In «felder» nur angeben, was sich ändert. Bei feedback_setzen nur Phasen angeben, zu denen etwas gesagt wurde.

Antwortformat: Zuerst dein Gesprächstext als normaler Text. Nur wenn du Änderungen vorschlägst, folgt danach auf einer eigenen Zeile genau ${MARKE} und dann ein JSON-Array mit den Änderungen, z. B.
Gut, dann nehmen wir den Blitzlicht-Einstieg. Soll ich das so eintragen?
${MARKE}
[{"op":"lektion_setzen","lektionId":"…","felder":{"titel":"…"}}]
Ohne Änderungen: nur der Text, keine Marke.

Aktueller Stand der App:
${kontext()}`;

// ---------- Prüfen und Beschreiben der Vorschläge ----------
const txt = (v, n = 4000) => typeof v === "string" ? v.trim().slice(0, n) : v == null ? undefined : String(v).trim().slice(0, n);
const istDatum = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ""));
const zahl = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined; };
const SOZ = ["Plenum", "Einzelarbeit", "Partnerarbeit", "Gruppenarbeit", "Halbklasse", "Stationen", "Mannschaften"];
const FELDNAMEN = { titel: "Titel", ziel: "Grobziel", ziele: "Lernziele", differenzierung: "Differenzierung", hausaufgabe: "Hausaufgabe", status: "Status", datum: "Datum", dauer: "Dauer", themaId: "Thema", wunsch: "Wünsche", fach: "Fach", klasse: "Klasse", schuljahr: "Schuljahr", start: "Start", ende: "Ende", ferien: "Ferien", notiz: "Notiz", tage: "Unterrichtstage", lp21: "LP21" };
const zeigeWert = (k, v) => k === "themaId" ? (S.themen[v]?.titel || "kein Thema") : k === "tage" ? v.map(t => ["", "Mo", "Di", "Mi", "Do", "Fr"][t.tag] + " " + t.dauer + "′").join(", ") : k === "status" ? (P.STATUS[v] || v) : k === "datum" || k === "start" || k === "ende" ? fmtLang(v) : kurz(v, 90);
function tageOk(t) { return Array.isArray(t) ? t.map(x => ({ tag: zahl(x?.tag), dauer: zahl(x?.dauer) === 90 ? 90 : 45 })).filter(x => x.tag >= 1 && x.tag <= 5) : undefined; }
function felderPruefen(roh, erlaubt) {
  const f = {};
  for (const [k, v] of Object.entries(roh || {})) {
    if (!erlaubt.includes(k) || v === undefined || v === null) continue;
    if (k === "dauer") { const d = zahl(v); if (d) f[k] = d; }
    else if (k === "tage") { const t = tageOk(v); if (t) f[k] = t; }
    else if (k === "datum" || k === "start" || k === "ende") { if (istDatum(v)) f[k] = v; }
    else if (k === "status") { if (P.STATUS[v]) f[k] = v; }
    else if (k === "themaId") { if (v === "" || S.themen[v]) f[k] = v; }
    else f[k] = Array.isArray(v) ? v.map(String).join("\n") : txt(v);
  }
  return f;
}
const lektionName = (id) => { const l = S.lektionen[id]; return `${klassenName(S.klassen[l.klasseId])} ${fmt(l.datum)}${l.titel ? " «" + kurz(l.titel, 40) + "»" : ""}`; };
function pruefe(a) {
  const op = a?.op;
  if (op === "klasse_neu") {
    const fach = txt(a.fach, 40), klasse = txt(a.klasse, 20); if (!fach || !klasse) throw "neue Klasse ohne Fach oder Klasse";
    const f = felderPruefen(a, ["schuljahr", "start", "ende", "ferien", "notiz", "tage"]);
    return { op, daten: { fach, klasse, ...f }, text: `Neue Klasse ${fach} ${klasse}${f.schuljahr ? ", " + f.schuljahr : ""}${f.tage?.length ? ", " + zeigeWert("tage", f.tage) : ""}` };
  }
  if (op === "klasse_setzen") {
    const k = S.klassen[a.klasseId]; if (!k) throw "unbekannte Klasse";
    const f = felderPruefen(a.felder, ["fach", "klasse", "schuljahr", "start", "ende", "ferien", "notiz", "tage"]); if (!Object.keys(f).length) throw "keine gültigen Felder";
    return { op, id: a.klasseId, felder: f, text: `${klassenName(k)}: ${Object.entries(f).map(([x, v]) => `${FELDNAMEN[x]} → ${zeigeWert(x, v)}`).join("; ")}` };
  }
  if (op === "thema_neu") {
    const k = S.klassen[a.klasseId]; if (!k) throw "Thema ohne gültige Klasse"; const titel = txt(a.titel, 120); if (!titel) throw "Thema ohne Titel";
    const n = Math.min(100, zahl(a.lektionen) || 0), ab = istDatum(a.ab) ? a.ab : [heute(), k.start || ""].sort().at(-1);
    return { op, daten: { klasseId: a.klasseId, titel, lp21: txt(a.lp21, 200) || "", geplant: n }, n, ab, text: `${klassenName(k)}: neues Thema «${titel}»${a.lp21 ? " (LP21 " + txt(a.lp21, 60) + ")" : ""}${n ? `, ${n} Lektionen ab ${fmtLang(ab)} zuteilen` : ""}` };
  }
  if (op === "thema_verteilen") {
    const t = S.themen[a.themaId]; if (!t) throw "unbekanntes Thema"; const n = Math.min(100, zahl(a.lektionen) || 0); if (!n) throw "Thema verteilen ohne Anzahl Lektionen";
    const ab = istDatum(a.ab) ? a.ab : [heute(), S.klassen[t.klasseId]?.start || ""].sort().at(-1);
    return { op, id: a.themaId, n, ab, text: `Thema «${t.titel}»: ${n} weitere Lektionen ab ${fmtLang(ab)} zuteilen` };
  }
  if (op === "lektion_loeschen") {
    const l = S.lektionen[a.lektionId]; if (!l) throw "unbekannte Lektion";
    const nm = liste("material", m => m.lektionId === a.lektionId).length;
    return { op, id: a.lektionId, text: `Lektion löschen: ${lektionName(a.lektionId)}${nm ? ` (mit ${nm === 1 ? "1 Material" : nm + " Materialien"})` : ""}` };
  }
  if (op === "thema_setzen") {
    const t = S.themen[a.themaId]; if (!t) throw "unbekanntes Thema";
    const f = felderPruefen(a.felder, ["titel", "lp21"]); if (!Object.keys(f).length) throw "keine gültigen Felder";
    return { op, id: a.themaId, felder: f, text: `Thema «${t.titel}»: ${Object.entries(f).map(([x, v]) => `${FELDNAMEN[x]} → ${kurz(v, 80)}`).join("; ")}` };
  }
  if (op === "jahresplanung_aendern") {
    const k = S.klassen[a.klasseId]; if (!k) throw "Jahresplanung ohne gültige Klasse"; const wunsch = txt(a.wunsch, 600); if (!wunsch) throw "Jahresplanung ändern ohne Wunsch";
    if (!window.__JAHR) throw "Jahresplanung nicht geladen";
    return { op, id: a.klasseId, wunsch, text: `${klassenName(k)}: Entwurf der Jahresplanung erstellen – «${wunsch}» (du prüfst und übernimmst ihn danach selbst)` };
  }
  if (op === "pruefung_neu") {
    const k = S.klassen[a.klasseId]; if (!k) throw "Prüfung ohne gültige Klasse"; if (!istDatum(a.datum)) throw "Prüfung ohne gültiges Datum";
    return { op, daten: { klasseId: a.klasseId, titel: txt(a.titel, 120) || "Prüfung", datum: a.datum, themen: [], status: "geplant" }, text: `${klassenName(k)}: Prüfung «${txt(a.titel, 80) || "Prüfung"}» am ${fmtLang(a.datum)}` };
  }
  if (op === "lektion_neu") {
    const k = S.klassen[a.klasseId]; if (!k) throw "Lektion ohne gültige Klasse"; if (!istDatum(a.datum)) throw "Lektion ohne gültiges Datum";
    const d = { klasseId: a.klasseId, datum: a.datum, dauer: zahl(a.dauer) === 90 ? 90 : 45, titel: txt(a.titel, 160) || "", themaId: S.themen[a.themaId] ? a.themaId : "", status: "geplant" };
    return { op, daten: d, text: `${klassenName(k)}: neue Lektion am ${fmtLang(a.datum)} (${d.dauer}′)${d.titel ? " «" + d.titel + "»" : ""}` };
  }
  if (op === "lektion_setzen") {
    if (!S.lektionen[a.lektionId]) throw "unbekannte Lektion";
    const f = felderPruefen(a.felder, ["titel", "ziel", "ziele", "differenzierung", "hausaufgabe", "status", "datum", "dauer", "themaId", "wunsch"]); if (!Object.keys(f).length) throw "keine gültigen Felder";
    return { op, id: a.lektionId, felder: f, text: `${lektionName(a.lektionId)}: ${Object.entries(f).map(([x, v]) => `${FELDNAMEN[x]} → ${zeigeWert(x, v)}`).join("; ")}` };
  }
  if (op === "phasen_setzen") {
    const l = S.lektionen[a.lektionId]; if (!l) throw "unbekannte Lektion";
    const ph = (Array.isArray(a.phasen) ? a.phasen : []).filter(p => p && (p.phase || p.inhalt)).slice(0, 15).map(p => ({ phase: txt(p.phase, 60) || "", minuten: zahl(p.minuten) ?? 5, sozialform: SOZ.includes(p.sozialform) ? p.sozialform : (txt(p.sozialform, 40) || "Plenum"), methode: txt(p.methode, 80) || "", inhalt: txt(p.inhalt, 1500) || "", material: txt(p.material, 300) || "" }));
    if (!ph.length) throw "Ablauf ohne Phasen";
    const summe = ph.reduce((s, p) => s + p.minuten, 0), dauer = l.dauer || 45;
    return { op, id: a.lektionId, phasen: ph, text: `${lektionName(a.lektionId)}: Ablauf mit ${ph.length} Phasen (${summe}′ von ${dauer}′${summe !== dauer ? " – stimmt nicht mit der Dauer überein" : ""}): ${ph.map(p => `${p.phase} ${p.minuten}′ ${p.sozialform}${p.methode ? ", " + p.methode : ""}`).join(" · ")}` };
  }
  if (op === "feedback_setzen") {
    const l = S.lektionen[a.lektionId]; if (!l) throw "unbekannte Lektion";
    const n = (l.phasen || []).length;
    const ph = (Array.isArray(a.phasen) ? a.phasen : []).filter(p => Number.isInteger(+p?.index) && +p.index >= 0 && +p.index < n).map(p => ({ index: +p.index, bewertung: ["+", "~", "−"].includes(String(p.bewertung).replace("-", "−")) ? String(p.bewertung).replace("-", "−") : undefined, zeitReal: zahl(p.zeitReal), beobachtung: txt(p.beobachtung, 1500), naechstes: txt(p.naechstes, 1500) }));
    const erreicht = txt(a.erreicht, 2000), offen = txt(a.offen, 2000);
    if (!ph.length && !erreicht && !offen) throw "Nachbesprechung ohne Inhalt";
    const teile = ph.map(p => `${l.phasen[p.index].phase || "Phase " + (p.index + 1)}: ${[p.bewertung, p.zeitReal != null ? p.zeitReal + "′" : "", kurz(p.beobachtung, 70), p.naechstes ? "nächstes Mal: " + kurz(p.naechstes, 60) : ""].filter(Boolean).join(", ")}`);
    if (erreicht) teile.push("erreicht: " + kurz(erreicht, 80)); if (offen) teile.push("offen: " + kurz(offen, 80));
    return { op, id: a.lektionId, phasen: ph, erreicht, offen, text: `Nachbesprechung ${lektionName(a.lektionId)}: ${teile.join(" · ")}` };
  }
  if (op === "erfahrung_neu") {
    const text = txt(a.text, 1000); if (!text) throw "Erfahrung ohne Text";
    const bereich = BEREICHE.includes(a.bereich) ? a.bereich : "Methoden", klasseId = S.klassen[a.klasseId] ? a.klasseId : "";
    return { op, daten: { klasseId, bereich, text, datum: heute() }, text: `Erfahrung (${bereich}${klasseId ? ", " + klassenName(S.klassen[klasseId]) : ", alle Klassen"}): ${kurz(text, 120)}` };
  }
  if (op === "material_erstellen") {
    const l = S.lektionen[a.lektionId]; if (!l) throw "Material ohne gültige Lektion"; if (!(l.phasen || []).length) throw "Material: die Lektion hat noch keinen Ablauf";
    const art = a.art === "praeparation" ? "praepph" : MATERIALARTEN[a.art] ? a.art : "arbeitsblatt", titel = txt(a.titel, 120); if (!titel) throw "Material ohne Titel";
    return { op, id: a.lektionId, art, titel, wunsch: txt(a.wunsch, 600) || "", text: `${lektionName(a.lektionId)}: ${MATERIALARTEN[art]} «${titel}» mit Claude erstellen` };
  }
  throw `unbekannte Änderung «${kurz(op, 30)}»`;
}

// ---------- Gespräch ----------
async function senden() {
  const i = $("#sp-in", panel); const text = (i?.value || "").trim();
  if (!text || sp.busy) return;
  if (!P.sample) return toast("Claude ist in dieser Ansicht nicht verfügbar.");
  if (sp.hoert) { D()?.stop(); }
  stimme.stop();
  if (sp.vorschlag && JA.test(text)) { i.value = ""; festText = ""; return uebernehmen(); }
  if (sp.vorschlag && NEIN.test(text)) { i.value = ""; festText = ""; sp.verlauf.push({ role: "user", content: "[Die Lehrperson hat die vorgeschlagenen Änderungen verworfen.]", zeige: "Änderungen verworfen.", info: true }); sp.vorschlag = null; zeichne(); return weiterZuhoeren("Verworfen."); }
  // Offener Vorschlag, auf den die Lehrperson nicht reagiert hat, gilt als nicht übernommen
  if (sp.vorschlag) { sp.verlauf.push({ role: "user", content: "[Die vorgeschlagenen Änderungen wurden nicht übernommen.]", zeige: "Vorschlag nicht übernommen.", info: true }); sp.vorschlag = null; }
  sp.verlauf.push({ role: "user", content: text });
  festText = ""; i.value = ""; sp.busy = true; zeichne();
  try {
    // Verlauf für Claude: Hinweise und Nutzertext zusammenführen, damit sich user/assistant abwechseln
    const msgs = [{ role: "user", content: ANLEITUNG() }, { role: "assistant", content: "Ich bin bereit." }];
    for (const m of sp.verlauf.slice(-40)) {
      const letzte = msgs.at(-1);
      if (letzte.role === m.role) letzte.content += "\n" + m.content; else msgs.push({ role: m.role, content: m.content });
    }
    if (msgs.at(-1).role !== "user") throw new Error("Interner Fehler im Gesprächsverlauf.");
    const vorleser = satzVorleser();
    sp.liveAntwort = "";
    const r = await P.sample(msgs, { cache: false, modelTier: "default", onText: ({ text }) => {
      const sichtbar = String(text).split("@@")[0];
      sp.liveAntwort = sichtbar; const el = $("#sp-live", panel); if (el) { el.textContent = sichtbar; const v = $(".sp-verlauf", panel); v.scrollTop = v.scrollHeight; }
      vorleser.neu(sichtbar);
    } });
    sp.liveAntwort = null;
    const roh = String(r.text || "");
    let antwort, aend = [];
    const pos = roh.indexOf(MARKE);
    if (pos >= 0) { antwort = roh.slice(0, pos).trim(); try { const j = JSON.parse(roh.slice(pos + MARKE.length).trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "")); aend = Array.isArray(j) ? j : (j.aenderungen || []); } catch { aend = null; } }
    else if (/^\s*\{[\s\S]*"antwort"/.test(roh)) { try { const j = K.jsonAus(roh); antwort = String(j.antwort || ""); aend = j.aenderungen || []; } catch { antwort = roh.trim(); } }
    else antwort = roh.trim();
    antwort = antwort.split("@@")[0].trim();
    const liste_ = [], fehler = [];
    if (aend === null) fehler.push("Claude hat die Änderungen nicht lesbar geliefert");
    for (const x of Array.isArray(aend) ? aend.slice(0, 20) : []) { try { liste_.push(pruefe(x)); } catch (e) { fehler.push(typeof e === "string" ? e : fehlerText(e)); } }
    sp.verlauf.push({ role: "assistant", content: antwort + (Array.isArray(aend) && aend.length ? `\n${MARKE}\n${JSON.stringify(aend)}` : ""), zeige: antwort || (liste_.length ? "Hier mein Vorschlag:" : "…") });
    sp.vorschlag = liste_.length ? { liste: liste_, fehler } : null;
    if (!liste_.length && fehler.length) sp.verlauf.push({ role: "user", content: `[Die App konnte die Änderungen nicht verwenden: ${fehler.join("; ")}. Bitte korrigieren oder nachfragen.]`, zeige: "Vorschlag ungültig: " + fehler.join(" · "), info: true });
    gespraechSpeichern();
    if (r.truncated) toast("Die Antwort war sehr lang und wurde abgeschnitten.");
    vorleser.ende(antwort).then(() => { if (sp.freihaendig && sp.offen && !sp.busy && !sp.hoert && D()) mikrofon(true); });
  } catch (e) {
    sp.liveAntwort = null;
    sp.verlauf.pop();
    toast(e?.code === "rate_limited" ? "Claude ist gerade ausgelastet. Bitte gleich nochmals senden." : fehlerText(e));
    sp.busy = false; zeichne(); const i2 = $("#sp-in", panel); if (i2) i2.value = text; return;
  }
  sp.busy = false; zeichne();
}

// ---------- Übernehmen und Rückgängig ----------
async function uebernehmen() {
  const v = sp.vorschlag; if (!v) return;
  sp.vorschlag = null; sp.busy = true; zeichne();
  const undo = [], erledigt = [], fehler = [];
  const merke = (koll, id) => { if (!undo.some(u => u.koll === koll && u.id === id)) undo.push({ koll, id, vorher: S[koll][id] ? structuredClone(S[koll][id]) : null }); };
  const neu = async (koll, daten) => { const id = neueId(); merke(koll, id); await speichern(koll, id, { ...daten, erstellt: Date.now() }); return id; };
  let ziel = "";
  for (const x of v.liste) {
    try {
      if (x.op === "klasse_neu") { const farben = ["#ffe600", "#8fd3ff", "#ffb3a7", "#b8e986", "#d7b8ff", "#ffd59e"]; ziel = "k-" + await neu("klassen", { tage: [], ...x.daten, farbe: farben[Object.keys(S.klassen).length % farben.length] }); }
      else if (x.op === "klasse_setzen") { merke("klassen", x.id); await speichern("klassen", x.id, { ...S.klassen[x.id], ...x.felder }); }
      else if (x.op === "thema_neu" || x.op === "thema_verteilen") {
        const kid = x.op === "thema_neu" ? x.daten.klasseId : S.themen[x.id].klasseId;
        let tid = x.id;
        if (x.op === "thema_neu") { const n = liste("themen", t => t.klasseId === kid).length; tid = await neu("themen", { ...x.daten, reihe: n + 1, kapitelId: P.slug(x.daten.titel) }); }
        else { merke("themen", tid); await speichern("themen", tid, { ...S.themen[tid], geplant: (S.themen[tid].geplant || 0) + x.n }); }
        if (x.n && window.__TH) {
          const vorher = new Set(lektionenVon(kid).map(l => l.id)); for (const id of vorher) merke("lektionen", id);
          const r = await window.__TH.verteilen(kid, tid, x.n, x.ab);
          for (const id of r.ids) if (!vorher.has(id)) merke("lektionen", id), undo.find(u => u.koll === "lektionen" && u.id === id).vorher = null;
          try { await window.__TH.zieleSchreiben(tid, r.ids); } catch {}
          if (r.fehlen) fehler.push(`«${S.themen[tid].titel}»: ${r.fehlen} Lektionen fehlen, keine freien Termine mehr`);
        }
      }
      else if (x.op === "lektion_loeschen") {
        merke("lektionen", x.id); for (const m of liste("material", m => m.lektionId === x.id)) merke("material", m.id);
        for (const p of liste("pakete", p => p.lektionId === x.id && (p.status === "entwurf" || p.status === "verworfen"))) merke("pakete", p.id);
        const kidL = S.lektionen[x.id].klasseId;
        await window.__TH.lektionLoeschen(x.id);
        if (P.route().r === "l" && P.route().id === x.id) ziel = "k-" + kidL;
      }
      else if (x.op === "thema_setzen") { merke("themen", x.id); await speichern("themen", x.id, { ...S.themen[x.id], ...x.felder }); }
      else if (x.op === "pruefung_neu") await neu("pruefungen", x.daten);
      else if (x.op === "jahresplanung_aendern") { merke("klassen", x.id); await window.__JAHR.ueberarbeiten(x.id, x.wunsch); P.ui.klasseTab = "plan"; ziel = "k-" + x.id; }
      else if (x.op === "lektion_neu") ziel = "l-" + await neu("lektionen", x.daten);
      else if (x.op === "lektion_setzen") { merke("lektionen", x.id); await speichern("lektionen", x.id, { ...S.lektionen[x.id], ...x.felder }); }
      else if (x.op === "phasen_setzen") {
        merke("lektionen", x.id); const l = structuredClone(S.lektionen[x.id]);
        // Nachbesprechung bleibt an den Phasen: Zuordnung über die Phasenbezeichnung
        const altFb = l.feedback?.phasen;
        if (altFb?.length) { const alt = l.phasen || []; l.feedback.phasen = x.phasen.map(p => { const j = alt.findIndex(a => a.phase && a.phase === p.phase); return j >= 0 ? altFb[j] : undefined; }); }
        P.phasenNummern(x.id, P.nachNamen(l.phasen || [], x.phasen)); l.phasen = x.phasen; await speichern("lektionen", x.id, l);
      }
      else if (x.op === "feedback_setzen") {
        merke("lektionen", x.id); const l = structuredClone(S.lektionen[x.id]); l.feedback ||= {}; l.feedback.phasen ||= [];
        for (const p of x.phasen) { const f = l.feedback.phasen[p.index] ||= {}; for (const k of ["bewertung", "zeitReal", "beobachtung", "naechstes"]) if (p[k] !== undefined && p[k] !== "") f[k] = p[k]; }
        for (let i = 0; i < l.feedback.phasen.length; i++) l.feedback.phasen[i] ||= {};
        if (x.erreicht) l.feedback.erreicht = x.erreicht; if (x.offen) l.feedback.offen = x.offen;
        if (!l.status || l.status === "geplant") l.status = "gehalten";
        await speichern("lektionen", x.id, l);
      }
      else if (x.op === "erfahrung_neu") await neu("erfahrungen", x.daten);
      else if (x.op === "material_erstellen") {
        const vorhanden = new Set(Object.keys(S.material));
        const mid = await K.erstelleMaterial(x.id, x.art, x.titel, x.wunsch);
        if (!vorhanden.has(mid)) undo.push({ koll: "material", id: mid, vorher: null }); else undo.push({ koll: "material", id: mid, vorher: null, nurInhalt: true });
      }
      erledigt.push(x.text);
    } catch (e) { fehler.push(`${kurz(x.text, 60)}: ${fehlerText(e)}`); }
  }
  sp.rueckgaengig = undo.length ? undo : null;
  sp.busy = false;
  sp.verlauf.push({ role: "user", content: `[Übernommen: ${erledigt.join("; ") || "nichts"}${fehler.length ? ". Fehlgeschlagen: " + fehler.join("; ") : ""}]`, zeige: `${erledigt.length === 1 ? "1 Änderung" : erledigt.length + " Änderungen"} übernommen.${fehler.length ? " Nicht geklappt: " + fehler.join(" · ") : ""}`, info: true });
  render();
  if (ziel && !fehler.length) location.hash = ziel;
  zeichne();
  weiterZuhoeren(fehler.length ? "Nicht alles hat geklappt. Bitte am Bildschirm nachsehen." : "Übernommen.");
}
async function rueckgaengig() {
  const u = sp.rueckgaengig; if (!u) return;
  sp.rueckgaengig = null;
  for (const x of u.reverse()) {
    if (x.nurInhalt) { const m = S.material[x.id]; if (m?.vorher) await speichern("material", x.id, { ...m, inhalt: m.vorher, vorher: m.inhalt }); continue; }
    if (x.vorher) await speichern(x.koll, x.id, x.vorher); else if (S[x.koll][x.id]) await P.loeschen(x.koll, x.id);
  }
  sp.verlauf.push({ role: "user", content: "[Die Lehrperson hat die letzte Übernahme rückgängig gemacht.]", zeige: "Rückgängig gemacht.", info: true });
  if (P.route().r === "l" && !S.lektionen[P.route().id] || P.route().r === "k" && !S.klassen[P.route().id]) location.hash = "start";
  render(); zeichne();
}

zeichne();
}

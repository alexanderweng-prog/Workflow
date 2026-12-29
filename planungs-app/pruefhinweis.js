/* Teil 18: Keine Prüfhinweise in Inhalten für die Klasse.
   Claude schreibt Unsicheres nicht in den Text, sondern in ein eigenes Feld «pruefen». Das sieht nur die Lehrperson, es geht nie nach Supabase.
   Bleibt trotzdem ein Vermerk im Text stehen, korrigiert Claude einmal nach. Was danach noch auffällt, steht als Warnung beim Inhalt. */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, aktionen, speichern, esc, render } = P;

const REGELN_KLASSE = K.REGELN.replace(/ Wenn du etwas nicht sicher weisst[\s\S]*$/, "") + ` Der Text geht direkt an die Klasse: Schreibe nie Vermerke für die Lehrperson hinein, also kein «prüfen», «Angaben prüfen», «vor Freigabe prüfen», «Adresse einsetzen» oder Ähnliches, auch nicht in Klammern, Erklärungen oder Lösungen. Stehen solche Vermerke in der Planung oder im Material oben, übernimm sie nicht. Rate nie: Was du nicht sicher weisst, lässt du weg oder formulierst es so allgemein, dass es sicher stimmt.`;
const FELD = `\nZusätzlich auf oberster Ebene des JSON: "pruefen":["..."] mit kurzen Hinweisen nur für die Lehrperson: was du nicht sicher weisst, weggelassen hast oder was sie vor dem Einsatz kontrollieren soll (höchstens 8, jeder mit der Stelle). Ist alles sicher: [].`;

// ---------- Vermerke im Text finden ----------
// Aufträge wie «Prüfe deine Lösung» oder «Quelle prüfen» sind erlaubt, gesucht sind nur typische Vermerke.
const MUSTER = [/[«"„]prüfen[»"“]/i, /[([][^)\]]*\b(zu |bitte |noch )?prüfen[.!]?\s*[)\]]/i, /(:|–|\s-)\s*(bitte |noch |zu )*prüfen\s*(?=[.!;)\]]|$)/i,
  /\bvor (der |dem |jedem )?(Freigabe|Einsatz|Verwendung|Abgabe an die Klasse)\b[^.!?]*prüfen/i, /prüfen[^.!?]*\bvor (der |dem |jedem )?(Freigabe|Einsatz|Verwendung)\b/i,
  /\b(Angaben?|Kontaktdaten|Telefonnummern?|LP21[\w-]*)\s+(bitte |noch |zu )*prüfen\b/i, /\b(Hinweis|Notiz|Anmerkung) (für|an) die Lehrperson\b/i];
const OHNE = new Set(["notiz", "begruendung", "aenderungen", "pruefen", "q", "bild", "video", "url", "datei"]);
function funde(o) {
  const r = new Set();
  const lauf = (x) => {
    if (typeof x === "string") { for (const s of x.match(/(?:[^.!?\n]|[.!?](?!\s|$))+[.!?]*[)\]»]*/g) || []) if (/prüfen|Lehrperson/i.test(s) && MUSTER.some(m => m.test(s))) r.add(s.trim().slice(0, 200)); }
    else if (Array.isArray(x)) x.forEach(lauf);
    else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) if (!OHNE.has(k)) lauf(v);
  };
  lauf(o); return [...r];
}
const liste = (x) => [...new Set((Array.isArray(x) ? x : x ? [x] : []).map(s => String(s ?? "").trim().slice(0, 300)).filter(Boolean))].slice(0, 12);
const gleicherBau = (a, b) => b && typeof b === "object" && Object.keys(a).every(k => Array.isArray(a[k]) ? Array.isArray(b[k]) && b[k].length === a[k].length : typeof a[k] === typeof b[k]);

// Wie K.frage, für Inhalte an die Klasse. Ergebnis: { r: Inhalt ohne Feld «pruefen», pruefen: [Hinweise] }. treu: Text ist wörtlich übernommen, nicht nachbessern
async function frage(prompt, opt = {}) {
  const { treu, ...rest } = opt;
  let r = await K.frage(prompt + FELD, rest); let pruefen = liste(r.pruefen); delete r.pruefen;
  const f = funde(r);
  if (f.length && !treu) {
    try {
      const n = await K.frage(`In diesem Inhalt für eine Schulklasse stehen Vermerke für die Lehrperson. Schreibe nur die betroffenen Sätze um oder lass sie weg, damit der Text für die Klasse vollständig und richtig ist. Aufträge an die Lernenden bleiben. Alles andere, Aufbau, Reihenfolge und Anzahl der Einträge bleiben genau gleich. ${REGELN_KLASSE}
Betroffene Sätze (JSON): ${JSON.stringify(f)}
Inhalt (JSON): ${JSON.stringify(r)}
Antworte nur mit dem vollständigen JSON.${FELD}`, rest);
      const p2 = liste(n?.pruefen); delete n?.pruefen;
      if (gleicherBau(r, n) && funde(n).length < f.length) { r = n; pruefen = liste([...pruefen, ...(p2.length ? p2 : f.map(s => `Aus dem Text entfernt: ${s}`))]); }
    } catch (e) { console.warn(e); /* Inhalt bleibt, die Warnung steht beim Inhalt */ }
  }
  return { r, pruefen };
}
const dazu = (alt, neu) => liste([...(neu || []), ...(alt || [])]);

// ---------- Anzeige, nur in der Planungs-App ----------
function kasten(koll, id, inhalt) {
  const p = liste(S[koll]?.[id]?.pruefen), f = funde(inhalt), n = p.length + f.length; if (!n) return "";
  const k = "pr-" + koll + id, wort = f.length ? "Im Text steht vielleicht noch ein Vermerk für dich" : `${n} ${n === 1 ? "Punkt" : "Punkte"} kontrollieren`;
  return `<details class="pr-kasten" data-klapp="${esc(k)}" ${window.__P.istAuf(k) ? 'open data-war="1"' : ""}><summary>${wort}</summary>${f.length ? `<p><strong>Vermerk im Text für die Klasse:</strong></p><ul>${f.map(s => `<li>«${esc(s)}»</li>`).join("")}</ul>` : ""}
    ${p.length ? `<p><strong>Bitte kontrollieren</strong> <span class="mut klein-t">(nur für dich, die Klasse sieht das nicht)</span></p><ul>${p.map(s => `<li>${esc(s)}</li>`).join("")}</ul><button class="klein" data-a="pr-ok" data-v="${esc(koll)}" data-id="${esc(id)}">Kontrolliert</button>` : ""}</details>`;
}
aktionen["pr-ok"] = async (el) => { const k = el.dataset.v, id = el.dataset.id, x = S[k]?.[id]; if (!x) return; await speichern(k, id, { ...x, pruefen: [] }); render(); };
// Kurzer Hinweis in der Freigabeliste
function kurz(ref, bid, text) {
  const id = ref.slice(2), koll = { m: "material", b: "blaetter", l: "lerninhalte" }[ref[0]], x = koll && S[koll]?.[id], b = bid && S.blaetter[bid];
  const n = new Set([...liste(x?.pruefen), ...liste(b?.pruefen)]).size, f = funde([x?.inhalt, x?.aufgaben, b?.aufgaben, b?.einleitung, text]).length;
  return f ? "Im Text steht vielleicht noch ein Vermerk für dich." : n ? `${n} ${n === 1 ? "Punkt" : "Punkte"} zum Kontrollieren (im Tab «2 Material» oder beim Blatt).` : "";
}
window.__PR = { frage, funde, kasten, kurz, dazu, REGELN_KLASSE };
}

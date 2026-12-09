// Inställningar för 3D-modellkortet: be Gemini bygga en modell (texten granskas först), koppla entiteter till punkter och välj färger.
import { h, icon, nameOf } from "./util.js";
import { t, getLang, LANGUAGES } from "./i18n.js";
import { sanitizeModel } from "./model3d.js";
import { labelFields, cleanG } from "./globeui.js";
import { modelSelect } from "./gemini.js";

export function modelRequest(desc, entities, hass) {
  const system = `Du modellerar ett föremål i 3D av enkla delar. Svara ENDAST med JSON på formen
{"name":"","parts":[{"s":"box","p":[0,0,0],"z":[1,1,1],"r":[0,0,0],"c":"#aabbcc"}],"anchors":[{"n":"","p":[0,0,0],"e":"domain.id"}]}.
Regler:
- Koordinater: y är uppåt, x åt höger, z mot betraktaren. Hela föremålet ska rymmas i kuben från -1 till 1. Framsidan ska peka mot +z.
- s är en av box, cyl, sph, cone, wedge. p är delens mittpunkt. z är hela storleken: för box och wedge [bredd, höjd, djup], för cyl [diameter i x, längd längs y, diameter i z], för sph [diameter x, y, z], för cone [bottenbredd, höjd, bottendjup]. wedge är en kil som sluttar mot +z. r är rotation i grader runt x, y och z. c är färgen som #rrggbb.
- Bygg igenkännligt med 30 till 140 delar: huvudform, detaljer, glasytor, lampor och till exempel hjul som cylindrar med r [0,0,90]. Använd fina och passande färger.
- anchors är 6 till 24 punkter på eller strax utanför ytan där information naturligt hör hemma. n är ett kort namn på ${LANGUAGES[getLang()] || "svenska"}. Om entiteter anges: ge varje entitet en egen ankarpunkt på ett passande ställe och skriv entitetens id i e.`;
  const list = entities.length ? `\nEntiteter som ska få en punkt på modellen:\n${entities.map((e) => `${e} (${nameOf(hass, e)})`).join("\n")}` : "";
  return { system, prompt: `Föremål: ${desc || "en röd sportbil"}.${list}` };
}

export function modelFields(panel, card, getEntities) {
  let m = sanitizeModel(card.m), am = { ...(card.am || {}) };
  const g = { ...(card.g || {}) };
  const summary = h("div", { class: "state", role: "status" });
  const mapping = h("div", { style: "display:contents" });
  const json = h("textarea", { spellcheck: "false", rows: 6, "aria-label": t("Modellens JSON") }, m ? JSON.stringify(m) : "");
  const entities = () => (getEntities?.() ?? card.entities ?? []);
  const showSummary = () => { summary.textContent = m ? t("Modell: {n}. {p} delar och {a} punkter.", { n: m.name || t("Namnlös"), p: m.parts.length, a: m.anchors.length }) : t("Ingen modell än."); json.value = m ? JSON.stringify(m) : ""; drawMapping(); };
  const drawMapping = () => mapping.replaceChildren(...(m ? entities() : []).map((e) => {
    const sel = h("select", { "aria-label": nameOf(panel.hass, e), onchange: (ev) => { if (ev.target.value === "") delete am[e]; else am[e] = +ev.target.value; } },
      h("option", { value: "" }, t("Automatiskt")), ...m.anchors.map((a, i) => h("option", { value: String(i), selected: am[e] === i }, a.n || `${i + 1}`)));
    return h("label", {}, nameOf(panel.hass, e), sel);
  }));

  // Gemini. Allt som skickas syns i fälten och kan ändras först.
  const desc = h("input", { type: "text", placeholder: t("t.ex. en röd sportbil, ett hus med garage, en robot"), "aria-label": t("Vad ska modellen föreställa?") });
  let std = modelRequest("", entities(), panel.hass), edited = false;
  const system = h("textarea", { spellcheck: "false", rows: 8 }, std.system), prompt = h("textarea", { spellcheck: "false", rows: 6 }, std.prompt);
  const status = h("div", { role: "status" }), count = h("div", { class: "state" });
  const update = () => { count.textContent = t("Modell: {m}. Antal tecken: {n}.", { m: panel.model, n: system.value.length + prompt.value.length }); };
  const rebuild = () => { if (edited) return; std = modelRequest(desc.value.trim(), entities(), panel.hass); system.value = std.system; prompt.value = std.prompt; update(); };
  desc.addEventListener("input", rebuild);
  prompt.addEventListener("input", () => { edited = true; update(); }); system.addEventListener("input", () => { edited = true; update(); });
  const model = modelSelect(panel, update);
  const send = h("button", { class: "btn primary", type: "button", onclick: async () => {
    if (!panel.hasKey) { status.textContent = t("Lägg först in din Gemini API-nyckel under Inställningar."); return; }
    send.disabled = true; status.textContent = t("Gemini bygger modellen, det kan ta en minut…");
    try {
      const res = await panel.hass.callWS({ type: "navet_dash/generate", system: system.value, prompt: prompt.value });
      const next = sanitizeModel(JSON.parse(res.text));
      if (!next) throw new Error("Gemini gav ingen användbar modell.");
      m = next; am = {}; status.textContent = ""; showSummary();
    } catch (e) { status.textContent = t(e.message || "Gemini gav ingen användbar modell."); }
    send.disabled = false;
  } }, icon("mdi:send"), t("Skicka till Gemini"));
  const useJson = h("button", { class: "btn", type: "button", onclick: () => {
    try { const next = sanitizeModel(JSON.parse(json.value)); if (!next) throw new Error(); m = next; am = {}; status.textContent = ""; showSummary(); } catch (e) { status.textContent = t("Det där är inte en giltig modell."); }
  } }, t("Använd JSON"));
  const clear = h("button", { class: "btn", type: "button", onclick: () => { m = null; am = {}; showSummary(); } }, icon("mdi:delete"), t("Ta bort modellen"));

  const spin = panel.check(t("Snurra av sig själv"), card.spin !== false, () => {});
  const labels = labelFields(panel, g);
  showSummary(); update();
  const node = h("div", { style: "display:contents" },
    h("h3", {}, t("3D-modell")), summary,
    panel.field(t("Vad ska modellen föreställa?"), desc),
    h("div", { class: "state" }, t("Det som står i fälten nedan skickas exakt så, tillsammans med din API-nyckel. Entiteternas namn och id följer med om du valt entiteter.")),
    panel.field(t("Instruktion till Gemini"), system), panel.field(t("Önskemål"), prompt),
    h("div", { class: "row" }, h("button", { class: "btn", type: "button", onclick: () => { edited = false; rebuild(); } }, icon("mdi:restore"), t("Återställ"))),
    panel.field(t("Modell"), model.node), count, send, status,
    h("h3", {}, t("Koppla entiteter till punkter")), mapping,
    panel.field(t("Modellens JSON (avancerat, kan klistras in)"), json), h("div", { class: "row" }, useJson, clear),
    spin, labels.node);
  return {
    node, setEntities: (ids) => { labels.setEntities(ids); rebuild(); drawMapping(); },
    read: () => ({ ...(m ? { m } : { m: undefined }), am: Object.keys(am).length ? am : undefined, g: cleanG(g), spin: spin.querySelector("input").checked }),
  };
}

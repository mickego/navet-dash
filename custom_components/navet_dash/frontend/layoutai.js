// Gemini föreslår vyer och kort utifrån dina enheter. Texten som skickas visas och kan ändras först.
import { h, icon, uid, domainOf, nameOf } from "./util.js";
import { t, getLang, LANGUAGES } from "./i18n.js";
import { CARD_TYPES, defaultType } from "./cards.js";
import { modelSelect } from "./gemini.js";

const SKIP = ["update", "zone", "sun", "conversation", "tts", "stt", "event", "device_tracker", "ai_task", "todo", "tag"];
const FREE = ["clock", "summary", "active", "batteries", "energy"];
const NO = ["lovelace", "iframe", "image", "text", "heading"];

// Sammanfattning av hemmet, grupperad per area. Detta är det enda som lämnar din Home Assistant.
export function homeSummary(panel, limit = 250) {
  const { hass, reg } = panel;
  const byArea = new Map();
  let n = 0;
  for (const id of Object.keys(hass.states)) {
    const d = domainOf(id), e = reg.entities[id];
    if (SKIP.includes(d) || e?.hidden_by || e?.disabled_by || (e?.entity_category && panel.cfg.settings.hideDiagnostic)) continue;
    if (d === "sensor" && !["temperature", "humidity", "power", "energy", "battery", "illuminance"].includes(hass.states[id].attributes.device_class)) continue;
    const dev = e?.device_id ? reg.devices[e.device_id] : null;
    const area = reg.areas[e?.area_id || dev?.area_id]?.name || "";
    if (!byArea.has(area)) byArea.set(area, []);
    byArea.get(area).push(`${id} (${nameOf(hass, id)})`);
    if (++n >= limit) break;
  }
  return [...byArea.entries()].map(([area, list]) => `${area || t("Utan area")}: ${list.join(", ")}`).join("\n");
}

export function layoutRequest(panel) {
  const types = Object.entries(CARD_TYPES).filter(([k]) => !NO.includes(k)).map(([k, v]) => `${k}${v.needs === "entity" ? "(entity)" : v.needs === "entities" ? "(entities)" : ""}`).join(", ");
  const system = `Du bygger vyer för en Home Assistant-dashboard. Svara ENDAST med JSON på formen
{"views":[{"name":"","icon":"mdi:...","cards":[{"type":"","entity":"domain.id","entities":["domain.id"],"name":"","w":1}]}]}.
Regler: Använd bara entitets-id som finns i listan. Högst 6 vyer och 24 kort per vy. Korttyper: ${types}. Typer markerade (entity) kräver entity, (entities) kräver entities, övriga kräver inget. w är bredd 1 till 4. Gör en översiktsvy och vyer per rum eller tema. Skriv alla namn på ${LANGUAGES[getLang()] || "svenska"}.`;
  const prompt = `${t("Föreslå vyer och kort för mitt hem. Detta finns, per area:")}\n${homeSummary(panel)}`;
  return { system, prompt };
}

export function sanitizeLayout(panel, raw) {
  const out = [];
  for (const v of (Array.isArray(raw?.views) ? raw.views : []).slice(0, 6)) {
    const cards = [];
    for (const c of (Array.isArray(v?.cards) ? v.cards : []).slice(0, 24)) {
      const def = CARD_TYPES[c?.type];
      if (!def || NO.includes(c.type)) continue;
      const card = { id: uid(), type: c.type };
      if (def.needs === "entity") {
        if (typeof c.entity !== "string" || !panel.hass.states[c.entity]) continue;
        card.entity = c.entity;
        if (def.domains && !def.domains.includes(domainOf(c.entity))) card.type = defaultType(panel.hass, c.entity);
      } else if (def.needs === "entities") {
        card.entities = (Array.isArray(c.entities) ? c.entities : []).filter((e) => typeof e === "string" && panel.hass.states[e]).slice(0, 20);
        if (!card.entities.length) continue;
      } else if (def.needs !== "none") continue;
      if (typeof c.name === "string" && c.name.trim()) card.name = c.name.trim().slice(0, 40);
      const w = Math.round(Number(c.w));
      if (w >= 1 && w <= 4) card.w = w;
      cards.push(card);
    }
    if (cards.length) out.push({ id: uid(), name: String(v?.name || t("Ny vy")).slice(0, 30), icon: /^mdi:[a-z0-9-]+$/.test(v?.icon) ? v.icon : "mdi:view-dashboard-variant", kind: "manual", cards });
  }
  return out;
}

export function layoutDialog(panel) {
  const std = layoutRequest(panel);
  panel.dialog(t("Föreslå layout med Gemini"), (d) => {
    const system = h("textarea", { spellcheck: "false", rows: 8 }, std.system);
    const prompt = h("textarea", { spellcheck: "false", rows: 12 }, std.prompt);
    const status = h("div", { role: "status" });
    const count = h("div", { class: "state" });
    const update = () => { count.textContent = t("Modell: {m}. Antal tecken: {n}.", { m: panel.model, n: system.value.length + prompt.value.length }); };
    const model = modelSelect(panel, update);
    system.addEventListener("input", update); prompt.addEventListener("input", update);
    const send = h("button", { class: "btn primary", onclick: async () => {
      if (!panel.hasKey) { status.textContent = t("Lägg först in din Gemini API-nyckel under Inställningar."); return; }
      send.disabled = true; status.textContent = t("Gemini bygger förslaget…");
      try {
        const res = await panel.hass.callWS({ type: "navet_dash/generate", system: system.value, prompt: prompt.value });
        const views = sanitizeLayout(panel, JSON.parse(res.text));
        if (!views.length) throw new Error("Gemini gav inget användbart förslag.");
        proposal(panel, views);
      } catch (e) { status.textContent = t(e.message); send.disabled = false; }
    } }, icon("mdi:send"), t("Skicka till Gemini"));
    d.append(
      h("div", {}, t("Ändra fritt. Det som står i fälten skickas exakt så, tillsammans med din API-nyckel. Listan innehåller namn och id på dina enheter.")),
      panel.field(t("Instruktion till Gemini"), system), panel.field(t("Ditt hem och önskemål"), prompt),
      h("div", { class: "row" }, h("button", { class: "btn", onclick: () => { const s = layoutRequest(panel); system.value = s.system; prompt.value = s.prompt; update(); } }, icon("mdi:restore"), t("Återställ"))),
      panel.field(t("Modell"), model.node), count, send, status);
    update();
  });
}

function proposal(panel, views) {
  panel.dialog(t("Förslag från Gemini"), (d) => {
    const chosen = new Set(views.map((v) => v.id));
    d.append(h("div", { class: "state" }, t("Välj vilka vyer som ska läggas till. Inget av det du har tas bort.")),
      ...views.map((v) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: true, onchange: (e) => (e.target.checked ? chosen.add(v.id) : chosen.delete(v.id)) }),
        `${v.name} · ${t("{n} kort", { n: v.cards.length })}`)),
      h("button", { class: "btn primary", onclick: () => {
        panel.cfg.views.push(...views.filter((v) => chosen.has(v.id)));
        panel.viewIndex = panel.cfg.views.length - 1; panel.closeDialog(); panel.changed();
      } }, icon("mdi:check"), t("Lägg till valda vyer")));
  });
}

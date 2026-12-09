// Realistisk bakgrundsbild med en bildmodell. Inget skickas före Skicka, och bara det som visas.
import { h, icon, uid } from "./util.js";
import { t } from "./i18n.js";
import { readImage } from "./art.js";
import { STYLE_DEFAULTS } from "./themes.js";

export const IS_IMAGE_MODEL = /image|banana/;
// Förvalsordning. Äldre modeller sist.
export const PREFERRED = ["gemini-nano-banana-2.1", "gemini-3.1-flash-image", "gemini-3-pro-image", "gemini-3.1-flash-lite-image", "gemini-2.5-flash-image"];
const rank = (m) => { const i = PREFERRED.indexOf(m); return i < 0 ? PREFERRED.length - 1.5 : i; };

// Val och anrop för en bild. Används både ensamt och tillsammans med ett helt tema.
export function imageFields(panel, promptText, { ratio, read = (blob) => readImage(blob, 1600, "image/jpeg") } = {}) {
  const models = panel.models.filter((m) => IS_IMAGE_MODEL.test(m)).sort((a, b) => rank(a) - rank(b));
  if (!panel.hasKey || !models.length) return null;
  const saved = panel.cfg.settings.imageModel;
  let model = models.includes(saved) && !saved.includes("2.5") ? saved : models[0], format = ratio || (panel.clientWidth < panel.clientHeight ? "9:16" : "16:9"), size = "1K";
  const prompt = h("textarea", { rows: 6, spellcheck: "false" }, promptText);
  const raw = h("pre");
  const sized = () => !model.includes("2.5") && { size };
  // Samma struktur som servern skickar (se ws_image i __init__.py).
  const body = () => ({
    contents: [{ parts: [{ text: prompt.value }] }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: format, ...(sized() && { imageSize: size }) } },
  });
  const update = () => { raw.textContent = `POST https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent\nx-goog-api-key: ••••••\n\n${JSON.stringify(body(), null, 2)}`; };
  prompt.addEventListener("input", update);
  const pick = (list, value, set) => panel.select(list, value, (v) => { set(v); update(); });
  const node = h("div", { class: "pictures" },
    panel.field(t("Bildbeskrivning"), prompt),
    panel.field(t("Bildmodell"), pick(models.map((m) => [m, m]), model, (v) => { model = v; })),
    panel.field(t("Bildformat"), pick([["16:9", "16:9"], ["9:16", "9:16"], ["4:3", "4:3"], ["1:1", "1:1"]], format, (v) => { format = v; })),
    panel.field(t("Upplösning"), pick([["1K", "1K"], ["2K", "2K"]], size, (v) => { size = v; })),
    h("details", {}, h("summary", {}, t("Visa hela bildanropet")), raw));
  update();
  const run = async () => {
    const res = await panel.hass.callWS({ type: "navet_dash/image", model, prompt: prompt.value, aspect: format, ...sized() });
    const blob = await (await fetch(`data:${res.mime};base64,${res.data}`)).blob();
    const image = await read(blob);
    panel.cfg.settings.imageModel = model;
    panel.save();
    return image;
  };
  return { node, run, empty: () => !prompt.value.trim() };
}

export const NO_MODELS = "Inga bildmodeller hittades. Öppna kugghjulet och tryck Spara och hämta modeller.";

export function imageDialog(panel, wish, theme) {
  panel.dialog(t("Realistisk bakgrundsbild"), (d) => {
    const fields = imageFields(panel, wish ? t("Fotorealistisk bakgrundsbild: {w}. Naturligt ljus, djup och många detaljer. Ingen text och inga logotyper.", { w: wish }) : "");
    if (!fields) { d.append(h("div", {}, t(NO_MODELS))); return; }
    const status = h("div", { role: "status" });
    const send = h("button", { class: "btn primary", onclick: async () => {
      if (fields.empty()) { status.textContent = t("Skriv en beskrivning först."); return; }
      send.disabled = true;
      status.textContent = t("Skapar bilden, det kan ta en minut…");
      try {
        const image = await fields.run();
        const own = panel.cfg.customThemes.some((x) => x.id === theme.id) || theme.id.startsWith("ai-");
        panel.showPreview({ ...structuredClone({ ...STYLE_DEFAULTS, ...theme }), image, id: own ? theme.id : "own-" + uid(), name: own ? theme.name : panel.themeName(theme) + t(" (egen)") });
      } catch (e) { status.textContent = t(e.message); send.disabled = false; }
    } }, icon("mdi:send"), t("Skicka till Gemini"));
    d.append(
      h("div", {}, t("Bara bakgrunden byts. Bara texten och valen här skickas, tillsammans med din API-nyckel. Varje bild kostar pengar på ditt Google-konto.")),
      fields.node, send, status);
  });
}

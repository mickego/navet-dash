// Inställningar för globkortet och 3D-modellkortet: yta, effekter och färger på etiketterna (hela kortet eller per entitet).
import { h, nameOf } from "./util.js";
import { t } from "./i18n.js";
import { PATTERNS } from "./globe.js";
import { readImage } from "./art.js";

export const colorRow = (label, get, put, fallback) => {
  const input = h("input", { type: "color", value: get() || fallback, "aria-label": t(label) });
  const state = h("span", { class: "state" }, get() ? "" : t("Följer temat"));
  input.addEventListener("input", () => { put(input.value); state.textContent = ""; });
  const clear = h("button", { class: "btn", type: "button", title: t("Följ temat"), "aria-label": `${t(label)}: ${t("Följ temat")}`, onclick: () => { put(""); input.value = fallback; state.textContent = t("Följer temat"); } }, "×");
  return h("label", {}, t(label), h("div", { class: "row" }, input, clear, state));
};

// Färger på etiketterna: en uppsättning för hela kortet och en färg per entitet.
export function labelFields(panel, g) {
  g.ec = { ...(g.ec || {}) };
  const per = h("div", { style: "display:contents" });
  const setEntities = (ids) => per.replaceChildren(...ids.map((e) => {
    const input = h("input", { type: "color", value: g.ec[e] || "#7aa2ff", "aria-label": nameOf(panel.hass, e) });
    const state = h("span", { class: "state" }, g.ec[e] ? "" : t("Följer kortet"));
    input.addEventListener("input", () => { g.ec[e] = input.value; state.textContent = ""; });
    const clear = h("button", { class: "btn", type: "button", title: t("Följ kortet"), "aria-label": `${nameOf(panel.hass, e)}: ${t("Följ kortet")}`, onclick: () => { delete g.ec[e]; input.value = "#7aa2ff"; state.textContent = t("Följer kortet"); } }, "×");
    return h("label", {}, nameOf(panel.hass, e), h("div", { class: "row" }, input, clear, state));
  }));
  const node = h("div", { style: "display:contents" },
    h("h3", {}, t("Etiketter på globen")), h("div", { class: "state" }, t("Tomt värde följer huvudtemat.")),
    colorRow("Etikettens bakgrund", () => g.chipBg, (v) => { g.chipBg = v; }, "#1c1f26"),
    colorRow("Etikettens text", () => g.chipText, (v) => { g.chipText = v; }, "#ffffff"),
    colorRow("Etikettens kant", () => g.chipBorder, (v) => { g.chipBorder = v; }, "#444444"),
    colorRow("Färg när på och på ikoner", () => g.chipAccent, (v) => { g.chipAccent = v; }, "#7aa2ff"),
    h("h3", {}, t("Egen färg per entitet")), per);
  return { node, setEntities };
}

export const cleanG = (g) => {
  const out = { ...g, ec: Object.fromEntries(Object.entries(g.ec || {}).filter(([, v]) => v)) };
  Object.keys(out).forEach((k) => (out[k] === "" || out[k] === undefined) && delete out[k]);
  return out;
};

export function globeFields(panel, card) {
  const g = { ...(card.g || {}) };
  const surfaces = [["wire", t("Trådnät")], ["solid", t("Enfärgad kula")], ["pattern", t("Mönster")], ["image", t("Bild")]];
  const detail = h("div", { style: "display:contents" });
  const check = (label, key, def = false) => panel.check(t(label), g[key] ?? def, (on) => { g[key] = on; });
  const draw = () => {
    const status = h("div", { role: "status" });
    const nodes = [];
    if (g.surface === "pattern") nodes.push(panel.field(t("Mönster"), panel.select(Object.entries(PATTERNS).map(([k, v]) => [k, t(v)]), g.pattern || "plasma", (v) => { g.pattern = v; })));
    if (g.surface === "image") {
      const file = h("input", { type: "file", accept: "image/png,image/jpeg,image/webp", "aria-label": t("Välj bild"), onchange: async (e) => {
        const f = e.target.files[0]; e.target.value = "";
        if (!f) return;
        try { g.url = await readImage(f, 1024, "image/jpeg"); status.textContent = t("Bilden är vald."); } catch (err) { status.textContent = t(err.message); }
      } });
      nodes.push(panel.field(t("Bild (helst en jordglobsbild, dubbelt så bred som hög)"), file), status);
    }
    if (g.surface === "solid" || g.surface === "pattern") nodes.push(
      colorRow("Färg 1", () => g.c1, (v) => { g.c1 = v; }, "#1b3a6b"), colorRow("Färg 2", () => g.c2, (v) => { g.c2 = v; }, "#7aa2ff"));
    nodes.push(colorRow("Färg på linjer och ljus", () => g.line, (v) => { g.line = v; }, "#7aa2ff"));
    if (g.surface !== "wire") nodes.push(check("Visa trådnät ovanpå", "lines"));
    detail.replaceChildren(...nodes);
  };
  g.surface ||= "wire";
  const surface = panel.select(surfaces, g.surface, (v) => { g.surface = v; draw(); });
  draw();
  const rings = h("input", { type: "range", min: 0, max: 3, step: 1, value: g.rings || 0, "aria-label": t("Banor med ljuspunkter"), oninput: (e) => { g.rings = +e.target.value; } });
  const spin = panel.check(t("Snurra av sig själv"), card.spin !== false, () => {});
  const labels = labelFields(panel, g);
  const node = h("div", { style: "display:contents" },
    h("h3", {}, t("Globens utseende")), panel.field(t("Yta"), surface), detail,
    check("Pulserande sken", "pulse"), check("Stjärnor i bakgrunden", "particles"), panel.field(t("Banor med ljuspunkter"), rings), spin, labels.node);
  return { node, setEntities: labels.setEntities, read: () => ({ g: cleanG(g), spin: spin.querySelector("input").checked }) };
}

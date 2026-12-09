// Jämför två teman sida vid sida med samma exempelkort.
import { h } from "./util.js";
import { t } from "./i18n.js";
import { STYLES } from "./styles.js";
import { applyTheme, STYLE_DEFAULTS } from "./themes.js";
import { buildCard } from "./cards.js";
import { mergeLooks } from "./cardlook.js";
import { demoHass } from "./demo.js";

const SAMPLE = [{ id: "a", type: "clock" }, { id: "b", type: "light", entity: "light.taklampa" }, { id: "c", type: "climate", entity: "climate.vardagsrum" },
  { id: "d", type: "tile", entity: "sensor.temperatur_ute" }, { id: "e", type: "media", entity: "media_player.tv" }];

function box(theme, hass) {
  const host = h("div", { style: "display:block;position:relative;overflow:hidden;height:420px;border-radius:10px;border:1px solid #8886;" });
  const root = host.attachShadow({ mode: "open" });
  const style = h("style", {}, STYLES + ":host{height:420px!important}"), themeStyle = h("style");
  const grid = h("div", { class: "grid", style: "--min:150px" });
  root.append(style, themeStyle, h("div", { class: "bg" }), h("div", { class: "scenery" }), h("div", { class: "sprites" }),
    h("div", { class: "app" }, h("main", { style: "padding:10px" }, grid)));
  const full = { ...STYLE_DEFAULTS, ...theme };
  applyTheme(host, themeStyle, theme, true, false);
  for (const card of SAMPLE) grid.append(buildCard(card, hass, { editing: () => false,
    look: (type) => ({ look: mergeLooks(full.cardLook, full.typeLooks?.[type]), animate: false }) }));
  return host;
}

export function compareDialog(panel) {
  const hass = demoHass(panel.realHass || panel.hass);
  panel.dialog(t("Jämför teman"), (d) => {
    const left = panel.cfg.theme, right = panel.themes.find((x) => x.id !== left)?.id || left;
    const slots = [h("div"), h("div")];
    const draw = (i, id) => slots[i].replaceChildren(box(panel.themes.find((x) => x.id === id) || panel.themes[0], hass));
    const pick = (i, id) => panel.select(panel.themes.map((x) => [x.id, `${x.emoji} ${panel.themeName(x)}`]), id, (v) => draw(i, v));
    d.append(h("div", { class: "state" }, t("Samma exempelkort i två teman. Inget ändras i din dashboard.")),
      h("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:10px" },
        h("div", {}, pick(0, left), slots[0]), h("div", {}, pick(1, right), slots[1])));
    draw(0, left); draw(1, right);
  });
}

// Tillgänglighet per användare: textstorlek, hög kontrast och mindre rörelse. Sparas i webbläsaren.
import { h } from "./util.js";
import { t } from "./i18n.js";

const key = (hass) => `navet_dash_a11y_${hass.user?.id || "anon"}`;
export function readA11y(hass) {
  try { return { scale: 1, contrast: false, motion: false, ...JSON.parse(localStorage.getItem(key(hass)) || "{}") }; } catch (e) { return { scale: 1, contrast: false, motion: false }; }
}

export function a11yDialog(panel) {
  const a = panel.a11y;
  const save = () => { try { localStorage.setItem(key(panel.hass), JSON.stringify(a)); } catch (e) { /* privat läge */ } panel.applyA11y(); };
  panel.dialog(t("Tillgänglighet"), (d) => {
    const scale = h("input", { type: "range", min: 0.8, max: 1.6, step: 0.05, value: a.scale, "aria-label": t("Textstorlek"), oninput: (e) => { a.scale = Number(e.target.value); label.textContent = `${Math.round(a.scale * 100)} %`; save(); } });
    const label = h("span", {}, `${Math.round(a.scale * 100)} %`);
    d.append(
      h("div", { class: "state" }, t("De här valen gäller bara dig, i den här webbläsaren.")),
      panel.field(t("Textstorlek"), h("div", { class: "row" }, scale, label)),
      panel.check(t("Hög kontrast"), a.contrast, (on) => { a.contrast = on; save(); }),
      panel.check(t("Mindre rörelse (inga effekter eller animationer)"), a.motion, (on) => { a.motion = on; save(); }),
      h("button", { class: "btn", onclick: () => { a.scale = 1; a.contrast = false; a.motion = false; save(); panel.closeDialog(); a11yDialog(panel); } }, t("Återställ")));
  });
}

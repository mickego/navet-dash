// Ångra/gör om under redigering, och sparade versioner (automatiska och egna).
import { h, icon } from "./util.js";
import { t, locale } from "./i18n.js";

export class History {
  constructor(panel) { this.panel = panel; this.stack = []; this.idx = -1; }
  reset() { this.stack = []; this.idx = -1; this.push(); }
  push() {
    const text = JSON.stringify(this.panel.cfg);
    if (this.stack[this.idx] === text) return;
    this.stack.length = this.idx + 1;
    this.stack.push(text); this.idx++;
    // Högst 40 steg och cirka 60 MB, så att bilder inte fyller minnet.
    let total = this.stack.reduce((a, x) => a + x.length, 0);
    while (this.stack.length > 1 && (this.stack.length > 40 || total > 6e7)) { total -= this.stack.shift().length; this.idx--; }
  }
  get canUndo() { return this.idx > 0; }
  get canRedo() { return this.idx < this.stack.length - 1; }
  go(delta) {
    const next = this.idx + delta;
    if (next < 0 || next >= this.stack.length) return;
    this.idx = next;
    this.panel.restoreText(this.stack[next]);
  }
}

export function versionsDialog(panel) {
  const scope = panel.scope ? { scope: panel.scope } : {};
  panel.dialog(t("Versioner"), (d) => {
    const list = h("div", { class: "picklist" });
    const status = h("div", { role: "status", class: "state" });
    const label = h("input", { type: "text", maxlength: 60, placeholder: t("Namn på versionen, till exempel Före jul") });
    const draw = async () => {
      try {
        const { versions } = await panel.hass.callWS({ type: "navet_dash/history_list", ...scope });
        list.replaceChildren(...(versions.length ? versions.map((v) => h("div", { class: "row" },
          h("div", { class: "grow" }, h("b", {}, v.label === "Auto" ? t("Automatisk") : v.label === "Före återställning" ? t("Före återställning") : v.label),
            h("div", { class: "state" }, `${new Date(v.ts * 1000).toLocaleString(locale())} · ${Math.max(1, Math.round(v.size / 1024))} kB`)),
          h("button", { class: "btn", onclick: async () => {
            if (!confirm(t("Återställa den här versionen? Det som finns nu sparas först som en egen version."))) return;
            try { await panel.store(); await panel.hass.callWS({ type: "navet_dash/history_restore", version: v.id, ...scope }); await panel.reloadFromServer(); panel.closeDialog(); }
            catch (e) { status.textContent = t(e.message); }
          } }, icon("mdi:restore"), t("Återställ")),
          h("button", { class: "btn", "aria-label": t("Ta bort"), onclick: async () => { await panel.hass.callWS({ type: "navet_dash/history_delete", version: v.id, ...scope }); draw(); } }, icon("mdi:delete"))))
          : [h("div", { class: "state" }, t("Inga sparade versioner än."))]));
      } catch (e) { status.textContent = t(e.message); }
    };
    d.append(
      h("div", { class: "state" }, t("Versioner sparas automatiskt när du ändrar (högst var 30:e minut, de 20 senaste behålls). Dessutom sparas en säkerhetskopia varje dygn i mappen navet_dash_backups i din config.")),
      panel.field(t("Spara en version nu"), label),
      h("button", { class: "btn primary", onclick: async () => {
        try { await panel.store(); await panel.hass.callWS({ type: "navet_dash/history_add", label: label.value.trim() || t("Egen version"), ...scope }); label.value = ""; status.textContent = t("Versionen är sparad."); draw(); }
        catch (e) { status.textContent = t(e.message); }
      } }, icon("mdi:content-save"), t("Spara version")),
      h("h2", {}, t("Tidigare versioner")), list, status);
    draw();
  });
}

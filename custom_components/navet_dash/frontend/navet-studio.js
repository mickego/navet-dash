// Navet Studio: labb för teman och dashboards, skilt från din vanliga Navet Dash.
import { NavetDashPanel } from "./navet-dash.js";
import { h, icon, uid } from "./util.js";
import { t } from "./i18n.js";
import { defaultConfig, mergeConfig, loadRegistries } from "./model.js";
import { demoHass, demoRegistries } from "./demo.js";
import { saveConfig } from "./store.js";
import { lovelaceDialog, navetDialog, importDashboard } from "./studioexport.js";
import { listDashboards } from "./export.js";
import { compareDialog } from "./compare.js";
import { exportDialog } from "./export.js";

class NavetStudioPanel extends NavetDashPanel {
  // Labbet visar påhittade enheter (demo) eller de riktiga (real).
  set hass(real) {
    this.realHass = real;
    if (this.demo) Object.setPrototypeOf(this.demo, real);
    super.hass = this.source === "demo" && this.demo ? this.demo : real;
  }
  get hass() { return super.hass; }

  get source() { return this.lab?.source || "demo"; }
  get scope() { return "studio"; }

  async reloadFromServer() {
    const stored = await this.realHass.callWS({ type: "navet_dash/get", scope: "studio" });
    if (stored.config?.labs?.length) this.studio = stored.config;
    this.useLab(this.studio.labs.find((l) => l.id === this.studio.current) || this.studio.labs[0]);
    this.refreshAuto(true); this.render(); this.hist.reset();
  }

  // Förhandsvisning i telefon- eller plattstorlek.
  sizePreview(px) {
    this.previewSize = px;
    this.app.style.maxWidth = px ? `${px}px` : "";
    this.app.style.margin = px ? "0 auto" : "";
    this.app.style.boxShadow = px ? "0 0 0 2px var(--nd-accent2)" : "";
  }

  async loadData() {
    const real = this.realHass;
    const [main, studio, reg] = await Promise.all([
      real.callWS({ type: "navet_dash/get" }),
      real.callWS({ type: "navet_dash/get", scope: "studio" }),
      loadRegistries(real),
    ]);
    this.realReg = reg; this.hasKey = main.has_key; this.model = main.model; this.models = main.models || [];
    this.demo = demoHass(real, () => this.cards.forEach((c) => c.update(this.hass)));
    this.studio = studio.config?.labs?.length ? studio.config : { labs: [this.newLab(t("Labb {n}", { n: 1 }), "demo")], current: null };
    this.useLab(this.studio.labs.find((l) => l.id === this.studio.current) || this.studio.labs[0]);
  }

  newLab(name, kind, config) {
    const real = this.realHass, source = kind === "real" ? "real" : "demo";
    const base = source === "demo" ? this.demo || demoHass(real) : real;
    let cfg = config || defaultConfig(base);
    if (kind === "empty") cfg = { ...cfg, views: [{ id: uid(), name: "Labb", icon: "mdi:flask", kind: "manual", cards: [] }] };
    return { id: uid(), name, source, config: cfg };
  }

  useLab(lab) {
    this.lab = lab; this.studio.current = lab.id;
    this._hass = this.source === "demo" ? this.demo : this.realHass;
    this.reg = this.source === "demo" ? demoRegistries() : this.realReg;
    this.cfg = lab.config = mergeConfig(lab.config, this._hass);
    this.viewIndex = 0; this.editing = false; this.stateCount = undefined;
    this.hist.reset();
    this.autoId = null;
  }
  openLab(id) {
    this.store().catch(() => {});
    this.useLab(this.studio.labs.find((l) => l.id === id));
    this.applyTheme(); this.render();
  }

  store() {
    this.lab.config = this.cfg;
    return saveConfig(this.realHass, this.studio, "studio");
  }

  subscribe() {} // Registren läses en gång; ladda om sidan efter ändringar i HA.

  headerExtras() {
    const labs = h("select", { "aria-label": t("Labb"), onchange: (e) => this.openLab(e.target.value) },
      this.studio.labs.map((l) => h("option", { value: l.id, selected: l.id === this.lab.id }, l.name)));
    return [labs, h("button", { class: "btn", title: t("Labb"), "aria-label": t("Labb"), onclick: () => this.labDialog() }, icon("mdi:flask")),
      h("span", { class: "state" }, this.source === "demo" ? t("Påhittade enheter") : t("Riktiga enheter"))];
  }

  async setSource(source) {
    this.lab.source = source;
    this._hass = source === "demo" ? this.demo : this.realHass;
    this.reg = source === "demo" ? demoRegistries() : this.realReg;
    this.stateCount = undefined;
    this.save(); this.render();
  }

  labDialog() {
    this.dialog(t("Labb"), (d) => {
      const name = h("input", { type: "text", value: this.lab.name, "aria-label": t("Namn") });
      const rename = () => { this.lab.name = name.value.trim() || this.lab.name; this.save(); this.render(); };
      const kind = this.select([["empty", t("Tomt labb (inga kort)")], ["demo", t("Labb med påhittade enheter och exempelvyer")],
        ["real", t("Labb med mina riktiga enheter")], ["navet", t("Kopia av min Navet Dash")], ["dashboard", t("Kopia av en befintlig dashboard")]], "empty");
      const dashPick = h("select", { "aria-label": "Dashboard", style: "display:none" });
      listDashboards(this).then((list) => { dashPick.list = list; dashPick.replaceChildren(...list.map((x, i) => h("option", { value: String(i) }, x.title))); }).catch(() => {});
      kind.addEventListener("change", () => { dashPick.style.display = kind.value === "dashboard" ? "" : "none"; });
      const status = h("div", { role: "status" }, this.notice || "");
      this.notice = "";
      const add = h("button", { class: "btn primary", onclick: async () => {
        add.disabled = true;
        try {
          const n = this.studio.labs.length + 1;
          let lab;
          if (kind.value === "navet") {
            const stored = await this.realHass.callWS({ type: "navet_dash/get" });
            lab = this.newLab(t("Labb {n}", { n }), "real", mergeConfig(structuredClone(stored.config), this.realHass));
          } else if (kind.value === "dashboard") {
            const item = dashPick.list?.[Number(dashPick.value)];
            if (!item) throw new Error("Ingen dashboard vald.");
            const cfg = mergeConfig(defaultConfig(this.realHass), this.realHass);
            cfg.views = await importDashboard(this, item.url_path);
            lab = this.newLab(item.title, "real", cfg);
          } else lab = this.newLab(t("Labb {n}", { n }), kind.value);
          this.studio.labs.push(lab);
          this.openLab(lab.id);
          this.closeDialog(); this.labDialog();
        } catch (e) { status.className = "error"; status.textContent = t(e?.message || e?.code || String(e)); console.error("Navet Studio: inläsning misslyckades", e); }
        add.disabled = false;
      } }, icon("mdi:plus"), t("Nytt labb"));
      const doubled = () => { const copy = { ...structuredClone(this.lab), id: uid(), name: this.lab.name + t(" (kopia)") }; this.studio.labs.push(copy); this.openLab(copy.id); this.closeDialog(); };
      const remove = () => {
        if (this.studio.labs.length < 2) { status.textContent = t("Det sista labbet kan inte tas bort."); return; }
        if (!confirm(t("Ta bort labbet {n}?", { n: this.lab.name }))) return;
        this.studio.labs = this.studio.labs.filter((l) => l !== this.lab);
        this.useLab(this.studio.labs[0]); this.applyTheme(); this.save(); this.render(); this.closeDialog();
      };
      d.append(
        this.field(t("Namn på labbet"), name),
        h("div", { class: "row" },
          h("button", { class: "btn", onclick: rename }, icon("mdi:content-save"), t("Spara namn")),
          h("button", { class: "btn", onclick: doubled }, icon("mdi:content-copy"), t("Duplicera")),
          h("button", { class: "btn", onclick: remove }, icon("mdi:delete"), t("Ta bort"))),
        h("h2", {}, t("Enheter i det här labbet")),
        this.select([["demo", t("Påhittade enheter (säkert att prova)")], ["real", t("Mina riktiga enheter (reglagen styr på riktigt)")]], this.source, (v) => { this.setSource(v); this.closeDialog(); this.labDialog(); }),
        h("h2", {}, t("Nytt labb")), kind, dashPick, add,
        h("h2", {}, t("Förhandsvisa")),
        this.select([["0", t("Full bredd")], ["820", t("Surfplatta (820 px)")], ["390", t("Telefon (390 px)")]], String(this.previewSize || 0), (v) => { this.sizePreview(Number(v)); }),
        h("div", { class: "row" },
          h("button", { class: "btn", onclick: () => compareDialog(this) }, icon("mdi:compare"), t("Jämför två teman"))),
        h("h2", {}, t("Skicka vidare")),
        h("div", { class: "row" },
          h("button", { class: "btn primary", onclick: () => lovelaceDialog(this) }, icon("mdi:view-dashboard"), t("Till en vanlig dashboard")),
          h("button", { class: "btn", onclick: () => navetDialog(this) }, icon("mdi:send"), t("Till Navet Dash")),
          h("button", { class: "btn", onclick: () => { this.closeDialog(); exportDialog(this); } }, icon("mdi:export"), t("Tema till Home Assistant eller en dashboard"))),
        status);
    });
  }
}
if (!customElements.get("navet-studio-panel")) customElements.define("navet-studio-panel", NavetStudioPanel);

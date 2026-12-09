import { t, setLang, getLang, LANGUAGES } from "./i18n.js";
import { h, icon, uid, fire, nameOf, domainName } from "./util.js";
import { THEMES, EFFECTS, EFFECT_NAMES, CHOICES, RANGES, STYLE_DEFAULTS, applyTheme, sanitizeTheme, themeIssues, keepImages } from "./themes.js";
import { Effects } from "./effects.js";
import { CARD_TYPES, buildCard, typesFor, defaultType } from "./cards.js";
import { BUILTIN_CARDS, parseCardConfig, ensureHelpers } from "./lovelace.js";
import { GROUPINGS, defaultConfig, mergeConfig, loadRegistries, visibleEntities, groupEntities } from "./model.js";
import { STYLES } from "./styles.js";
import { exportDialog } from "./export.js";
import { themeEditor } from "./editor.js";
import { mergeLooks } from "./cardlook.js";
import { lookEditor, cardLookDialog } from "./lookeditor.js";
import { imageDialog } from "./imagegen.js";
import { reviewDialog, modelSelect } from "./gemini.js";
import { saveConfig } from "./store.js";
import { themeManager } from "./thememanager.js";
import { autoThemeId, autoDialog, profileDialog, profileName, overrideThemeId, overrideKey, syncThemes } from "./autotheme.js";
import { Kiosk } from "./kiosk.js";
import { a11yDialog, readA11y } from "./a11y.js";
import { History, versionsDialog } from "./history.js";
import { layoutDialog } from "./layoutai.js";
import { helpDialog } from "./help.js";
import { globeFields } from "./globeui.js";
import { modelFields } from "./modelui.js";
import { lookImportDialog } from "./lookimport.js";
import { popupsDialog } from "./popupsui.js";
import { renderFree, arrangeDialog } from "./freecanvas.js";

export class NavetDashPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.viewIndex = 0; this.editing = false; this.search = ""; this.cards = []; this.limits = {};
    this.hist = new History(this); this.kiosk = new Kiosk(this);
  }
  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    if (old && this.cfg && old.language !== hass.language) { setLang(this.cfg.settings.language, hass.language); this.render(); return; }
    if (!old) { this.init(); return; }
    if (!this.cfg) return;
    if (Object.keys(hass.states).length !== this.stateCount) {
      this.stateCount = Object.keys(hass.states).length;
      this.renderContent(this.content, this.cfg.views[this.viewIndex]);
      return;
    }
    this.cards.forEach((c) => c.update(hass));
    if (overrideKey(this) !== this.overrideSeen) { this.overrideSeen = overrideKey(this); this.refreshAuto(); }
  }
  get hass() { return this._hass; }
  set narrow(v) { this._narrow = v; if (this.cfg) this.renderHeader(); }
  set panel(v) {}

  async init() {
    this.styleBase = h("style", {}, STYLES);
    this.styleTheme = h("style");
    this.canvas = h("canvas", { "aria-hidden": "true" });
    this.header = h("header");
    this.main = h("main");
    this.app = h("div", { class: "app" }, this.header, this.main);
    this.shadowRoot.replaceChildren(this.styleBase, this.styleTheme, h("div", { class: "bg" }), h("div", { class: "scenery" }), this.canvas, h("div", { class: "sprites" }), this.app);
    this.fx = new Effects(this.canvas, this);
    try {
      await this.loadData();
      setLang(this.cfg.settings.language, this.hass.language);
    } catch (e) {
      this.main.replaceChildren(h("p", {}, t("Navet Dash kunde inte starta: {e}", { e: e.message })));
      return;
    }
    this.a11y = readA11y(this.hass);
    this.applyA11y();
    this.refreshAuto(true);
    syncThemes(this);
    this.render();
    this.subscribe();
    this.hist.reset();
    document.addEventListener("keydown", this.keys ||= (e) => this.shortcut(e));
  }

  // Studio ersätter denna för att läsa sina labb i stället.
  async loadData() {
    const [stored, reg] = await Promise.all([this.hass.callWS({ type: "navet_dash/get" }), loadRegistries(this.hass)]);
    this.reg = reg; this.hasKey = stored.has_key; this.model = stored.model; this.models = stored.models || [];
    this.cfg = mergeConfig(stored.config, this.hass);
  }
  headerExtras() { return []; }

  connectedCallback() {
    this.timer = setInterval(() => {
      this.cards.forEach((c) => c.tick?.());
      this.ticks = (this.ticks || 0) + 1;
      this.refreshAuto();
      if (this.ticks % 2 === 0) this.shadowRoot.querySelectorAll("img.cam[data-src]").forEach((img) => {
        img.src = `${img.dataset.src}${img.dataset.src.includes("?") ? "&" : "?"}t=${Date.now()}`;
      });
    }, 5000);
    if (this.cfg) { setLang(this.cfg.settings.language, this.hass.language); this.applyTheme(this.previewTheme); this.subscribe(); this.render(); }
  }
  disconnectedCallback() {
    clearInterval(this.timer);
    this.cards.forEach((c) => c.destroy());
    this.fx?.stop();
    this.unsubs?.forEach((p) => p.then((u) => u()).catch(() => {}));
    this.unsubs = null;
    this.kiosk.stop();
    document.removeEventListener("keydown", this.keys);
  }
  subscribe() {
    if (this.unsubs) return;
    this.unsubs = ["area", "device", "entity", "floor", "label"].map((n) => {
      const p = this.hass.connection.subscribeEvents(() => {
        clearTimeout(this.regTimer);
        this.regTimer = setTimeout(async () => { this.reg = await loadRegistries(this.hass); this.render(); }, 800);
      }, `${n}_registry_updated`);
      p.catch(() => {});
      return p;
    });
  }

  get isAdmin() { return this.hass.user?.is_admin !== false; }
  get themes() { return [...THEMES, ...this.cfg.customThemes]; }
  // Inbyggda namn översätts, egna lämnas som de är.
  themeName(theme) { return THEMES.some((x) => x.id === theme.id) ? t(theme.name) : theme.name; }
  viewName(v) { return ["Hem", "Areor", "Enheter", "Entiteter", "Automationer", "Ny vy", "Vy"].includes(v.name) ? t(v.name) : v.name; }
  get scope() { return undefined; }
  get profile() { return this.cfg.profiles?.[profileName()]; }
  // Regel först, därefter enhetens profil, sist det vanliga temat.
  get theme() { const id = this.autoId || this.profile?.theme || this.cfg.theme; return this.themes.find((t) => t.id === id) || this.themes.find((t) => t.id === this.cfg.theme) || THEMES[0]; }
  get effectsOn() { return this.cfg.settings.effects && !this.a11y?.motion; }
  refreshAuto(force) {
    if (!this.cfg || !this.hass) return;
    if (!force && (this.overlay || this.editing || this.tuning)) return;
    const id = overrideThemeId(this) || autoThemeId(this);
    if (force || id !== this.autoId) { this.autoId = id; this.applyTheme(); }
  }
  applyA11y() {
    const a = this.a11y || {};
    this.app.style.zoom = a.scale && a.scale !== 1 ? String(a.scale) : "";
    this.app.classList.toggle("hc", !!a.contrast);
    if (this.cfg) this.applyTheme(this.previewTheme);
  }
  shortcut(e) {
    if (!this.editing || this.overlay || !(e.ctrlKey || e.metaKey) || /input|textarea|select/i.test(this.shadowRoot.activeElement?.localName || "")) return;
    const k = e.key.toLowerCase();
    if (k === "z" && !e.shiftKey) { e.preventDefault(); this.hist.go(-1); }
    else if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); this.hist.go(1); }
  }
  // Återställer ett steg i Ångra-listan utan att skapa ett nytt steg.
  restoreText(text) {
    this.cfg = mergeConfig(JSON.parse(text), this.hass);
    this.refreshAuto(true); this.render();
    this.restoring = true; this.save();
  }
  async reloadFromServer() {
    const stored = await this.hass.callWS({ type: "navet_dash/get" });
    this.cfg = mergeConfig(stored.config, this.hass);
    this.refreshAuto(true); this.render(); this.hist.reset();
  }
  applyTheme(preview) {
    const t = preview || this.theme;
    applyTheme(this, this.styleTheme, t, this.cfg.settings.webFonts, this.effectsOn);
    this.fx.start(this.effectsOn ? t.effect : "none", t.colors, t.effectAmount, t.effectSpeed);
    this.activeTheme = t;
    this.cards.forEach((c) => c.relook?.());
  }

  save() {
    if (!this.restoring) this.hist.push();
    this.restoring = false;
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.store()
      .catch((e) => this.toast(t("Kunde inte spara: {e}", { e: e.message }))), 400);
  }
  store() { return saveConfig(this.hass, this.cfg).then((r) => { syncThemes(this); return r; }); }
  changed() { this.save(); this.render(); }
  toast(message) { fire(this, "hass-notification", { message }); }

  // ---------- Layout ----------
  renderHeader() {
    const tabs = h("nav", { class: "tabs" }, this.cfg.views.map((v, i) =>
      h("button", { class: i === this.viewIndex ? "on" : "", hidden: !!this.profile?.hiddenViews?.includes(v.id), onclick: () => { this.viewIndex = i; this.search = ""; this.render(); this.main.scrollTop = 0; } },
        icon(v.icon), this.viewName(v))));
    const tool = (key, ic, fn, on, label = t(key)) => h("button", { class: "btn" + (on ? " on" : ""), title: label, "aria-label": label, onclick: fn }, icon(ic));
    this.header.replaceChildren(...[
      this._narrow && tool("Meny", "mdi:menu", () => fire(this, "hass-toggle-menu")),
      ...this.headerExtras(),
      tabs,
      tool("Hjälp", "mdi:help-circle-outline", () => helpDialog(this)),
      tool("Mina val", "mdi:account-cog", () => this.myDialog()),
      this.isAdmin && tool("Teman", "mdi:palette", () => this.themeDialog()),
      this.isAdmin && tool("Redigera", this.editing ? "mdi:check" : "mdi:pencil", () => { this.editing = !this.editing; this.render(); }, this.editing),
      this.isAdmin && tool("Inställningar", "mdi:cog", () => this.settingsDialog()),
    ].filter(Boolean));
  }

  myDialog() {
    this.dialog(t("Mina val"), (d) => d.append(
      h("div", { class: "state" }, t("Gäller bara dig och den här skärmen.")),
      h("button", { class: "btn", onclick: () => a11yDialog(this) }, icon("mdi:human"), t("Tillgänglighet")),
      h("button", { class: "btn", onclick: () => profileDialog(this) }, icon("mdi:monitor-cellphone"), t("Den här enheten"))));
  }

  render() {
    if (!this.cfg) return;
    // Aktuell vy får inte vara dold för den här enhetens profil.
    const hiddenViews = this.profile?.hiddenViews || [];
    if (hiddenViews.includes(this.cfg.views[this.viewIndex]?.id)) { const i = this.cfg.views.findIndex((v) => !hiddenViews.includes(v.id)); if (i >= 0) this.viewIndex = i; }
    if (this.profile?.kiosk) this.kiosk.start(this.profile); else this.kiosk.stop();
    if (this.kiosk.on) this.kiosk.profile = this.profile;
    this.stateCount = Object.keys(this.hass.states).length;
    this.viewIndex = Math.min(this.viewIndex, this.cfg.views.length - 1);
    const view = this.cfg.views[this.viewIndex];
    const scroll = this.main.scrollTop;
    this.cards.forEach((c) => c.destroy());
    this.cards = [];
    this.renderHeader();
    this.app.classList.toggle("editing", this.editing);
    const toolbar = h("div", { class: "toolbar" });
    const content = (this.content = h("div"));
    if (this.editing) toolbar.append(
      h("button", { class: "btn", disabled: !this.hist.canUndo, title: t("Ångra"), "aria-label": t("Ångra"), onclick: () => this.hist.go(-1) }, icon("mdi:undo")),
      h("button", { class: "btn", disabled: !this.hist.canRedo, title: t("Gör om"), "aria-label": t("Gör om"), onclick: () => this.hist.go(1) }, icon("mdi:redo")),
      h("button", { class: "btn primary", onclick: () => this.cardDialog(view) }, icon("mdi:plus"), t("Lägg till kort")),
      h("button", { class: "btn", onclick: () => this.cardDialog(view, undefined, "globe") }, icon("mdi:earth"), t("Lägg till glob (3D)")),
      h("button", { class: "btn", onclick: () => this.cardDialog(view, undefined, "model3d") }, icon("mdi:cube-scan"), t("Lägg till 3D-modell (Gemini)")),
      view.free && view.kind !== "auto"
        ? h("button", { class: "btn", onclick: () => arrangeDialog(this, view) }, icon("mdi:rotate-3d"), t("Ordna i 3D"))
        : h("button", { class: "btn", onclick: () => layoutDialog(this) }, icon("mdi:creation"), t("Föreslå layout (AI)")),
      h("button", { class: "btn", onclick: () => this.viewDialog(view) }, icon("mdi:tune"), t("Vyinställningar")),
      h("button", { class: "btn", onclick: () => this.viewDialog() }, icon("mdi:tab-plus"), t("Ny vy")));
    if (view.kind === "auto") {
      toolbar.append(
        h("input", { type: "search", placeholder: t("Sök…"), value: this.search, "aria-label": t("Sök"),
          oninput: (e) => { this.search = e.target.value; clearTimeout(this.searchTimer); this.searchTimer = setTimeout(() => this.renderContent(content, view), 200); } }),
        h("select", { "aria-label": t("Gruppera efter"), onchange: (e) => { view.groupBy = e.target.value; if (this.isAdmin) this.save(); this.render(); } },
          Object.entries(GROUPINGS).map(([k, v]) => h("option", { value: k, selected: view.groupBy === k }, t("Gruppera: {v}", { v: t(v) })))));
    }
    this.main.replaceChildren(toolbar, content);
    this.renderContent(content, view);
    if (this.shownView !== view.id) {
      this.shownView = view.id;
      this.main.classList.add("entering");
      clearTimeout(this.enterTimer);
      this.enterTimer = setTimeout(() => this.main.classList.remove("entering"), 3500);
    }
    this.main.scrollTop = scroll;
  }

  grid() { return h("div", { class: "grid", style: `--min:${this.profile?.minWidth || this.cfg.settings.minWidth}px` }); }

  // Handtaget nere till höger ändrar bredd (kolumner) och höjd med musen eller fingret.
  resizeStart(e, el, grid, apply) {
    e.preventDefault(); e.stopPropagation();
    const grip = e.currentTarget; grip.setPointerCapture(e.pointerId);
    this.resizing = true;
    const style = getComputedStyle(grid), gap = parseFloat(style.columnGap) || 12;
    const cols = style.gridTemplateColumns.split(" ").length, colW = (grid.clientWidth + gap) / cols;
    const box = el.getBoundingClientRect();
    let w = 1, height = 0;
    const move = (ev) => {
      w = Math.max(1, Math.min(4, cols, Math.round((ev.clientX - box.left + gap) / colW)));
      height = Math.max(80, Math.round(ev.clientY - box.top));
      el.style.gridColumn = `span ${w}`; el.style.minHeight = `${height}px`;
    };
    const up = () => {
      grip.removeEventListener("pointermove", move); grip.removeEventListener("pointerup", up); grip.removeEventListener("pointercancel", up);
      this.resizing = false;
      if (height) { apply(w, height); this.save(); }
    };
    grip.addEventListener("pointermove", move); grip.addEventListener("pointerup", up); grip.addEventListener("pointercancel", up);
  }

  makeCard(card) {
    const el = buildCard(card, this.hass, { editing: () => this.editing, look: (type) => ({
      look: mergeLooks((this.activeTheme || this.theme).cardLook, (this.activeTheme || this.theme).typeLooks?.[type], this.cfg.typeLooks?.[type], card.look),
      animate: this.effectsOn,
    }) });
    this.cards.push(el);
    return el;
  }

  addCard(grid, card, tools, resize) {
    const el = this.makeCard(card);
    if (this.editing) el.append(h("div", { class: "tools" }, tools.map(([key, ic, fn, label = t(key)]) =>
      h("button", { class: "btn", title: label, "aria-label": label, onclick: (e) => { e.stopPropagation(); fn(); } }, icon(ic)))));
    if (this.editing && resize) el.append(h("div", { class: "grip", title: t("Dra för att ändra storlek"), "aria-label": t("Dra för att ändra storlek"), onpointerdown: (e) => this.resizeStart(e, el, grid, resize) }));
    el.style.setProperty("--i", Math.min(grid.childElementCount, 20));
    grid.append(el);
    return el;
  }

  draggable(el, key, list, apply) {
    if (!this.editing) return;
    el.draggable = true;
    el.addEventListener("dragstart", (e) => { if (this.resizing) { e.preventDefault(); return; } this.drag = key; e.dataTransfer.setData("text/plain", key); });
    el.addEventListener("dragover", (e) => e.preventDefault());
    el.addEventListener("drop", (e) => {
      e.preventDefault();
      const from = list.indexOf(this.drag), to = list.indexOf(key);
      if (from < 0 || to < 0 || from === to) return;
      const next = [...list];
      next.splice(to, 0, next.splice(from, 1)[0]);
      apply(next); this.changed();
    });
  }
  moved(list, i, d) {
    const next = [...list], j = i + d;
    if (j >= 0 && j < next.length) [next[i], next[j]] = [next[j], next[i]];
    return next;
  }

  renderContent(content, view) {
    this.cards = this.cards.filter((c) => (content.contains(c) ? (c.destroy(), false) : true));
    content.replaceChildren();
    if (view.free && view.kind !== "auto") { renderFree(this, content, view); return; }
    // Egna kort (överst även i automatiska vyer)
    if (view.cards.length && !this.search) {
      const grid = h("div", { class: "section" }, this.grid());
      const keys = view.cards.map((c) => c.id);
      const reorder = (next) => (view.cards = next.map((k) => view.cards.find((c) => c.id === k)));
      view.cards.forEach((card, i) => {
        const el = this.addCard(grid.firstChild, card, [
          ["Flytta bakåt", "mdi:arrow-left", () => { view.cards = this.moved(view.cards, i, -1); this.changed(); }],
          ["Flytta framåt", "mdi:arrow-right", () => { view.cards = this.moved(view.cards, i, 1); this.changed(); }],
          ["Redigera", "mdi:pencil", () => this.cardDialog(view, card)],
          ["Kopiera", "mdi:content-copy", () => { view.cards.splice(i + 1, 0, { ...structuredClone(card), id: uid() }); this.changed(); }],
          ["Ta bort", "mdi:delete", () => { view.cards.splice(i, 1); this.changed(); }],
        ], (w, height) => { card.w = w; card.h = height; });
        this.draggable(el, card.id, keys, reorder);
      });
      content.append(grid);
    }
    if (view.kind !== "auto") {
      if (!view.cards.length) content.append(h("div", { class: "card" }, t("Vyn är tom. Tryck på pennan och välj Lägg till kort.")));
      return;
    }
    const ids = visibleEntities(this.hass, this.reg, this.cfg, view, this.search, this.editing);
    const groups = groupEntities(this.hass, this.reg, this.cfg, view, ids, this.editing);
    if (!groups.length) content.append(h("div", { class: "card" }, t("Inget att visa med nuvarande filter.")));
    const groupKeys = groups.map((g) => g.key);
    const flip = (list, key) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);
    groups.forEach((g, gi) => {
      const collapsed = this.cfg.hidden.collapsed?.includes(g.key) && !this.search;
      const gHidden = this.cfg.hidden.groups.includes(g.key);
      const head = h("div", { class: "shead" },
        h("h2", {}, icon(g.icon), g.name, h("span", { class: "state" }, g.ids.length)),
        h("button", { class: "btn", "aria-label": t("Fäll ihop eller ut"), onclick: () => { this.cfg.hidden.collapsed = flip(this.cfg.hidden.collapsed || [], g.key); if (this.isAdmin) this.save(); this.render(); } },
          icon(collapsed ? "mdi:chevron-down" : "mdi:chevron-up")),
        this.editing && [
          h("button", { class: "btn", "aria-label": t("Flytta grupp upp"), onclick: () => { this.cfg.order.groups = this.moved(groupKeys, gi, -1); this.changed(); } }, icon("mdi:arrow-up")),
          h("button", { class: "btn", "aria-label": t("Flytta grupp ned"), onclick: () => { this.cfg.order.groups = this.moved(groupKeys, gi, 1); this.changed(); } }, icon("mdi:arrow-down")),
          h("button", { class: "btn", "aria-label": t("Visa eller dölj grupp"), onclick: () => { this.cfg.hidden.groups = flip(this.cfg.hidden.groups, g.key); this.changed(); } }, icon(gHidden ? "mdi:eye-off" : "mdi:eye")),
        ]);
      const section = h("section", { class: "section" + (gHidden ? " hiddenitem" : "") }, head);
      content.append(section);
      if (collapsed) return;
      const grid = this.grid();
      const limit = this.limits[g.key] || 40;
      g.ids.slice(0, limit).forEach((id, i) => {
        const o = this.cfg.overrides[id] || {};
        const type = o.type || (this.cfg.settings.defaultStyle === "compact" ? "tile" : defaultType(this.hass, id));
        const hidden = this.cfg.hidden.entities.includes(id);
        const el = this.addCard(grid, { ...o, id, entity: id, type }, [
          ["Flytta bakåt", "mdi:arrow-left", () => { this.cfg.order[g.key] = this.moved(g.ids, i, -1); this.changed(); }],
          ["Flytta framåt", "mdi:arrow-right", () => { this.cfg.order[g.key] = this.moved(g.ids, i, 1); this.changed(); }],
          ["Redigera", "mdi:pencil", () => this.overrideDialog(id)],
          [hidden ? "Visa" : "Dölj", hidden ? "mdi:eye-off" : "mdi:eye", () => { this.cfg.hidden.entities = flip(this.cfg.hidden.entities, id); this.changed(); }],
        ], (w, height) => { this.cfg.overrides[id] = { ...(this.cfg.overrides[id] || {}), w, h: height }; });
        if (hidden) el.classList.add("hiddenitem");
        this.draggable(el, id, g.ids, (next) => (this.cfg.order[g.key] = next));
      });
      section.append(grid);
      if (g.ids.length > limit) section.append(h("div", { class: "row" }, h("button", { class: "btn", onclick: () => { this.limits[g.key] = limit + 80; this.render(); } }, t("Visa fler ({n} kvar)", { n: g.ids.length - limit }))));
    });
  }

  // ---------- Dialoger ----------
  dialog(title, build) {
    this.closeDialog();
    const body = h("div", { class: "dialog", role: "dialog", "aria-label": title },
      h("div", { class: "head" }, h("h2", { class: "grow" }, title),
        h("button", { class: "btn", "aria-label": t("Stäng"), onclick: () => this.closeDialog() }, icon("mdi:close"))));
    this.overlay = h("div", { class: "overlay" }, body);
    this.overlay.addEventListener("keydown", (e) => e.key === "Escape" && this.closeDialog());
    build(body);
    this.shadowRoot.append(this.overlay);
  }
  closeDialog() {
    this.overlay?.remove(); this.overlay = null;
    // Osparade ändringar i temaredigeraren återställs.
    if (this.tuning) { this.tuning = false; this.applyTheme(); }
  }

  field(label, control) { return h("label", {}, label, control); }
  select(options, value, onchange) {
    return h("select", { onchange: onchange && ((e) => onchange(e.target.value)) }, options.map(([k, v]) => h("option", { value: k, selected: k === value }, v)));
  }
  check(label, value, onchange) {
    return h("label", { class: "check" }, h("input", { type: "checkbox", checked: value, onchange: (e) => onchange(e.target.checked) }), label);
  }

  entityPicker(selected, multi, domains, onChange) {
    const chosen = new Set(selected);
    const list = h("div", { class: "picklist" });
    const all = Object.keys(this.hass.states).filter((e) => !domains || domains.includes(e.split(".")[0]))
      .sort((a, b) => nameOf(this.hass, a).localeCompare(nameOf(this.hass, b), getLang()));
    const draw = (q = "") => {
      const hits = all.filter((e) => !q || e.includes(q) || nameOf(this.hass, e).toLowerCase().includes(q));
      const shown = [...new Set([...[...chosen].filter((e) => all.includes(e)), ...hits])].slice(0, 80);
      list.replaceChildren(...shown.map((e) => h("label", { class: "check" },
        h("input", { type: multi ? "checkbox" : "radio", name: "ent", checked: chosen.has(e),
          onchange: (ev) => { if (!multi) chosen.clear(); ev.target.checked ? chosen.add(e) : chosen.delete(e); onChange?.(); } }),
        `${nameOf(this.hass, e)} (${e})`)));
      if (!shown.length) list.textContent = t("Inga matchande entiteter");
    };
    draw();
    const node = h("div", {}, h("input", { type: "search", placeholder: t("Sök entitet…"), "aria-label": t("Sök entitet"), oninput: (e) => draw(e.target.value.toLowerCase()) }), list);
    return { node, get value() { return [...chosen].filter((e) => all.includes(e)); } };
  }

  lookSection(editor, type) {
    return h("details", {}, h("summary", {}, t("Utseende för det här kortet")), editor.node,
      h("button", { class: "btn", onclick: () => { if (confirm(t("Osparade ändringar i det här kortet går förlorade. Fortsätta?"))) cardLookDialog(this, type); } },
        icon("mdi:cards"), t("Utseende för alla kort av samma typ")));
  }

  lookFields(card) {
    const name = h("input", { type: "text", value: card.name || "" });
    const ic = h("input", { type: "text", value: card.icon || "", placeholder: "mdi:sofa" });
    const w = this.select([["", t("Standard")], ["1", t("Liten")], ["2", t("Bred")], ["3", t("Extra bred")], ["4", t("Hela bredden (4)")]], String(card.w || ""));
    const ht = h("input", { type: "number", min: 0, max: 800, value: card.h || "" });
    const useAccent = h("input", { type: "checkbox", checked: !!card.accent });
    const accent = h("input", { type: "color", value: card.accent || this.theme.colors.accent, oninput: () => (useAccent.checked = true) });
    return {
      nodes: [this.field(t("Namn"), name), this.field(t("Ikon"), ic), this.field(t("Bredd"), w), this.field(t("Minsta höjd (px)"), ht),
        h("label", { class: "check" }, useAccent, t("Egen färg"), accent)],
      read: () => ({ name: name.value.trim() || undefined, icon: ic.value.trim() || undefined, w: Number(w.value) || undefined,
        h: Number(ht.value) || undefined, accent: useAccent.checked ? accent.value : undefined }),
    };
  }

  overrideDialog(id) {
    const o = this.cfg.overrides[id] || {};
    this.dialog(nameOf(this.hass, id), (d) => {
      const type = this.select([["", t("Automatiskt")], ...typesFor(id).map(([k, def]) => [k, t(def.name)])], o.type || "");
      const look = this.lookFields(o);
      const min = h("input", { type: "number", value: o.min ?? "" }), max = h("input", { type: "number", value: o.max ?? "" });
      const shownType = o.type || (this.cfg.settings.defaultStyle === "compact" ? "tile" : defaultType(this.hass, id));
      const own = lookEditor(this, o.look, mergeLooks(this.theme.cardLook, this.theme.typeLooks?.[shownType], this.cfg.typeLooks?.[shownType]));
      d.append(this.field(t("Korttyp"), type), ...look.nodes, this.field(t("Min (mätare)"), min), this.field(t("Max (mätare)"), max), this.lookSection(own, shownType),
        h("div", { class: "row" },
          h("button", { class: "btn", onclick: () => { delete this.cfg.overrides[id]; this.closeDialog(); this.changed(); } }, t("Återställ")),
          h("button", { class: "btn primary", onclick: () => {
            this.cfg.overrides[id] = { ...look.read(), look: own.read(), type: type.value || undefined, min: min.value === "" ? undefined : +min.value, max: max.value === "" ? undefined : +max.value };
            this.closeDialog(); this.changed();
          } }, t("Spara"))));
    });
  }

  cardDialog(view, existing, type = "tile") {
    const card = existing ? structuredClone(existing) : { id: uid(), type };
    this.dialog(existing ? t("Redigera kort") : t("Lägg till kort"), (d) => {
      const slot = h("div", { style: "display:contents" });
      let read, own;
      const draw = () => {
        const def = CARD_TYPES[card.type] || CARD_TYPES.tile;
        const look = this.lookFields(card);
        const extra = [];
        let get = () => ({}), gf;
        if (def.needs === "entity") {
          const p = this.entityPicker([card.entity], false, def.domains);
          extra.push(p.node); get = () => ({ entity: p.value[0] });
        } else if (def.needs === "entities") {
          const p = this.entityPicker(card.entities || [], true, def.domains, () => gf?.setEntities(p.value));
          extra.__picker = p; extra.push(p.node); get = () => ({ entities: p.value });
        } else if (def.needs === "text") {
          const area = h("textarea", {}, card.text || "");
          extra.push(this.field(t("Text"), area)); get = () => ({ text: area.value });
        } else if (def.needs === "url") {
          const url = h("input", { type: "url", value: card.url || "", placeholder: t("https://… eller /local/bild.jpg") });
          extra.push(this.field(t("Adress"), url)); get = () => ({ url: url.value.trim() });
        } else if (def.needs === "yaml") {
          const code = h("textarea", { spellcheck: "false" }, card.yaml || "type: entities\nentities:\n  - " + (Object.keys(this.hass.states)[0] || "sun.sun"));
          const custom = h("optgroup", { label: t("Anpassade kort") });
          const fill = () => custom.replaceChildren(...(window.customCards || []).map((c) => h("option", { value: "custom:" + c.type }, c.name || c.type)));
          fill();
          ensureHelpers(this.hass).then(fill).catch(() => {});
          const pick = h("select", { "aria-label": t("Välj korttyp"), onchange: (e) => { if (e.target.value) code.value = `type: ${e.target.value}\n`; } },
            h("option", { value: "" }, t("Välj mall…")),
            h("optgroup", { label: t("Inbyggda kort") }, BUILTIN_CARDS.map(([k, v]) => h("option", { value: k }, t(k === "entities" ? "Entiteter (kort)" : v)))), custom);
          extra.push(this.field(t("Tillgängliga kort"), pick), this.field(t("Kortets YAML"), code)); get = () => ({ yaml: code.value });
        }
        if (["gauge", "progress"].includes(card.type)) {
          const min = h("input", { type: "number", value: card.min ?? 0 }), max = h("input", { type: "number", value: card.max ?? 100 });
          extra.push(this.field(t("Min"), min), this.field(t("Max"), max));
          const inner = get; get = () => ({ ...inner(), min: +min.value, max: +max.value });
        }
        if (card.type === "model3d") {
          gf = modelFields(this, card, () => (extra.__picker ? extra.__picker.value : card.entities || []));
          extra.push(gf.node);
          const inner = get; get = () => ({ ...inner(), ...gf.read() });
          gf.setEntities(card.entities || []);
        }
        if (card.type === "globe") {
          gf = globeFields(this, card);
          extra.push(gf.node);
          const inner = get; get = () => ({ ...inner(), ...gf.read() });
          gf.setEntities(card.entities || []);
        }
        read = () => ({ id: card.id, type: card.type, ...(card.f && { f: card.f }), ...look.read(), ...get(), look: own.read() });
        if (own) card.look = own.read();
        own = lookEditor(this, card.look, mergeLooks(this.theme.cardLook, this.theme.typeLooks?.[card.type], this.cfg.typeLooks?.[card.type]));
        slot.replaceChildren(...extra, ...look.nodes, def.bare ? "" : this.lookSection(own, card.type));
      };
      const type = this.select(Object.entries(CARD_TYPES).map(([k, v]) => [k, t(v.name)]), card.type, (v) => { card.type = v; draw(); });
      const error = h("div", { class: "error", role: "alert" });
      draw();
      d.append(this.field(t("Korttyp"), type), slot, error, h("button", { class: "btn primary", onclick: () => {
        const out = read(), def = CARD_TYPES[out.type];
        try {
          if (def.needs === "entity" && !out.entity) throw new Error("Välj en entitet.");
          if (def.needs === "entities" && !out.entities.length) throw new Error("Välj minst en entitet.");
          if (def.needs === "yaml") parseCardConfig(out.yaml);
        } catch (e) { error.textContent = t(e.message); return; }
        const i = view.cards.findIndex((c) => c.id === out.id);
        if (i >= 0) view.cards[i] = out; else view.cards.push(out);
        this.closeDialog(); this.changed();
      } }, t("Spara kort")));
    });
  }

  viewDialog(existing) {
    const v = existing ? structuredClone(existing) : { id: uid(), name: "Ny vy", icon: "mdi:view-grid", kind: "manual", groupBy: "area", domains: [], cards: [] };
    this.dialog(existing ? t("Vyinställningar") : t("Ny vy"), (d) => {
      const name = h("input", { type: "text", value: this.viewName(v) }), ic = h("input", { type: "text", value: v.icon });
      const kind = this.select([["manual", t("Egna kort")], ["auto", t("Automatisk (samlar ihop själv)")]], v.kind);
      const group = this.select(Object.entries(GROUPINGS).map(([k, label]) => [k, t(label)]), v.groupBy || "area");
      const free = this.check(t("Fri yta: placera kort var som helst, i 3D"), !!v.free, () => {});
      const rng = (label, key, min, max, def, step = 1) => { const out = h("input", { type: "range", min, max, step, value: v[key] ?? def, "aria-label": t(label) }); return [out, h("label", {}, t(label), out)]; };
      const [persp, perspField] = rng("Perspektiv (lägre ger starkare djup)", "persp", 300, 3000, 1400, 50);
      const [stageW, stageField] = rng("Ytans bredd i px (mindre ger större kort på telefon)", "stageW", 500, 2400, 1200, 50);
      const [tiltX, tiltXField] = rng("Luta hela ytan framåt och bakåt (grader)", "tiltX", -40, 40, 0);
      const [tiltY, tiltYField] = rng("Vrid hela ytan åt sidan (grader)", "tiltY", -40, 40, 0);
      const domains = new Set(v.domains || []);
      const all = [...new Set(Object.keys(this.hass.states).map((e) => e.split(".")[0]))].sort();
      d.append(this.field(t("Namn"), name), this.field(t("Ikon"), ic), this.field(t("Typ"), kind), this.field(t("Gruppering (automatisk vy)"), group),
        free, perspField, stageField, tiltXField, tiltYField,
        h("div", {}, t("Visa bara dessa typer (inget valt = alla)")),
        h("div", { class: "picklist" }, all.map((k) => this.check(domainName(k), domains.has(k), (on) => (on ? domains.add(k) : domains.delete(k))))));
      const i = this.cfg.views.findIndex((x) => x.id === v.id);
      d.append(h("div", { class: "row" },
        existing && h("button", { class: "btn", onclick: () => { this.cfg.views = this.moved(this.cfg.views, i, -1); this.viewIndex = Math.max(0, i - 1); this.closeDialog(); this.changed(); } }, t("Flytta vänster")),
        existing && h("button", { class: "btn", onclick: () => { this.cfg.views = this.moved(this.cfg.views, i, 1); this.viewIndex = Math.min(this.cfg.views.length - 1, i + 1); this.closeDialog(); this.changed(); } }, t("Flytta höger")),
        existing && this.cfg.views.length > 1 && h("button", { class: "btn", onclick: () => { if (!confirm(t("Ta bort vyn {v}?", { v: this.viewName(v) }))) return; this.cfg.views.splice(i, 1); this.viewIndex = 0; this.closeDialog(); this.changed(); } }, t("Ta bort vy")),
        h("button", { class: "btn primary", onclick: () => {
          const typed = name.value.trim();
          Object.assign(v, { name: typed === this.viewName(v) ? v.name : typed || "Vy", icon: ic.value.trim(), kind: kind.value, groupBy: group.value, domains: [...domains],
            free: free.querySelector("input").checked, persp: +persp.value, stageW: +stageW.value, tiltX: +tiltX.value, tiltY: +tiltY.value });
          if (i >= 0) this.cfg.views[i] = v; else { this.cfg.views.push(v); this.viewIndex = this.cfg.views.length - 1; }
          this.closeDialog(); this.changed();
        } }, t("Spara"))));
    });
  }

  themeDialog() {
    this.dialog(t("Teman"), (d) => {
      const prompt = h("textarea", { placeholder: t("Beskriv temat, t.ex. ”norrsken över fjällen med glödande gröna kort”") });
      const base = this.check(t("Utgå från nuvarande tema"), false, () => {});
      const make = h("button", { class: "btn primary", onclick: () => reviewDialog(this, prompt.value.trim(), base.firstChild.checked ? this.theme : null) },
        icon("mdi:text-box-search-outline"), t("Granska och skicka"));
      const picture = h("button", { class: "btn", onclick: () => imageDialog(this, prompt.value.trim(), this.theme) },
        icon("mdi:image"), t("Realistisk bakgrundsbild"));
      const privacy = h("div", { class: "state" }, t("Inget skickas förrän du har granskat texten och tryckt Skicka."));
      d.append(h("div", { class: "themes" }, this.themes.map((item) => h("button", {
        class: "swatchcard" + (item.id === this.cfg.theme ? " on" : ""),
        style: `background:${item.colors.surface};color:${item.colors.text};border-color:${item.colors.accent}`,
        onclick: () => { this.cfg.theme = item.id; this.autoId = null; this.applyTheme(); this.save(); this.render(); this.themeDialog(); },
      }, h("div", {}, `${item.emoji} ${this.themeName(item)}`), h("div", { class: "dots" }, ["bg", "accent", "accent2"].map((k) => h("i", { style: `background:${item.colors[k]}` })))))),
        h("h2", {}, t("Skapa eget tema med AI")),
        this.hasKey ? "" : h("div", {}, t("Lägg först in din Gemini API-nyckel under Inställningar.")),
        prompt, base, make, picture, privacy,
        h("div", { class: "row" },
          h("button", { class: "btn", onclick: () => this.themeEditor() }, icon("mdi:tune-variant"), t("Justera nuvarande")),
          h("button", { class: "btn", onclick: () => cardLookDialog(this) }, icon("mdi:cards"), t("Kortutseende")),
          h("button", { class: "btn", onclick: () => this.themeEditor("objects") }, icon("mdi:bird"), t("Rörliga objekt")),
          h("button", { class: "btn", onclick: () => exportDialog(this) }, icon("mdi:export"), t("Exportera till Home Assistant")),
          h("button", { class: "btn", onclick: () => popupsDialog(this) }, icon("mdi:party-popper"), t("Popups")),
          h("button", { class: "btn", onclick: () => lookImportDialog(this) }, icon("mdi:file-import"), t("Läs in utseende från dashboard")),
          h("button", { class: "btn", onclick: () => themeManager(this) }, icon("mdi:palette-swatch"), t("Hantera teman")),
          h("button", { class: "btn", onclick: () => autoDialog(this) }, icon("mdi:theme-light-dark"), t("Automatiska teman")),
          this.cfg.customThemes.some((t) => t.id === this.cfg.theme) && h("button", { class: "btn", onclick: () => {
            if (!confirm(t("Ta bort det här egna temat?"))) return;
            this.cfg.customThemes = this.cfg.customThemes.filter((t) => t.id !== this.cfg.theme);
            this.cfg.theme = "morkt"; this.applyTheme(); this.changed(); this.themeDialog();
          } }, icon("mdi:delete"), t("Ta bort temat"))));
    });
  }

  async generate(request, base, picture) {
    const res = await this.hass.callWS({ type: "navet_dash/generate", system: request.system, prompt: request.prompt });
    let raw = JSON.parse(res.text);
    if (Array.isArray(raw)) raw = raw[0];
    const { image, ...answer } = raw || {};
    if (Array.isArray(answer.objects)) answer.objects = answer.objects.map(({ image: ignored, ...o } = {}) => o);
    const clean = sanitizeTheme(answer);
    const theme = { ...keepImages(clean, base), id: "ai-" + uid() };
    let failed = "";
    if (picture) {
      // Misslyckas en bild behålls ändå resten av temat.
      try {
        const r = await picture();
        if (r.image) { theme.image = r.image; theme.backgroundSvg = ""; }
        if (r.cardImage) theme.cardLook = { ...theme.cardLook, image: r.cardImage };
        if (r.cardObject) theme.cardLook = { ...theme.cardLook, object: r.cardObject };
        failed = r.errors.join(" ");
      } catch (e) { failed = t(e.message); }
    }
    this.showPreview(theme, themeIssues(answer, clean), failed);
  }

  // Förhandsvisa direkt på hela dashboarden, finslipa och spara.
  showPreview(theme, issues = [], failed = "") {
    this.closeDialog();
    this.preview?.remove();
    this.previewTheme = theme;
    this.applyTheme(theme);
    const refine = h("input", { type: "text", placeholder: t("Ändra något, t.ex. ”mörkare och rundare”"), "aria-label": t("Ändra temat") });
    const done = () => { this.preview.remove(); this.preview = null; this.previewTheme = null; this.applyTheme(); this.render(); };
    const again = h("button", { class: "btn", onclick: () => {
      if (refine.value.trim()) reviewDialog(this, refine.value.trim(), theme);
    } }, t("Ändra"));
    this.preview = h("div", { class: "preview" }, h("b", {}, `${theme.emoji} ${theme.name}`),
      h("div", { class: "state full" }, theme.image ? t("Bakgrundsbild: ja. Rörliga objekt: {n}.", { n: theme.objects?.length || 0 })
        : t("Tecknad bakgrund: {a}. Rörliga objekt: {n}.", { a: t(theme.backgroundSvg ? "ja" : "nej"), n: theme.objects?.length || 0 })),
      failed ? h("div", { class: "full", role: "status" }, t("Bakgrundsbilden misslyckades: {e}", { e: failed })) : "",
      issues.length ? h("div", { class: "full", role: "status" }, t("Kunde inte användas: {l}. Prova att trycka Ändra och be om det igen.", { l: issues.map((x) => t(x)).join(", ") })) : "",
      refine, again,
      h("button", { class: "btn", onclick: () => imageDialog(this, refine.value.trim(), theme) }, icon("mdi:image"), t("Realistisk bakgrundsbild")),
      h("button", { class: "btn primary", onclick: () => { this.cfg.customThemes = [...this.cfg.customThemes.filter((x) => x.id !== theme.id), theme]; this.cfg.theme = theme.id; this.save(); done(); } }, t("Spara temat")),
      h("button", { class: "btn", onclick: done }, t("Ångra")));
    this.shadowRoot.append(this.preview);
  }

  themeEditor(open) { themeEditor(this, open); }

  settingsDialog() {
    this.dialog(t("Inställningar"), (d) => {
      const s = this.cfg.settings;
      const set = (key) => (v) => { s[key] = v; this.applyTheme(); this.changed(); };
      const key = h("input", { type: "password", placeholder: this.hasKey ? t("Sparad. Skriv ny för att byta.") : t("Klistra in nyckeln"), autocomplete: "off" });
      const model = modelSelect(this);
      const status = h("div", { class: "state", role: "status" });
      const keyState = h("div", {});
      const showKey = () => {
        keyState.textContent = this.hasKey ? t("✓ En API-nyckel är sparad.") : t("Ingen API-nyckel är sparad.");
        key.placeholder = this.hasKey ? t("Sparad. Skriv ny för att byta.") : t("Klistra in nyckeln");
      };
      showKey();
      const saveKey = h("button", { class: "btn primary", onclick: async () => {
        try {
          if (key.value.trim()) {
            const value = key.value.trim();
            this.hasKey = (await this.hass.callWS({ type: "navet_dash/set_key", api_key: value })).has_key;
            key.value = ""; showKey();
          }
          this.models = (await this.hass.callWS({ type: "navet_dash/models" })).models;
          model.fill();
          status.textContent = t("Sparat. Anslutningen fungerar, {n} modeller hittades.", { n: this.models.length });
        } catch (e) { status.textContent = t(e.message); }
      } }, t("Spara och hämta modeller"));
      const domains = [...new Set(Object.keys(this.hass.states).map((e) => e.split(".")[0]))].sort();
      const flip = (k) => (show) => { this.cfg.hiddenDomains = show ? this.cfg.hiddenDomains.filter((x) => x !== k) : [...this.cfg.hiddenDomains, k]; this.changed(); };
      const file = h("input", { type: "file", accept: ".json", "aria-label": t("Importera"), onchange: async (e) => {
        try {
          const data = JSON.parse(await e.target.files[0].text());
          if (!Array.isArray(data.views) || !data.views.length) throw new Error("Filen saknar vyer.");
          if (!confirm(t("Ersätta hela dashboarden med filens innehåll?"))) return;
          data.customThemes = (data.customThemes || []).map((x) => ({ ...sanitizeTheme(x), id: String(x.id) }));
          this.cfg = mergeConfig(data, this.hass); setLang(this.cfg.settings.language, this.hass.language); this.viewIndex = 0; this.closeDialog(); this.applyTheme(); this.changed();
        } catch (err) { status.textContent = t("Import misslyckades: {e}", { e: t(err.message) }); }
      } });
      const language = this.select([["auto", t("Automatiskt (följ Home Assistant)")], ...Object.entries(LANGUAGES)], s.language, (v) => {
        s.language = v; setLang(v, this.hass.language); this.changed(); this.settingsDialog();
      });
      d.append(
        this.field(t("Språk"), language),
        h("button", { class: "btn", onclick: () => versionsDialog(this) }, icon("mdi:history"), t("Versioner och säkerhetskopior")),
        h("h2", {}, "Gemini AI"), this.field(t("API-nyckel"), key), keyState, saveKey, status, this.field(t("Modell"), model.node),
        h("h2", {}, t("Utseende")),
        this.field(t("Kortens minsta bredd (px)"), h("input", { type: "number", min: 140, max: 500, value: s.minWidth, onchange: (e) => set("minWidth")(Math.min(500, Math.max(140, +e.target.value || 210))) })),
        this.field(t("Automatiska kort"), this.select([["smart", t("Smarta (efter typ)")], ["compact", t("Kompakta brickor")]], s.defaultStyle, set("defaultStyle"))),
        this.check(t("Bakgrundseffekter"), s.effects, set("effects")), this.check(t("Hämta temats typsnitt från Google Fonts"), s.webFonts, set("webFonts")),
        h("h2", {}, t("Vad ska samlas in")),
        this.check(t("Dölj diagnostik- och konfigurationsentiteter"), s.hideDiagnostic, set("hideDiagnostic")),
        this.check(t("Dölj otillgängliga"), s.hideUnavailable, set("hideUnavailable")),
        h("div", { class: "picklist" }, domains.map((k) => this.check(domainName(k), !this.cfg.hiddenDomains.includes(k), flip(k)))),
        h("h2", {}, t("Säkerhetskopia")),
        h("div", { class: "row" },
          h("button", { class: "btn", onclick: () => {
            const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(this.cfg, null, 2)], { type: "application/json" })), download: "navet-dash.json" });
            a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          } }, t("Exportera")), file,
          h("button", { class: "btn", onclick: () => { if (!confirm(t("Återställa allt till standard? Egna vyer och teman försvinner."))) return; this.cfg = defaultConfig(this.hass); setLang("auto", this.hass.language); this.viewIndex = 0; this.closeDialog(); this.applyTheme(); this.changed(); } }, t("Återställ allt"))));
    });
  }
}
if (!customElements.get("navet-dash-panel")) customElements.define("navet-dash-panel", NavetDashPanel);

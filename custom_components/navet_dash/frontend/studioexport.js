// Studio: skicka ett labb vidare, till en vanlig Lovelace-dashboard eller till Navet Dash.
import { h, icon, uid, domainOf, nameOf } from "./util.js";
import { t, getLang } from "./i18n.js";
import { THEMES } from "./themes.js";
import { defaultType } from "./cards.js";
import { parseCardConfig } from "./lovelace.js";
import { visibleEntities, groupEntities, mergeConfig, defaultConfig } from "./model.js";
import { installTheme, haThemeName } from "./export.js";
import { saveConfig } from "./store.js";
import { dump } from "./vendor/js-yaml.mjs";

// Entiteter som egna kort pekar på (automatiska vyer använder alltid riktiga enheter).
const cardEntities = (card) => [...(card.entity ? [card.entity] : []), ...(card.entities || [])];
export function usedByCards(cfg) {
  return [...new Set(cfg.views.filter((v) => v.kind !== "auto").flatMap((v) => v.cards.flatMap(cardEntities)))];
}

const words = (s) => String(s).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((x) => x.length > 2);
function guess(demo, id, real) {
  const domain = domainOf(id), want = words(nameOf(demo, id)), cls = demo.states[id]?.attributes.device_class;
  let best = "", top = 0;
  for (const e of Object.keys(real.states)) {
    if (domainOf(e) !== domain) continue;
    const have = words(nameOf(real, e));
    const score = want.filter((w) => have.some((x) => x.includes(w) || w.includes(x))).length + (cls && real.states[e].attributes.device_class === cls ? 2 : 0);
    if (score > top) { top = score; best = e; }
  }
  return best || Object.keys(real.states).find((e) => domainOf(e) === domain) || "";
}

// Visar vilka påhittade enheter korten använder och låter dig välja en riktig för var och en.
function mapping(panel, ids) {
  const real = panel.realHass, demo = panel.hass;
  const picks = {};
  const rows = ids.map((id) => {
    const options = Object.keys(real.states).filter((e) => domainOf(e) === domainOf(id))
      .sort((a, b) => nameOf(real, a).localeCompare(nameOf(real, b), getLang()));
    const select = h("select", { "aria-label": nameOf(demo, id) },
      h("option", { value: "" }, t("(hoppa över korten)")),
      ...options.map((e) => h("option", { value: e }, `${nameOf(real, e)} (${e})`)));
    select.value = guess(demo, id, real);
    picks[id] = select;
    return h("label", {}, `${nameOf(demo, id)} →`, select);
  });
  return {
    node: ids.length ? h("div", {}, h("h2", {}, t("Byt påhittade enheter mot riktiga")), ...rows) : h("div", { class: "state" }, t("Inga påhittade enheter används av korten.")),
    get map() { return Object.fromEntries(Object.entries(picks).map(([id, s]) => [id, s.value || null])); },
  };
}
const mapper = (panel, map) => (id) => (panel.source === "demo" ? map[id] ?? null : id);

// Navet-kort till vanliga HA-kort. Hemöversikt, batterivakt och aktivt just nu finns bara i Navet Dash.
export function toLovelace(card, m) {
  const entity = card.entity ? m(card.entity) : undefined;
  if (card.entity && !entity) return null;
  const list = (card.entities || []).map(m).filter(Boolean);
  const own = (c) => ({ ...c, ...(card.name && { name: card.name }), ...(card.icon && { icon: card.icon }) });
  switch (card.type) {
    case "light": return own({ type: "tile", entity, features: [{ type: "light-brightness" }] });
    case "climate": return { type: "thermostat", entity };
    case "media": return { type: "media-control", entity };
    case "gauge": return own({ type: "gauge", entity });
    case "graph": case "bars": return { type: "history-graph", entities: [entity], hours_to_show: 24, ...(card.name && { title: card.name }) };
    case "weather": return { type: "weather-forecast", entity, forecast_type: "daily" };
    case "camera": return { type: "picture-entity", entity };
    case "alarm": return { type: "alarm-panel", entity };
    case "list": return list.length ? { type: "entities", ...(card.name && { title: card.name }), entities: list } : null;
    case "chips": return list.length ? { type: "glance", entities: list } : null;
    case "calendar": return list.length ? { type: "calendar", entities: list } : null;
    case "cameras": return list.length ? { type: "grid", columns: 2, square: false, cards: list.map((e) => ({ type: "picture-entity", entity: e })) } : null;
    case "multigraph": return list.length ? { type: "history-graph", entities: list, hours_to_show: 24, ...(card.name && { title: card.name }) } : null;
    case "map": return list.length ? { type: "map", entities: list } : null;
    case "energy": return { type: "energy-distribution", link_dashboard: true };
    case "clock": return { type: "clock", clock_size: "medium" };
    case "text": return { type: "markdown", content: (card.name ? `**${card.name}**\n\n` : "") + (card.text || "") };
    case "heading": return { type: "heading", heading: card.name || "" };
    case "iframe": return card.url ? { type: "iframe", url: card.url, aspect_ratio: "60%" } : null;
    case "image": return card.url ? { type: "picture", image: card.url } : null;
    case "lovelace": try { return parseCardConfig(card.yaml || ""); } catch (e) { return null; }
    case "summary": case "batteries": case "active": return null;
    default: return entity ? own({ type: "tile", entity }) : null;
  }
}

const slug = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export function lovelaceDialog(panel) {
  const used = panel.source === "demo" ? usedByCards(panel.cfg) : [];
  panel.dialog(t("Exportera labbet till en riktig dashboard"), (d) => {
    const title = h("input", { type: "text", value: panel.lab.name });
    const path = h("input", { type: "text", value: "lab-" + (slug(panel.lab.name) || "ny") });
    const dash = h("input", { type: "text", value: "mdi:flask", placeholder: "mdi:flask" });
    const over = h("input", { type: "checkbox" });
    const maps = mapping(panel, used);
    const status = h("div", { role: "status" });
    const go = h("button", { class: "btn primary", onclick: async () => {
      go.disabled = true; status.className = ""; status.textContent = t("Arbetar…");
      try {
        const url = path.value.trim();
        if (!/^[a-z0-9]+(-[a-z0-9]+)+$/.test(url)) throw new Error(t("Adressen ska ha små bokstäver och minst ett bindestreck, till exempel lab-hem."));
        const real = panel.realHass, m = mapper(panel, maps.map);
        const existing = await real.callWS({ type: "lovelace/dashboards/list" });
        const found = existing.some((x) => x.url_path === url);
        if (found && !over.checked) throw new Error(t("Det finns redan en dashboard med den adressen. Kryssa i Ersätt eller byt adress."));
        const theme = await installTheme({ hass: real, themeName: (x) => panel.themeName(x) }, panel.theme).catch(() => null);
        const skipped = new Set();
        const views = [];
        for (const view of panel.cfg.views) {
          const sections = [];
          const own = view.cards.map((c) => [c, toLovelace(c, m)]);
          own.filter(([c, l]) => !l && c.type !== "lovelace").forEach(([c]) => skipped.add(c.type));
          const manual = own.map(([, l]) => l).filter(Boolean);
          if (manual.length) sections.push({ type: "grid", cards: manual });
          if (view.kind === "auto") {
            const ids = visibleEntities(real, panel.realReg, panel.cfg, view);
            for (const g of groupEntities(real, panel.realReg, panel.cfg, view, ids)) {
              const cards = g.ids.slice(0, 60).map((id) => toLovelace({ entity: id, type: panel.cfg.overrides[id]?.type || defaultType(real, id) }, (x) => x)).filter(Boolean);
              if (cards.length) sections.push({ type: "grid", cards: [{ type: "heading", heading: g.name }, ...cards] });
            }
          }
          if (sections.length) views.push({ type: "sections", title: panel.viewName(view), path: slug(panel.viewName(view)) || uid(), icon: view.icon, ...(theme && { theme }), max_columns: 4, sections });
        }
        if (!views.length) throw new Error(t("Labbet har inga kort att exportera."));
        if (!found) await real.callWS({ type: "lovelace/dashboards/create", url_path: url, mode: "storage", title: title.value.trim() || url, icon: dash.value.trim() || "mdi:flask", show_in_sidebar: true, require_admin: false });
        await real.callWS({ type: "lovelace/config/save", url_path: url, config: { views } });
        status.textContent = t("Klart. Dashboarden {t} finns nu i menyn.", { t: title.value }) + (skipped.size ? " " + t("Dessa korttyper finns bara i Navet Dash och hoppades över: {l}.", { l: [...skipped].join(", ") }) : "");
      } catch (e) { status.className = "error"; status.textContent = t(e.message); }
      go.disabled = false;
    } }, icon("mdi:export"), t("Skapa dashboarden"));
    d.append(
      h("div", { class: "state" }, t("Skapar en vanlig Home Assistant-dashboard med temat och dina kort. Den fungerar utan Navet Dash. Animationer, effekter och rörliga objekt följer inte med.")),
      panel.field(t("Namn i menyn"), title), panel.field(t("Adress (url)"), path), panel.field(t("Ikon"), dash),
      h("label", { class: "check" }, over, t("Ersätt om den redan finns")),
      maps.node, go, status);
  });
}

export function navetDialog(panel) {
  const used = panel.source === "demo" ? usedByCards(panel.cfg) : [];
  panel.dialog(t("Skicka labbet till Navet Dash"), (d) => {
    const own = !THEMES.some((x) => x.id === panel.cfg.theme);
    const wantTheme = panel.check(t("Temat (med bakgrund, objekt och kortutseenden)"), true, () => {});
    const wantViews = panel.check(t("Vyerna och korten som nya vyer"), true, () => {});
    const wantLooks = panel.check(t("Mina kortutseenden per korttyp"), true, () => {});
    const maps = mapping(panel, used);
    const status = h("div", { role: "status" });
    const flag = (node) => node.querySelector("input").checked;
    const go = h("button", { class: "btn primary", onclick: async () => {
      go.disabled = true; status.className = ""; status.textContent = t("Arbetar…");
      try {
        const real = panel.realHass, m = mapper(panel, maps.map);
        const stored = await real.callWS({ type: "navet_dash/get" });
        const main = mergeConfig(stored.config, real);
        if (flag(wantTheme)) {
          if (own) {
            const copy = { ...structuredClone(panel.theme), id: "own-" + uid() };
            main.customThemes = [...main.customThemes, copy];
            main.theme = copy.id;
          } else main.theme = panel.cfg.theme;
        }
        if (flag(wantLooks)) main.typeLooks = { ...main.typeLooks, ...panel.cfg.typeLooks };
        if (flag(wantViews)) {
          const keep = new Map();
          for (const view of structuredClone(panel.cfg.views)) {
            view.id = uid();
            view.cards = view.cards.map((c) => {
              const mapped = { ...c, id: uid() };
              if (c.entity) { mapped.entity = m(c.entity); if (!mapped.entity) return null; }
              if (c.entities) mapped.entities = c.entities.map(m).filter(Boolean);
              return mapped;
            }).filter(Boolean);
            main.views.push(view);
          }
          if (panel.source === "real") main.overrides = { ...main.overrides, ...panel.cfg.overrides };
        }
        await saveConfig(real, main);
        status.textContent = t("Klart. Ladda om sidan Navet Dash för att se ändringarna.");
      } catch (e) { status.className = "error"; status.textContent = t(e.message); }
      go.disabled = false;
    } }, icon("mdi:send"), t("Skicka till Navet Dash"));
    d.append(
      h("div", { class: "state" }, t("Lägger till i din vanliga Navet Dash. Inget av det du redan har tas bort.")),
      wantTheme, wantViews, wantLooks, maps.node, go, status);
  });
}

// Automatiska dashboards och strategier (original-states, areas m.fl.) har inga sparade kort: Home Assistants
// webbgränssnitt bygger dem först när de visas. Vi öppnar därför dashboarden osynligt och läser av det som byggts.
const findIn = (root, tag) => { for (const el of root.querySelectorAll("*")) { if (el.localName === tag) return el; if (el.shadowRoot) { const x = findIn(el.shadowRoot, tag); if (x) return x; } } return null; };
async function captureView(path, index) {
  const frame = Object.assign(document.createElement("iframe"), { src: `/${path}/${index}` });
  frame.style.cssText = "position:fixed;left:-9999px;top:0;width:1300px;height:900px;border:0;visibility:hidden";
  document.body.append(frame);
  try {
    for (let i = 0; i < 80; i++) {
      await new Promise((r) => setTimeout(r, 500));
      let doc; try { doc = frame.contentDocument; } catch (e) { return null; }
      if (!doc || !frame.contentWindow.location.pathname.startsWith(`/${path}`)) { if (i > 12) return null; continue; }
      const root = findIn(doc, "ha-panel-lovelace"), view = findIn(doc, "hui-view")?._config;
      const total = root?.lovelace?.config?.views?.length;
      if (total && view && (view.cards?.length || view.sections?.length || view.panel)) return { total, view: structuredClone(view) };
    }
  } catch (e) { return null; } finally { frame.remove(); }
  return null;
}
export async function captureDashboard(urlPath, onlyIfStrategy) {
  const path = urlPath || "lovelace";
  const first = await captureView(path, 0);
  if (!first) return null;
  const views = [first.view];
  for (let i = 1; i < Math.min(first.total, 12); i++) { const v = await captureView(path, i); if (v) views.push(v.view); }
  return views;
}

// Läser in en befintlig dashboard som ett labb: varje vy blir en vy, varje kort ett HA-kort (YAML) som kan flyttas och redigeras.
// En automatisk dashboard har ingen sparad konfiguration. Då byggs samma sorts översikt (per område) av dina riktiga enheter.
export async function importDashboard(panel, urlPath) {
  const real = panel.realHass;
  let config;
  try { config = await real.callWS({ type: "lovelace/config", url_path: urlPath, force: false }); }
  catch (e) {
    // Bara "ingen sparad konfiguration" betyder automatisk dashboard. Andra fel ska synas, inte gömmas.
    if (e?.code !== "config_not_found") throw new Error(t("Kunde inte läsa dashboarden: {e}", { e: e?.message || e?.code || String(e) }));
    config = null;
  }
  const asCard = (c) => ({ id: uid(), type: "lovelace", yaml: dump(c, { lineWidth: -1 }) });
  const needsRender = !config || !Array.isArray(config.views) || !config.views.length || config.views.some((v) => v?.strategy && !(v.cards || v.sections)?.length);
  if (needsRender) {
    const seen = await captureDashboard(urlPath).catch(() => null);
    if (seen?.length) {
      panel.notice = t("Den dashboarden byggs automatiskt av Home Assistant. Labbet innehåller den så som den såg ut nu, med {v} vyer.", { v: seen.length });
      return seen.map((v, i) => ({ id: uid(), name: v.title || v.path || `${i + 1}`, icon: v.icon || "mdi:view-dashboard", kind: "manual",
        cards: [...(v.cards || []), ...(v.sections || []).flatMap((x) => x.cards || []), ...(v.panel ? [] : [])].filter((c) => c && c.type).map(asCard) }));
    }
  }
  if (!config || !Array.isArray(config.views) || !config.views.length) {
    const cfg = mergeConfig(defaultConfig(real), real);
    const view = { id: "x", name: "Översikt", kind: "auto", groupBy: "area", domains: [], cards: [] };
    const ids = visibleEntities(real, panel.realReg, cfg, view);
    const cards = [];
    for (const g of groupEntities(real, panel.realReg, cfg, view, ids)) {
      cards.push({ type: "heading", heading: g.name });
      g.ids.slice(0, 60).forEach((id) => cards.push({ type: "tile", entity: id }));
    }
    panel.notice = t("Den dashboarden skapas automatiskt av Home Assistant och har inga sparade kort. Labbet innehåller i stället alla dina enheter ordnade per område. Vill du ha de riktiga korten, ta kontroll över dashboarden (redigera och spara) och läs in den igen.");
    return [{ id: uid(), name: t("Översikt"), icon: "mdi:home", kind: "manual", cards: cards.map(asCard), generated: true }];
  }
  panel.notice = "";
  const skipped = [];
  const out = config.views.map((v, i) => {
    const list = [...(Array.isArray(v?.cards) ? v.cards : []), ...(Array.isArray(v?.sections) ? v.sections : []).flatMap((x) => (Array.isArray(x?.cards) ? x.cards : []))];
    if (v?.strategy && !list.length) skipped.push(v.title || v.path || String(i + 1));
    return { id: uid(), name: v.title || v.path || `${i + 1}`, icon: v.icon || "mdi:view-dashboard", kind: "manual", cards: list.filter((c) => c && typeof c === "object" && c.type).map((c) => { try { return asCard(c); } catch (e) { return null; } }).filter(Boolean) };
  });
  panel.notice = t("Läste in {v} vyer och {c} kort från {d}.", { v: out.length, c: out.reduce((n, v) => n + v.cards.length, 0), d: urlPath || t("Standarddashboard") }) + (skipped.length ? " " + t("Vyer som skapas automatiskt (strategi) har inga kort att läsa in: {v}.", { v: skipped.join(", ") }) : "");
  return out;
}

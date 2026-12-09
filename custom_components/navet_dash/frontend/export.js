// Exporterar temat till Home Assistant: globalt eller till en enskild dashboard.
import { h, icon } from "./util.js";
import { t } from "./i18n.js";
import { haThemeVariables, haThemeMode } from "./themes.js";

const SNIPPET = "frontend:\n  themes: !include_dir_merge_named themes";
const api = (panel) => panel.realHass || panel.hass;
export const haThemeName = (panel, theme) => `Navet ${panel.themeName(theme)}`.replace(/[^\p{L}\p{N} ()._-]/gu, "").trim().slice(0, 60);

// Skriver temafilen, laddar om teman och kontrollerar att HA faktiskt ser temat.
export async function installTheme(panel, theme) {
  const wanted = haThemeName(panel, theme);
  const res = await api(panel).callWS({ type: "navet_dash/export_theme", theme_id: theme.id, name: wanted, variables: haThemeVariables(theme), ...(haThemeMode(theme) && { mode: haThemeMode(theme) }) });
  // Servern läser configuration.yaml och använder samma mapp och inläsningssätt som du redan har.
  const name = res.name || wanted;
  await api(panel).callService("frontend", "reload_themes", {});
  const themes = await api(panel).callWS({ type: "frontend/get_themes" });
  if (!themes.themes[name]) {
    const info = await api(panel).callWS({ type: "navet_dash/theme_info", theme_id: theme.id }).catch(() => null);
    throw Object.assign(new Error("not_loaded"), { notLoaded: true, info });
  }
  return name;
}

const KINDS = { merge: "!include_dir_merge_named", named: "!include_dir_named", single: "!include (en fil)", other: "annan typ", none: "" };
// Förklarar vad som faktiskt är fel i stället för en allmän text.
export function notLoadedHelp(e) {
  const i = e.info;
  const parts = [h("div", {}, t("Temafilen är skapad, men Home Assistant laddade inte in temat."))];
  if (i) {
    parts.push(h("div", { class: "state" }, t("Mapp: {d}", { d: i.dir }) + (i.dir_exists ? "" : " " + t("(finns inte)")) + ` · ${t("Fil: {f}", { f: i.file })}`));
    if (i.kind === "none") parts.push(h("div", {}, t("Hittade ingen rad för teman i configuration.yaml. Lägg till detta, starta om och försök igen:"), h("pre", {}, SNIPPET)));
    else parts.push(h("div", { class: "state" }, t("Din configuration.yaml läser teman med {k} ({s}).", { k: KINDS[i.kind] || i.kind, s: i.source })));
    if (i.broken?.length) parts.push(h("div", {}, t("Dessa filer i mappen har fel och stoppar inläsningen av alla teman. Rätta eller ta bort dem:"), h("pre", {}, i.broken.join("\n"))));
    else if (i.kind !== "none") parts.push(h("div", {}, t("Inga filer med fel hittades. Starta om Home Assistant och försök igen, eller kontrollera Inställningar → System → Reparationer och loggen.")));
  } else parts.push(h("pre", {}, SNIPPET));
  return h("div", {}, ...parts);
}

export async function listViews(panel, urlPath) {
  try {
    const config = await api(panel).callWS({ type: "lovelace/config", url_path: urlPath, force: false });
    return (config.views || []).map((v, i) => v.title || v.path || `${i + 1}`);
  } catch (e) { return []; }
}

export async function listDashboards(panel) {
  const hass = api(panel);
  // Alla Lovelace-paneler (sparade, YAML och standard) kommer från hass.panels. Listan från servern kompletterar.
  const map = new Map();
  Object.values(hass.panels || {}).filter((p) => p.component_name === "lovelace")
    .forEach((p) => map.set(p.url_path === "lovelace" ? null : p.url_path, p.title || p.url_path));
  try {
    (await hass.callWS({ type: "lovelace/dashboards/list" })).forEach((d) => { if (d.url_path !== "lovelace") map.set(d.url_path, d.title || map.get(d.url_path) || d.url_path); });
  } catch (e) { /* kräver admin i vissa fall */ }
  map.set(null, t("Standarddashboard"));
  return [...map].map(([url_path, title]) => ({ url_path, title }))
    .sort((a, b) => (a.url_path === null ? -1 : b.url_path === null ? 1 : String(a.title).localeCompare(String(b.title))));
}

// Sätter (eller tar bort, name = null) temat på alla vyer i en dashboard.
export async function themeDashboard(panel, urlPath, name, only = null) {
  let config;
  try { config = await api(panel).callWS({ type: "lovelace/config", url_path: urlPath, force: false }); }
  catch (e) { if (e.code === "config_not_found") throw new Error("AUTO"); throw e; }
  if (!Array.isArray(config.views) || !config.views.length) throw new Error("AUTO");
  const views = config.views.map((view, i) => {
    if (only !== null && only !== i) return view;
    const next = { ...view };
    if (name) next.theme = name; else delete next.theme;
    return next;
  });
  await api(panel).callWS({ type: "lovelace/config/save", url_path: urlPath, config: { ...config, views } });
  return only === null ? views.length : 1;
}

export function exportDialog(panel) {
  const theme = panel.theme;
  panel.dialog(t("Exportera till Home Assistant"), (d) => {
    const status = h("div", { role: "status" });
    const say = (message, isError) => { status.className = isError ? "error" : ""; status.replaceChildren(message); };
    const run = async (button, task) => {
      button.disabled = true;
      say(t("Arbetar…"));
      try { say(await task()); }
      catch (e) {
        if (e.notLoaded) say(notLoadedHelp(e), true);
        else if (e.message === "AUTO") say(t("Den dashboarden skapas automatiskt av Home Assistant. Ta kontroll över den (redigera och spara) först."), true);
        else say(t("Fel: {e}", { e: t(e.message || String(e)) }), true);
      }
      button.disabled = false;
    };
    const button = (label, ic, task, primary) => h("button", { class: "btn" + (primary ? " primary" : ""), onclick: (e) => run(e.currentTarget, task) }, icon(ic), t(label));
    const dashboards = h("select", { "aria-label": "Dashboard" });
    const views = h("select", { "aria-label": t("Vy") }, h("option", { value: "" }, t("Alla vyer")));
    const loadViews = async () => {
      const item = dashboards.list?.[Number(dashboards.value)];
      const names = item ? await listViews(panel, item.url_path) : [];
      views.replaceChildren(h("option", { value: "" }, t("Alla vyer")), ...names.map((n, i) => h("option", { value: String(i) }, n)));
    };
    dashboards.addEventListener("change", loadViews);
    const chosen = () => {
      const item = dashboards.list?.[Number(dashboards.value)];
      if (!item) throw new Error(t("Ingen dashboard vald."));
      return item;
    };
    listDashboards(panel).then((list) => dashboards.replaceChildren(...list.map((x, i) => h("option", { value: String(i) }, x.title))) || (dashboards.list = list)).then(loadViews)
      .catch((e) => say(t("Fel: {e}", { e: e.message }), true));
    const only = () => (views.value === "" ? null : Number(views.value));
    const where = (item) => (only() === null ? item.title : `${item.title} · ${views.selectedOptions[0].textContent}`);

    d.append(
      h("div", {}, `${theme.emoji} ${panel.themeName(theme)} → ${haThemeName(panel, theme)}`),
      h("div", { class: "state" }, t("Färger, bakgrund, hörn, kanter och skugga följer med. Effekter, animationer och knappformer finns bara i Navet Dash.")),
      h("h2", {}, t("Hela Home Assistant")),
      button("Använd i hela Home Assistant", "mdi:earth", async () => {
        const name = await installTheme(panel, theme);
        await api(panel).callService("frontend", "set_theme", { name, name_dark: name });
        return t("Klart. Den som valt ett eget tema i sin profil behåller det.");
      }, true),
      button("Återställ HA:s standardtema", "mdi:restore", async () => {
        await api(panel).callService("frontend", "set_theme", { name: "none", name_dark: "none" });
        return t("Standardtemat är återställt.");
      }),
      h("h2", {}, t("En enskild dashboard")), dashboards, views,
      button("Använd på dashboarden", "mdi:view-dashboard", async () => {
        const item = chosen();
        if (!confirm(t("Ersätta temat i {v}?", { v: where(item) }))) return "";
        const name = await installTheme(panel, theme);
        return t("Klart. Temat satt på {n} vyer.", { n: await themeDashboard(panel, item.url_path, name, only()) });
      }, true),
      button("Ta bort tema från dashboarden", "mdi:close-circle-outline", async () => {
        const item = chosen();
        if (!confirm(t("Ta bort temavalet i {v}?", { v: where(item) }))) return "";
        await themeDashboard(panel, item.url_path, null, only());
        return t("Temat är borttaget från dashboarden.");
      }),
      h("h2", {}, t("Temafil")),
      button("Bara spara som HA-tema", "mdi:content-save", async () => t("Sparat. Välj {v} i din profil.", { v: await installTheme(panel, theme) })),
      button("Radera exporterad temafil", "mdi:delete", async () => {
        const res = await api(panel).callWS({ type: "navet_dash/remove_theme", theme_id: theme.id });
        await api(panel).callService("frontend", "reload_themes", {});
        return res.removed ? t("Temafilen är raderad.") : t("Det fanns ingen exporterad fil för temat.");
      }),
      status);
  });
}

// Läs in utseendet från en befintlig dashboard (t.ex. skapad av en integration) och gör det till ett eget, redigerbart tema.
// Dashboarden öppnas osynligt och det som faktiskt ritas läses av: färger, rundning, kantlinje, skugga och bakgrund.
import { h, icon, uid } from "./util.js";
import { t } from "./i18n.js";
import { sanitizeTheme, THEMES } from "./themes.js";
import { listDashboards } from "./export.js";
import { themeEditor } from "./editor.js";

const findIn = (root, tag) => { for (const el of root.querySelectorAll("*")) { if (el.localName === tag) return el; if (el.shadowRoot) { const x = findIn(el.shadowRoot, tag); if (x) return x; } } return null; };
const hex2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
// rgb()/rgba()/color(srgb …) → #rrggbb(aa). Helt genomskinligt eller okänt ger null.
export function toHex(v) {
  if (typeof v !== "string") return null;
  v = v.trim();
  if (/^#[0-9a-f]{3,8}$/i.test(v)) return v;
  let m = v.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
  let r, g, b, a = 1;
  if (m) { [r, g, b] = [m[1], m[2], m[3]].map(Number); if (m[4] !== undefined) a = m[4].endsWith("%") ? parseFloat(m[4]) / 100 : Number(m[4]); }
  else if ((m = v.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/i))) {
    [r, g, b] = [m[1], m[2], m[3]].map((x) => Number(x) * 255); if (m[4] !== undefined) a = m[4].endsWith("%") ? parseFloat(m[4]) / 100 : Number(m[4]);
  } else return null;
  if (a <= 0.02) return null;
  return `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 0.99 ? hex2(a * 255) : ""}`;
}

async function withFrame(path, index, read) {
  const frame = Object.assign(document.createElement("iframe"), { src: `/${path}/${index}` });
  frame.style.cssText = "position:fixed;left:-9999px;top:0;width:1300px;height:900px;border:0;visibility:hidden";
  document.body.append(frame);
  try {
    for (let i = 0; i < 80; i++) {
      await new Promise((r) => setTimeout(r, 500));
      let doc; try { doc = frame.contentDocument; } catch (e) { return null; }
      const here = frame.contentWindow.location.pathname;
      if (!doc || /^\/(auth|login)/.test(here) || (path !== "lovelace" && !here.startsWith(`/${path}`))) { if (i > 12) return null; continue; }
      const hui = findIn(doc, "hui-view"), anyCard = findIn(doc, "ha-card");
      const view = hui || findIn(doc, "partial-panel-resolver") || doc.body, card = (hui && findIn(hui, "ha-card")) || anyCard || view;
      const ready = hui ? (card !== view && (hui._config?.cards?.length || hui._config?.sections?.length || hui._config?.panel || i > 20)) : i > 16 && (anyCard || i > 28);
      if (ready) {
        await new Promise((r) => setTimeout(r, 800));
        return read({ doc, win: frame.contentWindow, view, card, root: findIn(doc, "ha-panel-lovelace") });
      }
    }
  } catch (e) { return null; } finally { frame.remove(); }
  return null;
}

// Läser av det som visas och bygger ett tema. Ger även en lista över vad som hittades.
export async function readLook(urlPath, index = 0, name = "") {
  const path = urlPath || "lovelace";
  const found = await withFrame(path, index, ({ doc, win, view, card, root }) => {
    const cs = (el) => win.getComputedStyle(el);
    const rootStyle = cs(doc.documentElement);
    const v = (n) => toHex(rootStyle.getPropertyValue(n).trim());
    const c = cs(card);
    // Första ytan uppåt som har en bakgrund (bild eller färg) är vyns bakgrund.
    let bg = "", bgColor = null, el = view;
    for (let i = 0; el && i < 14; i++) {
      const s = cs(el), host = el.getRootNode()?.host;
      if (s.backgroundImage && s.backgroundImage !== "none") { bg = s.backgroundImage; break; }
      if (!bgColor && toHex(s.backgroundColor)) bgColor = toHex(s.backgroundColor);
      el = el.parentElement || host;
    }
    const cfg = view._config || {};
    const component = view.localName;
    return {
      generic: !view._config,
      title: cfg.title || root?.lovelace?.config?.title || "",
      viewTheme: cfg.theme || "",
      bg: bgColor || v("--primary-background-color") || v("--lovelace-background"),
      bgImage: bg,
      surface: toHex(c.backgroundColor) || v("--ha-card-background") || v("--card-background-color"),
      cardImage: c.backgroundImage && c.backgroundImage !== "none" ? c.backgroundImage : "",
      text: toHex(c.color) || v("--primary-text-color"),
      muted: v("--secondary-text-color"),
      accent: v("--primary-color"),
      accent2: v("--accent-color"),
      onAccent: v("--text-primary-color"),
      border: (parseFloat(c.borderTopWidth) > 0 && toHex(c.borderTopColor)) || v("--divider-color") || toHex(c.borderTopColor),
      borderWidth: parseFloat(c.borderTopWidth) || 0,
      radius: parseFloat(c.borderTopLeftRadius) || parseFloat(rootStyle.getPropertyValue("--ha-card-border-radius")) || 12,
      shadow: c.boxShadow && c.boxShadow !== "none" ? c.boxShadow : "",
      backdrop: parseFloat((c.backdropFilter || "").match(/blur\(([\d.]+)px/)?.[1]) || 0,
      font: (c.fontFamily || "").split(",")[0]?.replace(/["']/g, "").trim(),
    };
  });
  if (!found) return null;
  const base = THEMES.find((x) => x.id === "morkt");
  const colors = {};
  for (const k of ["bg", "surface", "text", "muted", "accent", "accent2", "onAccent", "border"]) if (found[k]) colors[k] = found[k];
  const raw = {
    name: (name || found.title || t("Inläst dashboard")).slice(0, 34),
    emoji: "📥", colors, radius: found.radius, borderWidth: found.borderWidth, shadow: found.shadow,
    cardBackground: found.cardImage, background: found.bgImage,
  };
  const theme = sanitizeTheme(raw, base);
  if (found.backdrop) theme.blur = Math.min(24, Math.round(found.backdrop));
  theme.id = "in-" + uid();
  return { theme, found, dropped: { bgImage: !!found.bgImage && !theme.background, cardImage: !!found.cardImage && !theme.cardBackground } };
}

// Alla paneler i sidomenyn. Integrationer lägger ofta in egna paneler som inte är vanliga Lovelace-dashboards.
const SKIP = new Set(["my", "notfound", "maintenance", "marketplace", "config", "developer-tools", "profile", "history", "logbook", "map", "energy", "media-browser", "todo", "calendar", "notifications", "navet-dash", "navet-studio", "light", "security", "climate"]);
export async function listPanels(panel) {
  const hass = panel.realHass || panel.hass;
  const base = await listDashboards(panel).catch(() => []);
  const seen = new Set(base.map((x) => x.url_path ?? "lovelace"));
  const extra = Object.values(hass.panels || {}).filter((p) => p.url_path && !p.url_path.startsWith("_") && !seen.has(p.url_path) && !SKIP.has(p.url_path) && !SKIP.has(p.component_name) && (p.title || p.url_path))
    .map((p) => ({ url_path: p.url_path, title: `${p.title || p.url_path} (${p.component_name})`, other: true }));
  return [...base, ...extra.sort((a, b) => a.title.localeCompare(b.title))];
}

export function lookImportDialog(panel) {
  panel.dialog(t("Läs in utseende från dashboard"), (d) => {
    const dash = h("select", { "aria-label": t("Dashboard") });
    const idx = h("input", { type: "number", min: 1, value: 1, "aria-label": t("Vy nummer") });
    const status = h("div", { role: "status" }), result = h("div", { style: "display:contents" });
    listPanels(panel).then((list) => dash.replaceChildren(...list.map((x) => h("option", { value: x.url_path ?? "" }, x.title || x.url_path || t("Standarddashboard")))))
      .catch((e) => { status.textContent = t("Kunde inte läsa listan: {e}", { e: e?.message || String(e) }); });
    const go = h("button", { class: "btn primary", type: "button", onclick: async () => {
      go.disabled = true; result.replaceChildren(); status.textContent = t("Öppnar dashboarden osynligt och läser av utseendet, det kan ta en stund…");
      const r = await readLook(dash.value || null, Math.max(0, (+idx.value || 1) - 1), dash.selectedOptions[0]?.textContent).catch((e) => { console.error(e); return null; });
      go.disabled = false;
      if (!r) { status.textContent = t("Kunde inte läsa av dashboarden. Kontrollera dashboard och vynummer."); return; }
      status.textContent = "";
      const th = r.theme, c = th.colors;
      const notes = [];
      if (r.dropped.bgImage || r.dropped.cardImage) notes.push(t("Bakgrunden är en bild eller ett mönster som inte kunde tas med. Välj bild i temaeditorn."));
      if (r.found.generic) notes.push(t("Panelen är inte en vanlig dashboard. Utseendet lästes av från det som visades, så resultatet kan bli ungefärligt."));
      if (r.found.viewTheme) notes.push(t("Vyn använder HA-temat {n}.", { n: r.found.viewTheme }));
      notes.push(t("Effekter från card-mod och specialkort följer inte med."));
      result.replaceChildren(
        h("div", { class: "swatchcard", style: `background:${c.surface};color:${c.text};border:${th.borderWidth}px solid ${c.border};border-radius:${th.radius}px;padding:12px` },
          h("div", { style: `background:${c.bg};padding:8px;border-radius:8px` }, "📥 " + th.name),
          h("div", { class: "dots" }, ["bg", "surface", "text", "muted", "accent", "accent2", "border"].map((k) => h("i", { style: `background:${c[k]}`, title: k })))),
        h("div", { class: "state" }, t("Rundning {r}px, kantlinje {b}px.", { r: th.radius, b: th.borderWidth })), ...notes.map((n) => h("div", { class: "state" }, n)),
        h("div", { class: "row" },
          h("button", { class: "btn primary", type: "button", onclick: () => {
            panel.cfg.customThemes = [...panel.cfg.customThemes, th]; panel.cfg.theme = th.id; panel.autoId = null; panel.applyTheme(); panel.changed(); themeEditor(panel);
          } }, icon("mdi:tune-variant"), t("Spara som eget tema och justera")),
          h("button", { class: "btn", type: "button", onclick: () => { panel.cfg.customThemes = [...panel.cfg.customThemes, th]; panel.changed(); panel.themeDialog(); } }, t("Bara spara"))));
    } }, icon("mdi:download"), t("Läs in utseendet"));
    d.append(h("div", { class: "state" }, t("Inget skickas någonstans. Dashboarden öppnas lokalt i en dold ruta och det som visas läses av.")),
      panel.field(t("Dashboard"), dash), panel.field(t("Vy nummer"), idx), go, status, result);
  });
}

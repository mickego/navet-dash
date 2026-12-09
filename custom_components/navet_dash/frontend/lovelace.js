// Bäddar in vanliga Lovelace-kort (inbyggda och anpassade).
import yaml from "./vendor/js-yaml.mjs";
let ready;

async function load(hass) {
  if (!window.loadCardHelpers) {
    await customElements.whenDefined("partial-panel-resolver");
    const ppr = document.createElement("partial-panel-resolver");
    ppr.hass = { panels: [{ url_path: "tmp", component_name: "lovelace" }] };
    ppr._updateRoutes();
    await ppr.routerOptions.routes.tmp.load();
    for (let i = 0; i < 50 && !window.loadCardHelpers; i++) await new Promise((r) => setTimeout(r, 100));
  }
  // Ladda resurserna för anpassade kort (samma som dina vanliga dashboards använder).
  try {
    const resources = await hass.callWS({ type: "lovelace/resources" });
    await Promise.allSettled(resources.map((r) => {
      if (r.type === "module") return import(r.url);
      if (r.type === "css") document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: r.url }));
      else if (!document.querySelector(`script[src="${CSS.escape(r.url)}"]`)) document.head.append(Object.assign(document.createElement("script"), { src: r.url }));
    }));
  } catch (e) { console.warn("Navet Dash: kunde inte läsa resurser", e); }
  if (!window.loadCardHelpers) throw new Error("Home Assistants korthjälpare kunde inte laddas. Öppna en vanlig dashboard en gång och försök igen.");
  return window.loadCardHelpers();
}
export const ensureHelpers = (hass) => (ready ||= load(hass).catch((e) => { ready = undefined; throw e; }));

export function parseCardConfig(text) {
  let cfg = yaml.load(text);
  if (Array.isArray(cfg)) cfg = cfg[0];
  if (!cfg || typeof cfg !== "object" || !cfg.type) throw new Error("Kortet måste ha en rad med type:");
  return cfg;
}

export async function createCard(hass, text) {
  const cfg = parseCardConfig(text);
  const helpers = await ensureHelpers(hass);
  const el = helpers.createCardElement(cfg);
  el.hass = hass;
  el.addEventListener("ll-rebuild", async (ev) => {
    ev.stopPropagation();
    const fresh = await createCard(hass, text);
    el.replaceWith(fresh);
  }, { once: true });
  return el;
}

export const BUILTIN_CARDS = [
  ["tile", "Tile"], ["entities", "Entiteter"], ["glance", "Glance"], ["button", "Knapp"], ["gauge", "Mätare"],
  ["history-graph", "Historik"], ["statistics-graph", "Statistik"], ["thermostat", "Termostat"], ["media-control", "Mediakontroll"],
  ["picture-entity", "Bild med entitet"], ["map", "Karta"], ["logbook", "Loggbok"], ["calendar", "Kalender"],
  ["todo-list", "Att göra-lista"], ["energy-distribution", "Energiflöde"], ["weather-forecast", "Väderprognos"],
];

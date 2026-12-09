// Konfiguration och automatisk gruppering.
import { t, getLang } from "./i18n.js";
import { domainOf, domainName, domainIcon, nameOf, uid } from "./util.js";

export const GROUPINGS = { area: "Area", floor: "Våning", device: "Enhet", domain: "Entitetstyp", label: "Etikett", integration: "Integration" };

export function defaultConfig(hass) {
  const ids = Object.keys(hass.states);
  const first = (d) => ids.find((e) => domainOf(e) === d);
  const home = [{ id: uid(), type: "clock" }];
  if (first("weather")) home.push({ id: uid(), type: "weather", entity: first("weather") });
  home.push({ id: uid(), type: "summary" }, { id: uid(), type: "active" }, { id: uid(), type: "batteries" });
  ids.filter((e) => domainOf(e) === "person").slice(0, 4).forEach((e) => home.push({ id: uid(), type: "person", entity: e }));
  const auto = (name, icon, groupBy, domains = []) => ({ id: uid(), name, icon, kind: "auto", groupBy, domains, cards: [] });
  return {
    version: 1, theme: "morkt", customThemes: [],
    settings: { minWidth: 210, hideDiagnostic: true, hideUnavailable: false, language: "auto", effects: true, webFonts: true, defaultStyle: "smart" },
    hiddenDomains: ["device_tracker", "update", "zone", "sun", "conversation", "tts", "stt", "event"],
    hidden: { entities: [], groups: [] }, overrides: {}, order: {},
    views: [
      { id: uid(), name: "Hem", icon: "mdi:home", kind: "manual", cards: home },
      auto("Areor", "mdi:floor-plan", "area"),
      auto("Enheter", "mdi:devices", "device"),
      auto("Entiteter", "mdi:shape", "domain"),
      auto("Automationer", "mdi:robot", "domain", ["automation", "script", "scene"]),
    ],
  };
}

export function mergeConfig(saved, hass) {
  const base = defaultConfig(hass);
  if (!saved) return base;
  return { ...base, ...saved, settings: { ...base.settings, ...saved.settings }, hidden: { ...base.hidden, ...saved.hidden } };
}

export async function loadRegistries(hass) {
  const get = (name) => hass.callWS({ type: `config/${name}_registry/list` }).catch(() => []);
  const [areas, floors, devices, entities, labels] = await Promise.all(["area", "floor", "device", "entity", "label"].map(get));
  const by = (list, key) => Object.fromEntries(list.map((x) => [x[key], x]));
  return { areas: by(areas, "area_id"), floors: by(floors, "floor_id"), devices: by(devices, "id"),
    entities: by(entities, "entity_id"), labels: by(labels, "label_id") };
}

export function visibleEntities(hass, reg, cfg, view, search = "", showHidden = false) {
  const q = search.trim().toLowerCase();
  const wanted = view.domains || [];
  return Object.keys(hass.states).filter((id) => {
    const d = domainOf(id), e = reg.entities[id];
    if (wanted.length ? !wanted.includes(d) : cfg.hiddenDomains.includes(d)) return false;
    if (e?.hidden_by || e?.disabled_by) return false;
    if (cfg.settings.hideDiagnostic && e?.entity_category) return false;
    if (cfg.settings.hideUnavailable && hass.states[id].state === "unavailable") return false;
    if (!showHidden && cfg.hidden.entities.includes(id)) return false;
    return !q || id.includes(q) || nameOf(hass, id).toLowerCase().includes(q);
  });
}

export function groupEntities(hass, reg, cfg, view, ids, showHidden = false) {
  const groups = new Map();
  const add = (key, name, icon, id) => {
    if (!groups.has(key)) groups.set(key, { key, name, icon, ids: [] });
    groups.get(key).ids.push(id);
  };
  for (const id of ids) {
    const e = reg.entities[id], dev = e?.device_id ? reg.devices[e.device_id] : null;
    const areaId = e?.area_id || dev?.area_id;
    const area = reg.areas[areaId];
    switch (view.groupBy) {
      case "area": add(`area:${areaId || ""}`, area?.name || t("Utan area"), area?.icon || "mdi:sofa", id); break;
      case "floor": { const f = reg.floors[area?.floor_id]; add(`floor:${area?.floor_id || ""}`, f?.name || t("Utan våning"), f?.icon || "mdi:home-floor-1", id); break; }
      case "device": add(`device:${dev?.id || ""}`, dev ? dev.name_by_user || dev.name || t("Namnlös enhet") : t("Utan enhet"), "mdi:devices", id); break;
      case "label": {
        const labels = [...(e?.labels || []), ...(dev?.labels || [])];
        if (!labels.length) add("label:", t("Utan etikett"), "mdi:label-off", id);
        else [...new Set(labels)].forEach((l) => add(`label:${l}`, reg.labels[l]?.name || l, reg.labels[l]?.icon || "mdi:label", id));
        break;
      }
      case "integration": add(`integration:${e?.platform || ""}`, e?.platform || t("Okänd integration"), "mdi:puzzle", id); break;
      default: add(`domain:${domainOf(id)}`, domainName(domainOf(id)), domainIcon(domainOf(id)), id);
    }
  }
  const rank = (key) => { const i = (cfg.order.groups || []).indexOf(key); return i < 0 ? 1e6 : i; };
  return [...groups.values()]
    .filter((g) => showHidden || !cfg.hidden.groups.includes(g.key))
    .sort((a, b) => rank(a.key) - rank(b.key) || Number(a.key.endsWith(":")) - Number(b.key.endsWith(":")) || a.name.localeCompare(b.name, getLang()))
    .map((g) => {
      const order = cfg.order[g.key] || [];
      const pos = (id) => { const i = order.indexOf(id); return i < 0 ? 1e6 : i; };
      g.ids.sort((a, b) => pos(a) - pos(b) || nameOf(hass, a).localeCompare(nameOf(hass, b), getLang()));
      return g;
    });
}

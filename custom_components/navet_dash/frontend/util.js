import { t, locale, getLang, differsFromHA } from "./i18n.js";
import { STATES } from "./strings.js";
// Små hjälpfunktioner. All text sätts som textnoder (aldrig innerHTML).
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v;
    else if (["value", "checked", "selected", "disabled"].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
export const icon = (name) => h("ha-icon", { icon: name || "mdi:help-circle-outline" });
export const uid = () => Math.random().toString(36).slice(2, 10);
export const domainOf = (id) => id.split(".")[0];
export const fire = (node, type, detail) =>
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));

export const DOMAIN_INFO = {
  light: ["Lampor", "mdi:lightbulb"], switch: ["Strömbrytare", "mdi:toggle-switch"],
  sensor: ["Sensorer", "mdi:gauge"], binary_sensor: ["Binära sensorer", "mdi:motion-sensor"],
  climate: ["Klimat", "mdi:thermostat"], cover: ["Jalusier och portar", "mdi:window-shutter"],
  fan: ["Fläktar", "mdi:fan"], lock: ["Lås", "mdi:lock"], media_player: ["Media", "mdi:speaker"],
  camera: ["Kameror", "mdi:cctv"], vacuum: ["Dammsugare", "mdi:robot-vacuum"],
  weather: ["Väder", "mdi:weather-partly-cloudy"], person: ["Personer", "mdi:account"],
  automation: ["Automationer", "mdi:robot"], script: ["Skript", "mdi:script-text-play"],
  scene: ["Scener", "mdi:palette"], button: ["Knappar", "mdi:gesture-tap-button"],
  input_boolean: ["Hjälpare: av/på", "mdi:toggle-switch-outline"], input_number: ["Hjälpare: tal", "mdi:ray-vertex"],
  input_select: ["Hjälpare: val", "mdi:form-dropdown"], input_button: ["Hjälpare: knappar", "mdi:gesture-tap-button"],
  input_text: ["Hjälpare: text", "mdi:form-textbox"], number: ["Tal", "mdi:ray-vertex"],
  select: ["Val", "mdi:form-dropdown"], alarm_control_panel: ["Larm", "mdi:shield-home"],
  update: ["Uppdateringar", "mdi:package-up"], device_tracker: ["Spårare", "mdi:map-marker"],
  siren: ["Sirener", "mdi:bullhorn"], humidifier: ["Luftfuktare", "mdi:air-humidifier"],
  water_heater: ["Varmvatten", "mdi:water-boiler"], lawn_mower: ["Gräsklippare", "mdi:robot-mower"],
  valve: ["Ventiler", "mdi:valve"], timer: ["Timers", "mdi:timer-outline"], counter: ["Räknare", "mdi:counter"],
};
export const domainName = (d) => (DOMAIN_INFO[d] ? t(DOMAIN_INFO[d][0]) : d);
export const domainIcon = (d) => DOMAIN_INFO[d]?.[1] || "mdi:shape";

export const stateWord = (v) => STATES[getLang()][v] || v;
export const nameOf = (hass, id) => hass.states[id]?.attributes.friendly_name || id;
export function stateText(hass, id) {
  const s = hass.states[id];
  if (!s) return t("Saknas");
  // Samma språk som HA: låt HA formatera. Annars översätter panelen själv.
  if (!differsFromHA() && hass.formatEntityState) return hass.formatEntityState(s);
  const unit = s.attributes.unit_of_measurement;
  if (unit && Number.isFinite(+s.state)) return `${(+s.state).toLocaleString(locale(), { maximumFractionDigits: 2 })} ${unit}`;
  if (domainOf(id) === "binary_sensor" && ["door", "window", "garage_door", "opening"].includes(s.attributes.device_class))
    return stateWord(s.state === "on" ? "open" : "closed");
  if (["scene", "button", "input_button"].includes(domainOf(id)) && !Number.isNaN(Date.parse(s.state)))
    return new Date(s.state).toLocaleString(locale(), { dateStyle: "short", timeStyle: "short" });
  return stateWord(s.state) + (unit && !["unknown", "unavailable"].includes(s.state) ? ` ${unit}` : "");
}
const ACTIVE = ["on", "open", "opening", "unlocked", "playing", "cleaning", "home", "heat", "cool", "heat_cool", "auto", "active", "triggered"];
export const isActive = (s) => !!s && ACTIVE.includes(s.state);
export function iconFor(hass, id) {
  const s = hass.states[id];
  if (s?.attributes.icon) return s.attributes.icon;
  const dc = s?.attributes.device_class;
  const byClass = { temperature: "mdi:thermometer", humidity: "mdi:water-percent", battery: "mdi:battery",
    power: "mdi:flash", energy: "mdi:lightning-bolt", motion: "mdi:motion-sensor", door: "mdi:door",
    window: "mdi:window-closed-variant", illuminance: "mdi:brightness-5", pressure: "mdi:gauge",
    carbon_dioxide: "mdi:molecule-co2", moisture: "mdi:water", smoke: "mdi:smoke-detector" };
  return byClass[dc] || domainIcon(domainOf(id));
}
export function toggle(hass, id) {
  const d = domainOf(id);
  if (["scene", "script"].includes(d)) return hass.callService(d, "turn_on", { entity_id: id });
  if (["button", "input_button"].includes(d)) return hass.callService(d, "press", { entity_id: id });
  if (d === "lock") {
    const locked = hass.states[id]?.state === "locked";
    if (locked && !confirm(t("Låsa upp {n}?", { n: nameOf(hass, id) }))) return;
    return hass.callService("lock", locked ? "unlock" : "lock", { entity_id: id });
  }
  if (d === "cover" && ["garage", "gate", "door"].includes(hass.states[id]?.attributes.device_class) && !confirm(t("Öppna eller stänga {n}?", { n: nameOf(hass, id) }))) return;
  if (["sensor", "binary_sensor", "weather", "person", "camera", "device_tracker"].includes(d)) return;
  return hass.callService("homeassistant", "toggle", { entity_id: id });
}

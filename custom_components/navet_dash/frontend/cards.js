import { globeCard } from "./globe.js";
import { modelCard } from "./model3d.js";
import { applyLook } from "./cardlook.js";
// Korttyper. Varje typ ritar innehållet i ett kort och ritas om när dess entiteter ändras.
import { h, icon, domainOf, nameOf, stateText, iconFor, isActive, toggle, fire, domainName } from "./util.js";
import { t, locale } from "./i18n.js";
import { stateWord } from "./util.js";
import { createCard } from "./lovelace.js";

const call = (hass, id, service, data = {}, domain = domainOf(id)) => hass.callService(domain, service, { entity_id: id, ...data });
const btn = (label, ic, fn, on) => h("button", { class: "btn" + (on ? " on" : ""), title: label, "aria-label": label,
  onclick: (e) => { e.stopPropagation(); fn(); } }, ic ? icon(ic) : label);
const row = (...kids) => h("div", { class: "row" }, ...kids);
const slider = (value, min, max, step, onchange, label) => h("input", { type: "range", min, max, step: step || 1, value, "aria-label": label,
  onclick: (e) => e.stopPropagation(), onchange: (e) => onchange(Number(e.target.value)) });

function head(ctx, extra) {
  const { hass, id, card } = ctx;
  return h("div", { class: "head" },
    h("span", { class: "badge" }, icon(card.icon || iconFor(hass, id))),
    h("div", { class: "grow" },
      h("div", { class: "title" }, card.name || nameOf(hass, id)),
      h("div", { class: "state" }, stateText(hass, id))),
    extra);
}
const power = (ctx) => btn(t("Av/på"), "mdi:power", () => toggle(ctx.hass, ctx.id), isActive(ctx.hass.states[ctx.id]));
const big = (value, unit) => h("div", { class: "big" }, value, h("small", {}, unit || ""));
const num = (hass, id) => { const v = parseFloat(hass.states[id]?.state); return Number.isFinite(v) ? v : null; };
const fmt = (v) => (v === null ? "–" : v.toLocaleString(locale(), { maximumFractionDigits: 1 }));

async function history(hass, id, hours) {
  const res = await hass.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - hours * 36e5).toISOString(),
    entity_ids: [id], minimal_response: true, no_attributes: true });
  return (res[id] || []).map((p) => parseFloat(p.s ?? p.state)).filter(Number.isFinite);
}
function chart(values, bars) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 100 40"); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("class", "chart");
  if (values.length < 2) return h("div", { class: "state" }, t("Ingen historik än"));
  let data = values;
  if (bars) { const step = Math.max(1, Math.floor(values.length / 24)); data = values.filter((_, i) => i % step === 0).slice(-24); }
  const min = Math.min(...data), span = Math.max(...data) - min || 1;
  const y = (v) => 37 - ((v - min) / span) * 33;
  const add = (tag, attrs) => { const el = document.createElementNS(ns, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); svg.append(el); };
  if (bars) data.forEach((v, i) => add("rect", { x: (i * 100) / data.length + 0.4, y: y(v), width: 100 / data.length - 0.8, height: 40 - y(v), fill: "var(--nd-accent)" }));
  else {
    const pts = data.map((v, i) => `${(i * 100) / (data.length - 1)},${y(v)}`).join(" ");
    add("polygon", { points: `0,40 ${pts} 100,40`, fill: "var(--nd-accent)", opacity: ".18" });
    add("polyline", { points: pts, fill: "none", stroke: "var(--nd-accent)", "stroke-width": "2", "vector-effect": "non-scaling-stroke" });
  }
  return svg;
}
// Flera serier i samma diagram. Varje serie skalas för sig så att olika enheter syns tillsammans.
const SERIES = ["var(--nd-accent)", "var(--nd-accent2)", "#f59e0b", "#22c55e", "#ef4444", "#38bdf8"];
async function historyMany(hass, ids, hours) {
  const res = await hass.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - hours * 36e5).toISOString(),
    entity_ids: ids, minimal_response: true, no_attributes: true });
  return Object.fromEntries(ids.map((id) => [id, (res[id] || []).map((p) => parseFloat(p.s ?? p.state)).filter(Number.isFinite)]));
}
function multiChart(series) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 100 40"); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("class", "chart");
  series.forEach((values, i) => {
    if (values.length < 2) return;
    const min = Math.min(...values), span = Math.max(...values) - min || 1;
    const pts = values.map((v, k) => `${(k * 100) / (values.length - 1)},${37 - ((v - min) / span) * 33}`).join(" ");
    const line = document.createElementNS(ns, "polyline");
    for (const [k, v] of Object.entries({ points: pts, fill: "none", stroke: SERIES[i % SERIES.length], "stroke-width": "2", "vector-effect": "non-scaling-stroke" })) line.setAttribute(k, v);
    svg.append(line);
  });
  return svg;
}
function multiGraphCard(ctx) {
  const ids = pickList(ctx);
  if (!ctx.cache.at || Date.now() - ctx.cache.at > 300000) {
    ctx.cache.at = Date.now();
    historyMany(ctx.hass, ids, ctx.card.hours || 24).then((v) => { ctx.cache.multi = v; ctx.redraw(); }).catch(() => {});
  }
  const data = ctx.cache.multi || {};
  return [h("div", { class: "title" }, ctx.card.name || t("Diagram")),
    h("div", { class: "chartbox" }, ids.some((id) => (data[id] || []).length > 1) ? multiChart(ids.map((id) => data[id] || [])) : h("div", { class: "state" }, t("Ingen historik än"))),
    h("div", { class: "legend" }, ids.map((id, i) => h("span", { class: "state" }, h("i", { style: `display:inline-block;width:.7em;height:.7em;border-radius:50%;margin-right:4px;background:${SERIES[i % SERIES.length]}` }), nameOf(ctx.hass, id))))];
}

// Kommande händelser från en eller flera kalendrar.
function calendarCard(ctx) {
  const ids = pickList(ctx);
  if (!ctx.cache.at || Date.now() - ctx.cache.at > 300000) {
    ctx.cache.at = Date.now();
    const start = new Date(), end = new Date(Date.now() + 14 * 864e5);
    Promise.all(ids.map((id) => ctx.hass.callApi("GET", `calendars/${id}?start=${start.toISOString()}&end=${end.toISOString()}`).catch(() => [])))
      .then((all) => { ctx.cache.events = all.flat().map((e) => ({ title: e.summary, at: new Date(e.start.dateTime || e.start.date), day: !e.start.dateTime }))
        .filter((e) => e.at.getTime() > Date.now() - 864e5).sort((a, b) => a.at - b.at).slice(0, ctx.card.max || 6); ctx.redraw(); }).catch(() => {});
  }
  const events = ctx.cache.events || [];
  return [h("div", { class: "title" }, ctx.card.name || t("Kalender")),
    ...(events.length ? events.map((e) => h("div", { class: "listrow" }, icon("mdi:calendar"), h("span", { class: "grow" }, e.title),
      h("span", { class: "state" }, e.at.toLocaleString(locale(), e.day ? { weekday: "short", day: "numeric", month: "short" } : { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }))))
      : [h("div", { class: "state" }, t("Inga händelser"))])];
}

function haCard(ctx, yaml) {
  const slot = h("div", {}, h("div", { class: "state" }, t("Laddar kort…")));
  createCard(ctx.hass, yaml).then((el) => { ctx.cache.el = el; el.hass = ctx.latest(); slot.replaceChildren(el); })
    .catch((e) => slot.replaceChildren(h("div", { class: "card error" }, t("Kortet kunde inte visas: {e}", { e: t(e.message) }))));
  return [slot];
}

function graphCard(ctx, bars) {
  const slot = h("div", { class: "chartbox" });
  const draw = () => slot.replaceChildren(chart(ctx.cache.values || [], bars));
  if (!ctx.cache.at || Date.now() - ctx.cache.at > 300000) {
    ctx.cache.at = Date.now();
    history(ctx.hass, ctx.id, ctx.card.hours || 24).then((v) => { ctx.cache.values = v; ctx.redraw(); }).catch(() => {});
  }
  draw();
  return [head(ctx), slot];
}

const pickList = (ctx) => (ctx.card.entities || []).filter((e) => ctx.hass.states[e]);
const listRow = (ctx, e) => {
  const d = domainOf(e);
  const can = !["sensor", "binary_sensor", "weather", "person", "camera", "device_tracker"].includes(d);
  return h("div", { class: "listrow", onclick: () => fire(ctx.node, "hass-more-info", { entityId: e }) },
    icon(iconFor(ctx.hass, e)), h("span", { class: "grow" }, nameOf(ctx.hass, e)), h("span", { class: "state" }, stateText(ctx.hass, e)),
    can && btn(t("Styr"), ["scene", "script", "button", "input_button"].includes(d) ? "mdi:play" : "mdi:power", () => toggle(ctx.hass, e), isActive(ctx.hass.states[e])));
};

// needs: "entity" | "entities" | "text" | "url" | "yaml" | "none"

export const CARD_TYPES = {
  tile: { name: "Bricka", needs: "entity", render: (c) => [head(c)], tap: true },
  button: { name: "Stor knapp", needs: "entity", tap: true, render: (c) => [h("div", { class: "center" },
    h("span", { class: "badge huge" }, icon(c.card.icon || iconFor(c.hass, c.id))),
    h("div", { class: "title" }, c.card.name || nameOf(c.hass, c.id)), h("div", { class: "state" }, stateText(c.hass, c.id)))] },
  toggle: { name: "Reglageknapp", needs: "entity", render: (c) => [head(c, h("button", {
    class: "switch" + (isActive(c.hass.states[c.id]) ? " on" : ""), role: "switch", "aria-checked": String(isActive(c.hass.states[c.id])),
    "aria-label": t("Av/på"), onclick: () => toggle(c.hass, c.id) }, h("i")))] },
  light: { name: "Lampa med dimmer och färg", needs: "entity", domains: ["light"], render: (c) => {
    const s = c.hass.states[c.id], modes = s?.attributes.supported_color_modes || [];
    const dim = modes.some((m) => m !== "onoff"), color = modes.some((m) => ["hs", "rgb", "xy", "rgbw", "rgbww"].includes(m));
    return [head(c, power(c)),
      dim && slider(Math.round((s?.attributes.brightness || 0) / 2.55), 0, 100, 1, (v) => v ? call(c.hass, c.id, "turn_on", { brightness_pct: v }) : call(c.hass, c.id, "turn_off"), t("Ljusstyrka")),
      color && row(...[[255, 147, 41], [255, 244, 229], [255, 60, 60], [60, 220, 90], [60, 130, 255], [190, 80, 255]].map((rgb) =>
        h("button", { class: "swatch", style: `background:rgb(${rgb})`, "aria-label": `${t("Färg")} ${rgb}`, onclick: () => call(c.hass, c.id, "turn_on", { rgb_color: rgb }) })))];
  } },
  cover: { name: "Jalusi / port", needs: "entity", domains: ["cover", "valve"], render: (c) => {
    const s = c.hass.states[c.id], v = domainOf(c.id) === "valve";
    return [head(c), row(btn(t("Öppna"), "mdi:arrow-up", () => call(c.hass, c.id, v ? "open_valve" : "open_cover")),
      btn(t("Stopp"), "mdi:stop", () => call(c.hass, c.id, v ? "stop_valve" : "stop_cover")),
      btn(t("Stäng"), "mdi:arrow-down", () => call(c.hass, c.id, v ? "close_valve" : "close_cover"))),
      s?.attributes.current_position !== undefined && slider(s.attributes.current_position, 0, 100, 1,
        (p) => call(c.hass, c.id, v ? "set_valve_position" : "set_cover_position", { position: p }), t("Position"))];
  } },
  climate: { name: "Termostat", needs: "entity", domains: ["climate", "water_heater"], render: (c) => {
    const s = c.hass.states[c.id], a = s?.attributes || {}, step = a.target_temp_step || 0.5;
    const set = (d) => call(c.hass, c.id, "set_temperature", { temperature: Math.round((a.temperature + d) * 10) / 10 });
    return [head(c), row(a.temperature != null && btn(t("Sänk"), "mdi:minus", () => set(-step)),
      big(fmt(a.temperature ?? a.current_temperature ?? null), "°"), a.temperature != null && btn(t("Höj"), "mdi:plus", () => set(step))),
      a.current_temperature != null && h("div", { class: "state mid" }, t("Nu {v}°", { v: fmt(a.current_temperature) })),
      row(...(a.hvac_modes || []).map((m) => btn(stateWord(m), null, () => call(c.hass, c.id, "set_hvac_mode", { hvac_mode: m }), s.state === m)))];
  } },
  fan: { name: "Fläkt", needs: "entity", domains: ["fan", "humidifier"], render: (c) => {
    const a = c.hass.states[c.id]?.attributes || {};
    return [head(c, power(c)), a.percentage != null && slider(a.percentage, 0, 100, a.percentage_step || 1, (v) => call(c.hass, c.id, "set_percentage", { percentage: v }), t("Hastighet")),
      row(...(a.preset_modes || []).map((m) => btn(m, null, () => call(c.hass, c.id, "set_preset_mode", { preset_mode: m }), a.preset_mode === m)))];
  } },
  media: { name: "Mediaspelare", needs: "entity", domains: ["media_player"], wide: true, render: (c) => {
    const s = c.hass.states[c.id], a = s?.attributes || {};
    return [head(c, power(c)),
      a.entity_picture && h("img", { class: "art", src: a.entity_picture, alt: "" }),
      a.media_title && h("div", { class: "title mid" }, a.media_title), a.media_artist && h("div", { class: "state mid" }, a.media_artist),
      row(btn(t("Föregående"), "mdi:skip-previous", () => call(c.hass, c.id, "media_previous_track")),
        btn(t("Spela/paus"), s?.state === "playing" ? "mdi:pause" : "mdi:play", () => call(c.hass, c.id, "media_play_pause")),
        btn(t("Nästa"), "mdi:skip-next", () => call(c.hass, c.id, "media_next_track"))),
      a.volume_level != null && slider(Math.round(a.volume_level * 100), 0, 100, 1, (v) => call(c.hass, c.id, "volume_set", { volume_level: v / 100 }), t("Volym"))];
  } },
  lock: { name: "Lås", needs: "entity", domains: ["lock"], render: (c) => {
    const locked = c.hass.states[c.id]?.state === "locked";
    return [head(c), row(btn(locked ? t("Lås upp") : t("Lås"), locked ? "mdi:lock" : "mdi:lock-open-variant", () => toggle(c.hass, c.id), !locked))];
  } },
  vacuum: { name: "Robot (dammsugare/gräsklippare)", needs: "entity", domains: ["vacuum", "lawn_mower"], render: (c) => {
    const mow = domainOf(c.id) === "lawn_mower";
    return [head(c), row(btn(t("Starta"), "mdi:play", () => call(c.hass, c.id, mow ? "start_mowing" : "start")),
      btn(t("Pausa"), "mdi:pause", () => call(c.hass, c.id, "pause")),
      btn(t("Till dockan"), "mdi:home-import-outline", () => call(c.hass, c.id, mow ? "dock" : "return_to_base")))];
  } },
  alarm: { name: "Larmpanel", needs: "entity", domains: ["alarm_control_panel"], render: (c) => {
    const act = (service) => {
      const need = c.hass.states[c.id]?.attributes.code_format && (service === "alarm_disarm" || c.hass.states[c.id].attributes.code_arm_required);
      const code = need ? prompt(t("Larmkod")) : undefined;
      if (need && !code) return;
      call(c.hass, c.id, service, code ? { code } : {});
    };
    return [head(c), row(btn(t("Hemma"), "mdi:shield-home", () => act("alarm_arm_home")), btn(t("Borta"), "mdi:shield-lock", () => act("alarm_arm_away")),
      btn(t("Larma av"), "mdi:shield-off", () => act("alarm_disarm")))];
  } },
  sensor: { name: "Stort värde", needs: "entity", render: (c) => {
    const v = num(c.hass, c.id);
    return [head(c), v === null ? big(stateText(c.hass, c.id)) : big(fmt(v), c.hass.states[c.id].attributes.unit_of_measurement)];
  } },
  gauge: { name: "Rund mätare", needs: "entity", render: (c) => {
    const v = num(c.hass, c.id), min = c.card.min ?? 0, max = c.card.max ?? 100;
    const p = v === null ? 0 : Math.min(1, Math.max(0, (v - min) / (max - min || 1)));
    return [head(c), h("div", { class: "gauge", style: `--p:${p * 270}deg` }, h("div", {}, big(fmt(v), c.hass.states[c.id]?.attributes.unit_of_measurement)))];
  } },
  progress: { name: "Mätstapel", needs: "entity", render: (c) => {
    const v = num(c.hass, c.id), min = c.card.min ?? 0, max = c.card.max ?? 100;
    const p = v === null ? 0 : Math.min(100, Math.max(0, ((v - min) / (max - min || 1)) * 100));
    return [head(c), h("div", { class: "bar" }, h("i", { style: `width:${p}%` }))];
  } },
  graph: { name: "Linjediagram", needs: "entity", wide: true, render: (c) => graphCard(c, false) },
  bars: { name: "Stapeldiagram", needs: "entity", wide: true, render: (c) => graphCard(c, true) },
  number: { name: "Skjutreglage (tal)", needs: "entity", domains: ["number", "input_number"], render: (c) => {
    const a = c.hass.states[c.id]?.attributes || {};
    return [head(c), slider(num(c.hass, c.id) ?? 0, a.min ?? 0, a.max ?? 100, a.step ?? 1, (v) => call(c.hass, c.id, "set_value", { value: v }), t("Värde"))];
  } },
  select: { name: "Rullista", needs: "entity", domains: ["select", "input_select"], render: (c) => {
    const s = c.hass.states[c.id];
    return [head(c), h("select", { "aria-label": t("Val"), onchange: (e) => call(c.hass, c.id, "select_option", { option: e.target.value }) },
      (s?.attributes.options || []).map((o) => h("option", { value: o, selected: o === s.state }, o)))];
  } },
  textinput: { name: "Textfält", needs: "entity", domains: ["input_text", "text"], render: (c) => [head(c),
    h("input", { type: "text", value: c.hass.states[c.id]?.state || "", "aria-label": t("Text"), onchange: (e) => call(c.hass, c.id, "set_value", { value: e.target.value }) })] },
  automation: { name: "Automation", needs: "entity", domains: ["automation"], render: (c) => {
    const s = c.hass.states[c.id], last = s?.attributes.last_triggered;
    return [head(c, power(c)), h("div", { class: "state" }, t("Senast: {v}", { v: last ? new Date(last).toLocaleString(locale(), { dateStyle: "short", timeStyle: "short" }) : t("aldrig") })),
      row(btn(t("Kör nu"), "mdi:play", () => call(c.hass, c.id, "trigger")))];
  } },
  run: { name: "Kör (scen/skript/knapp)", needs: "entity", domains: ["scene", "script", "button", "input_button"], render: (c) => [head(c),
    row(btn(t("Kör"), "mdi:play", () => toggle(c.hass, c.id)))] },
  camera: { name: "Kamera", needs: "entity", domains: ["camera"], wide: true, render: (c) => {
    const pic = c.hass.states[c.id]?.attributes.entity_picture;
    return [head(c), pic && h("img", { class: "cam", "data-src": pic, src: pic, alt: nameOf(c.hass, c.id) })];
  } },
  person: { name: "Person", needs: "entity", domains: ["person", "device_tracker"], render: (c) => {
    const pic = c.hass.states[c.id]?.attributes.entity_picture;
    return [h("div", { class: "center" }, pic ? h("img", { class: "avatar", src: pic, alt: "" }) : h("span", { class: "badge huge" }, icon("mdi:account")),
      h("div", { class: "title" }, c.card.name || nameOf(c.hass, c.id)), h("div", { class: "state" }, stateText(c.hass, c.id)))];
  } },
  weather: { name: "Väder med prognos", needs: "entity", domains: ["weather"], wide: true, render: (c) => {
    const a = c.hass.states[c.id]?.attributes || {};
    if (!c.cache.sub) {
      c.cache.sub = c.hass.connection.subscribeMessage((m) => { c.cache.forecast = m.forecast || []; c.redraw(); },
        { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: c.id }).catch(() => {});
    }
    return [head(c), big(fmt(a.temperature ?? null), a.temperature_unit),
      row(...(c.cache.forecast || []).slice(0, 5).map((f) => h("div", { class: "day" },
        h("b", {}, new Date(f.datetime).toLocaleDateString(locale(), { weekday: "short" })),
        icon("mdi:weather-" + ({ partlycloudy: "partly-cloudy", "clear-night": "night", exceptional: "cloudy-alert", "lightning-rainy": "lightning-rainy", "snowy-rainy": "snowy-rainy" }[f.condition] || f.condition)),
        h("span", {}, `${Math.round(f.temperature)}°`))))];
  } },
  list: { name: "Lista med flera entiteter", needs: "entities", wide: true, render: (c) => [
    h("div", { class: "title" }, c.card.name || t("Lista")), ...pickList(c).map((e) => listRow(c, e))] },
  chips: { name: "Statuschips", needs: "entities", full: true, render: (c) => [h("div", { class: "chips" }, pickList(c).map((e) =>
    h("button", { class: "chip" + (isActive(c.hass.states[e]) ? " on" : ""), onclick: () => fire(c.node, "hass-more-info", { entityId: e }) },
      icon(iconFor(c.hass, e)), `${nameOf(c.hass, e)}: ${stateText(c.hass, e)}`)))] },
  summary: { name: "Hemöversikt", needs: "none", full: true, watch: "all", render: (c) => {
    const all = Object.values(c.hass.states);
    const count = (d, st) => all.filter((s) => domainOf(s.entity_id) === d && s.state === st).length;
    const stat = (ic, v, label) => h("div", { class: "stat" }, icon(ic), big(v), h("div", { class: "state" }, t(label)));
    return [h("div", { class: "title" }, c.card.name || t("Hemöversikt")), h("div", { class: "stats" },
      stat("mdi:lightbulb-on", count("light", "on"), "lampor tända"), stat("mdi:toggle-switch", count("switch", "on"), "brytare på"),
      stat("mdi:account-check", count("person", "home"), "hemma"), stat("mdi:speaker-play", count("media_player", "playing"), "spelar"),
      stat("mdi:robot", count("automation", "on"), "aktiva automationer"),
      stat("mdi:alert-circle-outline", all.filter((s) => s.state === "unavailable").length, "otillgängliga"))];
  } },
  batteries: { name: "Batterivakt", needs: "none", wide: true, watch: "all", render: (c) => {
    const low = Object.values(c.hass.states).filter((s) => s.attributes.device_class === "battery" && domainOf(s.entity_id) === "sensor" && Number.isFinite(+s.state))
      .sort((a, b) => a.state - b.state).slice(0, c.card.max || 6);
    return [h("div", { class: "title" }, c.card.name || t("Lägsta batterierna")), ...low.map((s) => listRow(c, s.entity_id))];
  } },
  active: { name: "Aktivt just nu", needs: "none", wide: true, watch: "all", render: (c) => {
    const on = Object.keys(c.hass.states).filter((e) => ["light", "switch", "fan", "media_player", "cover"].includes(domainOf(e)) && isActive(c.hass.states[e])).slice(0, 12);
    return [h("div", { class: "title" }, c.card.name || t("Aktivt just nu")), on.length ? on.map((e) => listRow(c, e)) : h("div", { class: "state" }, t("Allt är avstängt"))];
  } },
  clock: { name: "Klocka och datum", needs: "none", wide: true, tick: true, render: (c) => {
    const now = new Date();
    return [big(now.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" })),
      h("div", { class: "mid title" }, now.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" }))];
  } },
  calendar: { name: "Kalender", needs: "entities", domains: ["calendar"], wide: true, render: calendarCard },
  cameras: { name: "Kamerarutnät", needs: "entities", domains: ["camera"], full: true, render: (c) => [c.card.name && h("div", { class: "title" }, c.card.name),
    h("div", { class: "camgrid" }, pickList(c).map((e) => h("img", { class: "cam", "data-src": c.hass.states[e].attributes.entity_picture, src: c.hass.states[e].attributes.entity_picture, alt: nameOf(c.hass, e),
      onclick: () => fire(c.node, "hass-more-info", { entityId: e }) })))] },
  multigraph: { name: "Diagram med flera serier", needs: "entities", wide: true, render: multiGraphCard },
  map: { name: "Karta", needs: "entities", domains: ["person", "device_tracker", "zone"], wide: true, once: true, bare: true,
    render: (c) => haCard(c, `type: map\nentities:\n${pickList(c).map((e) => `  - ${e}`).join("\n")}\nhours_to_show: 24`) },
  energy: { name: "Energiflöde", needs: "none", wide: true, once: true, bare: true, render: (c) => haCard(c, "type: energy-distribution\nlink_dashboard: true") },
  text: { name: "Anteckning", needs: "text", wide: true, render: (c) => [c.card.name && h("div", { class: "title" }, c.card.name), h("div", { class: "note" }, c.card.text || "")] },
  heading: { name: "Rubrik", needs: "none", full: true, render: (c) => [h("h2", {}, c.card.name || t("Rubrik"))] },
  iframe: { name: "Webbsida (iframe)", needs: "url", wide: true, once: true, render: (c) => [c.card.name && h("div", { class: "title" }, c.card.name),
    /^(https?:\/\/|\/(?!\/))/.test(c.card.url || "") ? h("iframe", { src: c.card.url, title: c.card.name || t("Webbsida"), sandbox: "allow-scripts allow-same-origin allow-forms allow-popups" }) : h("div", { class: "state" }, t("Ange en adress"))] },
  image: { name: "Bild", needs: "url", wide: true, once: true, render: (c) => [c.card.name && h("div", { class: "title" }, c.card.name),
    c.card.url ? h("img", { class: "cam", src: c.card.url, alt: c.card.name || t("Bild") }) : h("div", { class: "state" }, t("Ange en adress"))] },
  globe: { name: "Glob (3D)", needs: "entities", wide: true, once: true, render: (c) => { if (!c.card.h) c.node.style.minHeight = "380px"; return [globeCard(c, { h, icon, fire, pickList, iconFor, nameOf, stateText, isActive, t })]; } },
  model3d: { name: "3D-modell (Gemini)", needs: "entities", wide: true, once: true, render: (c) => { if (!c.card.h) c.node.style.minHeight = "420px"; return [modelCard(c, { h, icon, fire, nameOf, stateText, iconFor, isActive, t })]; } },
  lovelace: { name: "Annat HA-kort (YAML)", needs: "yaml", wide: true, once: true, bare: true, render: (c) => {
    const slot = h("div", {}, h("div", { class: "state" }, t("Laddar kort…")));
    createCard(c.hass, c.card.yaml || "").then((el) => { c.cache.el = el; el.hass = c.latest(); slot.replaceChildren(el); })
      .catch((e) => slot.replaceChildren(h("div", { class: "card error" }, t("Kortet kunde inte visas: {e}", { e: t(e.message) }))));
    return [slot];
  } },
};

const TOGGLEABLE = ["light", "switch", "input_boolean", "fan", "cover", "valve", "media_player", "automation", "scene", "script", "button", "input_button", "lock", "siren", "humidifier"];

export function defaultType(hass, id) {
  const d = domainOf(id), s = hass.states[id];
  const map = { light: "light", cover: "cover", valve: "cover", climate: "climate", water_heater: "climate", fan: "fan", media_player: "media",
    lock: "lock", vacuum: "vacuum", lawn_mower: "vacuum", alarm_control_panel: "alarm", number: "number", input_number: "number",
    select: "select", input_select: "select", input_text: "textinput", automation: "automation", scene: "run", script: "run", button: "run",
    input_button: "run", camera: "camera", person: "person", weather: "weather", switch: "toggle", input_boolean: "toggle", siren: "toggle" };
  if (map[d]) return map[d];
  if (d === "sensor" && s?.attributes.device_class === "battery") return "progress";
  if (d === "sensor" && s?.attributes.unit_of_measurement) return "sensor";
  return "tile";
}
export const typesFor = (id) => Object.entries(CARD_TYPES).filter(([, t]) => t.needs === "entity" && (!t.domains || t.domains.includes(domainOf(id))));

// Skapar ett kort-element med update(hass).
export function buildCard(card, hass, opts) {
  const id = card.entity;
  let type = card.type || (id ? defaultType(hass, id) : "tile");
  if (!CARD_TYPES[type]) type = "tile";
  const def = CARD_TYPES[type];
  const width = card.w || (def.full ? 0 : def.wide ? 2 : 1);
  const node = h("div", { class: `${def.bare ? "wrap" : "card"} type-${type} ${width ? "w" + width : "full"}`, "data-key": card.id || id });
  if (card.accent) { node.style.setProperty("--nd-accent", card.accent); node.dataset.ownAccent = "1"; }
  if (card.h) node.style.minHeight = `${card.h}px`;
  const body = h("div", { class: "body" });
  node.append(body);
  const cache = {};
  let current = hass, seen = [];
  const ids = () => (id ? [id] : card.entities || []);
  const redraw = () => {
    if (id && !current.states[id]) { body.replaceChildren(h("div", { class: "state" }, t("{id} saknas", { id }))); return; }
    try {
      const ctx = { hass: current, id, card, cache, node, redraw, latest: () => current };
      body.replaceChildren(...def.render(ctx).flat().filter(Boolean));
    } catch (e) { body.replaceChildren(h("div", { class: "state" }, t("Fel: {e}", { e: e.message }))); }
    node.classList.toggle("active", !!id && isActive(current.states[id]));
    node.relook();
  };
  node.relook = () => {
    if (def.bare || !opts.look) return;
    const on = ids().some((e) => current.states[e] && isActive(current.states[e]));
    const { look, animate } = opts.look(type);
    applyLook(node, look, on, animate);
  };
  node.update = (next, force) => {
    current = next;
    if (cache.el) cache.el.hass = next;
    const now = def.watch === "all" ? [next.states] : ids().map((e) => next.states[e]);
    const changed = force || now.length !== seen.length || now.some((s, i) => s !== seen[i]);
    if (!changed) return;
    if (def.once && body.childNodes.length) { seen = now; cache.onUpdate?.(next); return; }
    // Rita inte om medan någon håller i ett reglage.
    if (!force && body.querySelector("input:focus, select:focus, input[type=range]:active")) return;
    seen = now;
    redraw();
  };
  node.tick = def.tick ? redraw : null;
  if (def.tap) {
    node.classList.add("tappable");
    node.tabIndex = 0;
    const act = () => (TOGGLEABLE.includes(domainOf(id)) ? toggle(current, id) : fire(node, "hass-more-info", { entityId: id }));
    node.addEventListener("click", (e) => { if (!opts.editing()) act(); });
    node.addEventListener("keydown", (e) => { if (e.key === "Enter") act(); });
  }
  if (id) node.addEventListener("contextmenu", (e) => { e.preventDefault(); fire(node, "hass-more-info", { entityId: id }); });
  node.destroy = () => { cache.stop?.(); cache.sub?.then((unsub) => unsub?.()).catch(() => {}); };
  node.update(hass, true);
  return node;
}
export const typeLabel = (id) => domainName(domainOf(id));

// Påhittade enheter för labbet, så att man kan bygga och prova utan att röra riktiga enheter.
const AREAS = { living: ["Vardagsrum", "mdi:sofa"], kitchen: ["Kök", "mdi:silverware-fork-knife"], bed: ["Sovrum", "mdi:bed"], office: ["Kontor", "mdi:desk"] };

// [id, namn, tillstånd, attribut, area]
const LIST = [
  ["light.taklampa", "Taklampa", "on", { brightness: 180, supported_color_modes: ["color_temp", "hs"], color_mode: "color_temp", min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6500, color_temp_kelvin: 3200 }, "living"],
  ["light.golvlampa", "Golvlampa", "off", { supported_color_modes: ["brightness"] }, "living"],
  ["light.koksbelysning", "Köksbelysning", "on", { brightness: 255, supported_color_modes: ["brightness"] }, "kitchen"],
  ["light.sänglampa", "Sänglampa", "off", { supported_color_modes: ["brightness"] }, "bed"],
  ["switch.kaffebryggare", "Kaffebryggare", "off", {}, "kitchen"],
  ["switch.skrivbordsfläkt", "Skrivbordsfläkt", "on", {}, "office"],
  ["climate.vardagsrum", "Värme vardagsrum", "heat", { current_temperature: 21.4, temperature: 22, min_temp: 7, max_temp: 30, target_temp_step: 0.5, hvac_modes: ["off", "heat", "cool", "auto"], hvac_action: "heating" }, "living"],
  ["cover.rullgardin", "Rullgardin", "open", { current_position: 70, supported_features: 15, device_class: "blind" }, "living"],
  ["cover.garageport", "Garageport", "closed", { device_class: "garage", supported_features: 3 }, "kitchen"],
  ["fan.koksfläkt", "Köksfläkt", "off", { percentage: 0, supported_features: 1 }, "kitchen"],
  ["media_player.tv", "TV", "playing", { media_title: "Kvällsnytt", media_artist: "SVT", volume_level: 0.3, supported_features: 152461 }, "living"],
  ["media_player.högtalare", "Högtalare", "paused", { media_title: "Morgonlugn", media_artist: "Aqoustic Interact", volume_level: 0.5, supported_features: 152461 }, "kitchen"],
  ["lock.ytterdörr", "Ytterdörr", "locked", {}, "living"],
  ["vacuum.robotdammsugare", "Robotdammsugare", "docked", { battery_level: 82, supported_features: 12313 }, "living"],
  ["alarm_control_panel.larm", "Larm", "disarmed", { code_arm_required: false, supported_features: 3 }, "living"],
  ["sensor.temperatur_ute", "Temperatur ute", "3.4", { unit_of_measurement: "°C", device_class: "temperature", state_class: "measurement" }, "living"],
  ["sensor.temperatur_inne", "Temperatur inne", "21.4", { unit_of_measurement: "°C", device_class: "temperature", state_class: "measurement" }, "living"],
  ["sensor.luftfuktighet", "Luftfuktighet", "44", { unit_of_measurement: "%", device_class: "humidity", state_class: "measurement" }, "bed"],
  ["sensor.effekt", "Elförbrukning", "640", { unit_of_measurement: "W", device_class: "power", state_class: "measurement" }, "kitchen"],
  ["sensor.batteri_dörrlås", "Batteri dörrlås", "18", { unit_of_measurement: "%", device_class: "battery" }, "living"],
  ["sensor.batteri_rörelse", "Batteri rörelsesensor", "64", { unit_of_measurement: "%", device_class: "battery" }, "office"],
  ["binary_sensor.rörelse_hall", "Rörelse hall", "off", { device_class: "motion" }, "living"],
  ["binary_sensor.fönster_sovrum", "Fönster sovrum", "on", { device_class: "window" }, "bed"],
  ["weather.hemma", "Väder", "partlycloudy", { temperature: 3.4, temperature_unit: "°C", humidity: 78, wind_speed: 14, wind_speed_unit: "km/h" }, "living"],
  ["calendar.familj", "Familjekalender", "off", {}, "living"],
  ["camera.entre", "Kamera entré", "idle", { entity_picture: "data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 90'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop stop-color='#456'/><stop offset='1' stop-color='#9ab'/></linearGradient></defs><rect width='160' height='90' fill='url(#g)'/><circle cx='120' cy='30' r='12' fill='#fd8'/><path d='M0 90V60l40-20 30 18 40-25 50 30v27z' fill='#234'/></svg>") }, "living"],
  ["person.anna", "Anna", "home", {}, "living"],
  ["person.erik", "Erik", "not_home", {}, "living"],
  ["automation.nattlampor", "Nattlampor", "on", { last_triggered: null }, "bed"],
  ["scene.film", "Filmkväll", "2026-01-01T12:00:00+00:00", {}, "living"],
  ["script.godnatt", "Godnatt", "off", {}, "bed"],
  ["input_number.onskad_temperatur", "Önskad temperatur", "21", { min: 15, max: 26, step: 0.5, mode: "slider", unit_of_measurement: "°C" }, "living"],
  ["input_select.lage", "Hemläge", "Hemma", { options: ["Hemma", "Borta", "Natt"] }, "living"],
];

export const DEMO_IDS = LIST.map((x) => x[0]);

function series(seed, n = 24) {
  return Array.from({ length: n }, (_, i) => +(Math.sin((i + seed) / 3) * 3 + 10 + (i % 5) * 0.2).toFixed(1));
}

// Ger ett hass-objekt där enheterna är påhittade men allt annat är det riktiga.
export function demoHass(real, onChange) {
  const now = new Date().toISOString();
  const states = {};
  for (const [id, name, state, attrs] of LIST) states[id] = { entity_id: id, state, attributes: { friendly_name: name, ...attrs }, last_changed: now, last_updated: now, context: {} };
  const set = (id, patch, attrs) => {
    const s = states[id]; if (!s) return;
    states[id] = { ...s, ...(patch !== undefined && { state: patch }), attributes: { ...s.attributes, ...attrs }, last_updated: new Date().toISOString() };
  };
  const services = {
    homeassistant: { toggle: (id) => set(id, states[id].state === "on" ? "off" : "on") },
    light: { turn_on: (id, d) => set(id, "on", { ...(d.brightness_pct !== undefined && { brightness: Math.round(d.brightness_pct * 2.55) }), ...(d.brightness !== undefined && { brightness: d.brightness }), ...(d.color_temp_kelvin && { color_temp_kelvin: d.color_temp_kelvin }) }), turn_off: (id) => set(id, "off") },
    switch: { turn_on: (id) => set(id, "on"), turn_off: (id) => set(id, "off") },
    fan: { turn_on: (id) => set(id, "on", { percentage: 50 }), turn_off: (id) => set(id, "off", { percentage: 0 }), set_percentage: (id, d) => set(id, d.percentage ? "on" : "off", { percentage: d.percentage }) },
    cover: { open_cover: (id) => set(id, "open", { current_position: 100 }), close_cover: (id) => set(id, "closed", { current_position: 0 }), set_cover_position: (id, d) => set(id, d.position ? "open" : "closed", { current_position: d.position }) },
    climate: { set_temperature: (id, d) => set(id, undefined, { temperature: d.temperature }), set_hvac_mode: (id, d) => set(id, d.hvac_mode) },
    lock: { lock: (id) => set(id, "locked"), unlock: (id) => set(id, "unlocked") },
    media_player: { media_play_pause: (id) => set(id, states[id].state === "playing" ? "paused" : "playing"), media_play: (id) => set(id, "playing"), media_pause: (id) => set(id, "paused"), volume_set: (id, d) => set(id, undefined, { volume_level: d.volume_level }) },
    vacuum: { start: (id) => set(id, "cleaning"), return_to_base: (id) => set(id, "docked"), stop: (id) => set(id, "idle") },
    alarm_control_panel: { alarm_disarm: (id) => set(id, "disarmed"), alarm_arm_home: (id) => set(id, "armed_home"), alarm_arm_away: (id) => set(id, "armed_away") },
    input_number: { set_value: (id, d) => set(id, String(d.value)) },
    input_select: { select_option: (id, d) => set(id, d.option) },
  };
  const hass = Object.create(real);
  Object.assign(hass, {
    states,
    entities: {}, devices: {}, areas: {},
    formatEntityState: undefined,
    demo: true,
    callService: async (domain, service, data = {}) => {
      const ids = [].concat(data.entity_id || []);
      const fn = services[domain]?.[service] || services.homeassistant?.[service];
      for (const id of ids) fn?.(id, data);
      Object.assign(hass.states, states);
      onChange?.();
    },
    callApi: (method, path) => {
      if (/^calendars\//.test(path)) {
        const day = (n, h2) => { const d = new Date(Date.now() + n * 864e5); d.setHours(h2, 0, 0, 0); return d.toISOString(); };
        return Promise.resolve([["Middag hos mormor", 1, 18], ["Tandläkare", 2, 9], ["Föräldramöte", 4, 17], ["Simhall", 6, 16]].map(([summary, n, hh]) => ({ summary, start: { dateTime: day(n, hh) }, end: { dateTime: day(n, hh + 1) } })));
      }
      return real.callApi(method, path);
    },
    callWS: (msg) => {
      if (msg?.type === "history/history_during_period") {
        const out = {};
        (msg.entity_ids || []).forEach((id, k) => { out[id] = series(k * 4).map((v) => ({ s: String(v) })); });
        return Promise.resolve(out);
      }
      return real.callWS(msg);
    },
    connection: Object.assign(Object.create(real.connection), {
      subscribeMessage: (cb, msg) => {
        if (msg?.type === "weather/subscribe_forecast") {
          const kinds = ["sunny", "partlycloudy", "rainy", "cloudy", "snowy"];
          // Svara efter att anroparen fått tillbaka sin prenumeration, annars ritas kortet om i en loop.
          const forecast = kinds.map((condition, i) => ({ datetime: new Date(Date.now() + (i + 1) * 864e5).toISOString(), condition, temperature: 2 + i }));
          setTimeout(() => cb({ forecast }), 0);
          return Promise.resolve(() => {});
        }
        return real.connection.subscribeMessage(cb, msg);
      },
    }),
  });
  return hass;
}

// Register som matchar de påhittade enheterna (areor och enheter).
export function demoRegistries() {
  const areas = Object.fromEntries(Object.entries(AREAS).map(([id, [name, icon]]) => [id, { area_id: id, name, icon, floor_id: null }]));
  const entities = {}, devices = {};
  for (const [id, name, , , area] of LIST) {
    const dev = "dev_" + id.replace(".", "_");
    devices[dev] = { id: dev, name, area_id: area };
    entities[id] = { entity_id: id, device_id: dev, area_id: null, platform: "demo", labels: [] };
  }
  return { areas, floors: {}, devices, entities, labels: {} };
}

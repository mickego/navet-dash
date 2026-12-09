// Automatiska teman (regler) och enhetsprofiler (utseende och beteende per skärm).
import { h, icon, uid, domainOf } from "./util.js";
import { t } from "./i18n.js";
import { haThemeVariables, haThemeMode } from "./themes.js";
import { haThemeName } from "./export.js";

const SEASONS = { winter: "Vinter", spring: "Vår", summer: "Sommar", autumn: "Höst" };
const season = (d) => ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][d.getMonth()];
const minutes = (s) => { const [a, b] = String(s || "0:0").split(":").map(Number); return (a || 0) * 60 + (b || 0); };

export const RULE_TYPES = { time: "Klockslag", sun: "Sol", weather: "Väder", season: "Årstid", date: "Datum", holiday: "Högtid", entity: "Entitet", user: "Användare" };
export const HOLIDAYS = { christmas: "Jul", newyear: "Nyår", easter: "Påsk", midsummer: "Midsommar", halloween: "Halloween", birthday: "Födelsedag" };

// Påskdagen (gregoriansk kalender).
export function easterSunday(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), hh = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - hh - k) % 7, m = Math.floor((a + 11 * hh + 22 * l) / 451);
  const month = Math.floor((hh + l - 7 * m + 114) / 31), day = ((hh + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}
const dayNo = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const mmdd = (s) => { const [m, d] = String(s || "").split("-").map(Number); return m >= 1 && m <= 12 && d >= 1 && d <= 31 ? m * 100 + d : null; };
const inRange = (n, a, b) => (a <= b ? n >= a && n <= b : n >= a || n <= b);

// Gäller datumet en högtid? Jul 20–26 dec, nyår 30 dec–2 jan, påsk skärtorsdag–annandag, midsommar fredag–lördag, halloween 25–31 okt.
export function holidayActive(rule, now = new Date()) {
  const n = (now.getMonth() + 1) * 100 + now.getDate();
  switch (rule.holiday) {
    case "christmas": return inRange(n, 1220, 1226);
    case "newyear": return inRange(n, 1230, 102);
    case "halloween": return inRange(n, 1025, 1031);
    case "easter": { const off = Math.round((dayNo(now) - dayNo(easterSunday(now.getFullYear()))) / 864e5); return off >= -3 && off <= 1; }
    case "midsummer": { for (let day = 20; day <= 26; day++) { const d = new Date(now.getFullYear(), 5, day); if (d.getDay() === 6) { const off = Math.round((dayNo(d) - dayNo(now)) / 864e5); return off === 0 || off === 1; } } return false; }
    case "birthday": { const m = mmdd(rule.date); return m !== null && n === m; }
    default: return false;
  }
}

// Första regeln som stämmer vinner.
export function matches(rule, hass, now = new Date()) {
  const states = hass.states;
  switch (rule.type) {
    case "time": {
      const n = now.getHours() * 60 + now.getMinutes(), a = minutes(rule.from), b = minutes(rule.to);
      return a <= b ? n >= a && n < b : n >= a || n < b;
    }
    case "sun": return states["sun.sun"]?.state === (rule.sun || "below_horizon");
    case "weather": {
      const id = rule.entity || Object.keys(states).find((e) => domainOf(e) === "weather");
      const list = String(rule.conditions || "").split(",").map((x) => x.trim()).filter(Boolean);
      return !!id && !!states[id] && list.includes(states[id].state);
    }
    case "season": return season(now) === rule.season;
    case "date": { const a = mmdd(rule.from), b = mmdd(rule.to); return a !== null && b !== null && inRange((now.getMonth() + 1) * 100 + now.getDate(), a, b); }
    case "holiday": return holidayActive(rule, now);
    case "entity": return !!rule.entity && states[rule.entity]?.state === String(rule.state ?? "");
    case "user": return !!rule.user && String(hass.user?.name || "").toLowerCase() === String(rule.user).toLowerCase();
    default: return false;
  }
}

// Etiketten i val-entiteten. Samma namn får id efter sig så att alternativen blir unika.
export function themeLabels(panel) {
  const names = panel.themes.map((x) => panel.themeName(x));
  return panel.themes.map((x, i) => ({ id: x.id, label: names.indexOf(names[i]) === names.lastIndexOf(names[i]) ? names[i] : `${names[i]} (${x.id})` }));
}

// Entiteterna hittas via attributet profile, så de fungerar även om man döpt om entitets-id.
const overrideStates = (panel) => {
  const name = profileName(), list = Object.values(panel.hass.states).filter((x) => x.entity_id.startsWith("select.") && x.attributes && "profile" in x.attributes && x.attributes.options?.includes("auto") && x.entity_id.includes("navet_dash"));
  return [name && list.find((x) => x.attributes.profile === name), list.find((x) => !x.attributes.profile)];
};
export const overrideKey = (panel) => overrideStates(panel).map((s) => s?.state || "").join("|");

// Ett tema som en automation har valt går före panelens egna regler. Profilens val går före det gemensamma.
export function overrideThemeId(panel) {
  const labels = themeLabels(panel);
  for (const s of overrideStates(panel)) {
    if (!s || s.state === "auto" || s.state === "unavailable" || s.state === "unknown") continue;
    const hit = labels.find((x) => x.label === s.state);
    if (hit) return hit.id;
  }
  return null;
}

// Skickar temalistan och profilnamnen till Home Assistant så att val-entiteterna får rätt alternativ.
export function syncThemes(panel) {
  if (!panel.hass?.user?.is_admin || panel.scope === "studio") return;
  // Variablerna följer med så att en automation kan sätta temat på en vanlig dashboard utan att du exporterar för hand.
  const themes = themeLabels(panel).map((x) => {
    const theme = panel.themes.find((y) => y.id === x.id);
    return { ...x, ha_name: haThemeName(panel, theme), ...(haThemeMode(theme) && { mode: haThemeMode(theme) }), vars: Object.fromEntries(Object.entries(haThemeVariables(theme)).filter(([, v]) => String(v).length <= 100000)) };
  });
  const body = { themes, profiles: Object.keys(panel.cfg.profiles || {}) };
  const key = JSON.stringify(body);
  if (key === panel.syncedKey) return;
  panel.syncedKey = key;
  panel.hass.callWS({ type: "navet_dash/sync_themes", ...body }).catch(() => { panel.syncedKey = null; });
}

export function autoThemeId(panel) {
  const auto = panel.cfg.autoThemes;
  if (!auto?.on) return null;
  const hit = (auto.rules || []).find((r) => panel.themes.some((x) => x.id === r.theme) && matches(r, panel.hass));
  return hit ? hit.theme : null;
}

export function autoDialog(panel) {
  const auto = (panel.cfg.autoThemes ||= { on: false, rules: [] });
  panel.dialog(t("Automatiska teman"), (d) => {
    const list = h("div");
    const status = h("div", { class: "state", role: "status" });
    const themeSelect = (value, on) => panel.select(panel.themes.map((x) => [x.id, `${x.emoji} ${panel.themeName(x)}`]), value, on);
    const draw = () => {
      status.textContent = auto.on ? t("Aktivt just nu: {n}", { n: panel.themeName(panel.theme) }) : "";
      list.replaceChildren(...auto.rules.map((r, i) => {
        const input = (key, type = "text", extra = {}) => h("input", { type, value: r[key] ?? "", ...extra, onchange: (e) => { r[key] = e.target.value; panel.save(); } });
        const params = {
          time: [panel.field(t("Från"), input("from", "time")), panel.field(t("Till"), input("to", "time"))],
          sun: [panel.select([["below_horizon", t("Solen har gått ner (natt)")], ["above_horizon", t("Solen är uppe (dag)")]], r.sun || "below_horizon", (v) => { r.sun = v; panel.save(); })],
          weather: [panel.field(t("Väderförhållanden, kommaseparerade"), input("conditions", "text", { placeholder: "rainy, pouring, snowy" }))],
          date: [panel.field(t("Från (MM-DD)"), input("from", "text", { placeholder: "12-20" })), panel.field(t("Till (MM-DD)"), input("to", "text", { placeholder: "12-26" }))],
          holiday: [panel.select(Object.entries(HOLIDAYS).map(([k, v]) => [k, t(v)]), r.holiday || "christmas", (v) => { r.holiday = v; panel.save(); draw(); }),
            ...(r.holiday === "birthday" ? [panel.field(t("Datum (MM-DD)"), input("date", "text", { placeholder: "05-14" }))] : [])],
          season: [panel.select(Object.entries(SEASONS).map(([k, v]) => [k, t(v)]), r.season || "winter", (v) => { r.season = v; panel.save(); })],
          entity: [panel.field(t("Entitet"), input("entity", "text", { placeholder: "person.anna" })), panel.field(t("Tillstånd"), input("state", "text", { placeholder: "home" }))],
          user: [panel.field(t("Användarens namn"), input("user"))],
        }[r.type] || [];
        return h("div", { class: "card", style: "margin-bottom:8px" },
          h("div", { class: "row" },
            panel.select(Object.entries(RULE_TYPES).map(([k, v]) => [k, t(v)]), r.type, (v) => { r.type = v; panel.save(); draw(); }),
            themeSelect(r.theme, (v) => { r.theme = v; panel.save(); }),
            h("button", { class: "btn", "aria-label": t("Ta bort"), onclick: () => { auto.rules.splice(i, 1); panel.save(); draw(); } }, icon("mdi:delete"))), ...params);
      }));
    };
    const add = h("button", { class: "btn primary", onclick: () => { auto.rules.push({ id: uid(), type: "time", from: "22:00", to: "06:00", theme: panel.themes.find((x) => x.id === "natt")?.id || panel.themes[0].id }); panel.save(); draw(); } }, icon("mdi:plus"), t("Ny regel"));
    // Färdigt paket: högtider först (de är smalare), därefter årstider.
    const pack = h("button", { class: "btn", onclick: () => {
      const has = (r) => auto.rules.some((x) => x.type === r.type && (x.holiday || x.season) === (r.holiday || r.season));
      const want = [["holiday", "christmas", "jul"], ["holiday", "newyear", "nyar"], ["holiday", "easter", "pask"], ["holiday", "midsummer", "midsommar"], ["holiday", "halloween", "halloween"],
        ["season", "winter", "vinterbyn"], ["season", "spring", "var"], ["season", "summer", "sommar"], ["season", "autumn", "host"]];
      const rules = want.filter(([type, key]) => !has({ type, [type]: key })).map(([type, key, theme]) => ({ id: uid(), type, [type]: key, theme }));
      auto.rules.push(...rules); auto.on = true; panel.save(); panel.refreshAuto(true); draw();
    } }, icon("mdi:calendar-star"), t("Lägg till årstider och högtider"));
    d.append(
      panel.check(t("Använd automatiska teman"), auto.on, (on) => { auto.on = on; panel.save(); panel.refreshAuto(true); draw(); }),
      h("div", { class: "state" }, t("Reglerna prövas uppifrån och ned och första som stämmer vinner. Stämmer ingen används det vanliga temat. Medan du redigerar eller har en dialog öppen byts inte temat.")),
      list, h("div", { class: "row" }, add, pack), status,
      h("h3", {}, t("Styr från Home Assistant")),
      h("div", { class: "state" }, t("Automationer kan byta tema. Alla skärmar: select.navet_dash_tema. En profil: select.navet_dash_tema_ plus profilens namn. Eller tjänsten navet_dash.set_theme med theme och valfri profile. Värdet auto släpper tillbaka till reglerna ovan.")),
      h("pre", { style: "white-space:pre-wrap;user-select:all;font-size:12px" }, "action: navet_dash.set_theme\ndata:\n  theme: Nattväktaren\n  profile: Kök"));
    draw();
  });
}

// ---------- Enhetsprofiler ----------
const KEY = "navet_dash_profile";
export const profileName = () => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } };

export function profileDialog(panel) {
  const profiles = (panel.cfg.profiles ||= {});
  const setName = (n) => { try { n ? localStorage.setItem(KEY, n) : localStorage.removeItem(KEY); } catch (e) { /* privat läge */ } };
  panel.dialog(t("Den här enheten"), (d) => {
    const body = h("div");
    const draw = () => {
      const name = profileName(), p = profiles[name];
      const names = Object.keys(profiles);
      const pick = panel.select([["", t("Ingen profil (standard)")], ...names.map((n) => [n, n])], name, (v) => { setName(v); panel.render(); panel.refreshAuto(true); draw(); });
      const create = h("input", { type: "text", placeholder: t("Namn, till exempel Köksplatta") });
      const make = h("button", { class: "btn", onclick: () => {
        const n = create.value.trim().slice(0, 30);
        if (!n || profiles[n]) return;
        profiles[n] = { hiddenViews: [], minWidth: 0, theme: "", kiosk: false, idle: 10, dim: 0.85 }; setName(n); panel.save(); panel.render(); draw();
      } }, icon("mdi:plus"), t("Skapa profil"));
      const nodes = [h("div", { class: "state" }, t("En profil gäller bara i den här webbläsaren eller på den här skärmen. Välj profil här, så får skärmen sitt eget tema och sina egna vyer.")),
        panel.field(t("Profil för den här enheten"), pick), panel.isAdmin ? h("div", { class: "row" }, create, make) : ""];
      if (p && panel.isAdmin) {
        const num = (key, min, max, step = 1) => h("input", { type: "number", min, max, step, value: p[key] ?? 0, onchange: (e) => { p[key] = Number(e.target.value); panel.save(); panel.render(); } });
        nodes.push(
          h("h2", {}, t("Inställningar för profilen {n}", { n: name })),
          panel.field(t("Tema"), panel.select([["", t("Följ vanliga temat")], ...panel.themes.map((x) => [x.id, `${x.emoji} ${panel.themeName(x)}`])], p.theme || "", (v) => { p.theme = v; panel.save(); panel.refreshAuto(true); })),
          panel.field(t("Minsta kortbredd (px, 0 = standard)"), num("minWidth", 0, 600, 10)),
          h("div", {}, t("Visa dessa vyer")),
          ...panel.cfg.views.map((v) => panel.check(panel.viewName(v), !(p.hiddenViews || []).includes(v.id), (on) => {
            p.hiddenViews = on ? (p.hiddenViews || []).filter((x) => x !== v.id) : [...(p.hiddenViews || []), v.id]; panel.save(); panel.render();
          })),
          panel.check(t("Kioskläge (dölj menyraden, håll skärmen vaken)"), !!p.kiosk, (on) => { p.kiosk = on; panel.save(); panel.render(); }),
          panel.field(t("Skärmsläckare efter (minuter, 0 = av)"), num("idle", 0, 120)),
          panel.field(t("Mörkläggning av skärmsläckaren (0 till 1)"), num("dim", 0, 1, 0.05)),
          h("button", { class: "btn", onclick: () => { if (!confirm(t("Ta bort profilen {n}?", { n: name }))) return; delete profiles[name]; setName(""); panel.save(); panel.render(); draw(); } }, icon("mdi:delete"), t("Ta bort profilen")));
      }
      body.replaceChildren(...nodes);
    };
    d.append(body); draw();
  });
}

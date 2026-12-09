// Avancerad temaredigerare med direkt förhandsvisning.
import { h, icon, uid } from "./util.js";
import { t } from "./i18n.js";
import { THEMES, EFFECTS, EFFECT_NAMES, CHOICES, RANGES, STYLE_DEFAULTS, sanitizeTheme } from "./themes.js";
import { MOTIONS, readImage, readObject, cutout, svgUrl } from "./art.js";
import { imageFields, NO_MODELS } from "./imagegen.js";

const COLORS = { bg: "Bakgrund", surface: "Kort", text: "Text", muted: "Dämpad text", accent: "Accent", accent2: "Accent 2", onAccent: "Text på accent", border: "Kantlinje" };
export const LABELS = {
  cardShape: "Kortform", buttonShape: "Knappform", buttonStyle: "Knappstil", switchStyle: "Vippreglage", sliderStyle: "Skjutreglage",
  iconShape: "Ikonform", hover: "Vid hovring", press: "Vid tryck", enter: "När vyn öppnas", activeAnim: "Aktiva kort",
  iconAnim: "Ikonanimation", easing: "Rörelsekurva", fontScale: "Textstorlek", controlScale: "Knapp- och reglagestorlek",
  iconScale: "Ikonstorlek", gap: "Avstånd mellan kort", padding: "Luft i korten", duration: "Övergångstid (ms)", blur: "Oskärpa bakom kort",
  effectAmount: "Effektmängd", effectSpeed: "Effekthastighet",
};
export const VALUES = {
  standard: "Standard", theme: "Enligt temat", none: "Ingen", cut: "Avfasad", notch: "Hackad", ticket: "Biljett", leaf: "Löv",
  square: "Fyrkantig", rounded: "Rundad", pill: "Pillerform", hexagon: "Sexkant", circle: "Cirkel", diamond: "Romb",
  flat: "Platt", raised: "Upphöjd", outline: "Kontur", glass: "Glas", neon: "Neon", big: "Stor", thin: "Tunn", thick: "Tjock",
  segmented: "Segmenterad", glow: "Glöd", lift: "Lyft", grow: "Väx", tilt: "Luta", shrink: "Krymp", push: "Tryck ned", pop: "Studsa ut",
  fade: "Tona in", rise: "Glid upp", zoom: "Zooma", flip: "Vänd", bounce: "Studs", pulse: "Puls", breathe: "Andas", float: "Sväva",
  shimmer: "Skimmer", smart: "Smart (efter enhet)", smooth: "Mjuk", linear: "Jämn", spring: "Fjäder", snappy: "Snärtig",
};

export function themeEditor(panel, open) {
  const source = panel.theme;
  const own = panel.cfg.customThemes.some((x) => x.id === source.id);
  const draft = structuredClone({ ...STYLE_DEFAULTS, ...source });
  if (!own) draft.name = panel.themeName(source) + t(" (egen)");

  panel.dialog(t("Justera tema"), (d) => {
    panel.tuning = true;
    panel.overlay.classList.add("side");
    const live = () => panel.applyTheme(draft);
    // Förhandsvisning av animationen vid öppning
    const replay = () => {
      panel.main.classList.remove("entering");
      void panel.main.offsetWidth;
      panel.main.classList.add("entering");
    };
    const group = (title, ...kids) => h("details", {}, h("summary", {}, t(title)), ...kids);
    const text = (label, key) => panel.field(t(label), h("input", { type: "text", value: draft[key], onchange: (e) => { draft[key] = e.target.value; live(); } }));
    const choose = (key) => panel.field(t(LABELS[key]), panel.select(CHOICES[key].map((v) => [v, t(VALUES[v])]), draft[key], (v) => {
      draft[key] = v; live(); if (key === "enter" || key === "easing") replay();
    }));
    const range = (key, label = LABELS[key], [min, max, , step] = RANGES[key]) => {
      const out = h("b", {}, String(draft[key]));
      return h("label", {}, h("span", {}, t(label), ": ", out), h("input", { type: "range", min, max, step, value: draft[key],
        oninput: (e) => { draft[key] = Number(e.target.value); out.textContent = e.target.value; live(); } }));
    };
    const sample = h("div", { class: "card active sample" },
      h("div", { class: "head" }, h("span", { class: "badge" }, icon("mdi:lightbulb")), h("div", { class: "grow" }, h("div", { class: "title" }, t("Förhandsvisning")), h("div", { class: "state" }, t("Aktiva kort")))),
      h("div", { class: "row" }, h("button", { class: "btn" }, t("Knapp")), h("button", { class: "btn on" }, icon("mdi:power")),
        h("button", { class: "switch on", "aria-label": t("Av/på"), onclick: (e) => e.currentTarget.classList.toggle("on") }, h("i"))),
      h("input", { type: "range", min: 0, max: 100, value: 60, "aria-label": t("Värde") }));

    const MOTION_NAMES = { float: "Sväva", fall: "Falla", rise: "Stiga", drift: "Glida", walk: "Gå", bounce: "Studs", spin: "Snurra", twinkle: "Blinka", none: "Stilla" };
    const pictures = h("div", { class: "pictures" });
    const status = h("div", { role: "status" });
    const picker = (label, done, read, accept = "image/png,image/jpeg,image/webp") => panel.field(t(label), h("input", { type: "file", accept, onchange: async (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
      try { done(await read(file)); status.textContent = ""; live(); list(); }
      catch (err) { status.textContent = t(err.message); }
    } }));
    const remove = (label, fn) => h("button", { class: "btn", onclick: () => { fn(); live(); list(); } }, icon("mdi:delete"), t(label));
    const list = () => pictures.replaceChildren(...[
      draft.image && remove("Ta bort egen bakgrundsbild", () => { draft.image = ""; }),
      draft.backgroundSvg && remove("Ta bort tecknad bakgrund", () => { draft.backgroundSvg = ""; }),
      ...(draft.objects || []).map((o, i) => {
        const change = (key, value) => { draft.objects = draft.objects.map((x, n) => (n === i ? { ...x, [key]: value } : x)); live(); };
        const number = (label, key, min, max, step) => panel.field(t(label), h("input", { type: "number", min, max, step, value: draft.objects[i][key], onchange: (e) => change(key, Math.min(max, Math.max(min, Number(e.target.value) || min))) }));
        return h("div", { class: "object" }, h("img", { src: o.image || svgUrl(o.svg), alt: "", width: 48 }),
          panel.field(t("Rörelse"), panel.select(MOTIONS.map((m) => [m, t(MOTION_NAMES[m])]), o.motion, (v) => change("motion", v))),
          number("Antal", "count", 1, 12, 1), number("Storlek (px)", "size", 16, 400, 4), number("Hastighet", "speed", 0.2, 3, 0.1),
          panel.check(t("Framför korten"), draft.objects[i].front, (v) => change("front", v)),
          remove("Ta bort", () => { draft.objects = draft.objects.filter((x, n) => n !== i); }));
      })].filter(Boolean));
    list();

    let pictureGroup;
    const addObject = (image) => {
      draft.objects = [...(draft.objects || []), { image, motion: "float", count: 1, size: 120, speed: 1, opacity: 1, x: null, y: null, front: true }].slice(0, 12);
    };

    // Realistiskt objekt: beskriv, granska hela anropet och skicka.
    const wish = h("input", { type: "text", placeholder: t("t.ex. uggla i flykt"), "aria-label": t("Beskriv objektet") });
    const maker = h("div", { class: "pictures" });
    const prepare = () => {
      if (!wish.value.trim()) { status.textContent = t("Skriv en beskrivning först."); return; }
      status.textContent = "";
      const fields = imageFields(panel, t("Fotorealistisk bild av {w}. Hela motivet syns, centrerat och vänt åt höger, på en helt enfärgad klargrön bakgrund (#00ff00) utan skuggor, mark, text eller andra föremål.", { w: wish.value.trim() }), { ratio: "1:1", read: cutout });
      if (!fields) { status.textContent = t(NO_MODELS); return; }
      const note = h("div", { role: "status" });
      const send = h("button", { class: "btn primary", onclick: async () => {
        if (fields.empty()) { note.textContent = t("Skriv en beskrivning först."); return; }
        if ((draft.objects || []).length >= 12) { note.textContent = t("Högst 12 rörliga objekt per tema."); return; }
        send.disabled = true;
        note.textContent = t("Skapar bilden, det kan ta en minut…");
        try {
          addObject(await fields.run());
          maker.replaceChildren(); live(); list();
          status.textContent = t("Objektet är tillagt. Spara temat för att behålla det.");
        } catch (e) { note.textContent = t(e.message); send.disabled = false; }
      } }, icon("mdi:send"), t("Skicka till Gemini"));
      maker.replaceChildren(h("div", {}, t("Bara det som visas här skickas. Den gröna bakgrunden tas bort i din webbläsare. Varje bild kostar pengar.")), fields.node, send, note);
    };

    const finish = (id) => {
      const clean = { ...sanitizeTheme(draft), id };
      const i = panel.cfg.customThemes.findIndex((x) => x.id === id);
      if (i >= 0) panel.cfg.customThemes[i] = clean; else panel.cfg.customThemes.push(clean);
      panel.cfg.theme = id; panel.closeDialog(); panel.applyTheme(); panel.changed();
    };
    d.append(sample, text("Namn", "name"),
      group("Färger", h("div", { class: "themes" }, Object.entries(COLORS).map(([k, label]) => panel.field(t(label), h("input", { type: "color", value: draft.colors[k].slice(0, 7),
        oninput: (e) => { draft.colors[k] = e.target.value; if (k === "surface") draft.cardBackground = ""; if (k === "bg") draft.background = ""; live(); } }))))),
      group("Typsnitt och storlekar", text("Typsnitt (Google Fonts)", "font"), text("Rubriktypsnitt", "headingFont"),
        range("fontScale"), range("controlScale"), range("iconScale"), range("gap"), range("padding")),
      group("Former", choose("cardShape"), range("radius", "Hörnradie", [0, 40, 0, 1]), range("borderWidth", "Kantbredd", [0, 8, 0, 1]),
        choose("buttonShape"), choose("buttonStyle"), choose("iconShape")),
      group("Reglage", choose("switchStyle"), choose("sliderStyle")),
      group("Övergångar och animationer", choose("hover"), choose("press"), choose("enter"), choose("activeAnim"), choose("iconAnim"),
        choose("easing"), range("duration"), h("button", { class: "btn", onclick: replay }, icon("mdi:replay"), t("Spela upp igen"))),
      group("Bakgrund och effekter", text("Sidbakgrund (CSS)", "background"), text("Skugga", "shadow"), range("blur"),
        panel.field(t("Effekt"), panel.select(EFFECTS.map((e) => [e, t(EFFECT_NAMES[e])]), draft.effect, (v) => { draft.effect = v; live(); })),
        range("effectAmount"), range("effectSpeed")),
      pictureGroup = group("Bilder och rörliga objekt",
        h("h3", {}, t("Skapa realistiskt objekt")), panel.field(t("Beskriv objektet"), wish),
        h("button", { class: "btn", onclick: prepare }, icon("mdi:text-box-search-outline"), t("Granska och skicka")), maker,
        picker("Lägg till rörligt objekt från fil (även animerad GIF eller WebP)", addObject, readObject, "image/png,image/jpeg,image/webp,image/gif,image/apng"),
        picker("Egen bakgrundsbild", (url) => { draft.image = url; }, (file) => readImage(file, 1600, "image/jpeg")),
        status, pictures),
      group("Egen CSS", h("textarea", { spellcheck: "false", "aria-label": "CSS", onchange: (e) => { draft.css = e.target.value; draft.css = sanitizeTheme(draft).css; e.target.value = draft.css; live(); } }, draft.css || "")),
      h("div", { class: "row" },
        own && !THEMES.some((x) => x.id === source.id) && h("button", { class: "btn primary", onclick: () => finish(source.id) }, t("Uppdatera temat")),
        h("button", { class: "btn" + (own ? "" : " primary"), onclick: () => finish("own-" + uid()) }, t("Spara som eget tema"))));
    if (open === "objects") { pictureGroup.open = true; requestAnimationFrame(() => pictureGroup.scrollIntoView()); }
  });
}

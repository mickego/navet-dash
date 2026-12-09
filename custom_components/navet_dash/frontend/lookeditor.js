// Formulär för kortutseende, och dialogen för temats och korttypernas nivå.
import { h, icon, uid } from "./util.js";
import { t } from "./i18n.js";
import { ANIMS, CARD_MOTIONS, applyLook, mergeLooks, safeLook } from "./cardlook.js";
import { readImage, readObject, isAnimated, cutout } from "./art.js";
import { imageFields, NO_MODELS } from "./imagegen.js";
import { CARD_TYPES } from "./cards.js";
import { STYLE_DEFAULTS } from "./themes.js";

const ANIM_NAMES = { none: "Ingen", snow: "Snö", rain: "Regn", bubbles: "Bubblor", glitter: "Glitter", hearts: "Hjärtan", leaves: "Löv", flames: "Lågor", glow: "Sken", pulse: "Puls", wave: "Vågor", shine: "Glans" };
const MOTION_NAMES = { float: "Sväva", fall: "Falla", rise: "Stiga", drift: "Glida", bounce: "Studs", spin: "Snurra", twinkle: "Blinka", none: "Stilla" };

// under = utseendet från nivåerna under, så att förhandsvisningen blir rätt.
export function lookEditor(panel, initial, under = {}) {
  let look = safeLook(initial);
  const sample = h("div", { class: "card looksample" }, h("div", { class: "body" },
    h("div", { class: "title" }, t("Förhandsvisning")), h("div", { class: "state" }, "21,5 °C")));
  let asOn = true;
  const draw = () => { sample.classList.toggle("active", asOn); applyLook(sample, mergeLooks(under, look), asOn, panel.cfg.settings.effects); };
  const form = h("div", { class: "pictures" });
  const change = (key, value) => {
    if (value === undefined || value === "") delete look[key]; else look[key] = value;
    draw();
  };

  const color = (label, key) => {
    const input = h("input", { type: "color", value: look[key] || "#808080", "aria-label": t(label), oninput: () => { box.checked = true; change(key, input.value); } });
    const box = h("input", { type: "checkbox", checked: !!look[key], onchange: () => change(key, box.checked ? input.value : undefined) });
    return h("label", { class: "check" }, box, t(label), input);
  };
  const number = (label, key, min, max, step) => panel.field(t(label), h("input", { type: "number", min, max, step, value: look[key] ?? "", placeholder: t("Standard"),
    onchange: (e) => change(key, e.target.value === "" ? undefined : Number(e.target.value)) }));
  const choice = (label, key, list, names) => panel.field(t(label), panel.select([["", t("Ärv")], ...list.map((x) => [x, t(names[x])])], look[key] || "", (v) => change(key, v || undefined)));

  // En bild: från fil, eller skapad med Gemini efter granskning.
  const picture = (label, key, { read, ratio, template, example }) => {
    const status = h("div", { role: "status" }), maker = h("div", { class: "pictures" }), shown = h("div", {});
    const show = () => shown.replaceChildren(...(look[key] ? [h("img", { class: "thumb", src: look[key], alt: "" }),
      h("button", { class: "btn", onclick: () => { change(key, undefined); show(); } }, icon("mdi:delete"), t("Ta bort"))] : []));
    const done = (url) => { change(key, url); show(); status.textContent = ""; maker.replaceChildren(); };
    const file = h("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif,image/apng", onchange: async (e) => {
      const picked = e.target.files[0];
      e.target.value = "";
      if (!picked) return;
      try { done(await read.file(picked)); } catch (err) { status.textContent = t(err.message); }
    } });
    const wish = h("input", { type: "text", placeholder: t(example), "aria-label": `${t(label)}: ${t("Beskriv bilden")}` });
    const prepare = () => {
      if (!wish.value.trim()) { status.textContent = t("Skriv en beskrivning först."); return; }
      const fields = imageFields(panel, t(template, { w: wish.value.trim() }), { ratio, read: read.generated });
      if (!fields) { status.textContent = t(NO_MODELS); return; }
      status.textContent = "";
      const send = h("button", { class: "btn primary", onclick: async () => {
        if (fields.empty()) return;
        send.disabled = true;
        status.textContent = t("Skapar bilden, det kan ta en minut…");
        try { done(await fields.run()); } catch (err) { status.textContent = t(err.message); send.disabled = false; }
      } }, icon("mdi:send"), t("Skicka till Gemini"));
      maker.replaceChildren(h("div", {}, t("Bara det som visas här skickas. Varje bild kostar pengar.")), fields.node, send);
    };
    show();
    return h("div", { class: "object" }, h("h3", {}, t(label)), shown, panel.field(t("Från fil"), file),
      panel.field(t("Beskriv bilden"), wish), h("button", { class: "btn", onclick: prepare }, icon("mdi:text-box-search-outline"), t("Granska och skicka")), maker, status);
  };

  const build = () => form.replaceChildren(
    color("Kortfärg", "color"), color("Toning till", "color2"), color("Textfärg", "text"), color("Accentfärg", "accent"), color("Ramfärg", "borderColor"),
    number("Genomskinlighet (0 = helt genomskinligt, 1 = tätt)", "opacity", 0, 1, 0.05),
    number("Hörnradie (px)", "radius", 0, 60, 2), number("Ramtjocklek (px)", "borderWidth", 0, 8, 1),
    choice("Animation i kortet", "anim", ANIMS, ANIM_NAMES), number("Mängd", "animAmount", 0.2, 2, 0.2), number("Hastighet", "animSpeed", 0.3, 3, 0.1),
    panel.field(t("Bild, animation och objekt visas"), panel.select([["", t("Ärv")], ["always", t("Alltid")], ["on", t("Bara när enheten är på")]], look.when || "", (v) => change("when", v || undefined))),
    picture("Bild på kortet", "image", {
      read: { file: async (f) => ((await isAnimated(f)) ? readObject(f) : readImage(f, 800, "image/jpeg")), generated: (b) => readImage(b, 800, "image/jpeg") },
      ratio: "4:3", example: "t.ex. ett mysigt vardagsrum i kvällsljus",
      template: "Fotorealistisk bild till bakgrunden på ett litet kort: {w}. Lugn komposition utan text och logotyper.",
    }),
    number("Tona ned bilden (0–0,9)", "dim", 0, 0.9, 0.05),
    picture("Rörligt objekt i kortet", "object", {
      read: { file: readObject, generated: cutout }, ratio: "1:1", example: "t.ex. uggla i flykt",
      template: "Fotorealistisk bild av {w}. Hela motivet syns, centrerat och vänt åt höger, på en helt enfärgad klargrön bakgrund (#00ff00) utan skuggor, mark, text eller andra föremål.",
    }),
    choice("Objektets rörelse", "objectMotion", CARD_MOTIONS, MOTION_NAMES), number("Objektets storlek (px)", "objectSize", 16, 200, 4));
  build();
  draw();
  const node = h("div", { class: "pictures" }, sample,
    panel.check(t("Förhandsvisa som påslagen"), true, (on) => { asOn = on; draw(); }), form,
    h("button", { class: "btn", onclick: () => { look = {}; build(); draw(); } }, icon("mdi:restore"), t("Rensa utseendet")));
  return { node, read: () => (Object.keys(look).length ? { ...look } : undefined) };
}

// level: "" = alla kort (temat), annars en korttyp.
export function cardLookDialog(panel, level = "") {
  panel.dialog(t("Kortutseende"), (d) => {
    const types = Object.entries(CARD_TYPES).filter(([, v]) => !v.bare).map(([k, v]) => [k, t(v.name)]);
    const select = panel.select([["", t("Alla kort (följer temat)")], ...types], level, (v) => cardLookDialog(panel, v));
    const theme = panel.theme;
    const editor = lookEditor(panel, level ? { ...theme.typeLooks?.[level], ...panel.cfg.typeLooks?.[level] } : theme.cardLook, level ? mergeLooks(theme.cardLook, theme.typeLooks?.[level]) : {});
    const save = h("button", { class: "btn primary", onclick: () => {
      const look = editor.read();
      if (level) {
        const all = { ...panel.cfg.typeLooks };
        if (look) all[level] = look; else delete all[level];
        panel.cfg.typeLooks = all;
      } else if (panel.cfg.customThemes.some((x) => x.id === theme.id)) {
        panel.cfg.customThemes = panel.cfg.customThemes.map((x) => (x.id === theme.id ? { ...x, cardLook: look || {} } : x));
      } else {
        // Inbyggda teman ändras inte, så en egen kopia skapas.
        const copy = { ...structuredClone({ ...STYLE_DEFAULTS, ...theme }), id: "own-" + uid(), name: panel.themeName(theme) + t(" (egen)"), cardLook: look || {} };
        panel.cfg.customThemes = [...panel.cfg.customThemes, copy];
        panel.cfg.theme = copy.id;
      }
      panel.closeDialog(); panel.applyTheme(); panel.changed();
    } }, icon("mdi:content-save"), t("Spara"));
    d.append(panel.field(t("Gäller"), select),
      h("div", {}, t("Ordning: temat först, sedan korttypen, sist det enskilda kortet.")), editor.node, save);
  });
}

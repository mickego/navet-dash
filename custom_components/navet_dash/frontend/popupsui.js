// Hantera popups i Navet Dash: figurer, popup-rutor och dekorer med datum, regler och manuell start.
import { h, icon, uid } from "./util.js";
import { t } from "./i18n.js";
import { HOLIDAYS, RULE_TYPES } from "./autotheme.js";
import { KINDS, MOVES, EDGES, POSITIONS, TEXT_STYLES, TEXT_POS, ZOOMS, ENTERS, SHAPES, cleanConfig, cleanItem } from "./popups.js";
import { readObject, readImage, cutout, safeImage, safeSvg, svgUrl } from "./art.js";
import { imageFields, NO_MODELS } from "./imagegen.js";
import { FIGURES, figureUrl } from "./figures.js";

const SEASONS = { winter: "Vinter", spring: "Vår", summer: "Sommar", autumn: "Höst" };
// Bilder som redan finns i Navet: rörliga objekt, bakgrunder och kortbilder i alla teman.
function navetImages(panel) {
  const seen = new Set(), out = [];
  const add = (value, label) => {
    if (typeof value !== "string" || !value || seen.has(value)) return;
    const kind = value.startsWith("data:image") ? "image" : /^\s*<svg/i.test(value) ? "svg" : "";
    if (!kind) return;
    seen.add(value); out.push({ kind, value, label, src: kind === "image" ? value : svgUrl(safeSvg(value) || value) });
  };
  for (const th of panel.themes) {
    const name = `${th.emoji || ""} ${panel.themeName(th)}`.trim();
    for (const o of th.objects || []) add(o.image || o.svg, name);
    add(th.image, name); add(th.backgroundSvg, name); add(th.cardLook?.image, name); add(th.cardLook?.object, name);
  }
  return out.slice(0, 80);
}

// Skapa en bild med Gemini. Hela anropet visas och inget skickas före Skicka.
function geminiMaker(panel, status, done, bg = false) {
  const box = h("div", { class: "pictures" });
  const wish = h("input", { type: "text", placeholder: t("t.ex. söt uggla med paket"), "aria-label": t("Beskriv bilden") });
  let clean = !bg;
  const prepare = () => {
    if (!wish.value.trim()) { status.textContent = t("Skriv en beskrivning först."); return; }
    status.textContent = "";
    const prompt = bg
      ? t("Bakgrundsbild för en skärm: {w}. Fyller hela bilden, inga viktiga detaljer längst ut i kanterna. Ingen text och inga logotyper.", { w: wish.value.trim() })
      : clean
      ? t("Fotorealistisk bild av {w}. Hela motivet syns, centrerat, på en helt enfärgad klargrön bakgrund (#00ff00) utan skuggor, mark, text eller andra föremål.", { w: wish.value.trim() })
      : t("Bild av {w}. Hela motivet syns och är centrerat. Ingen text och inga logotyper.", { w: wish.value.trim() });
    const fields = imageFields(panel, prompt, bg ? { ratio: "16:9", read: (blob) => readImage(blob, 1280, "image/jpeg") } : { ratio: "1:1", read: clean ? cutout : (blob) => readImage(blob, 512, "image/webp") });
    if (!fields) { status.textContent = t(NO_MODELS); return; }
    const note = h("div", { role: "status" });
    const send = h("button", { class: "btn primary", type: "button", onclick: async () => {
      if (fields.empty()) { note.textContent = t("Skriv en beskrivning först."); return; }
      send.disabled = true; note.textContent = t("Skapar bilden, det kan ta en minut…");
      try {
        let image = await fields.run();
        if (!bg && image.length > 400000) image = await readImage(await (await fetch(image)).blob(), 512, "image/png");
        box.replaceChildren(); done(image);
      } catch (e) { note.textContent = t(e.message || "Bilden kunde inte skapas."); send.disabled = false; }
    } }, icon("mdi:send"), t("Skicka till Gemini"));
    box.replaceChildren(h("div", { class: "state" }, t("Bara det som visas här skickas. Varje bild kostar pengar.")), fields.node, send, note);
  };
  return h("div", {}, h("div", { class: "state" }, t("Beskriv bilden, granska anropet och skicka. Du kan ändra texten först.")), wish,
    ...(bg ? [] : [panel.check(t("Ta bort bakgrunden (rekommenderas)"), true, (v) => { clean = v; })]),
    h("button", { class: "btn", type: "button", onclick: prepare }, icon("mdi:creation"), t("Förbered anrop")), box);
}

const sampleText = (it) => it.message || t("Hej, det här är en provläsning.");
function voiceFields(panel, it, save) {
  const supported = typeof speechSynthesis !== "undefined";
  const sel = h("select", { "aria-label": t("Röst"), onchange: (e) => { const v = speechSynthesis.getVoices().find((x) => x.name === e.target.value); it.voice = v?.name || ""; it.vlang = v?.lang || ""; save(); } });
  const fill = () => {
    if (!supported) return;
    const list = speechSynthesis.getVoices().slice().sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
    sel.replaceChildren(h("option", { value: "" }, t("Enhetens standardröst")), ...list.map((v) => h("option", { value: v.name, selected: v.name === it.voice }, `${v.name} (${v.lang})`)));
  };
  fill();
  if (supported) speechSynthesis.addEventListener("voiceschanged", fill, { once: true });
  const num = (key, min, max, step) => h("input", { type: "number", min, max, step, value: it[key], onchange: (e) => { it[key] = Number(e.target.value); save(); } });
  const test = h("button", { class: "btn", type: "button", onclick: () => { const eng = window.__navetPopups; const item = cleanItem({ ...it, speak: true }); eng ? eng.speak(item, sampleText(it)) : 0; } }, icon("mdi:account-voice"), t("Prova rösten"));
  return [
    h("div", { class: "state" }, supported ? t("Rösterna kommer från den här enhetens webbläsare. Andra enheter kan ha andra röster, då väljs en röst på samma språk. Många webbläsare kräver att man klickat på sidan en gång innan ljud tillåts.") : t("Den här webbläsaren stödjer inte uppläsning.")),
    panel.check(t("Läs upp texten"), it.speak, (v) => { it.speak = v; save(); }),
    panel.check(t("Visa texten på skärmen"), it.showText, (v) => { it.showText = v; save(); }),
    panel.check(t("Läs upp igen när texten från entiteten ändras"), it.speakChange, (v) => { it.speakChange = v; save(); }),
    panel.field(t("Röst"), sel),
    panel.field(t("Hastighet (0,5 till 2)"), num("rate", 0.5, 2, 0.1)), panel.field(t("Tonhöjd (0 till 2)"), num("pitch", 0, 2, 0.1)), panel.field(t("Volym (0 till 1)"), num("volume", 0, 1, 0.1)),
    test];
}
const api = (panel) => panel.realHass || panel.hass;

const PACK = [
  { name: "Jul", emoji: "🎅", figure: "santa", kind: "character", motion: "walk-bottom", duration: 40, every: 20, rules: [{ type: "holiday", holiday: "christmas" }] },
  { name: "Nyår", emoji: "🎆", figure: "firework", kind: "decor", pos: "tr", size: 120, rules: [{ type: "holiday", holiday: "newyear" }] },
  { name: "Påsk", emoji: "🐰", figure: "bunny", kind: "character", motion: "drift", duration: 40, every: 20, rules: [{ type: "holiday", holiday: "easter" }] },
  { name: "Midsommar", emoji: "🌼", figure: "flower", kind: "decor", pos: "bl", size: 120, rules: [{ type: "holiday", holiday: "midsummer" }] },
  { name: "Halloween", emoji: "🎃", figure: "pumpkin", kind: "character", motion: "zigzag", duration: 40, every: 15, rules: [{ type: "holiday", holiday: "halloween" }] },
  { name: "Födelsedag", emoji: "🎂", figure: "cake", kind: "popup", message: "Grattis på födelsedagen!", duration: 30, on: false, rules: [{ type: "holiday", holiday: "birthday", date: "01-01" }] },
  { name: "Paket levererat", emoji: "📦", figure: "parcel", kind: "popup", message: "Ett paket har kommit", duration: 20, rules: [] },
  { name: "Tvätten klar", emoji: "🧺", figure: "washer", kind: "popup", message: "Tvätten är klar", duration: 20, rules: [] },
  { name: "Regn", emoji: "🌧️", figure: "rain", kind: "decor", pos: "tl", size: 100, rules: [{ type: "weather", conditions: "rainy,pouring" }] },
];

export async function popupsDialog(panel) {
  let cfg;
  try { cfg = cleanConfig(await api(panel).callWS({ type: "navet_dash/popups_get" })); } catch (e) { cfg = cleanConfig(null); }
  let open = null, timer = null, status;
  const flush = async () => {
    clearTimeout(timer); timer = null;
    try { await api(panel).callWS({ type: "navet_dash/popups_save", config: cleanConfig(cfg) }); status.textContent = ""; } catch (e) { status.textContent = t("Kunde inte spara: {e}", { e: e?.message || String(e) }); }
  };
  const save = () => { clearTimeout(timer); timer = setTimeout(flush, 500); };
  const call = (service, data = {}) => api(panel).callService("navet_dash", service, data);

  panel.dialog(t("Popups"), (d) => {
    status = h("div", { class: "state", role: "status" });
    const list = h("div");
    const num = (obj, key, min, max, step = 1) => h("input", { type: "number", min, max, step, value: obj[key], "aria-label": key, onchange: (e) => { obj[key] = Number(e.target.value); save(); } });
    const draw = () => {
      list.replaceChildren(...cfg.items.map((it, i) => {
        const head = h("div", { class: "row" },
          panel.check(`${it.image ? "🖼️" : it.figure ? "✨" : it.emoji} ${it.name}`, it.on, (v) => { it.on = v; save(); }),
          h("span", { class: "state" }, t(KINDS[it.kind])),
          h("button", { class: "btn", "aria-label": t("Kör nu"), title: t("Kör nu"), onclick: async () => { await flush(); await call("show_popup", { item: it.id }); } }, icon("mdi:play")),
          h("button", { class: "btn", "aria-label": t("Redigera"), onclick: () => { open = open === it.id ? null : it.id; draw(); } }, icon("mdi:pencil")),
          h("button", { class: "btn", "aria-label": t("Ta bort"), onclick: () => { cfg.items.splice(i, 1); save(); draw(); } }, icon("mdi:delete")));
        if (open !== it.id) return h("div", { class: "card", style: "margin-bottom:8px" }, head);
        const text = (key, extra = {}) => h("input", { type: "text", value: it[key] ?? "", ...extra, onchange: (e) => { it[key] = e.target.value; save(); } });
        const file = h("input", { type: "file", accept: "image/png,image/webp,image/gif", "aria-label": t("Egen bild"), onchange: async (e) => {
          const f = e.target.files[0]; if (!f) return;
          try { it.image = await readObject(f); it.emoji = ""; delete it.figure; delete it.svg; save(); draw(); } catch (err) { status.textContent = t(err.message || "Bilden kunde inte läsas."); }
        } });
        const rules = it.rules.map((r, ri) => {
          const inp = (key, type = "text", extra = {}) => h("input", { type, value: r[key] ?? "", ...extra, onchange: (e) => { r[key] = e.target.value; save(); } });
          const params = {
            time: [panel.field(t("Från"), inp("from", "time")), panel.field(t("Till"), inp("to", "time"))],
            sun: [panel.select([["below_horizon", t("Solen har gått ner (natt)")], ["above_horizon", t("Solen är uppe (dag)")]], r.sun || "below_horizon", (v) => { r.sun = v; save(); })],
            weather: [panel.field(t("Väderförhållanden, kommaseparerade"), inp("conditions", "text", { placeholder: "rainy, pouring, snowy" }))],
            date: [panel.field(t("Från (MM-DD)"), inp("from", "text", { placeholder: "12-20" })), panel.field(t("Till (MM-DD)"), inp("to", "text", { placeholder: "12-26" }))],
            holiday: [panel.select(Object.entries(HOLIDAYS).map(([k, v]) => [k, t(v)]), r.holiday || "christmas", (v) => { r.holiday = v; save(); draw(); }),
              ...(r.holiday === "birthday" ? [panel.field(t("Datum (MM-DD)"), inp("date", "text", { placeholder: "05-14" }))] : [])],
            season: [panel.select(Object.entries(SEASONS).map(([k, v]) => [k, t(v)]), r.season || "winter", (v) => { r.season = v; save(); })],
            entity: [panel.field(t("Entitet"), inp("entity", "text", { placeholder: "binary_sensor.dorr" })), panel.field(t("Tillstånd"), inp("state", "text", { placeholder: "on" }))],
            user: [panel.field(t("Användarens namn"), inp("user"))],
          }[r.type] || [];
          return h("div", { class: "card", style: "margin-bottom:6px" }, h("div", { class: "row" },
            panel.select(Object.entries(RULE_TYPES).map(([k, v]) => [k, t(v)]), r.type, (v) => { r.type = v; save(); draw(); }),
            h("button", { class: "btn", "aria-label": t("Ta bort"), onclick: () => { it.rules.splice(ri, 1); save(); draw(); } }, icon("mdi:delete"))), ...params);
        });
        const kindOptions = Object.entries(KINDS).map(([k, v]) => [k, t(v)]);
        return h("div", { class: "card", style: "margin-bottom:8px" }, head,
          panel.field(t("Namn"), text("name")),
          panel.field(t("Typ"), panel.select(kindOptions, it.kind, (v) => { it.kind = v; save(); draw(); })),
          h("div", { class: "state" }, t("Inbyggda animerade figurer")),
          h("div", { class: "row", style: "flex-wrap:wrap" }, Object.entries(FIGURES).map(([id, f]) => h("button", { class: "btn", type: "button", title: t(f.name), "aria-label": t(f.name), "aria-pressed": it.figure === id ? "true" : "false", style: it.figure === id ? "outline:2px solid var(--accent,#4dabf7)" : "", onclick: () => { it.figure = id; delete it.image; delete it.svg; save(); draw(); } }, h("img", { src: figureUrl(id), width: 36, height: 36, alt: "" })))),
          ...(it.figure ? [h("button", { class: "btn", onclick: () => { delete it.figure; if (!it.emoji) it.emoji = "🎉"; save(); draw(); } }, t("Använd emoji i stället"))] : []),
          panel.field(t("Emoji"), text("emoji", { placeholder: "🎃", maxlength: 8 })), panel.field(t("Egen bild (GIF, WebP, APNG eller PNG)"), file),
          ...(it.image || it.svg ? [h("button", { class: "btn", onclick: () => { delete it.image; delete it.svg; it.emoji = "🎉"; save(); draw(); } }, t("Ta bort bilden"))] : []),
          h("details", {}, h("summary", {}, t("Skapa bild med Gemini")),
            geminiMaker(panel, status, (image) => { it.image = image; delete it.svg; delete it.figure; it.emoji = ""; save(); draw(); })),
          h("details", {}, h("summary", {}, t("Bakgrund under visningen")),
            h("div", { class: "state" }, t("En bild som täcker hela dashboarden så länge popupen visas, och sedan försvinner den igen. Dashboarden går att använda som vanligt ovanpå.")),
            ...(it.bg ? [h("img", { src: it.bg, alt: "", style: "max-width:100%;max-height:120px;border-radius:8px" }), h("button", { class: "btn", type: "button", onclick: () => { delete it.bg; it.bgOnly = false; save(); draw(); } }, icon("mdi:delete"), t("Ta bort bakgrunden"))] : []),
            h("input", { type: "file", accept: "image/png,image/jpeg,image/webp", "aria-label": t("Egen bakgrundsbild"), onchange: async (e) => {
              const f = e.target.files[0]; if (!f) return;
              try { it.bg = await readImage(f, 1280, "image/jpeg"); save(); draw(); } catch (err) { status.textContent = t(err.message || "Bilden kunde inte läsas."); }
            } }),
            geminiMaker(panel, status, (image) => { it.bg = image; save(); draw(); }, true),
            panel.check(t("Visa bara bakgrunden, inte figuren"), it.bgOnly, (v) => { it.bgOnly = v; save(); }),
            panel.field(t("Synlighet (0,05 till 1)"), h("input", { type: "number", min: 0.05, max: 1, step: 0.05, value: it.bgOpacity, onchange: (e) => { it.bgOpacity = Number(e.target.value); save(); } })),
            panel.field(t("Tona in, sekunder"), h("input", { type: "number", min: 0, max: 30, step: 0.5, value: it.bgIn, onchange: (e) => { it.bgIn = Number(e.target.value); save(); } })),
            panel.field(t("Tona ut, sekunder"), h("input", { type: "number", min: 0, max: 30, step: 0.5, value: it.bgOut, onchange: (e) => { it.bgOut = Number(e.target.value); save(); } })),
            panel.field(t("Anpassning"), h("select", { onchange: (e) => { it.bgFit = e.target.value; save(); } }, h("option", { value: "cover", selected: it.bgFit === "cover" }, t("Fyll hela skärmen")), h("option", { value: "contain", selected: it.bgFit === "contain" }, t("Hela bilden syns"))))),
          h("details", {}, h("summary", {}, t("Uppläsning med röst")), ...voiceFields(panel, it, save)),
          h("details", {}, h("summary", {}, t("Bilder från Navet")),
            h("div", { class: "state" }, t("Bilder och rörliga objekt som skapats i dina teman. Välj en för att använda den här.")),
            h("div", { class: "row", style: "flex-wrap:wrap" }, (() => { const imgs = navetImages(panel); return imgs.length ? imgs.map((im) => h("button", { class: "btn", type: "button", title: im.label, "aria-label": im.label, onclick: async () => {
              try {
                if (im.kind === "svg") { const svg = safeSvg(im.value); if (!svg) throw new Error("Bilden är för stor eller ogiltig."); it.svg = svg; delete it.image; }
                else { it.image = /^data:image\/gif/.test(im.value) || im.value.length < 300000 ? im.value : await readImage(await (await fetch(im.value)).blob(), 512, "image/webp"); delete it.svg; }
                if (!safeImage(it.image || "x", 1400000) && !it.svg) throw new Error("Bilden är för stor eller ogiltig.");
                delete it.figure; it.emoji = ""; save(); draw();
              } catch (err) { status.textContent = t(err.message || "Bilden kunde inte läsas."); }
            } }, h("img", { src: im.src, width: 44, height: 44, alt: "", style: "object-fit:contain" }))) : [h("div", { class: "state" }, t("Inga bilder än. Skapa i Navet under Teman, eller använd Studio."))]; })())),
          h("details", {}, h("summary", {}, t("Zoom, form och intoning")),
            panel.field(t("Zoom (1 till 5 gånger)"), num(it, "zoom", 1, 5, 0.1)),
            panel.field(t("Zooma mot punkt, i bredd i procent"), num(it, "zx", 0, 100)), panel.field(t("Zooma mot punkt, i höjd i procent"), num(it, "zy", 0, 100)),
            panel.field(t("Zoom-animering"), panel.select(Object.entries(ZOOMS).map(([k, v]) => [k, t(v)]), it.zanim, (v) => { it.zanim = v; save(); })),
            panel.field(t("Zoomen tar så här många sekunder"), num(it, "zsecs", 1, 300)),
            panel.field(t("Form"), panel.select(Object.entries(SHAPES).map(([k, v]) => [k, t(v)]), it.shape, (v) => { it.shape = v; save(); })),
            panel.field(t("När den dyker upp"), panel.select(Object.entries(ENTERS).map(([k, v]) => [k, t(v)]), it.enter, (v) => { it.enter = v; save(); }))),
          h("details", {}, h("summary", {}, t("Text till bilden")),
            panel.field(t("Text (kan vara tom)"), text("message", { placeholder: "{name}: {state} {unit}" })),
            panel.field(t("Textstil"), panel.select(Object.entries(TEXT_STYLES).map(([k, v]) => [k, t(v)]), it.ts, (v) => { it.ts = v; save(); })),
            panel.field(t("Textens plats"), panel.select(Object.entries(TEXT_POS).map(([k, v]) => [k, t(v)]), it.tpos, (v) => { it.tpos = v; save(); })),
            panel.field(t("Textstorlek (px)"), num(it, "tsize", 10, 48)),
            panel.field(t("Textfärg"), h("input", { type: "color", value: it.tcolor || "#222222", onchange: (e) => { it.tcolor = e.target.value; save(); } })),
            panel.field(t("Bakgrundsfärg på texten"), h("input", { type: "color", value: it.tbg || "#ffffff", onchange: (e) => { it.tbg = e.target.value; save(); } })),
            h("button", { class: "btn", onclick: () => { it.tcolor = ""; it.tbg = ""; save(); draw(); } }, t("Standardfärger")),
            h("h3", {}, t("Hämta text från en entitet")),
            h("div", { class: "state" }, t("Skriv {state}, {name}, {unit} eller {attr:namn} i texten ovan. Tom text ger namn, värde och enhet. Texten uppdateras medan den visas.")),
            h("div", { class: "state" }, it.entity ? t("Vald entitet: {e}", { e: it.entity }) : t("Ingen entitet vald.")),
            (() => { const p = panel.entityPicker(it.entity ? [it.entity] : [], false, null, () => { it.entity = p.value[0] || ""; save(); }); return p.node; })(),
            ...(it.entity ? [h("button", { class: "btn", onclick: () => { it.entity = ""; save(); draw(); } }, t("Ta bort entiteten"))] : [])),
          ...(it.kind === "popup" ? [panel.field(t("Kommer in från"), panel.select(Object.entries(EDGES).map(([k, v]) => [k, t(v)]), it.edge, (v) => { it.edge = v; save(); }))] : []),
          ...(it.kind === "character" ? [panel.field(t("Rörelse"), panel.select(Object.entries(MOVES).map(([k, v]) => [k, t(v)]), it.motion, (v) => { it.motion = v; save(); draw(); }))] : []),
          ...(it.kind === "decor" ? [panel.field(t("Placering"), panel.select(Object.entries(POSITIONS).map(([k, v]) => [k, t(v)]), it.pos, (v) => { it.pos = v; save(); }))] : []),
          ...(it.kind === "character" && ["bob", "sway", "circle"].includes(it.motion) ? [panel.field(t("Läge i bredd, procent"), num(it, "x", 0, 100)), panel.field(t("Läge i höjd, procent"), num(it, "y", 0, 100))] : []),
          panel.field(t("Storlek (px)"), num(it, "size", 24, 400, 4)),
          ...(it.kind !== "decor" ? [panel.field(t("Fart"), num(it, "speed", 0.3, 3, 0.1))] : []),
          ...(it.kind !== "decor" ? [panel.field(t("Syns i sekunder (0 = så länge reglerna stämmer)"), num(it, "duration", 0, 3600)), panel.field(t("Kommer tillbaka efter minuter (0 = en gång)"), num(it, "every", 0, 1440))] : []),
          panel.field(t("Genomskinlighet (0,2 till 1)"), num(it, "opacity", 0.2, 1, 0.1)),
          panel.field(t("Bara på dessa dashboards (url, kommaseparerade, tomt = alla)"), h("input", { type: "text", value: it.dashboards.join(", "), placeholder: "lovelace, navet-dash", onchange: (e) => { it.dashboards = e.target.value.split(",").map((x) => x.trim()).filter(Boolean); save(); } })),
          h("h3", {}, t("När ska den visas?")),
          h("div", { class: "state" }, t("Utan regler visas den bara när du kör den själv eller en automation anropar tjänsten.")),
          ...(it.rules.length > 1 ? [panel.select([["any", t("Om någon regel stämmer")], ["all", t("Om alla regler stämmer")]], it.match, (v) => { it.match = v; save(); })] : []),
          ...rules,
          h("button", { class: "btn", onclick: () => { it.rules.push({ type: "date", from: "12-20", to: "12-26" }); save(); draw(); } }, icon("mdi:plus"), t("Lägg till regel")));
      }));
    };
    const add = h("button", { class: "btn primary", onclick: () => { const it = cleanItem({ name: t("Ny figur"), emoji: "🎉" }); cfg.items.push(it); open = it.id; save(); draw(); } }, icon("mdi:plus"), t("Lägg till objekt"));
    const pack = h("button", { class: "btn", onclick: () => {
      for (const p of PACK) if (!cfg.items.some((x) => x.name === t(p.name))) cfg.items.push(cleanItem({ ...p, name: t(p.name), message: p.message ? t(p.message) : "", id: uid() }));
      save(); draw();
    } }, icon("mdi:calendar-star"), t("Lägg till färdiga högtider och aviseringar"));
    d.append(
      panel.check(t("Popups på"), cfg.on, (v) => { cfg.on = v; save(); }),
      panel.check(t("Visa inte rörelser om enheten är inställd på minskad rörelse"), cfg.reduce, (v) => { cfg.reduce = v; save(); }),
      panel.field(t("Skala för alla, procent"), num(cfg, "scale", 25, 300, 5)),
      panel.field(t("Högst så många figurer samtidigt"), num(cfg, "maxChar", 0, 10)), panel.field(t("Högst så många popups samtidigt"), num(cfg, "maxPop", 0, 10)),
      h("div", { class: "state" }, t("Visas på alla Home Assistants dashboards. Reload sidan en gång efter att Navet Dash uppdaterats. Från automationer: tjänsten navet_dash.show_popup med item (namn) och valfri message, duration. Utan item men med emoji och message visas en engångspopup. navet_dash.hide_popups döljer allt, navet_dash.set_popup_enabled pausar eller återupptar ett objekt.")),
      h("pre", { style: "white-space:pre-wrap;user-select:all;font-size:12px" }, "action: navet_dash.show_popup\ndata:\n  item: Paket levererat\n  message: Ett paket ligger vid dörren"),
      h("div", { class: "row" }, add, pack, h("button", { class: "btn", onclick: () => call("hide_popups") }, icon("mdi:stop"), t("Stoppa allt"))),
      status, list);
    draw();
  });
}

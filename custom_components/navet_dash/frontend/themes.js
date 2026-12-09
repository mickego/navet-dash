import { ANIMS, safeLook } from "./cardlook.js";
import { SEASONS } from "./seasons.js";
import { MOTIONS, safeImage, safeSvg, safeObjects, artLayers, renderArt } from "./art.js";
// Teman. Alla är egna, originella stilar i olika genrer.
const SYSTEM = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
const T = (id, name, emoji, colors, extra = {}) => ({
  id, name, emoji,
  colors: { bg: colors[0], surface: colors[1], text: colors[2], muted: colors[3], accent: colors[4],
    accent2: colors[5], onAccent: colors[6], border: colors[7] },
  font: "", headingFont: "", radius: 16, borderWidth: 1, shadow: "0 4px 18px rgba(0,0,0,.28)",
  background: "", cardBackground: "", effect: "none", css: "", ...extra,
});

// Valbara stilar. Första värdet i varje lista är standard.
export const CHOICES = {
  cardShape: ["standard", "cut", "notch", "ticket", "leaf"],
  buttonShape: ["theme", "square", "rounded", "pill", "cut", "hexagon", "leaf"],
  buttonStyle: ["flat", "raised", "outline", "glass", "neon"],
  switchStyle: ["standard", "square", "big", "thin"],
  sliderStyle: ["standard", "thick", "thin", "segmented", "glow"],
  iconShape: ["theme", "circle", "square", "hexagon", "diamond", "none"],
  hover: ["none", "lift", "grow", "glow", "tilt"],
  press: ["shrink", "none", "push", "pop"],
  enter: ["none", "fade", "rise", "zoom", "flip", "bounce"],
  activeAnim: ["none", "pulse", "glow", "breathe", "float", "shimmer"],
  iconAnim: ["none", "smart", "pulse", "bounce"],
  easing: ["smooth", "linear", "spring", "snappy"],
};
// [min, max, standard, steg]
export const RANGES = {
  fontScale: [0.8, 1.4, 1, 0.05], controlScale: [0.8, 1.6, 1, 0.05], iconScale: [0.7, 1.8, 1, 0.05],
  gap: [4, 32, 12, 1], padding: [4, 28, 12, 1], duration: [0, 1000, 220, 20], blur: [0, 24, 0, 1],
  effectAmount: [0.2, 3, 1, 0.1], effectSpeed: [0.2, 3, 1, 0.1],
};
export const STYLE_DEFAULTS = Object.fromEntries([
  ...Object.entries(CHOICES).map(([k, v]) => [k, v[0]]), ...Object.entries(RANGES).map(([k, v]) => [k, v[2]]),
]);
const LOOKS = {
  pixel: { buttonShape: "square", buttonStyle: "raised", switchStyle: "square", sliderStyle: "segmented", iconShape: "square", press: "push", enter: "bounce", easing: "snappy", iconAnim: "smart" },
  aventyr: { cardShape: "leaf", buttonShape: "leaf", hover: "lift", enter: "rise" },
  gille: { cardShape: "notch", buttonStyle: "raised", iconShape: "diamond", hover: "glow", activeAnim: "glow", enter: "fade" },
  hjalte: { buttonStyle: "raised", hover: "tilt", press: "pop", enter: "zoom", easing: "spring" },
  natt: { cardShape: "cut", buttonShape: "cut", enter: "fade", hover: "glow" },
  rymd: { buttonStyle: "glass", sliderStyle: "glow", iconShape: "circle", blur: 8, hover: "lift", enter: "zoom", iconAnim: "smart" },
  cyber: { cardShape: "cut", buttonShape: "cut", buttonStyle: "neon", sliderStyle: "glow", iconShape: "hexagon", activeAnim: "shimmer", enter: "flip", easing: "snappy" },
  synth: { buttonShape: "pill", buttonStyle: "neon", sliderStyle: "glow", hover: "lift", enter: "rise" },
  terminal: { buttonShape: "square", buttonStyle: "outline", switchStyle: "square", sliderStyle: "segmented", iconShape: "none", easing: "linear" },
  djuphav: { buttonShape: "pill", buttonStyle: "glass", iconShape: "circle", blur: 10, activeAnim: "float", enter: "rise" },
  godis: { buttonShape: "pill", buttonStyle: "raised", switchStyle: "big", sliderStyle: "thick", iconShape: "circle", hover: "grow", press: "pop", enter: "bounce", easing: "spring" },
  racer: { cardShape: "cut", buttonShape: "cut", sliderStyle: "thick", easing: "snappy", enter: "rise", duration: 160 },
  oliv: { buttonShape: "pill", switchStyle: "big", iconShape: "circle", hover: "lift", enter: "bounce", easing: "spring" },
  angpunk: { cardShape: "ticket", buttonStyle: "raised", iconShape: "circle", iconAnim: "smart" },
  spok: { activeAnim: "breathe", hover: "tilt", enter: "fade" },
};

export const THEMES = [
  T("pixel", "Pixelhopparen", "🕹️", ["#63b3ff", "#fff6dc", "#2b1a10", "#6d5442", "#e8532f", "#2f9e44", "#ffffff", "#2b1a10"],
    { font: "VT323", headingFont: "Press Start 2P", radius: 0, borderWidth: 4, shadow: "6px 6px 0 rgba(0,0,0,.35)",
      background: "linear-gradient(180deg,#63b3ff 0%,#b8e2ff 80%,#5fbf4a 80%,#3d8f33 100%)", effect: "confetti" }),
  T("aventyr", "Skogsäventyret", "🗡️", ["#14281d", "#efe3bf", "#2a2413", "#6b5f3d", "#2f6b3f", "#c79a2b", "#fff8e0", "#a8842c"],
    { font: "Alegreya", headingFont: "Cinzel", radius: 10, borderWidth: 3,
      background: "radial-gradient(circle at 50% 0%,#2f5a3c,#0e1c14 75%)", effect: "fireflies" }),
  T("gille", "Drakgillet", "🐉", ["#0d0b09", "#221a12", "#f0dfb8", "#a8936a", "#d89b2b", "#3f8fd1", "#1b1206", "#7a5a24"],
    { font: "Alegreya", headingFont: "Cinzel", radius: 6, borderWidth: 3, shadow: "inset 0 0 24px rgba(0,0,0,.7), 0 6px 20px rgba(0,0,0,.6)",
      background: "radial-gradient(ellipse at 50% 100%,#4a2410,#0d0b09 65%)", effect: "embers" }),
  T("hjalte", "Seriehjälten", "🦸", ["#1d3fbf", "#ffffff", "#111111", "#4a4a4a", "#e0182d", "#ffd400", "#ffffff", "#111111"],
    { font: "Comic Neue", headingFont: "Bangers", radius: 4, borderWidth: 4, shadow: "7px 7px 0 #111",
      background: "radial-gradient(#ffffff2e 2px,transparent 2.5px) 0 0/14px 14px, linear-gradient(135deg,#1d3fbf,#0b1a5c)" }),
  T("natt", "Nattväktaren", "🌃", ["#07090f", "#131824", "#e8ecf5", "#8590a8", "#f2c230", "#5b7cfa", "#111111", "#2a3346"],
    { headingFont: "Bebas Neue", radius: 4, background: "linear-gradient(180deg,#141c33,#07090f 70%)", effect: "rain" }),
  T("rymd", "Stjärnfärden", "🚀", ["#04061a", "#10163acc", "#e5ecff", "#8d9ac9", "#4fd8ff", "#b46cff", "#02101a", "#2c3a80"],
    { font: "Exo 2", headingFont: "Orbitron", radius: 14, effect: "stars", background: "radial-gradient(ellipse at 70% 20%,#2a1a5e,#04061a 70%)" }),
  T("cyber", "Cyberstad", "🌆", ["#0b0014", "#190a2a", "#f5f0ff", "#9d86b8", "#ff2bd6", "#00f0ff", "#14001a", "#00f0ff"],
    { font: "Rajdhani", headingFont: "Orbitron", radius: 2, shadow: "0 0 14px #ff2bd655", effect: "rain" }),
  T("synth", "Synthwave", "🌅", ["#1a0b3b", "#2a1458dd", "#ffe9fb", "#b9a0dd", "#ff6ac1", "#ffd166", "#220022", "#ff6ac1"],
    { headingFont: "Audiowide", background: "linear-gradient(180deg,#12062b 0%,#4b1670 55%,#ff5f8f 85%,#ffb04f 100%)", effect: "stars" }),
  T("terminal", "Grönskärm 5250", "🖥️", ["#000800", "#001500", "#33ff66", "#1f9e46", "#33ff66", "#b6ffb6", "#001500", "#1f9e46"],
    { font: "VT323", headingFont: "VT323", radius: 0, shadow: "0 0 10px #33ff6633", effect: "matrix",
      css: ".card, h1, h2 { text-shadow: 0 0 5px currentColor; }" }),
  T("valsverk", "Valsverket", "🔥", ["#141517", "#23262b", "#eef0f3", "#969ca6", "#ff7a1a", "#ffd24a", "#1a0d00", "#41464f"],
    { headingFont: "Oswald", radius: 6, borderWidth: 2, effect: "embers", background: "linear-gradient(180deg,#141517 55%,#3a1706)" }),
  T("djuphav", "Djuphavet", "🐠", ["#021c2e", "#0a3049cc", "#e0f7ff", "#82b4c8", "#29d3c2", "#4a9dff", "#00201d", "#1f5d78"],
    { radius: 24, effect: "bubbles", background: "linear-gradient(180deg,#0b5173,#021c2e 60%,#010b14)" }),
  T("vinter", "Vinterland", "❄️", ["#9fc3df", "#ffffffe6", "#17324a", "#5b768d", "#2477c9", "#74c0e8", "#ffffff", "#c5dcee"],
    { radius: 20, effect: "snow", background: "linear-gradient(180deg,#6f9fc6,#d9ecf8)" }),
  T("spok", "Spöknatten", "🎃", ["#12091c", "#22132f", "#f4e9ff", "#a38db8", "#ff8a1f", "#8be04e", "#1c0b00", "#4d2d68"],
    { headingFont: "Creepster", effect: "fireflies", background: "radial-gradient(circle at 80% 10%,#5b3a7a,#12091c 55%)" }),
  T("godis", "Godisriket", "🍭", ["#ffd9ec", "#ffffff", "#5a2146", "#9c6787", "#ff4fa3", "#4fd0c9", "#ffffff", "#ffb3d6"],
    { font: "Fredoka", headingFont: "Fredoka", radius: 28, borderWidth: 3, effect: "confetti",
      background: "repeating-linear-gradient(45deg,#ffd9ec 0 28px,#ffeaf5 28px 56px)" }),
  T("racer", "Banracet", "🏎️", ["#1b1b1f", "#ffffff", "#151515", "#5f5f66", "#e10600", "#111111", "#ffffff", "#e10600"],
    { font: "Titillium Web", headingFont: "Racing Sans One", radius: 12, borderWidth: 3,
      background: "conic-gradient(#222 25%,#2e2e33 0 50%,#222 0 75%,#2e2e33 0) 0 0/48px 48px" }),
  T("oliv", "Ölivet", "🏝️", ["#8fd9c8", "#fff9e8", "#4a3b28", "#8a765a", "#2f9d7e", "#f2a541", "#ffffff", "#dcc99a"],
    { font: "Nunito", headingFont: "Fredoka", radius: 26, borderWidth: 3, effect: "leaves",
      background: "linear-gradient(180deg,#8fd9c8,#d8f0b8)" }),
  T("angpunk", "Ångverket", "⚙️", ["#1f150d", "#33241a", "#f3ddc0", "#b3987a", "#c9822f", "#6fae9f", "#1f1000", "#8a5a2b"],
    { font: "Alegreya", headingFont: "Rye", radius: 8, borderWidth: 3 }),
  T("morkt", "Rent mörkt", "🌙", ["#0f1115", "#1a1d24", "#eceef2", "#8b93a3", "#4c8dff", "#34c88a", "#ffffff", "#2a2f3a"]),
  T("ljust", "Rent ljust", "☀️", ["#f2f4f7", "#ffffff", "#1c2330", "#667085", "#2563eb", "#0f9f6e", "#ffffff", "#e3e7ee"],
    { shadow: "0 2px 10px rgba(16,24,40,.08)" }),
];

for (const theme of THEMES) Object.assign(theme, STYLE_DEFAULTS, LOOKS[theme.id]);
// Årstider och högtider har egna stilval, så standardvärdena läggs under dem.
THEMES.push(...SEASONS.map((s) => ({ ...STYLE_DEFAULTS, ...s })));

export const EFFECT_NAMES = { none: "Ingen", stars: "Stjärnor", snow: "Snö", rain: "Regn", embers: "Glöd", bubbles: "Bubblor", fireflies: "Eldflugor", confetti: "Konfetti", leaves: "Löv", matrix: "Matrisregn",
  aurora: "Norrsken", meteors: "Stjärnfall", hearts: "Hjärtan", petals: "Blomblad", fireworks: "Fyrverkeri", lightning: "Blixtar", grid: "Neonrutnät", scanlines: "Skanningslinjer", waves: "Vågor", fog: "Dimslöjor" };
export const EFFECTS = ["none", "stars", "snow", "rain", "embers", "bubbles", "fireflies", "confetti", "leaves", "matrix",
  "aurora", "meteors", "hearts", "petals", "fireworks", "lightning", "grid", "scanlines", "waves", "fog"];

// Citerade data:image-adresser tillåts, allt annat url() stoppas.
const DATA_URL = /url\(\s*(?:"data:image\/[^"\\]*"|'data:image\/[^'\\]*')\s*\)/gi;
const safeValue = (v) => typeof v === "string" && v.length < 20000 && !/[;{}<>\\]|@import|expression|javascript:|url\s*\(|image-set/i.test(v.replace(DATA_URL, "none"));
const safeCss = (v) => typeof v === "string" && v.length < 8000 && !/[<\\]|@import|url\s*\(|image-set|expression|javascript:/i.test(v) ? v : "";
const safeFont = (v) => (typeof v === "string" && /^[A-Za-z0-9 ]{0,40}$/.test(v) ? v : "");

// Vad Gemini skickade men som inte gick att använda.
export function themeIssues(raw, clean) {
  const names = { backgroundSvg: "Tecknad bakgrund", background: "Sidbakgrund (CSS)", cardBackground: "Kortbakgrund", shadow: "Skugga", css: "Egen CSS" };
  const lost = Object.keys(names).filter((k) => raw?.[k] && !clean[k]).map((k) => names[k]);
  if ((Array.isArray(raw?.objects) ? raw.objects.length : 0) > clean.objects.length) lost.push("Rörliga objekt");
  return lost;
}

// Egna bildfiler skickas aldrig till Gemini.
export function withoutImages(theme) {
  const { id, image, objects, cardLook, typeLooks, ...rest } = theme;
  const { image: i, object: o, ...look } = cardLook || {};
  return { ...rest, cardLook: look, typeLooks: typeLooks || {}, objects: (objects || []).filter((o) => !o.image) };
}

export function keepImages(theme, base) {
  if (!base) return theme;
  const { image, object } = base.cardLook || {};
  return { ...theme, cardLook: { ...theme.cardLook, ...(image && { image }), ...(object && { object }) }, image: base.image || "", objects: [...theme.objects, ...(base.objects || []).filter((o) => o.image)].slice(0, 12) };
}

// Städar ett tema som kommer från Gemini eller import.
export function sanitizeTheme(raw, base = THEMES.find((t) => t.id === "morkt")) {
  const t = structuredClone(base);
  if (!raw || typeof raw !== "object") return t;
  t.name = String(raw.name || t.name).slice(0, 40);
  t.emoji = String(raw.emoji || "✨").slice(0, 4);
  for (const k of Object.keys(t.colors)) {
    const v = raw.colors?.[k];
    if (typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v)) t.colors[k] = v;
  }
  t.font = safeFont(raw.font);
  t.headingFont = safeFont(raw.headingFont);
  t.radius = Math.min(40, Math.max(0, Number(raw.radius) || 0));
  t.borderWidth = Math.min(8, Math.max(0, Number(raw.borderWidth) || 0));
  for (const k of ["shadow", "background", "cardBackground"]) t[k] = safeValue(raw[k]) ? raw[k] : "";
  t.effect = EFFECTS.includes(raw.effect) ? raw.effect : "none";
  t.css = safeCss(raw.css);
  t.backgroundSvg = safeSvg(raw.backgroundSvg, true);
  t.image = safeImage(raw.image);
  t.objects = safeObjects(raw.objects);
  t.cardLook = safeLook(raw.cardLook);
  t.typeLooks = {};
  for (const [type, look] of Object.entries(raw.typeLooks && typeof raw.typeLooks === "object" ? raw.typeLooks : {}).slice(0, 40)) {
    if (/^[a-z]{2,20}$/.test(type)) t.typeLooks[type] = safeLook(look);
  }
  for (const [k, list] of Object.entries(CHOICES)) t[k] = list.includes(raw[k]) ? raw[k] : list[0];
  for (const [k, [min, max, std]] of Object.entries(RANGES)) {
    const v = raw[k] === undefined || raw[k] === "" ? std : Number(raw[k]);
    t[k] = Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : std;
  }
  return t;
}

const loadedFonts = new Set();
function loadFont(name) {
  if (!name || loadedFonts.has(name)) return;
  loadedFonts.add(name);
  document.head.append(Object.assign(document.createElement("link"), {
    rel: "stylesheet",
    href: `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, "+")}&display=swap`,
  }));
}

// Sätter temat på panelen, inklusive HA:s egna variabler så inbäddade kort följer med.
export function applyTheme(host, styleEl, theme, useWebFonts, animate = true) {
  const t = { ...STYLE_DEFAULTS, ...theme };
  if (useWebFonts) { loadFont(t.font); loadFont(t.headingFont); }
  const c = t.colors;
  const font = t.font ? `"${t.font}", ${SYSTEM}` : SYSTEM;
  const card = t.cardBackground || c.surface;
  const vars = {
    "--nd-bg": c.bg, "--nd-surface": c.surface, "--nd-text": c.text, "--nd-muted": c.muted,
    "--nd-accent": c.accent, "--nd-accent2": c.accent2, "--nd-on-accent": c.onAccent, "--nd-border": c.border,
    "--nd-radius": `${t.radius}px`, "--nd-bw": `${t.borderWidth}px`, "--nd-shadow": t.shadow || "none",
    "--nd-page": t.background || c.bg, "--nd-card": card, "--nd-font": font,
    "--nd-heading": t.headingFont ? `"${t.headingFont}", ${font}` : font,
    "--primary-color": c.accent, "--accent-color": c.accent2, "--primary-text-color": c.text,
    "--secondary-text-color": c.muted, "--text-primary-color": c.onAccent, "--primary-background-color": c.bg,
    "--secondary-background-color": c.bg, "--card-background-color": c.surface, "--ha-card-background": card,
    "--ha-card-border-radius": `${t.radius}px`, "--ha-card-border-width": `${t.borderWidth}px`,
    "--ha-card-border-color": c.border, "--ha-card-box-shadow": t.shadow || "none", "--divider-color": c.border,
    "--state-icon-color": c.muted, "--paper-item-icon-color": c.muted, "--ha-font-family-body": font,
  };
  const EASING = { smooth: "cubic-bezier(.4,0,.2,1)", linear: "linear", spring: "cubic-bezier(.34,1.56,.64,1)", snappy: "cubic-bezier(.2,.9,.1,1)" };
  Object.assign(vars, {
    "--nd-fs": t.fontScale, "--nd-cs": t.controlScale, "--nd-is": t.iconScale, "--nd-gap": `${t.gap}px`, "--nd-pad": `${t.padding}px`,
    "--nd-dur": `${t.duration}ms`, "--nd-ease": EASING[t.easing] || EASING.smooth, "--nd-blur": `${t.blur}px`,
  });
  for (const [k, v] of Object.entries(vars)) host.style.setProperty(k, v);
  for (const k of Object.keys(CHOICES)) host.setAttribute(`data-${k.toLowerCase()}`, t[k]);
  styleEl.textContent = t.css || "";
  renderArt(host.shadowRoot, t, animate);
}

export const GEMINI_SYSTEM = `Du designar teman för en Home Assistant-dashboard. Svara ENDAST med ett JSON-objekt:
{"name":str,"emoji":str,"colors":{"bg":hex,"surface":hex,"text":hex,"muted":hex,"accent":hex,"accent2":hex,"onAccent":hex,"border":hex},
"font":"Google Fonts-namn eller tom","headingFont":"Google Fonts-namn eller tom","radius":0-40,"borderWidth":0-8,
"shadow":"CSS box-shadow","background":"CSS background med enbart gradienter eller färg, aldrig url()",
"backgroundSvg":"komplett <svg>-scen som täcker hela bakgrunden, eller tom",
"objects":[{"svg":"<svg>","motion":"${MOTIONS.join("|")}","count":1-12,"size":16-400,"speed":0.2-3,"opacity":0.1-1,"x":0-100,"y":0-100,"front":bool}],
"cardBackground":"CSS background för kort, eller tom",
"cardLook":{"anim":"${ANIMS.join("|")}","animAmount":0.2-2,"animSpeed":0.3-3,"when":"always|on","opacity":0-1,"color":hex,"color2":hex,"text":hex,"accent":hex,"borderColor":hex,"radius":0-60,"borderWidth":0-8},
"typeLooks":{"tile|button|toggle|light|cover|climate|fan|media|lock|vacuum|alarm|clock|weather|summary|active|batteries|person":{samma fält som cardLook}},"effect":"${EFFECTS.join("|")}",
${Object.entries(CHOICES).map(([k, v]) => `"${k}":"${v.join("|")}"`).join(",")},
${Object.entries(RANGES).map(([k, [min, max]]) => `"${k}":${min}-${max}`).join(",")},
"css":"extra CSS"}
BAKGRUND OCH BILDER: När önskemålet nämner en miljö, scen, bild, motiv eller bakgrund ska du rita HELA bakgrunden i backgroundSvg: viewBox='0 0 1600 900', heltäckande yta från kant till kant, flera lager med djup (himmel, bakgrund, mellanplan, förgrund) och många detaljer. Viktiga motiv nära mitten, eftersom kanterna beskärs på mobil.
RÖRLIGA OBJEKT: Varje figur, föremål eller djur som önskemålet nämner, eller som ska röra sig, läggs i objects (högst 8 sorter) med egen fristående <svg> med viewBox. motion: float=sväver, fall=faller, rise=stiger, drift=glider i sidled, walk=går i sidled, bounce=studsar, spin=snurrar, twinkle=blinkar. size är bredd i pixlar. x och y är startläge i procent (utelämna för slumpvis). front=true ritar objektet framför korten.
SVG-REGLER: attribut med enkla citattecken, xmlns='http://www.w3.org/2000/svg', inga script, <image>, foreignObject eller externa länkar. Under 20000 tecken för bakgrunden och 3000 per objekt. Du kan bara leverera ritade SVG-bilder, inte foton.
effect är en separat partikeleffekt och ersätter inte objects.
typeLooks ger enskilda korttyper eget utseende ovanpå cardLook. Utelämna den om användaren inte ber om olika utseenden per korttyp.
cardLook.anim är en animation INUTI varje kort. Använd none om användaren inte ber om rörelse i korten. when=on visar den bara på påslagna enheter.
duration är övergångstid i ms. Välj former, kontroller och animationer som förstärker temats känsla.
Extra CSS får innehålla @keyframes och använda: .app, header, .tabs button, .section h2, .card, .card.active, .card .title, .card .state, .card ha-icon, .badge, .btn, .switch, input[type=range], .dialog.
Använd inte url() eller @import i css. Håll hög kontrast mellan text och surface, och mellan onAccent och accent.
Gör originella mönster och former; använd inga varumärken, logotyper eller upphovsrättsskyddade figurer.`;

// Exakt det som skickas till Gemini (inget om ditt hem ingår).
export function geminiRequest(wish, base, language) {
  const system = `${GEMINI_SYSTEM}\nSkriv temats "name" på språket ${language}.`;
  if (!base) return { system, prompt: `Önskemål: ${wish}` };
  return { system, prompt: `Ändra detta tema:\n${JSON.stringify({ ...STYLE_DEFAULTS, ...withoutImages(base) })}\n\nÖnskemål: ${wish}` };
}

function haBackground(theme) {
  const base = theme.background || theme.colors.bg, art = artLayers(theme);
  if (!art.length) return base;
  return [...art.map((u) => `${u} center / cover no-repeat fixed`), base].join(", ");
}

// Översätter temat till Home Assistants egna temavariabler.
export function haThemeVariables(theme) {
  const c = theme.colors, card = theme.cardBackground || c.surface;
  const vars = {
    "primary-color": c.accent, "accent-color": c.accent2, "primary-text-color": c.text, "secondary-text-color": c.muted,
    "text-primary-color": c.onAccent, "primary-background-color": c.bg, "secondary-background-color": c.bg,
    "card-background-color": c.surface, "ha-card-background": card, "ha-card-border-radius": `${theme.radius}px`,
    "ha-card-border-width": `${theme.borderWidth}px`, "ha-card-border-color": c.border, "ha-card-box-shadow": theme.shadow || "none",
    "divider-color": c.border, "lovelace-background": haBackground(theme), "state-icon-color": c.muted,
    "state-active-color": c.accent, "app-header-background-color": c.surface, "app-header-text-color": c.text,
    "sidebar-background-color": c.surface, "sidebar-text-color": c.text, "sidebar-icon-color": c.muted,
    "sidebar-selected-text-color": c.accent, "sidebar-selected-icon-color": c.accent,
  };
  // Paneler, tabeller och tillståndsfärger (enligt Home Assistants temadokumentation).
  Object.assign(vars, {
    "ha-panel-background": c.bg, "ha-panel-toolbar-background": c.surface, "ha-data-table-background": c.surface,
    "state-light-on-color": c.accent2, "state-switch-on-color": c.accent, "state-climate-heat-color": c.accent2,
    "state-cover-open-color": c.accent, "state-media_player-playing-color": c.accent,
  });
  if (theme.blur) vars["ha-card-backdrop-filter"] = `blur(${theme.blur}px)`;
  if (theme.font) vars["ha-font-family-body"] = `"${theme.font}", system-ui, sans-serif`;
  return vars;
}

// Mörkt eller ljust tema, bedömt på bakgrundens ljusstyrka. Används för modes: i HA-temat.
export function haThemeMode(theme) {
  const hex = String(theme.colors.bg || "").replace("#", "");
  const full = hex.length === 3 ? [...hex].map((x) => x + x).join("") : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 128 ? "dark" : "light";
}

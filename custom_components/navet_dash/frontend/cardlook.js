// Utseende för kort i tre nivåer: temat, korttypen och det enskilda kortet.
// Senare nivå vinner, fält för fält.
import { safeImage } from "./art.js";

export const ANIMS = ["none", "snow", "rain", "bubbles", "glitter", "hearts", "leaves", "flames", "glow", "pulse", "wave", "shine"];
export const CARD_MOTIONS = ["float", "bounce", "drift", "fall", "rise", "spin", "twinkle", "none"];
export const COLOR_KEYS = ["color", "color2", "text", "accent", "borderColor"];
export const NUMBERS = { opacity: [0, 1], dim: [0, 0.9], radius: [0, 60], borderWidth: [0, 8], animAmount: [0.2, 2], animSpeed: [0.3, 3], objectSize: [16, 200] };
const HEX = /^#[0-9a-f]{6}$/i;

export function safeLook(raw) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  for (const k of COLOR_KEYS) if (typeof raw[k] === "string" && HEX.test(raw[k])) out[k] = raw[k];
  for (const [k, [min, max]] of Object.entries(NUMBERS)) {
    if (raw[k] !== undefined && raw[k] !== "" && raw[k] !== null && Number.isFinite(Number(raw[k]))) out[k] = Math.min(max, Math.max(min, Number(raw[k])));
  }
  for (const k of ["image", "object"]) if (safeImage(raw[k], 1400000)) out[k] = raw[k];
  if (ANIMS.includes(raw.anim)) out.anim = raw.anim;
  if (CARD_MOTIONS.includes(raw.objectMotion)) out.objectMotion = raw.objectMotion;
  if (["always", "on"].includes(raw.when)) out.when = raw.when;
  return out;
}

export const mergeLooks = (...looks) => Object.assign({}, ...looks.map(safeLook));

const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, "0");
const rand = (min, max) => min + Math.random() * (max - min);
const el = (parent, style) => {
  const node = document.createElement("div");
  Object.assign(node.style, { position: "absolute", ...style });
  parent.append(node);
  return node;
};

export function applyLook(node, look, active, animate = true) {
  const set = (prop, value) => (value === undefined ? node.style.removeProperty(prop) : node.style.setProperty(prop, value));
  const o = look.opacity ?? 1;
  let background;
  if (look.color) background = look.color2 ? `linear-gradient(135deg,${alpha(look.color, o)},${alpha(look.color2, o)})` : alpha(look.color, o);
  else if (look.opacity !== undefined) background = `color-mix(in srgb,var(--nd-surface) ${Math.round(o * 100)}%,transparent)`;
  set("background", background);
  set("--nd-text", look.text);
  set("--nd-muted", look.text && `color-mix(in srgb,${look.text} 72%,transparent)`);
  set("color", look.text);
  if (node.dataset.ownAccent !== "1") set("--nd-accent", look.accent);
  set("border-radius", look.radius === undefined ? undefined : `${look.radius}px`);
  set("border-width", look.borderWidth === undefined ? undefined : `${look.borderWidth}px`);
  set("border-style", look.borderWidth ? "solid" : undefined);
  set("border-color", look.borderColor);

  // Bild, animation och objekt kan visas bara när enheten är på.
  const show = look.when !== "on" || active;
  const kind = show ? look.anim || "none" : "none";
  const image = show ? look.image : undefined, object = show ? look.object : undefined;
  const moving = animate && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  set("--ha-card-background", image || kind !== "none" ? "transparent" : undefined);
  const key = JSON.stringify([image?.length, image?.slice(-40), object?.length, object?.slice(-40), kind, look.dim, look.animAmount, look.animSpeed, look.objectMotion, look.objectSize, look.accent, moving]);
  let layer = node.querySelector(":scope > .look");
  if (!image && !object && kind === "none") { layer?.remove(); return; }
  if (!layer) { layer = document.createElement("div"); layer.className = "look"; node.prepend(layer); }
  if (layer.dataset.key === key) return;
  layer.dataset.key = key;
  layer.replaceChildren();
  if (image) {
    el(layer, { inset: 0, backgroundImage: `url("${image}")`, backgroundSize: "cover", backgroundPosition: "center" });
    el(layer, { inset: 0, background: `color-mix(in srgb,var(--nd-bg) ${Math.round((look.dim ?? 0.35) * 100)}%,transparent)` });
  }
  particles(layer, kind, look.animAmount ?? 1, look.animSpeed ?? 1, moving);
  if (object) sprite(layer, object, look.objectMotion || "float", look.objectSize || 56, look.animSpeed ?? 1, moving);
}

function particles(layer, kind, amount, speed, moving) {
  const run = (node, frames, ms, extra) => {
    if (!moving) return;
    const duration = (ms / speed) * rand(0.8, 1.2);
    node.animate(frames, { duration, delay: -Math.random() * duration, iterations: Infinity, easing: "linear", ...extra });
  };
  const swing = { direction: "alternate", easing: "ease-in-out" };
  if (kind === "glow") run(el(layer, { inset: 0, borderRadius: "inherit", boxShadow: "inset 0 0 26px 6px var(--nd-accent)" }), [{ opacity: 0.2 }, { opacity: 1 }], 1800, swing);
  if (kind === "pulse") run(el(layer, { inset: 0, background: "var(--nd-accent)", opacity: 0.12 }), [{ opacity: 0.02 }, { opacity: 0.3 }], 1400, swing);
  if (kind === "wave") {
    for (const [bottom, ms] of [["-130%", 7000], ["-142%", 11000]]) {
      run(el(layer, { width: "220%", height: "180%", left: "-60%", bottom, borderRadius: "43%", background: "var(--nd-accent)", opacity: 0.22 }), [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], ms);
    }
  }
  if (kind === "shine") run(el(layer, { top: 0, bottom: 0, width: "100%", left: 0, background: "linear-gradient(105deg,transparent 35%,#fff6 50%,transparent 65%)" }), [{ transform: "translateX(-100%)" }, { transform: "translateX(100%)" }], 3200);
  const kinds = {
    snow: { n: 14, ms: 6000, dir: "down", style: () => { const s = rand(3, 7); return { width: `${s}px`, height: `${s}px`, borderRadius: "50%", background: "#fff", boxShadow: "0 0 3px #8ab4" }; } },
    rain: { n: 18, ms: 900, dir: "down", style: () => ({ width: "2px", height: "14px", background: "linear-gradient(transparent,#7cc4ff)" }) },
    bubbles: { n: 10, ms: 5000, dir: "up", style: () => { const s = rand(6, 16); return { width: `${s}px`, height: `${s}px`, borderRadius: "50%", border: "1.5px solid #bfe9ffcc", background: "#bfe9ff22" }; } },
    hearts: { n: 8, ms: 5500, dir: "up", text: "♥", style: () => ({ color: "#ff5c8a", fontSize: `${rand(10, 20)}px` }) },
    leaves: { n: 8, ms: 7000, dir: "down", text: "🍂", style: () => ({ fontSize: `${rand(11, 18)}px` }) },
    flames: { n: 14, ms: 1500, dir: "flame", style: () => { const s = rand(14, 30); return { width: `${s}px`, height: `${s * 1.5}px`, borderRadius: "50% 50% 45% 45%", background: "radial-gradient(closest-side,#ffe27a,#ff7a18aa 55%,transparent)" }; } },
    glitter: { n: 16, ms: 1600, still: true, text: "✦", style: () => ({ color: "#ffe9a8", textShadow: "0 0 6px #fff", fontSize: `${rand(7, 15)}px` }) },
  };
  const k = kinds[kind];
  if (!k) return;
  for (let i = 0; i < Math.min(30, Math.round(k.n * amount)); i++) {
    // Varje partikel ligger i en yta i kortets storlek, så rörelsen kan anges i procent.
    const track = el(layer, { inset: 0 });
    const dot = el(track, { left: `${rand(0, 95)}%`, lineHeight: "1", ...(k.still ? { top: `${rand(0, 88)}%` } : { bottom: "0" }), ...k.style() });
    if (k.text) dot.textContent = k.text;
    if (k.still) { run(dot, [{ opacity: 0.1, transform: "scale(.5)" }, { opacity: 1, transform: "scale(1.1)" }], k.ms, swing); continue; }
    if (!moving) track.style.transform = `translateY(-${rand(0, 80)}%)`;
    // Partikeln börjar vid underkanten: -100 % är överst, 8 % strax under kortet.
    const [begin, end] = k.dir === "down" ? [-100, 8] : [8, k.dir === "flame" ? -55 : -100];
    run(track, [{ transform: `translateY(${begin}%)`, opacity: 1 }, { transform: `translateY(${end}%)`, opacity: k.dir === "flame" ? 0 : 1 }], k.ms);
  }
}

function sprite(layer, src, motion, size, speed, moving) {
  const track = el(layer, { inset: 0 });
  const img = document.createElement("img");
  img.src = src; img.alt = "";
  Object.assign(img.style, { position: "absolute", width: `${size}px`, right: "8px", bottom: "8px" });
  if (motion === "drift") Object.assign(img.style, { right: "0", left: "0" });
  track.append(img);
  if (!moving || motion === "none") return;
  const run = (node, frames, ms, extra = {}) => node.animate(frames, { duration: ms / speed, iterations: Infinity, easing: "linear", ...extra });
  const swing = { direction: "alternate", easing: "ease-in-out" };
  if (motion === "float") run(img, [{ transform: "translateY(0) rotate(-4deg)" }, { transform: "translateY(-14px) rotate(4deg)" }], 2600, swing);
  if (motion === "bounce") run(img, [{ transform: "translateY(0)" }, { transform: "translateY(-26px)" }], 600, { direction: "alternate", easing: "ease-out" });
  if (motion === "spin") run(img, [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], 7000);
  if (motion === "twinkle") run(img, [{ opacity: 0.25, transform: "scale(.8)" }, { opacity: 1, transform: "scale(1.05)" }], 1400, swing);
  if (motion === "drift") run(track, [{ transform: "translateX(-40%)" }, { transform: "translateX(100%)" }], 9000);
  if (motion === "fall") run(track, [{ transform: "translateY(-100%)" }, { transform: "translateY(100%)" }], 5000);
  if (motion === "rise") run(track, [{ transform: "translateY(100%)" }, { transform: "translateY(-100%)" }], 5000);
}

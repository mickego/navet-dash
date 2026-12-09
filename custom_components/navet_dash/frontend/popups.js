// Popups: figurer som går över skärmen, popup-rutor som tittar in från en kant och dekorer i hörn.
// Motorn körs på alla Home Assistants sidor (se popups-global.js) och styrs av datum och regler, av tjänsterna navet_dash.show_popup m.fl. och av Navet Dash.
import { matches, RULE_TYPES } from "./autotheme.js";
import { safeImage, safeSvg, svgUrl } from "./art.js";
import { FIGURES, figureUrl } from "./figures.js";

export const KINDS = { character: "Figur", popup: "Popup", decor: "Dekor" };
export const MOVES = { "walk-bottom": "Går längs botten", "walk-top": "Går längs toppen", drift: "Svävar förbi", zigzag: "Sicksack", circle: "Cirklar", bob: "Guppar", sway: "Gungar" };
export const EDGES = { any: "Valfri kant", left: "Vänster", right: "Höger", top: "Topp", bottom: "Botten" };
export const TEXT_STYLES = { bubble: "Pratbubbla", line: "Textrad", marquee: "Rullande text", typewriter: "Skrivmaskin", wave: "Vågande bokstäver", pulse: "Pulserande text" };
export const TEXT_POS = { auto: "Automatiskt", top: "Ovanför", bottom: "Under", left: "Till vänster", right: "Till höger" };
export const ZOOMS = { none: "Ingen animering", in: "Zooma in", out: "Zooma ut", pulse: "Zooma in och ut" };
export const ENTERS = { none: "Ingen", pop: "Poppar upp", fade: "Tonas in", spin: "Snurrar in", drop: "Faller in" };
export const SHAPES = { none: "Ingen", circle: "Cirkel", rounded: "Rundade hörn" };
export const POSITIONS = { tl: "Övre vänster hörn", tr: "Övre höger hörn", bl: "Nedre vänster hörn", br: "Nedre höger hörn", top: "Längs toppen", bottom: "Längs botten", left: "Längs vänster kant", right: "Längs höger kant" };

const num = (v, min, max, std) => (v === undefined || v === null || v === "" || !Number.isFinite(Number(v)) ? std : Math.min(max, Math.max(min, Number(v))));
const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const pick = (v, obj, std) => (Object.prototype.hasOwnProperty.call(obj, v) ? v : std);

export function cleanItem(o) {
  if (!o || typeof o !== "object") return null;
  const bgImg = safeImage(o.bg, 900000);
  const image = safeImage(o.image, 1400000), svg = image ? "" : safeSvg(o.svg);
  const rules = (Array.isArray(o.rules) ? o.rules : []).slice(0, 12).filter((r) => r && RULE_TYPES[r.type]).map((r) => {
    const x = { type: r.type };
    for (const k of ["from", "to", "sun", "conditions", "season", "holiday", "date", "entity", "state", "user"]) if (r[k] !== undefined) x[k] = str(String(r[k]), 120);
    return x;
  });
  return {
    id: str(o.id, 40) || Math.random().toString(36).slice(2, 10),
    name: str(o.name, 60) || "Objekt",
    on: o.on !== false,
    kind: pick(o.kind, KINDS, "character"),
    emoji: image || svg ? "" : str(o.emoji, 8) || "🎉",
    ...(image && { image }), ...(svg && { svg }),
    ...(!image && !svg && FIGURES[o.figure] && { figure: o.figure }),
    entity: /^[a-z0-9_]+\.[a-z0-9_]+$/.test(o.entity || "") ? o.entity : "", format: str(o.format, 200),
    ts: pick(o.ts, TEXT_STYLES, "bubble"), tpos: pick(o.tpos, TEXT_POS, "auto"), tcolor: /^#[0-9a-f]{3,8}$/i.test(o.tcolor || "") ? o.tcolor : "", tbg: /^#[0-9a-f]{3,8}$/i.test(o.tbg || "") ? o.tbg : "", tsize: Math.round(num(o.tsize, 10, 48, 14)),
    zoom: num(o.zoom, 1, 5, 1), zx: num(o.zx, 0, 100, 50), zy: num(o.zy, 0, 100, 50), zanim: pick(o.zanim, ZOOMS, "none"), zsecs: num(o.zsecs, 1, 300, 10),
    bg: bgImg, bgOnly: !!bgImg && o.bgOnly === true, bgOpacity: num(o.bgOpacity, 0.05, 1, 0.8), bgIn: num(o.bgIn, 0, 30, 1.5), bgOut: num(o.bgOut, 0, 30, 1.5), bgFit: pick(o.bgFit, ["cover", "contain"], "cover"),
    speak: o.speak === true, showText: o.showText !== false, speakChange: o.speakChange === true,
    voice: str(o.voice, 120), vlang: str(o.vlang, 20), rate: num(o.rate, 0.5, 2, 1), pitch: num(o.pitch, 0, 2, 1), volume: num(o.volume, 0, 1, 1),
    enter: pick(o.enter, ENTERS, "none"), shape: pick(o.shape, SHAPES, "none"),
    message: str(o.message, 300),
    motion: pick(o.motion, MOVES, "walk-bottom"),
    edge: pick(o.edge, EDGES, "any"),
    pos: pick(o.pos, POSITIONS, "br"),
    size: num(o.size, 24, 400, 96), speed: num(o.speed, 0.3, 3, 1), opacity: num(o.opacity, 0.2, 1, 1),
    duration: Math.round(num(o.duration, 0, 3600, 20)), every: Math.round(num(o.every, 0, 1440, 0)),
    x: num(o.x, 0, 100, 85), y: num(o.y, 0, 100, 20),
    dashboards: (Array.isArray(o.dashboards) ? o.dashboards : []).slice(0, 20).map((d) => str(d, 60)).filter(Boolean),
    match: o.match === "all" ? "all" : "any",
    rules,
  };
}

export function cleanConfig(raw) {
  const c = raw && typeof raw === "object" ? raw : {};
  return {
    on: c.on !== false, scale: num(c.scale, 25, 300, 100), maxChar: Math.round(num(c.maxChar, 0, 10, 3)), maxPop: Math.round(num(c.maxPop, 0, 10, 3)), reduce: c.reduce !== false,
    items: (Array.isArray(c.items) ? c.items : []).slice(0, 60).map(cleanItem).filter(Boolean),
  };
}

const isOn = (item, hass, now) => {
  if (!item.rules.length) return false;
  const test = (r) => { try { return matches(r, hass, now); } catch (e) { return false; } };
  return item.match === "all" ? item.rules.every(test) : item.rules.some(test);
};
// Texten kan innehålla {state}, {name}, {unit} och {attr:namn} från vald entitet.
export function resolveText(item, message, hass) {
  const st = item.entity ? hass?.states?.[item.entity] : null;
  let text = message ?? item.message ?? "";
  if (!st) return text;
  if (!text) text = item.format || "{name}: {state} {unit}";
  return text.replace(/\{(state|name|unit|attr:[a-z0-9_]+)\}/gi, (m, k) => {
    k = k.toLowerCase();
    if (k === "state") return st.state;
    if (k === "name") return st.attributes?.friendly_name || item.entity;
    if (k === "unit") return st.attributes?.unit_of_measurement || "";
    const v = st.attributes?.[k.slice(5)]; return v === undefined || v === null ? "" : String(v);
  }).replace(/\s+/g, " ").trim();
}
const here = () => (location.pathname.split("/")[1] || "");

export class PopupEngine {
  constructor(getHass) {
    this.getHass = getHass; this.cfg = cleanConfig(null); this.shown = new Map(); this.state = new Map(); this.timer = null; this.subs = []; this.n = 0;
    this.host = null;
  }
  mount() {
    if (this.host) return;
    this.host = Object.assign(document.createElement("div"), { id: "navet-popups" });
    this.host.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:100;overflow:hidden;contain:layout style";
    this.host.setAttribute("aria-hidden", "true");
    document.body.append(this.host);
  }
  setConfig(raw) {
    const next = cleanConfig(raw), old = this.cfg.items;
    // Objekt som ändrats eller tagits bort visas om från början med de nya inställningarna.
    for (const [id, s] of [...this.shown]) {
      const now = next.items.find((i) => i.id === id);
      if (s.adhoc) continue;
      if (!now || JSON.stringify(now) !== JSON.stringify(old.find((i) => i.id === id))) { this.hide(id, true); if (now && s.manual) this.show(now, { manual: true, message: s.message }); }
    }
    this.cfg = next; this.tick();
  }
  start() {
    this.mount(); clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 3000);
    const wait = setInterval(() => {
      const hass = this.getHass();
      if (!hass?.connection) return;
      clearInterval(wait);
      const handle = (ev) => this.onEvent(ev.data);
      for (const [name, fn] of [["navet_dash_popup", handle], ["navet_dash_popups_updated", () => this.load()]]) hass.connection.subscribeEvents(fn, name).then((u) => this.subs.push(u)).catch(() => {});
      this.load();
    }, 500);
  }
  stop() { clearInterval(this.timer); this.subs.forEach((u) => u()); this.subs = []; this.hideAll(); this.host?.remove(); this.host = null; }
  async load() {
    const hass = this.getHass();
    if (!hass) return;
    try { this.setConfig(await hass.callWS({ type: "navet_dash/popups_get" })); } catch (e) { /* inte inloggad än */ }
  }
  onEvent(d) {
    if (!d) return;
    if (d.action === "hide") { this.hideAll(); return; }
    if (d.action !== "show") return;
    let item = d.adhoc ? cleanItem({ id: `adhoc-${++this.n}`, name: "Popup", kind: "popup", emoji: d.adhoc.emoji, edge: d.adhoc.edge, size: 96, duration: d.duration || 20, speak: d.speak === true }) : this.cfg.items.find((i) => i.id === d.item);
    if (item && !d.adhoc && typeof d.speak === "boolean") item = { ...item, speak: d.speak };
    if (item) this.show(item, { manual: true, message: d.message || undefined, duration: d.duration || undefined, adhoc: !!d.adhoc });
  }
  hideAll() { for (const id of [...this.shown.keys()]) this.hide(id, true); }
  hide(id, now = false) {
    const s = this.shown.get(id);
    if (!s) return;
    this.shown.delete(id); s.label?.stop();
    if (s.bgEl) { const b = s.bgEl, cur = Number(getComputedStyle(b).opacity) || 0; b.animate([{ opacity: cur }, { opacity: 0 }], { duration: now ? 1 : Math.max(1, s.item.bgOut * 1000), fill: "forwards", easing: "ease-in-out" }).onfinish = () => b.remove(); }
    s.el.animate([{ opacity: s.item.opacity }, { opacity: 0 }], { duration: now ? 1 : 450, fill: "forwards" }).onfinish = () => s.el.remove();
    const st = this.state.get(id) || {}; st.last = Date.now(); st.done = true; this.state.set(id, st);
  }
  tick() {
    const hass = this.getHass();
    if (!hass || !this.host) return;
    const now = new Date(), t = now.getTime(), cfg = this.cfg;
    if (!cfg.on) { for (const id of [...this.shown.keys()]) if (!this.shown.get(id).manual) this.hide(id); return; }
    for (const s of this.shown.values()) {
      if (!(s.label || s.item.speak) || !s.item.entity) continue;
      const next = resolveText(s.item, s.message, hass);
      if (next !== s.text) { s.text = next; s.label?.set(next); if (s.item.speakChange) this.speak(s.item, next); }
    }
    const calm = cfg.reduce && matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const item of cfg.items) {
      const st = this.state.get(item.id) || {}, cur = this.shown.get(item.id);
      const allowed = item.on && (!item.dashboards.length || item.dashboards.includes(here()));
      const active = allowed && isOn(item, hass, now);
      if (!active) { st.done = false; this.state.set(item.id, st); }
      if (cur) {
        if (cur.until && t >= cur.until) this.hide(item.id);
        else if (!cur.manual && !active) this.hide(item.id);
        else if (cur.manual && !allowed && !cur.until) this.hide(item.id);
        continue;
      }
      if (!active) continue;
      if (item.kind !== "decor") {
        if (calm) continue;
        const gap = item.every * 60000;
        if (item.duration && !gap && st.done) continue;
        if (gap && st.last && t - st.last < gap) continue;
        const cap = item.kind === "popup" ? cfg.maxPop : cfg.maxChar;
        if ([...this.shown.values()].filter((s) => s.item.kind === item.kind).length >= cap) continue;
      }
      this.show(item, { manual: false });
    }
  }
  // Uppläsning med webbläsarens röster. Många webbläsare kräver att man klickat på sidan en gång först.
  speak(item, text) {
    if (!item.speak || !text || typeof speechSynthesis === "undefined") return;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = item.rate; u.pitch = item.pitch; u.volume = item.volume;
    const voices = speechSynthesis.getVoices();
    const v = voices.find((x) => x.name === item.voice) || (item.vlang && (voices.find((x) => x.lang === item.vlang) || voices.find((x) => x.lang.slice(0, 2) === item.vlang.slice(0, 2))));
    if (v) { u.voice = v; u.lang = v.lang; } else if (item.vlang) u.lang = item.vlang;
    u.onerror = (e) => {
      if (e.error !== "not-allowed") return;
      this.pending = [item, text];
      if (this.unlock) return;
      this.unlock = () => { removeEventListener("pointerdown", this.unlock); removeEventListener("keydown", this.unlock); this.unlock = null; const [i, tx] = this.pending || []; this.pending = null; if (i) this.speak(i, tx); };
      addEventListener("pointerdown", this.unlock); addEventListener("keydown", this.unlock);
    };
    speechSynthesis.speak(u);
  }
  textNode(item, text) {
    const style = item.ts, node = document.createElement("div"), color = item.tcolor, bg = item.tbg, size = item.tsize;
    const base = `font:600 ${size}px/1.3 system-ui,sans-serif;`;
    let timer = null;
    const set = (str) => {
      clearInterval(timer); node.replaceChildren();
      if (style === "marquee") {
        const span = Object.assign(document.createElement("span"), { textContent: str });
        span.style.cssText = "display:inline-block;white-space:nowrap";
        node.append(span);
        const dur = (280 + str.length * size * 0.6) / 60;
        span.animate([{ transform: "translateX(280px)" }, { transform: "translateX(-100%)" }], { duration: dur * 1000, iterations: Infinity, easing: "linear" });
      } else if (style === "wave") {
        [...str].forEach((ch, i) => {
          const c = Object.assign(document.createElement("span"), { textContent: ch === " " ? "\u00a0" : ch });
          c.style.display = "inline-block"; node.append(c);
          c.animate([{ transform: "translateY(0)" }, { transform: "translateY(-7px)" }, { transform: "translateY(0)" }], { duration: 1100, delay: i * 70, iterations: Infinity, easing: "ease-in-out" });
        });
      } else if (style === "typewriter") {
        let n = 0; node.textContent = "";
        timer = setInterval(() => { n++; node.textContent = str.slice(0, n); if (n >= str.length) clearInterval(timer); }, 55);
      } else node.textContent = str;
    };
    const box = `padding:8px 12px;border-radius:14px;box-shadow:0 2px 10px #0004;`;
    node.style.cssText = {
      bubble: `${base}${box}background:${bg || "#fff"};color:${color || "#222"};max-width:240px;white-space:pre-wrap`,
      typewriter: `${base}${box}background:${bg || "#111"};color:${color || "#7CFC9A"};max-width:260px;font-family:ui-monospace,monospace;white-space:pre-wrap`,
      line: `${base}padding:4px 10px;border-radius:6px;background:${bg || "rgba(0,0,0,.68)"};color:${color || "#fff"};max-width:320px;white-space:pre-wrap;text-align:center`,
      marquee: `${base}padding:4px 0;border-radius:6px;background:${bg || "rgba(0,0,0,.68)"};color:${color || "#fff"};width:280px;overflow:hidden;white-space:nowrap`,
      wave: `${base}font-size:${Math.max(size, 20)}px;color:${color || "#fff"};text-shadow:0 0 4px #000,0 0 8px #000;text-align:center;max-width:320px`,
      pulse: `${base}font-size:${Math.max(size, 20)}px;color:${color || "#fff"};text-shadow:0 0 10px ${color || "#fff"},0 0 3px #000;text-align:center;max-width:320px`,
    }[style];
    if (style === "pulse") node.animate([{ transform: "scale(1)" }, { transform: "scale(1.1)" }, { transform: "scale(1)" }], { duration: 1200, iterations: Infinity, easing: "ease-in-out" });
    set(text);
    return { node, set, stop: () => clearInterval(timer) };
  }
  show(item, { manual = false, message, duration, adhoc = false } = {}) {
    if (!this.host || this.shown.has(item.id)) return;
    const hass = this.getHass();
    const scale = this.cfg.scale / 100, size = Math.round(item.size * scale), W = innerWidth, H = innerHeight;
    // Figur: ruta (går och guppar) > hållare (intoning, form) > innehåll (zoom) > bild eller emoji
    const figure = document.createElement("div");
    figure.style.cssText = `width:${size}px;height:${size}px;flex:none`;
    const holder = document.createElement("div");
    holder.style.cssText = `width:100%;height:100%;overflow:hidden;display:flex;align-items:center;justify-content:center;${{ circle: "border-radius:50%;", rounded: "border-radius:18%;" }[item.shape] || ""}`;
    const inner = document.createElement("div");
    inner.style.cssText = `width:100%;height:100%;display:flex;align-items:center;justify-content:center;line-height:1;font-size:${Math.round(size * 0.8)}px;transform-origin:${item.zx}% ${item.zy}%`;
    const src = item.image || (item.svg && svgUrl(item.svg)) || (item.figure && figureUrl(item.figure));
    if (src) {
      const img = Object.assign(document.createElement("img"), { src, draggable: false });
      img.style.cssText = "width:100%;height:100%;object-fit:contain";
      inner.append(img);
    } else inner.textContent = item.emoji;
    const zoom = item.zoom > 1 ? item.zoom : item.zanim !== "none" ? 2 : 1;
    if (item.zanim === "none") { if (zoom > 1) inner.style.transform = `scale(${zoom})`; }
    else {
      const frames = item.zanim === "out" ? [{ transform: `scale(${zoom})` }, { transform: "scale(1)" }] : [{ transform: "scale(1)" }, { transform: `scale(${zoom})` }];
      inner.animate(frames, { duration: item.zsecs * 1000, fill: "forwards", easing: "ease-in-out", ...(item.zanim === "pulse" && { iterations: Infinity, direction: "alternate" }) });
    }
    holder.append(inner); figure.append(holder);
    const enter = { pop: [{ transform: "scale(0)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], fade: [{ opacity: 0 }, { opacity: 1 }], spin: [{ transform: "rotate(-360deg) scale(0)" }, { transform: "none" }], drop: [{ transform: "translateY(-160px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }] }[item.enter];
    if (enter) holder.animate(enter, { duration: item.enter === "fade" ? 900 : 700, easing: "cubic-bezier(.3,1.4,.5,1)" });
    const el = document.createElement("div");
    el.style.cssText = `position:absolute;left:0;top:0;opacity:${item.opacity};will-change:transform;display:flex;align-items:center;gap:6px`;
    const text = resolveText(item, message, hass);
    const label = item.showText && (text || item.entity) ? this.textNode(item, text) : null;
    this.speak(item, text);
    const edge = item.kind === "popup" ? (item.edge === "any" ? ["left", "right", "top", "bottom"][Math.floor(Math.random() * 4)] : item.edge) : "";
    let tpos = item.tpos;
    if (tpos === "auto") tpos = item.kind === "popup" ? { left: "right", right: "left", top: "bottom", bottom: "top" }[edge] : item.kind === "decor" && item.pos.startsWith("t") ? "bottom" : "top";
    el.style.flexDirection = { top: "column-reverse", bottom: "column", left: "row-reverse", right: "row" }[tpos];
    el.append(figure); if (label) el.append(label.node);
    const side = label && (tpos === "left" || tpos === "right"), vert = label && (tpos === "top" || tpos === "bottom");
    const ew = size + (side ? (item.ts === "marquee" ? 286 : 256) : item.ts === "marquee" && vert ? 286 - size : 0), eh = size + (vert ? 14 + item.tsize * 2.4 : 0);
    const wait = duration ?? item.duration;
    const until = wait ? Date.now() + wait * 1000 : (manual ? Date.now() + 20000 : 0);
    const run = (frames, o) => el.animate(frames, { fill: "forwards", ...o });
    const rnd = (a, b) => a + Math.random() * (b - a);
    if (item.kind === "decor") {
      const p = item.pos, left = p.endsWith("l") || p === "left", right = p.endsWith("r") || p === "right";
      const x = p === "top" || p === "bottom" ? (W - ew) / 2 : left ? 0 : right ? W - ew : 0;
      const y = p === "top" || p === "tl" || p === "tr" ? 0 : p === "left" || p === "right" ? (H - eh) / 2 : H - eh;
      el.style.transform = `translate(${x}px,${y}px)`;
    } else if (item.kind === "popup") {
      el.style.flexDirection = { top: "column-reverse", bottom: "column", left: "row-reverse", right: "row" }[tpos];
      const px = rnd(0.15, 0.75), rest = size * 0.2;
      const at = { left: [-rest, px * (H - eh)], right: [W - ew + rest, px * (H - eh)], top: [px * (W - ew), -rest], bottom: [px * (W - ew), H - eh + rest] }[edge];
      const away = { left: [-ew - 10, at[1]], right: [W + 10, at[1]], top: [at[0], -eh - 10], bottom: [at[0], H + 10] }[edge];
      run([{ transform: `translate(${away[0]}px,${away[1]}px)` }, { transform: `translate(${at[0]}px,${at[1]}px)` }], { duration: 700, easing: "cubic-bezier(.2,1.2,.4,1)" });
    } else {
      const base = (item.x / 100) * (W - ew), baseY = (item.y / 100) * (H - eh), sp = item.speed;
      const path = (pts, dur) => run(pts.map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: dur, iterations: Infinity });
      const span = W + ew;
      switch (item.motion) {
        case "walk-top": figure.style.transform = "scaleY(-1)"; path([[-ew, 0], [W, 0]], (span / (80 * sp)) * 1000); break;
        case "drift": { const y0 = rnd(0.1, 0.7) * H; path(Array.from({ length: 7 }, (_, i) => [-ew + (i / 6) * span, y0 + Math.sin(i * 1.3) * 60]), (span / (55 * sp)) * 1000); break; }
        case "zigzag": path(Array.from({ length: 9 }, (_, i) => [-ew + (i / 8) * span, (i % 2 ? 0.7 : 0.2) * (H - eh)]), (span / (90 * sp)) * 1000); break;
        case "circle": path(Array.from({ length: 17 }, (_, i) => [base + Math.cos((i / 16) * 2 * Math.PI) * 90, baseY + Math.sin((i / 16) * 2 * Math.PI) * 90]), 6000 / sp); break;
        case "bob": run([{ transform: `translate(${base}px,${baseY}px)` }, { transform: `translate(${base}px,${baseY - 14}px)` }, { transform: `translate(${base}px,${baseY}px)` }], { duration: 2200 / sp, iterations: Infinity, easing: "ease-in-out" }); break;
        case "sway": run([{ transform: `translate(${base}px,${baseY}px) rotate(-9deg)` }, { transform: `translate(${base}px,${baseY}px) rotate(9deg)` }], { duration: 1800 / sp, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }); break;
        default: path([[-ew, H - eh], [W, H - eh]], (span / (80 * sp)) * 1000);
      }
      if (item.motion.startsWith("walk")) figure.animate([{ transform: `${figure.style.transform} translateY(0)` }, { transform: `${figure.style.transform} translateY(-5px)` }], { duration: 380 / sp, iterations: Infinity, direction: "alternate" });
    }
    let bgEl = null;
    if (item.bg) {
      bgEl = document.createElement("div");
      bgEl.style.cssText = `position:absolute;inset:0;opacity:0;background:#000 center/${item.bgFit} no-repeat url("${item.bg}")`;
      this.host.prepend(bgEl);
      bgEl.animate([{ opacity: 0 }, { opacity: item.bgOpacity }], { duration: Math.max(1, item.bgIn * 1000), fill: "forwards", easing: "ease-in-out" });
    }
    if (item.bgOnly) holder.style.visibility = "hidden";
    this.host.append(el);
    this.shown.set(item.id, { el, item, manual, until, label, message, text, adhoc, bgEl });
  }
}

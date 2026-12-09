// Tecknade bakgrunder, rörliga objekt och egna bilder.
// SVG visas bara som bild (CSS-bakgrund eller <img>), så inget i den kan köras eller hämta något.
export const MOTIONS = ["float", "fall", "rise", "drift", "walk", "bounce", "spin", "twinkle", "none"];
const IMAGE = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
export const safeImage = (v, max = 900000) => (typeof v === "string" && v.length <= max && IMAGE.test(v) ? v : "");

export function safeSvg(v, cover = false) {
  if (typeof v !== "string" || v.length > 60000) return "";
  let s = v.trim().replace(/^<\?xml[^>]*>\s*/i, "").replace(/^<!--[\s\S]*?-->\s*/, "");
  if (!/^<svg[\s>]/i.test(s)) return "";
  // Utan xmlns visas bilden inte alls.
  if (!/^<svg[^>]*\sxmlns=/i.test(s)) s = s.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  const doc = new DOMParser().parseFromString(s, "image/svg+xml");
  if (doc.querySelector("parsererror, script, foreignObject, iframe, image")) return "";
  for (const el of doc.querySelectorAll("*")) {
    for (const a of [...el.attributes]) {
      if (/^on/i.test(a.name) || (/href$/i.test(a.name) && !a.value.startsWith("#"))) return "";
    }
  }
  if (/@import|url\(\s*(?!["']?#)/i.test(s)) return "";
  const root = doc.documentElement;
  const w = parseFloat(root.getAttribute("width")), h = parseFloat(root.getAttribute("height"));
  if (!root.getAttribute("viewBox")) root.setAttribute("viewBox", `0 0 ${w || (cover ? 1600 : 100)} ${h || (cover ? 900 : 100)}`);
  if (cover) { root.removeAttribute("width"); root.removeAttribute("height"); root.setAttribute("preserveAspectRatio", "xMidYMid slice"); }
  return new XMLSerializer().serializeToString(root);
}

export const svgUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg).replace(/'/g, "%27")}`;

const num = (v, min, max, std) => (v === undefined || v === null || v === "" || !Number.isFinite(Number(v)) ? std : Math.min(max, Math.max(min, Number(v))));

export function safeObjects(list) {
  if (!Array.isArray(list)) return [];
  return list.map((o) => {
    const image = safeImage(o?.image, 1400000), svg = image ? "" : safeSvg(o?.svg);
    if (!image && !svg) return null;
    return {
      ...(image ? { image } : { svg }),
      motion: MOTIONS.includes(o.motion) ? o.motion : "float",
      count: Math.round(num(o.count, 1, 12, 1)), size: num(o.size, 16, 400, 64), speed: num(o.speed, 0.2, 3, 1),
      opacity: num(o.opacity, 0.1, 1, 1), x: num(o.x, 0, 100, null), y: num(o.y, 0, 100, null), front: o.front === true,
    };
  }).filter(Boolean).slice(0, 12);
}

// Bakgrunden som CSS-lager, överst först.
export function artLayers(theme) {
  return [theme.image, theme.backgroundSvg && svgUrl(theme.backgroundSvg)].filter(Boolean).map((u) => `url("${u}")`);
}

export function renderArt(root, theme, animate) {
  const art = root.querySelector(".scenery"), layer = root.querySelector(".sprites");
  if (!art || !layer) return;
  art.style.backgroundImage = artLayers(theme).join(",") || "none";
  const moving = animate && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const key = JSON.stringify([theme.objects || [], moving]);
  if (layer.dataset.key === key) return;
  layer.dataset.key = key;
  layer.replaceChildren();
  let total = 0;
  for (const o of theme.objects || []) {
    const src = o.image || svgUrl(o.svg);
    for (let i = 0; i < o.count && total < 48; i++, total++) {
      const el = document.createElement("img");
      el.src = src; el.alt = "";
      const spread = (v) => (v === null ? 5 + Math.random() * 85 : Math.min(95, Math.max(0, v + (i ? (Math.random() - 0.5) * 50 : 0))));
      Object.assign(el.style, { width: `${o.size}px`, left: `${spread(o.x)}%`, top: `${spread(o.y)}%`, opacity: o.opacity, zIndex: o.front ? 5 : "" });
      layer.append(el);
      if (moving) animateObject(el, o);
    }
  }
}

function animateObject(el, o) {
  const run = (frames, ms, extra = {}) => {
    const duration = (ms / o.speed) * (0.8 + Math.random() * 0.4);
    el.animate(frames, { duration, delay: -Math.random() * duration, iterations: Infinity, easing: "linear", ...extra });
  };
  const swing = { direction: "alternate", easing: "ease-in-out" };
  const down = [{ top: `-${o.size}px` }, { top: "100%" }], across = [{ left: `-${o.size}px` }, { left: "100%" }];
  if (o.motion === "float") run([{ transform: "translate(0,-14px) rotate(-3deg)" }, { transform: "translate(8px,14px) rotate(3deg)" }], 3500, swing);
  if (o.motion === "fall") run(down, 11000);
  if (o.motion === "rise") run([...down].reverse(), 11000);
  if (o.motion === "drift") run(across, 22000);
  if (o.motion === "walk") { run(across, 18000); run([{ transform: "translateY(0)" }, { transform: "translateY(-8px)" }], 350, swing); }
  if (o.motion === "bounce") run([{ transform: "translateY(0)" }, { transform: "translateY(-60px)" }], 700, { direction: "alternate", easing: "ease-out" });
  if (o.motion === "spin") run([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], 9000);
  if (o.motion === "twinkle") run([{ opacity: o.opacity * 0.2, transform: "scale(.7)" }, { opacity: o.opacity, transform: "scale(1.1)" }], 1600, swing);
}

// Förminskar en vald bildfil så att den ryms i inställningarna.
export async function readImage(file, max, type) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bitmap.width * scale)); c.height = Math.max(1, Math.round(bitmap.height * scale));
  c.getContext("2d").drawImage(bitmap, 0, 0, c.width, c.height);
  for (const quality of [0.85, 0.7, 0.5]) {
    const url = safeImage(c.toDataURL(type, quality));
    if (url) return url;
  }
  throw new Error("Bilden är för stor.");
}

export async function isAnimated(file) {
  const head = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
  const marker = { "image/webp": "ANIM", "image/png": "acTL", "image/apng": "acTL" }[file.type];
  return file.type === "image/gif" || (!!marker && new TextDecoder("latin1").decode(head).includes(marker));
}

// Läser en fil till ett rörligt objekt. Animerade filer behålls orörda så att rörelsen finns kvar.
export async function readObject(file) {
  const animated = await isAnimated(file);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!animated) return readImage(file, 384, "image/png");
  const url = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(new Blob([bytes], { type: file.type === "image/apng" ? "image/png" : file.type }));
  });
  if (!safeImage(url, 1400000)) throw new Error("Den animerade filen är för stor (högst 1 MB).");
  return url;
}

// Tar bort en enfärgad bakgrund och beskär till motivet. Sker i webbläsaren.
export async function cutout(blob) {
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(1, 768 / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale)), ht = Math.max(1, Math.round(bitmap.height * scale));
  const c = document.createElement("canvas");
  c.width = w; c.height = ht;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(bitmap, 0, 0, w, ht);
  const img = g.getImageData(0, 0, w, ht), d = img.data;
  const corners = [0, w - 1, (ht - 1) * w, ht * w - 1].map((p) => [d[p * 4], d[p * 4 + 1], d[p * 4 + 2]]);
  const key = [0, 1, 2].map((i) => corners.map((x) => x[i]).sort((a, b) => a - b)[1]);
  const dist = (p) => Math.hypot(d[p * 4] - key[0], d[p * 4 + 1] - key[1], d[p * 4 + 2] - key[2]);
  if (corners.filter((x) => Math.hypot(x[0] - key[0], x[1] - key[1], x[2] - key[2]) < 60).length < 3) {
    throw new Error("Bakgrunden i bilden var inte enfärgad. Ändra beskrivningen och försök igen.");
  }
  // Fyll inifrån kanterna så att liknande färger inuti motivet får vara kvar.
  const gone = new Uint8Array(w * ht), stack = [];
  const visit = (p) => { if (!gone[p] && dist(p) < 100) { gone[p] = 1; stack.push(p); } };
  for (let x = 0; x < w; x++) { visit(x); visit((ht - 1) * w + x); }
  for (let y = 0; y < ht; y++) { visit(y * w); visit(y * w + w - 1); }
  while (stack.length) {
    const p = stack.pop(), x = p % w;
    if (x > 0) visit(p - 1);
    if (x < w - 1) visit(p + 1);
    if (p >= w) visit(p - w);
    if (p < w * (ht - 1)) visit(p + w);
  }
  const main = key.indexOf(Math.max(...key));
  const saturated = Math.max(...key) - Math.min(...key) > 120;
  let left = w, top = ht, right = -1, bottom = -1;
  for (let p = 0; p < w * ht; p++) {
    const x = p % w, y = (p / w) | 0;
    // Instängda hål (t.ex. mellan ben) tas bort när färgen är mycket lik.
    if (gone[p] || (saturated && dist(p) < 60)) { d[p * 4 + 3] = 0; continue; }
    const edge = (x > 0 && gone[p - 1]) || (x < w - 1 && gone[p + 1]) || (y > 0 && gone[p - w]) || (y < ht - 1 && gone[p + w]);
    if (edge) {
      d[p * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0.25, (dist(p) - 80) / 100)));
      // Ta bort färgskimret från bakgrunden i kanten.
      if (saturated) d[p * 4 + main] = Math.min(d[p * 4 + main], Math.max(...[0, 1, 2].filter((i) => i !== main).map((i) => d[p * 4 + i])));
    }
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (right < 0) throw new Error("Inget motiv hittades i bilden.");
  g.putImageData(img, 0, 0);
  const cw = right - left + 1, ch = bottom - top + 1;
  for (const max of [384, 288, 192]) {
    const k = Math.min(1, max / Math.max(cw, ch)), out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(cw * k)); out.height = Math.max(1, Math.round(ch * k));
    out.getContext("2d").drawImage(c, left, top, cw, ch, 0, 0, out.width, out.height);
    const url = safeImage(out.toDataURL("image/png"));
    if (url) return url;
  }
  throw new Error("Bilden är för stor.");
}

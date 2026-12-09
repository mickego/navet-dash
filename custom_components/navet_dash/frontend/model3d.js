// 3D-modell byggd av enkla delar (kuber, cylindrar, klot, koner, kilar). Gemini kan skriva modellen som JSON.
// Ritas med canvas (flata ytor sorterade bakifrån och fram) och kan vridas åt alla håll. Entiteter sitter fast på punkter i modellen.
const TAU = Math.PI * 2;
const HEX = /^#[0-9a-fA-F]{6}$/;
const clamp = (v, a, b, d = 0) => (Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d);
const vec = (v, lo, hi, d) => [0, 1, 2].map((i) => clamp(Array.isArray(v) ? v[i] : undefined, lo, hi, d[i]));
const SHAPES = ["box", "cyl", "sph", "cone", "wedge"];

// Rensar en modell från Gemini eller från användaren. Bara kända former, siffror och färger släpps igenom.
export function sanitizeModel(raw) {
  const parts = (Array.isArray(raw?.parts) ? raw.parts : []).slice(0, 220).map((p) => ({
    s: SHAPES.includes(p?.s) ? p.s : "box", p: vec(p?.p, -1.6, 1.6, [0, 0, 0]), z: vec(p?.z, 0.01, 3.2, [0.3, 0.3, 0.3]),
    r: vec(p?.r, -360, 360, [0, 0, 0]), c: HEX.test(p?.c) ? p.c : "#9aa4b2",
  }));
  if (!parts.length) return null;
  const anchors = (Array.isArray(raw?.anchors) ? raw.anchors : []).slice(0, 40).map((a) => ({
    n: String(a?.n || "").slice(0, 30), p: vec(a?.p, -1.8, 1.8, [0, 0, 0]), ...(typeof a?.e === "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(a.e) ? { e: a.e } : {}),
  }));
  return { name: String(raw?.name || "").slice(0, 40), parts, anchors };
}

const rotate = ([x, y, z], [rx, ry, rz]) => {
  const a = (rz * Math.PI) / 180, b = (rx * Math.PI) / 180, c = (ry * Math.PI) / 180;
  let X = x * Math.cos(a) - y * Math.sin(a), Y = x * Math.sin(a) + y * Math.cos(a), Z = z;
  const Y2 = Y * Math.cos(b) - Z * Math.sin(b), Z2 = Y * Math.sin(b) + Z * Math.cos(b);
  return [X * Math.cos(c) + Z2 * Math.sin(c), Y2, -X * Math.sin(c) + Z2 * Math.cos(c)];
};

// Varje del blir en lista av polygoner (punkter i modellens rum) med färg.
function polygons(part) {
  const [sx, sy, sz] = part.z, out = [];
  const place = (pts) => pts.map(([x, y, z]) => { const r = rotate([x * sx, y * sy, z * sz], part.r); return [r[0] + part.p[0], r[1] + part.p[1], r[2] + part.p[2]]; });
  const add = (pts, shade = 1) => out.push({ pts: place(pts), c: part.c, pc: part.p });
  if (part.s === "box") {
    const v = [[-.5, -.5, -.5], [.5, -.5, -.5], [.5, .5, -.5], [-.5, .5, -.5], [-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]];
    [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]].forEach((f) => add(f.map((i) => v[i])));
  } else if (part.s === "wedge") {
    const v = [[-.5, -.5, -.5], [.5, -.5, -.5], [-.5, .5, -.5], [-.5, -.5, .5], [.5, -.5, .5], [-.5, .5, .5]];
    [[0, 2, 1], [3, 4, 5], [0, 3, 5, 2], [1, 4, 3, 0], [1, 2, 5, 4]].forEach((f) => add(f.map((i) => v[i])));
  } else if (part.s === "cyl" || part.s === "cone") {
    const N = 16, ring = (y, r) => Array.from({ length: N }, (_, i) => [Math.cos((i / N) * TAU) * r * 0.5, y, Math.sin((i / N) * TAU) * r * 0.5]);
    const bot = ring(-0.5, 1), top = part.s === "cone" ? null : ring(0.5, 1);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      add(top ? [bot[j], bot[i], top[i], top[j]] : [bot[j], bot[i], [0, 0.5, 0]]);
    }
    add([...bot].reverse());
    if (top) add(top);
  } else {
    const LA = 6, LO = 10, pt = (a, b) => [Math.cos(a) * Math.cos(b) * 0.5, Math.sin(a) * 0.5, Math.cos(a) * Math.sin(b) * 0.5];
    for (let i = 0; i < LA; i++) for (let j = 0; j < LO; j++) {
      const a0 = -Math.PI / 2 + (i / LA) * Math.PI, a1 = -Math.PI / 2 + ((i + 1) / LA) * Math.PI, b0 = (j / LO) * TAU, b1 = ((j + 1) / LO) * TAU;
      add([pt(a0, b1), pt(a0, b0), pt(a1, b0), pt(a1, b1)]);
    }
  }
  return out;
}

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function modelCard(c, lib) {
  const { h, icon, fire, nameOf, stateText, iconFor, isActive, t } = lib;
  const g = c.card.g || {}, model = sanitizeModel(c.card.m);
  const wrap = h("div", { class: "globe" });
  const canvas = h("canvas", { class: "globe-lines" }), layer = h("div", { class: "globe-nodes" });
  wrap.append(canvas, layer);
  const set = (k, v) => v && wrap.style.setProperty(k, v);
  set("--gbg", g.chipBg); set("--gtext", g.chipText); set("--gborder", g.chipBorder); set("--gaccent", g.chipAccent);
  if (c.card.name) wrap.append(h("div", { class: "globe-title" }, c.card.name));
  if (!model) { wrap.append(h("div", { class: "state globe-empty" }, t("Ingen modell än. Öppna kortets inställningar och skapa en med Gemini."))); return wrap; }

  const polys = model.parts.flatMap(polygons).map((p) => {
    let n = cross(sub(p.pts[1], p.pts[0]), sub(p.pts[2], p.pts[0]));
    const l = Math.hypot(...n) || 1, mid = p.pts.reduce((a, q) => [a[0] + q[0] / p.pts.length, a[1] + q[1] / p.pts.length, a[2] + q[2] / p.pts.length], [0, 0, 0]);
    n = n.map((v) => v / l);
    // Normalen ska peka utåt, bort från delens mitt.
    if (n[0] * (mid[0] - p.pc[0]) + n[1] * (mid[1] - p.pc[1]) + n[2] * (mid[2] - p.pc[2]) < 0) n = n.map((v) => -v);
    return { ...p, n, rgb: hexRgb(p.c) };
  });
  // Entiteter till ankarpunkter: egna val först, sedan Geminis val (e), sedan i ordning, resten på en omslutande sfär.
  const ids = (c.card.entities || []).filter((e) => c.hass.states[e]), anchors = model.anchors;
  const pick = {}, used = new Set();
  ids.forEach((e) => { const k = c.card.am?.[e]; if (Number.isInteger(k) && anchors[k] && !used.has(k)) { pick[e] = k; used.add(k); } });
  ids.forEach((e) => { if (pick[e] === undefined) { const k = anchors.findIndex((a, i) => a.e === e && !used.has(i)); if (k >= 0) { pick[e] = k; used.add(k); } } });
  ids.forEach((e) => { if (pick[e] === undefined) { const k = anchors.findIndex((_, i) => !used.has(i)); if (k >= 0) { pick[e] = k; used.add(k); } } });
  let extra = 0; const total = ids.filter((e) => pick[e] === undefined).length;
  const spots = ids.map((e) => {
    if (pick[e] !== undefined) return anchors[pick[e]].p;
    const i = extra++, y = total <= 1 ? 0.2 : 1 - (2 * (i + 0.5)) / total, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399963;
    return [r * Math.cos(a) * 1.25, y * 1.1, r * Math.sin(a) * 1.25];
  });
  let moved = false;
  const nodes = ids.map((e) => {
    const el = h("button", { class: "gnode", onclick: () => { if (!moved) fire(wrap, "hass-more-info", { entityId: e }); } },
      icon(iconFor(c.hass, e)), h("span", { class: "gname" }, nameOf(c.hass, e)), h("span", { class: "gstate" }, stateText(c.hass, e)));
    if (g.ec?.[e]) el.style.setProperty("--gaccent", g.ec[e]);
    layer.append(el);
    return el;
  });
  const refresh = (hass) => ids.forEach((e, i) => {
    if (!hass.states[e]) return;
    nodes[i].classList.toggle("on", isActive(hass.states[e]));
    nodes[i].querySelector(".gstate").textContent = stateText(hass, e);
  });
  refresh(c.hass);
  c.cache.onUpdate = refresh;

  const ctx = canvas.getContext("2d"), auto = c.card.spin !== false;
  let yaw = 0.6, pitch = 0.28, vy = 0, vp = 0, dragging = false, raf = 0, stopped = false, visible = true, w = 0, hgt = 0;
  const size = () => {
    const r = wrap.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width; hgt = r.height;
    canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(hgt * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const view = ([x, y, z], cyw, syw, cp, sp) => {
    const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
    return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
  };
  const draw = () => {
    if (!w || !hgt) return;
    const S = Math.min(w, hgt) * 0.36, D = S * 5, cx = w / 2, cy = hgt / 2 + S * 0.05;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const proj = (v) => { const s = D / (D - v[2] * S); return [cx + v[0] * S * s, cy - v[1] * S * s, v[2], s]; };
    ctx.clearRect(0, 0, w, hgt);
    // Mjuk skugga under modellen.
    const sh = proj(view([0, -1.02, 0], cyw, syw, cp, sp));
    ctx.save(); ctx.translate(sh[0], sh[1]); ctx.scale(1, Math.max(0.12, Math.abs(sp) * 0.6 + 0.12));
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, S * 1.1); gr.addColorStop(0, "rgba(0,0,0,.45)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, S * 1.1, 0, 7); ctx.fill(); ctx.restore();
    const draws = [];
    for (const p of polys) {
      const n = view(p.n, cyw, syw, cp, sp);
      if (n[2] <= 0) continue;
      const vs = p.pts.map((q) => proj(view(q, cyw, syw, cp, sp)));
      const lum = 0.38 + 0.62 * Math.max(0, n[0] * -0.35 + n[1] * 0.55 + n[2] * 0.76);
      draws.push({ vs, z: vs.reduce((a, q) => a + q[2], 0) / vs.length, col: `rgb(${p.rgb.map((v) => Math.round(v * lum)).join(",")})` });
    }
    draws.sort((a, b) => a.z - b.z);
    ctx.lineWidth = 0.7; ctx.lineJoin = "round";
    for (const d of draws) {
      ctx.fillStyle = ctx.strokeStyle = d.col;
      ctx.beginPath(); d.vs.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    const k = Math.min(1.3, Math.max(0.55, S / 150));
    spots.forEach((pt, i) => {
      const v = view(pt, cyw, syw, cp, sp), [sx, sy, z, s] = proj(v), front = Math.min(1, Math.max(0, (z + 1.2) / 2.4));
      const el = nodes[i], visibleNode = z > -0.25;
      el.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-50%) scale(${(k * (0.6 + 0.5 * front) * s * 0.72).toFixed(3)})`;
      el.style.opacity = visibleNode ? (0.4 + 0.6 * front).toFixed(2) : "0.1";
      el.style.zIndex = String(Math.round(front * 100) + 10);
      el.style.pointerEvents = visibleNode ? "auto" : "none";
    });
  };
  const frame = () => {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    if (!visible || !wrap.isConnected) return;
    if (!dragging) { yaw += vy + (auto ? 0.006 : 0); pitch = Math.max(-1.2, Math.min(1.2, pitch + vp)); vy *= 0.94; vp *= 0.94; }
    draw();
  };
  let last = [0, 0], start = [0, 0];
  const onMove = (e) => {
    const dx = e.clientX - last[0], dy = e.clientY - last[1];
    last = [e.clientX, e.clientY];
    if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 5) moved = true;
    yaw += dx * 0.01; pitch = Math.max(-1.2, Math.min(1.2, pitch - dy * 0.008)); vy = dx * 0.01; vp = -dy * 0.008;
  };
  const onUp = () => { dragging = false; window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); setTimeout(() => { moved = false; }, 60); };
  wrap.addEventListener("pointerdown", (e) => { dragging = true; moved = false; start = last = [e.clientX, e.clientY]; window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp); });
  new ResizeObserver(() => { size(); draw(); }).observe(wrap);
  new IntersectionObserver((entries) => { visible = entries.some((x) => x.isIntersecting); }).observe(wrap);
  raf = requestAnimationFrame(frame);
  c.cache.stop = () => { stopped = true; cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
  return wrap;
}

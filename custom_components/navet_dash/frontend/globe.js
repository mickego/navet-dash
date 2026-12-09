// Globkortet: ett roterbart klot med entiteter. Ytan kan vara trådnät, enfärgad, animerat mönster eller en bild.
export const PATTERNS = {
  continents: "Jordglob", plasma: "Plasma (animerad)", aurora: "Norrsken (animerad)", lava: "Lava (animerad)", waves: "Vågor (animerad)",
  stripes: "Ränder", checker: "Rutor", dots: "Prickar", stars: "Stjärnhimmel (blinkar)",
};
const TAU = Math.PI * 2, sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
// Varje mönster ger ett värde 0..1 som blandar de två färgerna. t är tid i sekunder.
const FIELD = {
  continents: (lo, la) => sm(0.05, 0.22, Math.sin(lo * 2 + 1) * Math.cos(la * 3) + 0.5 * Math.sin(lo * 5 + 2) * Math.sin(la * 4) + 0.3 * Math.sin(lo * 9 + la * 2)),
  plasma: (lo, la, t) => 0.5 + (Math.sin(lo * 3 + t) + Math.sin(la * 4 - t * 1.3) + Math.sin((lo + la) * 2 + t * 0.7)) / 6,
  aurora: (lo, la, t) => 0.5 + 0.5 * Math.sin(la * 6 + Math.sin(lo * 3 + t) * 1.6 - t),
  lava: (lo, la, t) => Math.abs(Math.sin(lo * 2 + Math.sin(la * 3 + t) * 2) * Math.cos(la * 3 - t * 0.5)),
  waves: (lo, la, t) => 0.5 + 0.5 * Math.sin(la * 14 + Math.sin(lo * 2) * 1.2 - t * 2),
  stripes: (lo, la, t) => (((lo + t * 0.25) * 4 / Math.PI) % 2 + 2) % 2 < 1 ? 1 : 0,
  checker: (lo, la, t) => (Math.floor(((lo + t * 0.25) * 6) / Math.PI) + Math.floor((la * 6) / Math.PI)) & 1,
  dots: (lo, la) => { const u = ((lo * 8) / Math.PI) % 1, v = ((la * 8) / Math.PI) % 1; return 1 - sm(0.18, 0.3, Math.hypot(u - 0.5, v - 0.5)); },
  stars: (lo, la, t) => { const gx = Math.floor(lo * 14), gy = Math.floor(la * 14); const r = hash(gx, gy); return r > 0.93 ? 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 3 + r * 50)) : 0; },
};
const rgb = (hex, d) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); const n = m ? parseInt(m[1], 16) : d; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

export function globeCard(c, lib) {
  const { h, icon, fire, pickList, iconFor, nameOf, stateText, isActive, t } = lib;
  const g = c.card.g || {}, ids = pickList(c), n = ids.length;
  const wrap = h("div", { class: "globe" });
  const canvas = h("canvas", { class: "globe-lines" });
  const layer = h("div", { class: "globe-nodes" });
  wrap.append(canvas, layer);
  // Etikettfärger: tomt värde följer temat.
  const set = (k, v) => v && wrap.style.setProperty(k, v);
  set("--gbg", g.chipBg); set("--gtext", g.chipText); set("--gborder", g.chipBorder); set("--gaccent", g.chipAccent);
  if (c.card.name) wrap.append(h("div", { class: "globe-title" }, c.card.name));
  if (!n) { wrap.append(h("div", { class: "state globe-empty" }, t("Välj entiteter att lägga på globen"))); return wrap; }
  const pts = ids.map((_, i) => {
    const y = n === 1 ? 0 : 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399963;
    return [r * Math.cos(a), y, r * Math.sin(a)];
  });
  let moved = false;
  const nodes = ids.map((e) => {
    const el = h("button", { class: "gnode", onclick: () => { if (!moved) fire(wrap, "hass-more-info", { entityId: e }); } },
      icon(c.card.icon && n === 1 ? c.card.icon : iconFor(c.hass, e)), h("span", { class: "gname" }, nameOf(c.hass, e)), h("span", { class: "gstate" }, stateText(c.hass, e)));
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

  const ctx = canvas.getContext("2d");
  const surface = g.surface || "wire";
  const c1 = rgb(g.c1, 0x1b3a6b), c2 = rgb(g.c2, 0x7aa2ff);
  const tex = document.createElement("canvas"), tctx = tex.getContext("2d", { willReadFrequently: true });
  let img = null;
  if (surface === "image" && g.url) {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => {
      const b = document.createElement("canvas"); b.width = Math.min(1024, im.naturalWidth); b.height = Math.min(512, Math.round(b.width / 2));
      const bc = b.getContext("2d"); bc.drawImage(im, 0, 0, b.width, b.height);
      try { img = bc.getImageData(0, 0, b.width, b.height); } catch (e) { img = null; wrap.append(h("div", { class: "globe-title", style: "top:auto;bottom:8px" }, t("Bilden kan inte användas som yta (blockeras av sin källa)."))); }
    };
    im.src = g.url;
  }
  let ax = -0.35, ay = 0, vx = 0, vy = 0, dragging = false, raf = 0, stopped = false, visible = true, w = 0, hgt = 0, color = "#7aa2ff", tick = 0, t0 = performance.now();
  const auto = c.card.spin !== false;
  const stars = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random() * 6.28, 0.4 + Math.random()]);
  const size = () => {
    const r = wrap.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width; hgt = r.height;
    canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(hgt * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const rot = ([x, y, z]) => {
    const x1 = x * Math.cos(ay) + z * Math.sin(ay), z1 = -x * Math.sin(ay) + z * Math.cos(ay);
    return [x1, y * Math.cos(ax) - z1 * Math.sin(ax), y * Math.sin(ax) + z1 * Math.cos(ax)];
  };
  // Ytan ritas pixel för pixel i låg upplösning och skalas upp. Varje pixel slås tillbaka till klotets lon/lat.
  const paintSurface = (cx, cy, R, time) => {
    const S = Math.max(80, Math.min(240, Math.round(R * 1.5)));
    if (tex.width !== S) { tex.width = S; tex.height = S; }
    const data = tctx.createImageData(S, S), d = data.data, field = FIELD[g.pattern] || FIELD.plasma;
    const cax = Math.cos(-ax), sax = Math.sin(-ax), cay = Math.cos(-ay), say = Math.sin(-ay);
    for (let py = 0; py < S; py++) {
      const ny = ((py + 0.5) / S) * 2 - 1;
      for (let px = 0; px < S; px++) {
        const nx = ((px + 0.5) / S) * 2 - 1, r2 = nx * nx + ny * ny;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        // vy-rotation tillbaka: först om X, sedan om Y
        const y1 = ny * cax - nz * sax, z1 = ny * sax + nz * cax;
        const x2 = nx * cay + z1 * say, z2 = -nx * say + z1 * cay;
        const lo = Math.atan2(x2, z2), la = Math.asin(Math.max(-1, Math.min(1, y1)));
        let r, gg, b;
        if (surface === "image" && img) {
          const u = Math.min(img.width - 1, Math.floor(((lo / TAU) + 0.5) * img.width)), v = Math.min(img.height - 1, Math.floor((0.5 + la / Math.PI) * img.height)), k = (v * img.width + u) * 4;
          r = img.data[k]; gg = img.data[k + 1]; b = img.data[k + 2];
        } else {
          const f = Math.max(0, Math.min(1, field(lo, la, time)));
          r = c1[0] + (c2[0] - c1[0]) * f; gg = c1[1] + (c2[1] - c1[1]) * f; b = c1[2] + (c2[2] - c1[2]) * f;
        }
        const light = 0.5 + 0.5 * Math.max(0, nx * -0.35 + ny * -0.45 + nz * 0.82), rim = 1 - 0.35 * (1 - nz);
        const k = (py * S + px) * 4, sh = light * rim;
        d[k] = r * sh; d[k + 1] = gg * sh; d[k + 2] = b * sh; d[k + 3] = 255;
      }
    }
    tctx.putImageData(data, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(tex, cx - R, cy - R, R * 2, R * 2);
  };
  const draw = () => {
    if (!w || !hgt) return;
    const time = (performance.now() - t0) / 1000, R = Math.min(w, hgt) * 0.36, D = R * 3.4, cx = w / 2, cy = hgt / 2;
    const proj = ([x, y, z]) => { const s = D / (D - z * R); return [cx + x * R * s, cy + y * R * s, z, s]; };
    if (tick++ % 30 === 0) color = g.line || getComputedStyle(wrap).getPropertyValue("--nd-accent").trim() || color;
    ctx.clearRect(0, 0, w, hgt);
    if (g.particles) {
      ctx.fillStyle = color;
      stars.forEach(([x, y, ph, sz]) => { ctx.globalAlpha = 0.2 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.5 + ph)); ctx.beginPath(); ctx.arc(x * w, y * hgt, sz, 0, 7); ctx.fill(); });
    }
    if (g.pulse) {
      const pr = R * (1.12 + 0.07 * Math.sin(time * 1.6)), gl = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, pr * 1.25);
      gl.addColorStop(0, color); gl.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.28 + 0.12 * Math.sin(time * 1.6); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, pr * 1.25, 0, 7); ctx.fill();
    }
    if (surface === "pattern" || (surface === "image" && img)) paintSurface(cx, cy, R, time);
    else {
      const fillA = surface === "solid" ? `rgb(${c2})` : color, fillB = surface === "solid" ? `rgb(${c1})` : "transparent";
      const gr = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.08, cx, cy, R * 1.05);
      gr.addColorStop(0, fillA); gr.addColorStop(1, fillB);
      ctx.globalAlpha = surface === "solid" ? 1 : 0.14; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    const line = (points, front = 0.32, back = 0.1) => {
      for (let i = 1; i < points.length; i++) {
        const a = proj(rot(points[i - 1])), b = proj(rot(points[i])), depth = (a[2] + b[2]) / 2;
        ctx.globalAlpha = depth > 0 ? front : back;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    };
    if (g.lines !== false && (surface === "wire" || g.lines)) {
      for (let lat = -60; lat <= 60; lat += 30) {
        const y = Math.sin((lat * Math.PI) / 180), r = Math.cos((lat * Math.PI) / 180);
        line(Array.from({ length: 49 }, (_, i) => [r * Math.cos((i / 48) * TAU), y, r * Math.sin((i / 48) * TAU)]));
      }
      for (let lon = 0; lon < 180; lon += 30) {
        const a = (lon * Math.PI) / 180;
        line(Array.from({ length: 49 }, (_, i) => { const p = (i / 48) * TAU; return [Math.cos(p) * Math.cos(a), Math.sin(p), Math.cos(p) * Math.sin(a)]; }));
      }
    }
    // Banor med ljuspunkter som rör sig runt klotet.
    for (let k = 0; k < (g.rings | 0); k++) {
      const tilt = 0.5 + k * 0.7, yaw = time * (0.25 + k * 0.12) * (k % 2 ? -1 : 1), rr = 1.28 + k * 0.1;
      const ring = (a) => { const x = Math.cos(a) * rr, z = Math.sin(a) * rr; return [x * Math.cos(yaw) + z * Math.sin(yaw), -(x * Math.sin(yaw) - z * Math.cos(yaw)) * Math.sin(tilt), (x * Math.sin(yaw) - z * Math.cos(yaw)) * Math.cos(tilt)]; };
      const pts3 = Array.from({ length: 73 }, (_, i) => ring((i / 72) * TAU));
      for (let i = 1; i < pts3.length; i++) {
        const a = proj(rot(pts3[i - 1])), b = proj(rot(pts3[i]));
        ctx.globalAlpha = (a[2] + b[2]) / 2 > 0 ? 0.55 : 0.18; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      ctx.fillStyle = color;
      for (let q = 0; q < 3; q++) {
        const p = proj(rot(ring(time * (0.9 + k * 0.3) + (q * TAU) / 3)));
        ctx.globalAlpha = p[2] > 0 ? 1 : 0.35; ctx.beginPath(); ctx.arc(p[0], p[1], 3.2 * p[3], 0, 7); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    const k = Math.min(1.3, Math.max(0.55, R / 150));
    pts.forEach((pt, i) => {
      const [sx, sy, z, s] = proj(rot(pt));
      const front = (z + 1) / 2, el = nodes[i];
      el.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-50%) scale(${(k * (0.55 + 0.6 * front) * s * 0.72).toFixed(3)})`;
      el.style.opacity = z > -0.2 ? (0.35 + 0.65 * front).toFixed(2) : "0.12";
      el.style.zIndex = String(Math.round(front * 100) + 10);
      el.style.pointerEvents = z > -0.2 ? "auto" : "none";
    });
  };
  const frame = () => {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    if (!visible || !wrap.isConnected) return;
    if (!dragging) { ay += vy + (auto ? 0.0035 : 0); ax += vx; vx *= 0.94; vy *= 0.94; }
    draw();
  };
  let last = [0, 0], start = [0, 0];
  const onMove = (e) => {
    const dx = e.clientX - last[0], dy = e.clientY - last[1];
    last = [e.clientX, e.clientY];
    if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 5) moved = true;
    ay += dx * 0.009; ax += dy * 0.009; vy = dx * 0.009; vx = dy * 0.009;
  };
  const onUp = () => { dragging = false; window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); setTimeout(() => { moved = false; }, 60); };
  wrap.addEventListener("pointerdown", (e) => {
    dragging = true; moved = false; start = last = [e.clientX, e.clientY];
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
  });
  new ResizeObserver(() => { size(); draw(); }).observe(wrap);
  new IntersectionObserver((entries) => { visible = entries.some((x) => x.isIntersecting); }).observe(wrap);
  raf = requestAnimationFrame(frame);
  c.cache.stop = () => { stopped = true; cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
  return wrap;
}

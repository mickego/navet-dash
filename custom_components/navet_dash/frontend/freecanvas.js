// Fri yta: kort placeras var som helst, vrids i alla led, får djup och fria former. Allt går att dra och släppa.
import { h, icon, uid } from "./util.js";
import { t } from "./i18n.js";

export const SHAPES = {
  rect: "Rektangel", round: "Rundad", pill: "Pill", circle: "Cirkel eller oval", blob: "Blob", hex: "Sexhörning", diamond: "Romb",
  tri: "Triangel", arrow: "Pil", star: "Stjärna", custom: "Egen polygon",
};
const POLY = {
  hex: "25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%", diamond: "50% 0,100% 50%,50% 100%,0 50%", tri: "50% 0,100% 100%,0 100%",
  arrow: "0 25%,60% 25%,60% 0,100% 50%,60% 100%,60% 75%,0 75%", star: "50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%",
};
const RADII = { round: "32px", pill: "999px", circle: "50%", blob: "62% 38% 46% 54% / 58% 44% 56% 42%" };
const SAFE_POLY = /^[0-9a-z%.,\s()+*\/-]{0,400}$/i;

export const defaultF = (card, i) => {
  const big = ["globe", "model3d"].includes(card.type);
  return { x: 30 + (i % 3) * 390, y: 30 + Math.floor(i / 3) * 270, w: 360, h: big ? 400 : 230, z: 0, rz: 0, rx: 0, ry: 0, sk: 0, shape: "rect", flip: false };
};

const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
export function applyF(cell, f, el) {
  cell.style.left = `${num(f.x)}px`; cell.style.top = `${num(f.y)}px`;
  cell.style.width = `${Math.max(40, num(f.w, 360))}px`; cell.style.height = `${Math.max(40, num(f.h, 230))}px`;
  cell.style.transform = `translateZ(${num(f.z)}px) rotateX(${num(f.rx)}deg) rotateY(${num(f.ry)}deg) rotateZ(${num(f.rz)}deg) skewX(${num(f.sk)}deg)${f.flip ? " scaleX(-1)" : ""}`;
  const poly = f.shape === "custom" ? (SAFE_POLY.test(f.poly || "") ? f.poly : "") : POLY[f.shape];
  el.style.clipPath = poly ? `polygon(${poly})` : "";
  el.style.borderRadius = RADII[f.shape] || "";
  cell.style.filter = poly ? "drop-shadow(0 8px 14px rgba(0,0,0,.4))" : "";
}

// Färdiga uppställningar i 3D.
export const PRESETS = {
  grid: ["Rutnät (platt)", (cards, W) => {
    const cols = Math.max(1, Math.ceil(Math.sqrt(cards.length * 1.6))), cw = (W - 60 - (cols - 1) * 20) / cols;
    cards.forEach((c, i) => { c.f = { ...defaultF(c, i), x: 30 + (i % cols) * (cw + 20), y: 30 + Math.floor(i / cols) * 260, w: Math.round(cw), h: ["globe", "model3d"].includes(c.type) ? 400 : 230 }; });
  }],
  cascade: ["Kaskad", (cards, W) => {
    const n = cards.length;
    cards.forEach((c, i) => { c.f = { ...defaultF(c, i), x: 40 + Math.round((i * (W - 460)) / Math.max(1, n - 1)), y: 40 + i * 55, z: -i * 70, ry: -14, rx: 6, rz: 0 }; });
  }],
  arc: ["Båge", (cards, W) => {
    const n = cards.length;
    cards.forEach((c, i) => {
      const a = n === 1 ? 0 : (i / (n - 1) - 0.5) * 1.5, f = defaultF(c, i);
      c.f = { ...f, w: 300, h: ["globe", "model3d"].includes(c.type) ? 400 : 220, x: Math.round(W / 2 - 150 + Math.sin(a) * W * 0.36), y: 90, z: Math.round((Math.cos(a) - 1) * 500), ry: Math.round((-a * 180) / Math.PI * 0.8) };
    });
  }],
  carousel: ["Karusell", (cards, W) => {
    const n = cards.length, R = W * 0.3;
    cards.forEach((c, i) => {
      const a = (i / n) * Math.PI * 2, f = defaultF(c, i);
      c.f = { ...f, w: 280, h: ["globe", "model3d"].includes(c.type) ? 380 : 200, x: Math.round(W / 2 - 140 + Math.sin(a) * R), y: 160, z: Math.round((Math.cos(a) - 1) * R), ry: Math.round(-Math.sin(a) * 65) };
    });
  }],
  random: ["Slumpa fram och tillbaka", (cards, W) => {
    const r = (m) => Math.round((Math.random() * 2 - 1) * m);
    cards.forEach((c, i) => { const f = defaultF(c, i); c.f = { ...f, x: f.x + r(25), y: f.y + r(25), z: r(220), rz: r(7), rx: r(14), ry: r(26) }; });
  }],
  flat: ["Platta till (ta bort 3D)", (cards) => {
    cards.forEach((c, i) => { c.f = { ...defaultF(c, i), ...c.f, z: 0, rx: 0, ry: 0, rz: 0, sk: 0, flip: false }; });
  }],
};

export function arrangeDialog(panel, view) {
  panel.dialog(t("Ordna i 3D"), (d) => {
    d.append(h("div", { class: "state" }, t("Välj en uppställning. Du kan sedan dra, vrida och finjustera varje kort.")),
      h("div", { class: "row" }, Object.entries(PRESETS).map(([key, [label, fn]]) =>
        h("button", { class: "btn", onclick: () => { fn(view.cards, view.stageW || 1200); panel.closeDialog(); panel.changed(); } }, t(label)))));
  });
}

export function renderFree(panel, content, view) {
  const W = view.stageW || 1200;
  const stage = h("div", { class: "fstage" });
  const wrap = h("div", { class: "fwrap" }, stage);
  wrap.style.perspective = `${num(view.persp, 1400)}px`;
  let scale = 1;
  const bottom = () => Math.max(520, ...view.cards.map((c) => (c.f ? num(c.f.y) + num(c.f.h) : 0))) + 90;
  const fit = () => {
    const width = wrap.clientWidth || W;
    scale = Math.max(0.2, Math.min(1.6, width / W));
    stage.style.width = `${W}px`; stage.style.height = `${bottom()}px`;
    stage.style.marginLeft = `${-W / 2}px`;
    stage.style.transform = `scale(${scale}) rotateX(${num(view.tiltX)}deg) rotateY(${num(view.tiltY)}deg)`;
    wrap.style.height = `${bottom() * scale}px`;
  };
  new ResizeObserver(fit).observe(wrap);

  view.cards.forEach((card, i) => {
    card.f = { ...defaultF(card, i), ...card.f };
    const f = card.f, cell = h("div", { class: "fcell" });
    const el = panel.makeCard(card);
    el.style.minHeight = "0"; el.style.height = "100%"; el.style.width = "100%";
    cell.append(el);
    const apply = () => { applyF(cell, f, el); fit(); };
    apply();

    if (panel.editing) {
      const save = () => panel.save();
      const gesture = (e, mode) => {
        if (e.button > 0) return;
        e.preventDefault(); e.stopPropagation();
        const sx = e.clientX, sy = e.clientY, o = { ...f };
        const move = (ev) => {
          const dx = (ev.clientX - sx) / scale, dy = (ev.clientY - sy) / scale, snap = (v, g = 10) => (ev.altKey ? Math.round(v) : Math.round(v / g) * g);
          if (mode === "move") { f.x = snap(o.x + dx); f.y = Math.max(0, snap(o.y + dy)); }
          else if (mode === "size") { f.w = Math.max(60, snap(o.w + dx)); f.h = Math.max(50, snap(o.h + dy)); }
          else {
            const r = cell.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
            f.rz = snap((Math.atan2(ev.clientX - cx, cy - ev.clientY) * 180) / Math.PI, 5);
          }
          apply();
        };
        const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); save(); };
        window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
      };
      const step = (key, d, min, max) => { f[key] = Math.max(min, Math.min(max, num(f[key]) + d)); apply(); save(); };
      const tools = h("div", { class: "ftools" }, [
        ["Redigera", "mdi:pencil", () => panel.cardDialog(view, card)],
        ["3D och form", "mdi:rotate-3d-variant", () => formDialog(panel, card, apply)],
        ["Närmare (djup)", "mdi:arrow-expand-up", () => step("z", 40, -1200, 1200)],
        ["Längre bort (djup)", "mdi:arrow-expand-down", () => step("z", -40, -1200, 1200)],
        ["Kopiera", "mdi:content-copy", () => { view.cards.splice(i + 1, 0, { ...structuredClone(card), id: uid(), f: { ...f, x: f.x + 30, y: f.y + 30 } }); panel.changed(); }],
        ["Ta bort", "mdi:delete", () => { view.cards.splice(i, 1); panel.changed(); }],
      ].map(([key, ic, fn]) => h("button", { class: "btn", title: t(key), "aria-label": t(key), onpointerdown: (e) => e.stopPropagation(), onclick: (e) => { e.stopPropagation(); fn(); } }, icon(ic))));
      cell.classList.add("editing-cell");
      cell.append(tools,
        h("div", { class: "frot", title: t("Vrid"), "aria-label": t("Vrid"), onpointerdown: (e) => gesture(e, "rot") }),
        h("div", { class: "grip fgrip", title: t("Dra för att ändra storlek"), "aria-label": t("Dra för att ändra storlek"), onpointerdown: (e) => gesture(e, "size") }));
      cell.addEventListener("pointerdown", (e) => gesture(e, "move"));
    }
    stage.append(cell);
  });
  if (!view.cards.length) stage.append(h("div", { class: "card fempty" }, t("Vyn är tom. Tryck på pennan och välj Lägg till kort.")));
  content.append(wrap);
  fit();
}

function formDialog(panel, card, apply) {
  const f = card.f;
  panel.dialog(t("3D och form"), (d) => {
    const range = (label, key, min, max, step = 1) => {
      const out = h("b", {}, String(f[key]));
      const input = h("input", { type: "range", min, max, step, value: f[key], "aria-label": t(label),
        oninput: (e) => { f[key] = Number(e.target.value); out.textContent = String(f[key]); apply(); } });
      return h("label", {}, t(label), " ", out, input);
    };
    const poly = h("input", { type: "text", value: f.poly || "", placeholder: "50% 0,100% 100%,0 100%",
      oninput: (e) => { f.poly = e.target.value; apply(); } });
    const polyRow = h("label", { style: f.shape === "custom" ? "" : "display:none" }, t("Egna hörn (x y i procent, kommaseparerade)"), poly);
    d.append(
      range("Vridning i planet (grader)", "rz", -180, 180, 1),
      range("Luta framåt och bakåt (grader)", "rx", -180, 180, 1),
      range("Vrid sidorna, vänster mot höger djup (grader)", "ry", -180, 180, 1),
      range("Djup (px, plus är närmare)", "z", -1200, 1200, 10),
      range("Snedställ (grader)", "sk", -60, 60, 1),
      range("Bredd (px)", "w", 80, 1400, 10),
      range("Höjd (px)", "h", 60, 1400, 10),
      h("label", {}, t("Form"), panel.select(Object.entries(SHAPES).map(([k, v]) => [k, t(v)]), f.shape, (v) => { f.shape = v; polyRow.style.display = v === "custom" ? "" : "none"; apply(); })),
      polyRow,
      panel.check(t("Spegelvänd (även texten)"), !!f.flip, (on) => { f.flip = on; apply(); }),
      h("div", { class: "row" },
        h("button", { class: "btn", onclick: () => { Object.assign(f, { z: 0, rx: 0, ry: 0, rz: 0, sk: 0, flip: false, shape: "rect", poly: "" }); apply(); panel.closeDialog(); panel.changed(); } }, t("Nollställ 3D och form")),
        h("button", { class: "btn primary", onclick: () => { panel.closeDialog(); panel.changed(); } }, t("Klart"))));
  });
}

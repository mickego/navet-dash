// Temahanterare: se storlek, ta bort flera, exportera och importera enskilda teman.
import { h, icon, uid } from "./util.js";
import { t } from "./i18n.js";
import { sanitizeTheme } from "./themes.js";

const kb = (theme) => Math.max(1, Math.round(JSON.stringify(theme).length / 1024));
const size = (n) => (n >= 1024 ? `${(n / 1024).toFixed(1)} MB` : `${n} kB`);

function download(name, data) {
  const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" })), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const fileName = (theme) => `navet-tema-${String(theme.name).toLowerCase().replace(/[^a-z0-9åäö]+/g, "-").replace(/^-|-$/g, "") || "tema"}.json`;
export const themeFile = (theme) => { const { id, ...rest } = theme; return { navetTheme: 1, theme: rest }; };

// Lägger till teman efter samma rensning som teman från Gemini. Inget ersätts.
export function addThemes(panel, raws) {
  let added = 0;
  for (const raw of raws) {
    const theme = { ...sanitizeTheme(raw), id: "own-" + uid() };
    if (panel.cfg.customThemes.some((x) => x.name === theme.name)) theme.name += t(" (importerat)");
    panel.cfg.customThemes = [...panel.cfg.customThemes, theme]; added++;
  }
  return added;
}
export const rawThemes = (data) => (data?.navetTheme ? [data.theme] : Array.isArray(data?.themes) ? data.themes : null);

// Bibliotek: en länk till en .json-fil med teman (till exempel på GitHub) som man väljer ur.
function library(panel, status, draw) {
  const url = h("input", { type: "url", value: panel.cfg.themeLibraryUrl || "", placeholder: "https://raw.githubusercontent.com/…/navet-teman.json" });
  const out = h("div");
  const load = h("button", { class: "btn", onclick: async () => {
    out.textContent = t("Hämtar…");
    try {
      if (!/^https:\/\//.test(url.value.trim())) throw new Error("Adressen ska börja med https://");
      const res = await fetch(url.value.trim(), { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const raws = rawThemes(data);
      if (!raws?.length) throw new Error("Filen är inte ett Navet-tema.");
      panel.cfg.themeLibraryUrl = url.value.trim(); panel.save();
      const shown = raws.slice(0, 60), chosen = new Set();
      const import_ = h("button", { class: "btn primary", onclick: () => {
        const n = addThemes(panel, shown.filter((_, i) => chosen.has(i)));
        panel.changed(); draw(); status.textContent = t("Importerade {n} teman.", { n });
      } }, icon("mdi:download"), t("Importera valda"));
      out.replaceChildren(...shown.map((r, i) => h("label", { class: "check" },
        h("input", { type: "checkbox", onchange: (e) => (e.target.checked ? chosen.add(i) : chosen.delete(i)) }),
        `${String(r.emoji || "✨").slice(0, 4)} ${String(r.name || "Tema").slice(0, 40)}`,
        ...["bg", "surface", "accent"].map((k) => /^#[0-9a-f]{3,8}$/i.test(r.colors?.[k]) ? h("i", { style: `width:12px;height:12px;border-radius:50%;background:${r.colors[k]};border:1px solid #8886;display:inline-block` }) : ""))), import_);
    } catch (e) { out.textContent = t("Kunde inte hämta: {e}", { e: t(e.message) }); }
  } }, icon("mdi:cloud-download"), t("Hämta lista"));
  return h("details", {}, h("summary", {}, t("Bibliotek från en länk")),
    h("div", { class: "state" }, t("Klistra in adressen till en .json-fil med teman, till exempel en fil som någon delat på GitHub (använd Raw-adressen). Du gör själv ett bibliotek genom att exportera dina teman och lägga filen där. Inget läggs till förrän du väljer.")),
    url, load, out);
}

export function themeManager(panel) {
  panel.dialog(t("Hantera teman"), (d) => {
    const status = h("div", { role: "status" });
    const list = h("div", { class: "picklist" });
    const picked = new Set();
    const total = h("div", { class: "state" });
    const draw = () => {
      const mine = panel.cfg.customThemes;
      total.textContent = t("{n} egna teman, tillsammans {s}.", { n: mine.length, s: size(mine.reduce((a, x) => a + kb(x), 0)) });
      list.replaceChildren(...(mine.length ? mine.map((th) => h("div", { class: "row" },
        h("label", { class: "check grow" },
          h("input", { type: "checkbox", checked: picked.has(th.id), onchange: (e) => (e.target.checked ? picked.add(th.id) : picked.delete(th.id)) }),
          `${th.emoji} ${th.name} · ${size(kb(th))}${th.image || th.objects?.some((o) => o.image) ? " · " + t("med bilder") : ""}${th.id === panel.cfg.theme ? " · " + t("används nu") : ""}`),
        h("span", { style: `display:inline-flex;gap:2px` }, ["bg", "surface", "accent"].map((k) => h("i", { style: `width:14px;height:14px;border-radius:50%;background:${th.colors[k]};border:1px solid #8886` }))),
        h("button", { class: "btn", title: t("Exportera tema"), "aria-label": t("Exportera tema"), onclick: () => download(fileName(th), themeFile(th)) }, icon("mdi:download")))) : [h("div", { class: "state" }, t("Du har inga egna teman än."))]));
    };
    const remove = h("button", { class: "btn", onclick: async () => {
      if (!picked.size) { status.textContent = t("Markera några teman först."); return; }
      if (!confirm(t("Ta bort {n} teman? Det går inte att ångra.", { n: picked.size }))) return;
      const gone = panel.cfg.customThemes.filter((x) => picked.has(x.id));
      panel.cfg.customThemes = panel.cfg.customThemes.filter((x) => !picked.has(x.id));
      if (picked.has(panel.cfg.theme)) panel.cfg.theme = "morkt";
      for (const x of gone) await panel.hass.callWS({ type: "navet_dash/remove_theme", theme_id: x.id }).catch(() => {});
      picked.clear(); panel.applyTheme(); panel.changed(); draw();
      status.textContent = t("Borttaget: {n}.", { n: gone.length });
    } }, icon("mdi:delete"), t("Ta bort markerade"));
    const exportAll = h("button", { class: "btn", onclick: () => {
      const chosen = panel.cfg.customThemes.filter((x) => !picked.size || picked.has(x.id));
      if (!chosen.length) return;
      download(chosen.length === 1 ? fileName(chosen[0]) : "navet-teman.json", { navetThemes: 1, themes: chosen.map((x) => themeFile(x).theme) });
    } }, icon("mdi:download-multiple"), t("Exportera markerade"));
    const file = h("input", { type: "file", accept: ".json", multiple: true, "aria-label": t("Importera tema"), onchange: async (e) => {
      let added = 0;
      const input = e.target, files = [...input.files];
      try {
        for (const f of files) {
          const data = JSON.parse(await f.text());
          const raws = data.navetTheme ? [data.theme] : Array.isArray(data.themes) ? data.themes : null;
          if (!raws) throw new Error("Filen är inte ett Navet-tema.");
          added += addThemes(panel, raws);
        }
        panel.changed(); draw();
        status.textContent = t("Importerade {n} teman.", { n: added });
      } catch (err) { status.textContent = t("Import misslyckades: {e}", { e: t(err.message) }); if (added) { panel.changed(); draw(); } }
      input.value = "";
    } });
    draw();
    d.append(total, list,
      h("div", { class: "row" }, exportAll, remove),
      h("h2", {}, t("Importera tema")),
      h("div", { class: "state" }, t("Välj en eller flera .json-filer från andra Navet-användare. De läggs till bland dina teman, inget ersätts.")),
      file, library(panel, status, draw), status);
  });
}

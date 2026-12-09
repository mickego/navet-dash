// Inbyggd hjälp som följer språkvalet. Sökbar, med avsnitt som fälls ut.
import { h } from "./util.js";
import { t, getLang } from "./i18n.js";
import { HELP } from "./helptext.js";

const lines = (text) => {
  const out = [];
  let list = null;
  for (const line of String(text).split("\n")) {
    if (line.startsWith("• ")) {
      if (!list) { list = h("ul", { style: "margin:4px 0 4px 18px;padding:0" }); out.push(list); }
      list.append(h("li", { style: "margin:2px 0" }, line.slice(2)));
    } else { list = null; out.push(h("p", { style: "margin:6px 0" }, line)); }
  }
  return out;
};

export function helpDialog(panel, open = "") {
  const sections = HELP[getLang()] || HELP.en;
  panel.dialog(t("Hjälp"), (d) => {
    const body = h("div");
    const count = h("div", { class: "state", role: "status" });
    const draw = (query) => {
      const q = query.trim().toLowerCase();
      const hits = sections.filter((s) => !q || `${s.t} ${s.p}`.toLowerCase().includes(q));
      count.textContent = q && !hits.length ? t("Inga träffar") : "";
      body.replaceChildren(...hits.map((s, i) => {
        const node = h("details", { style: "margin:6px 0;border-bottom:1px solid var(--nd-border,#8884);padding-bottom:6px" },
          h("summary", { style: "cursor:pointer;font-weight:600;padding:6px 0" }, s.t), ...lines(s.p));
        if (q || (open ? s.t === open : i === 0)) node.open = true;
        return node;
      }));
    };
    const search = h("input", { type: "search", placeholder: t("Sök i hjälpen"), "aria-label": t("Sök i hjälpen"), oninput: (e) => draw(e.target.value) });
    d.append(search, count, body);
    draw("");
  });
}

// Granskning av förfrågan till Gemini. Inget skickas förrän användaren trycker Skicka,
// och då skickas exakt texten i fälten.
import { h, icon } from "./util.js";
import { t, getLang, LANGUAGES } from "./i18n.js";
import { geminiRequest } from "./themes.js";
import { imageFields, NO_MODELS } from "./imagegen.js";
import { readImage, cutout } from "./art.js";

// Modeller för ljud, bild m.m. visas för sig eftersom de sällan kan bygga teman.
const OTHER = /tts|banana|image|audio|live|embedding|robotics|computer-use/;

export function modelSelect(panel, onChange) {
  const node = h("select", { onchange: async () => {
    const model = node.value;
    await panel.hass.callWS({ type: "navet_dash/set_key", model });
    panel.model = model;
    onChange?.();
  } });
  const fill = () => {
    const all = panel.models.includes(panel.model) ? panel.models : [panel.model, ...panel.models];
    const option = (m) => h("option", { value: m }, m);
    const other = all.filter((m) => OTHER.test(m));
    node.replaceChildren(...all.filter((m) => !OTHER.test(m)).map(option),
      ...(other.length ? [h("optgroup", { label: t("Övriga (ljud, bild m.m.)") }, other.map(option))] : []));
    node.value = panel.model;
  };
  fill();
  return { node, fill };
}

export function reviewDialog(panel, wish, base) {
  const standard = geminiRequest(wish, base, LANGUAGES[getLang()]);
  const saved = typeof panel.cfg.geminiSystem === "string" ? panel.cfg.geminiSystem : "";

  panel.dialog(t("Granska innan du skickar"), (d) => {
    const system = h("textarea", { spellcheck: "false", rows: 10 }, saved || standard.system);
    const prompt = h("textarea", { spellcheck: "false", rows: 8 }, wish || base ? standard.prompt : "");
    const raw = h("pre");
    const count = h("div", { class: "state" });
    const status = h("div", { role: "status" });
    const note = h("div", { class: "state", role: "status" });
    // Samma struktur som servern skickar (se __init__.py).
    const body = () => ({
      ...(system.value.trim() && { systemInstruction: { parts: [{ text: system.value }] } }),
      contents: [{ role: "user", parts: [{ text: prompt.value }] }],
      generationConfig: { responseMimeType: "application/json" },
    });
    const update = () => {
      raw.textContent = `POST https://generativelanguage.googleapis.com/v1beta/models/${panel.model}:generateContent\nx-goog-api-key: ••••••\n\n${JSON.stringify(body(), null, 2)}`;
      count.textContent = t("Modell: {m}. Antal tecken: {n}.", { m: panel.model, n: system.value.length + prompt.value.length });
    };
    const model = modelSelect(panel, update);

    // Realistisk bild: ett andra anrop med egen text som också visas och kan ändras.
    const addition = t("Bakgrundsbilden skapas separat som ett foto: lämna backgroundSvg tom. Gör korten (surface) lite genomskinliga så att bilden syns. Rörliga saker läggs i objects med front=true.");
    let fields = null;
    const picture = h("div", { class: "pictures" });
    const wantPicture = panel.check(t("Skapa även en realistisk bakgrundsbild"), false, (on) => togglePicture(on));
    const togglePicture = (on) => {
      prompt.value = prompt.value.replace(`\n\n${addition}`, "");
      fields = on ? imageFields(panel, t("Fotorealistisk bakgrundsbild utifrån detta önskemål: {w}. Visa bara miljön och motivet. Rita inga kort, knappar, gränssnitt, text eller logotyper, och inget av det som ska vara animerat.", { w: wish })) : null;
      if (fields) prompt.value += `\n\n${addition}`;
      picture.replaceChildren(...(on ? [fields ? fields.node : h("div", {}, t(NO_MODELS))] : []));
      update();
    };

    // Allt i ett: ett tryck ger tema, korttyper, kortbild och kortobjekt. Alla texter visas och kan ändras.
    const all = t("ALLT I ETT: Fyll i ALLA fält i en enda omgång. Ge cardLook (färger, toning, genomskinlighet, hörn, animation), typeLooks för minst tile, light, climate, media, clock och weather med olika utseende som passar temat, objects med figurer och en effect. Foton skapas separat: lämna backgroundSvg tom och gör korten lite genomskinliga.");
    let card = null, thing = null;
    const everything = h("div", { class: "pictures" });
    const wantAll = panel.check(t("Allt i ett: bygg hela temat med ett tryck"), false, (on) => toggleAll(on));
    const toggleAll = (on) => {
      prompt.value = prompt.value.replace(`\n\n${all}`, "");
      if (on) prompt.value += `\n\n${all}`;
      const bg = wantPicture.querySelector("input");
      if (on && !bg.checked) { bg.checked = true; togglePicture(true); }
      card = on ? imageFields(panel, t("Fotorealistisk bild till bakgrunden på ett litet kort, utifrån detta önskemål: {w}. Lugn komposition utan text och logotyper.", { w: wish }), { ratio: "4:3", read: (b) => readImage(b, 800, "image/jpeg") }) : null;
      thing = on ? imageFields(panel, t("Fotorealistisk bild av ett litet föremål som passar detta önskemål: {w}. Hela föremålet syns, centrerat och vänt åt höger, på en helt enfärgad klargrön bakgrund (#00ff00) utan skuggor, mark, text eller andra föremål.", { w: wish }), { ratio: "1:1", read: cutout }) : null;
      everything.replaceChildren(...(on && card ? [h("h3", {}, t("Bild på korten")), card.node, h("h3", {}, t("Rörligt objekt i korten")), thing.node] : []));
      update();
    };
    system.addEventListener("input", update);
    prompt.addEventListener("input", update);

    const send = h("button", { class: "btn primary", onclick: async () => {
      if (!panel.hasKey) { status.textContent = t("Lägg först in din Gemini API-nyckel under Inställningar."); return; }
      if (!prompt.value.trim()) { status.textContent = t("Skriv en beskrivning först."); return; }
      send.disabled = true;
      status.textContent = t("Gemini bygger temat…");
      try { if (fields?.empty() || card?.empty() || thing?.empty()) { status.textContent = t("Skriv en beskrivning först."); send.disabled = false; return; }
        await panel.generate({ system: system.value, prompt: prompt.value }, base, fields && (async () => {
          // Bilderna skapas efter temat, en i taget. En som misslyckas stoppar inte de andra.
          const out = { errors: [] };
          for (const [key, f] of [["image", fields], ["cardImage", card], ["cardObject", thing]]) {
            if (!f) continue;
            status.textContent = t("Skapar bilden, det kan ta en minut…");
            try { out[key] = await f.run(); } catch (e) { out.errors.push(t(e.message)); }
          }
          return out;
        })); }
      catch (e) { status.textContent = t(e.message); send.disabled = false; }
    } }, icon("mdi:send"), t("Skicka till Gemini"));

    const small = (label, ic, fn) => h("button", { class: "btn", onclick: () => { fn(); update(); } }, icon(ic), t(label));
    d.append(
      h("div", {}, t("Ändra fritt. Det som står i fälten skickas exakt så, tillsammans med din API-nyckel.")),
      panel.field(t("Instruktion till Gemini"), system),
      h("div", { class: "row" },
        small("Återställ standardinstruktionen", "mdi:restore", () => { system.value = standard.system; note.textContent = ""; }),
        small("Spara som min instruktion", "mdi:content-save", () => { panel.cfg.geminiSystem = system.value; panel.save(); note.textContent = t("Instruktionen är sparad och används nästa gång."); }),
        small("Glöm sparad instruktion", "mdi:delete", () => { delete panel.cfg.geminiSystem; panel.save(); system.value = standard.system; note.textContent = t("Standardinstruktionen används igen."); })),
      saved && !saved.includes("backgroundSvg") ? h("div", { role: "status" }, t("Din sparade instruktion saknar bilder och rörliga objekt. Tryck Återställ standardinstruktionen.")) : "",
      note,
      panel.field(t("Önskemål och temadata"), prompt),
      h("div", { class: "row" }, small("Återställ önskemålet", "mdi:restore", () => { prompt.value = standard.prompt + (fields ? `\n\n${addition}` : "") + (card ? `\n\n${all}` : ""); })),
      h("details", {}, h("summary", {}, t("Visa hela anropet")), raw),
      panel.field(t("Modell"), model.node), count,
      wantAll, wantPicture, picture, everything, send, status);
    update();
    if (/realist|foto|photo|valokuva/i.test(wish)) { wantPicture.querySelector("input").checked = true; togglePicture(true); }
  });
}
